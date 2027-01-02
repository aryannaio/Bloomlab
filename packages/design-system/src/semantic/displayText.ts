/** Display only. Keep the original content, identifiers and responses for grading and storage. */
export function displayText(text: string): string {
  if (!text.includes('\u2014')) return text;
  if (text.trim() === '\u2014') return 'None';
  return text
    .replace(
      'Glowhaus \u2014 bookings the diary cannot keep up with',
      'Glowhaus: too many bookings',
    )
    .replace(/\s+\u2014\s+([^\u2014]+?)\s+\u2014\s+/g, ' ($1) ')
    .replace(/\s*\u2014\s*/g, ', ');
}
