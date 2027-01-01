import type { Focus } from './bloomiModel';

type Steps = [string, string, string];
export function practiceSteps(focus: Focus, committed: boolean): Steps {
  if (committed)
    return [
      'Read your original commitment. What would count as done?',
      'Try the smallest version you can verify. If it fails, capture the first point of failure.',
      'Use Check in to record the result, even if the only result is a blocker.',
    ];
  switch (focus.to) {
    case 'pricing':
      return [
        'Write down the deliverables, revision limit and time each partner can spare.',
        'Compare a one-off fee with a monthly retainer. Turn on the extra revision and discount. Which partner hits a limit first?',
        'Practise saying the counteroffer aloud. Keep your internal rates out of the client reply.',
      ];
    case 'due':
      return [
        'Check what you agreed to send and who owns the reply.',
        'Draft two sentences. Reference the last conversation, then ask one question that helps them decide.',
        'Confirm the next date. Never log a reply before receiving it.',
      ];
    case 'sales':
      return [
        'Choose one business and write down a specific customer action.',
        'Follow the public path without submitting anything. Draft a question that tests your assumption about where buyers get stuck.',
        'Read it as the buyer. Could you answer without agreeing to a call?',
      ];
    case 'evidence':
      return [
        'Choose a project you can discuss. Write what the customer needed.',
        'Describe the failure, your decision, your contribution and one test. Credit everyone else’s part.',
        'Remove names and unsupported outcomes. Read the draft as an interviewer.',
      ];
    case 'results':
      return [
        'Check that conversations and payments are counted once.',
        'Find the last stage that moved. Compare one reply or lost proposal with your original assumption.',
        'Choose one change for next week and assign a partner to check the result.',
      ];
    case 'diagnostic':
      return [
        'Choose a quiet moment. Leave the AI conversation closed.',
        'Answer each scenario from memory and note where you had to guess.',
        'Review the weakest decision. Name one way to test it in practice.',
      ];
    default:
      return [
        'Predict which step might fail and why.',
        'Run one practice case without hints. Repeat it with a different starting condition.',
        'Compare both outcomes and explain the difference to your partner.',
      ];
  }
}
