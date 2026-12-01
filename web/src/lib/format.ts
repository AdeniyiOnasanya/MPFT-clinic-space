const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function clock(hour: number, minute: number): string {
  const suffix = hour < 12 ? 'am' : 'pm'
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')}${suffix}`
}

/**
 * Formats a UK local clock time such as "2026-12-14T09:00:00" as
 * "14 December 2026, 9:00am". The parts are read directly from the text,
 * so the result does not depend on the time zone of the browser.
 */
export function formatLocalDateTime(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!match) return value
  const [, year, month, day, hour, minute] = match
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}, ${clock(Number(hour), Number(minute))}`
}

/** Splits a UK local clock time into a short date and a time, for table cells: "14 Dec 2026" and "9:00am". */
export function formatLocalShort(value: string): { date: string; time: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!match) return { date: value, time: '' }
  const [, year, month, day, hour, minute] = match
  return {
    date: `${Number(day)} ${MONTHS[Number(month) - 1].slice(0, 3)} ${year}`,
    time: clock(Number(hour), Number(minute)),
  }
}

const timestampFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: false,
})

/** Formats a UTC timestamp from the API as UK time, for example "30 November 2026 at 10:42am". */
export function formatTimestamp(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const parts = Object.fromEntries(timestampFormat.formatToParts(date).map((p) => [p.type, p.value]))
  return `${parts.day} ${parts.month} ${parts.year} at ${clock(Number(parts.hour) % 24, Number(parts.minute))}`
}

/** Formats a UTC timestamp as a short UK date, for table cells: "30 Nov 2026". */
export function formatTimestampShort(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const parts = Object.fromEntries(timestampFormat.formatToParts(date).map((p) => [p.type, p.value]))
  return `${parts.day} ${parts.month.slice(0, 3)} ${parts.year}`
}