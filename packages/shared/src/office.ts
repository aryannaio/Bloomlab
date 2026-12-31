export const deskNames = ['Offer', 'Sales', 'Pricing', 'Delivery', 'Portfolio', 'Mentor'] as const;
export type Desk = (typeof deskNames)[number];
export type OfficeSheet = { fields: string[] };
export interface CoachReview {
  observation: string;
  question: string;
  revision: string;
  test: string;
}
const counts: Record<Desk, number> = {
  Offer: 5,
  Sales: 4,
  Pricing: 6,
  Delivery: 5,
  Portfolio: 5,
  Mentor: 5,
};

export function validSheet(desk: string, value: unknown): value is OfficeSheet {
  if (
    !deskNames.some((name) => name === desk) ||
    !value ||
    typeof value !== 'object' ||
    !('fields' in value)
  )
    return false;
  const { fields } = value;
  if (
    !Array.isArray(fields) ||
    fields.length !== counts[desk as Desk] ||
    !fields.every((field) => typeof field === 'string' && field.length <= 1500)
  )
    return false;
  if (desk !== 'Pricing') return true;
  const [delivery, review, rate, , fee, percent] = fields.map(Number);
  return (
    fields.every((field) => /^\d{1,7}(\.\d{1,2})?$/.test(field) && Number(field) <= 1_000_000) &&
    delivery! + review! > 0 &&
    rate! > 0 &&
    fee! > 0 &&
    percent! <= 100
  );
}
