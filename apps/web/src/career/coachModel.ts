import { validSheet, type Desk } from '@bloomlab/shared';

const prompts: Record<Desk, [string, string]> = {
  Offer: [
    'Can the buyer describe the change?',
    'Read the offer to your partner once. Ask them to name the buyer, the problem and what will work afterward. Rewrite only the part they missed.',
  ],
  Sales: [
    'Find a real buying signal',
    'Ask about the last time the problem happened. Listen for who stepped in, how often it happens and whether a deadline makes a fix urgent.',
  ],
  Pricing: [
    'Stress-test your scope',
    'Add one extra revision to the estimate. Decide which deliverable you would remove if the project falls below your floor.',
  ],
  Delivery: [
    'Plan for a failed handoff',
    'Trace one normal example, one duplicate and one failure with fictional records. Name who checks the result before a live change.',
  ],
  Portfolio: [
    'Can you defend the result?',
    'Underline every outcome you claim. Match each one to evidence and separate your contribution from the team’s. Remove any figure you cannot verify.',
  ],
  Mentor: [
    'Decide what needs a person',
    'Choose one decision your partner can challenge. Bring one record that supports it and one observation that would change your mind.',
  ],
};

export function localCheck(desk: Desk, fields: string[]) {
  const blank = (i: number) => !fields[i]?.trim();
  if (desk === 'Pricing' && !validSheet(desk, { fields }))
    return [
      'Check your figures',
      'Enter delivery time, revisions, rate, costs, fee and deposit before reviewing the quote.',
    ];
  if (desk === 'Sales' && blank(1))
    return [
      'What did you actually see?',
      'Name one visible step, like a booking link that opens the home page. Ask the buyer about its impact before proposing a fix.',
    ];
  if (desk === 'Delivery' && blank(4))
    return [
      'The test is still open',
      'Run a safe example first. Record what actually happened, including the evidence that would make you stop.',
    ];
  if (desk === 'Portfolio' && blank(1))
    return [
      'What did you personally build?',
      'Start with one decision you made and one thing you delivered. Give collaborators credit for their part.',
    ];
  if (desk === 'Portfolio' && (blank(2) || blank(3) || blank(4)))
    return [
      'Show what you checked',
      'Keep your claim to the work delivered until you can connect a result to evidence.',
    ];
  if (desk === 'Mentor' && blank(1))
    return [
      'Bring one piece of evidence',
      'Pick one finished step you can show your partner. What changed for the customer?',
    ];
  if (desk === 'Offer' && /everyone|any business|all businesses/i.test(fields[0] ?? ''))
    return [
      'Narrow the audience',
      'Name one type of buyer and one event that makes this problem urgent, such as a paid launch next week.',
    ];
  return prompts[desk];
}

export function reviewCopy(desk: Desk, labels: string[], fields: string[]) {
  return labels
    .map((label, i) => {
      const value = fields[i]?.trim() || '[unknown]';
      if (desk === 'Delivery' && i === 1) return label + ' — [use a role]';
      if (desk === 'Pricing') return label + ' — [enter a sample figure]';
      return (
        label +
        ' — ' +
        value
          .replace(/https?:\/\/\S+|\S+@\S+\.\S+/gi, '[removed]')
          .replace(/\+?\d[\d ().-]{7,}\d/g, '[removed]')
      );
    })
    .join('\n');
}
