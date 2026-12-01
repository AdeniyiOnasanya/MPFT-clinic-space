import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    formatLocalDateTime,
    formatLocalShort,
    formatTimestamp,
    formatTimestampShort,
} from '../../lib/format';

describe('formatLocalDateTime', () => {
  it('formats a local date-time in the NHS style', () => {
    expect(formatLocalDateTime('2026-12-14T09:00:00')).toBe('14 December 2026, 9:00am')
    expect(formatLocalDateTime('2026-12-04T12:30:00')).toBe('4 December 2026, 12:30pm')
    expect(formatLocalDateTime('2026-12-04T00:05:00')).toBe('4 December 2026, 12:05am')
  })
})

describe('short formats for tables', () => {
  it('splits a local date-time into a short date and a time', () => {
    expect(formatLocalShort('2026-12-14T09:00:00')).toEqual({ date: '14 Dec 2026', time: '9:00am' })
  })

  it('shows a UTC timestamp as a short UK date', () => {
    expect(formatTimestampShort('2026-11-30T23:30:00Z')).toBe('30 Nov 2026')
    expect(formatTimestampShort('2026-06-30T23:30:00Z')).toBe('1 Jul 2026')
  })
})

describe('formatTimestamp', () => {
  it('shows a UTC timestamp as UK time, including British Summer Time', () => {
    expect(formatTimestamp('2026-11-30T10:42:00Z')).toBe('30 November 2026 at 10:42am')
    expect(formatTimestamp('2026-07-01T13:05:00Z')).toBe('1 July 2026 at 2:05pm')
  })
})