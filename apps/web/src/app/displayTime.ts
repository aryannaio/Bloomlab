const formats = new Map<string, Intl.DateTimeFormat>();

/** Device records use local time. Simulator calls always supply the account's zone. */
export function displayTime(at: string, timezone?: string, part: 'day' | 'time' | 'both' = 'both') {
  const key = part + ':' + (timezone ?? '');
  const date = new Date(at);
  if (!Number.isFinite(date.valueOf())) return 'Time unavailable';
  try {
    let format = formats.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        ...(part !== 'time' && { weekday: 'short', month: 'short', day: 'numeric' }),
        ...(part !== 'day' && { hour: 'numeric', minute: '2-digit', hour12: true }),
      });
      formats.set(key, format);
    }
    return format.format(date).replaceAll('\u202f', ' ');
  } catch (error) {
    if (error instanceof RangeError) return 'Time unavailable';
    throw error;
  }
}

/** A replay retains the offset in the event, but does not store a named zone. */
export function eventTime(at: string) {
  const offset = at.match(/([+-])(\d\d):(\d\d)$/);
  if (!offset || !Number.isFinite(Date.parse(at))) return displayTime(at, 'UTC');
  const minutes = (Number(offset[2]) * 60 + Number(offset[3])) * (offset[1] === '-' ? -1 : 1);
  return displayTime(new Date(Date.parse(at) + minutes * 60000).toISOString(), 'UTC');
}
