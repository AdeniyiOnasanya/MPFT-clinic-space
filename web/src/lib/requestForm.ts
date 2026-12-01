import { z } from 'zod';

import type { CreateRequestBody } from '../api/types';

export const MAX_REQUIREMENTS_LENGTH = 500

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * The shape of the request form, with the rules that only need one field.
 * Everything is text because that is what form controls hold; toRequestBody
 * converts the values to what the API expects.
 */
const fields = z.object({
  costCode: z.string().trim().min(1, 'Enter a cost code').max(50, 'Cost code must be 50 characters or fewer'),
  budgetHolderName: z.string().trim().min(1, "Enter the budget holder's name"),
  budgetHolderEmail: z
    .string()
    .trim()
    .min(1, "Enter the budget holder's email address")
    .regex(EMAIL_PATTERN, 'Enter an email address in the correct format, like name@example.nhs.uk'),
  regionId: z.string(),
  siteId: z.string(),
  buildingId: z.string(),
  startDay: z.string(),
  startMonth: z.string(),
  startYear: z.string(),
  startTime: z.string(),
  endDay: z.string(),
  endMonth: z.string(),
  endYear: z.string(),
  endTime: z.string(),
  sink: z.enum(['', 'yes', 'no']).refine((value): boolean => value !== '', 'Select yes if you need a sink'),
  couch: z.enum(['', 'yes', 'no']).refine((value): boolean => value !== '', 'Select yes if you need a clinical couch'),
  additionalRequirements: z
    .string()
    .max(MAX_REQUIREMENTS_LENGTH, `Any other requirements must be ${MAX_REQUIREMENTS_LENGTH} characters or fewer`),
  termsAccepted: z.boolean().refine((value) => value, 'Confirm that you accept the terms and conditions'),
})

export type RequestFormValues = z.infer<typeof fields>

export const EMPTY_REQUEST: RequestFormValues = {
  costCode: '',
  budgetHolderName: '',
  budgetHolderEmail: '',
  regionId: '',
  siteId: '',
  buildingId: '',
  startDay: '',
  startMonth: '',
  startYear: '',
  startTime: '',
  endDay: '',
  endMonth: '',
  endYear: '',
  endTime: '',
  sink: '',
  couch: '',
  additionalRequirements: '',
  termsAccepted: false,
}

/**
 * The fields that can have an error, in the order they appear on the page.
 * Each has the id of the control the error summary link should move focus to.
 */
export const REQUEST_FIELDS = [
  { field: 'costCode', inputId: 'costCode' },
  { field: 'budgetHolderName', inputId: 'budgetHolderName' },
  { field: 'budgetHolderEmail', inputId: 'budgetHolderEmail' },
  { field: 'regionId', inputId: 'regionId' },
  { field: 'siteId', inputId: 'siteId' },
  { field: 'buildingId', inputId: 'buildingId' },
  { field: 'start', inputId: 'startDay' },
  { field: 'end', inputId: 'endDay' },
  { field: 'sink', inputId: 'sink-yes' },
  { field: 'couch', inputId: 'couch-yes' },
  { field: 'additionalRequirements', inputId: 'additionalRequirements' },
  { field: 'termsAccepted', inputId: 'termsAccepted' },
] as const

export type RequestField = (typeof REQUEST_FIELDS)[number]['field']

export type RequestErrors = Partial<Record<RequestField, string>>

/** Half-hour slots from 7:00am to 8:00pm. */
export const TIME_OPTIONS: { value: string; label: string }[] = []
for (let hour = 7; hour <= 20; hour++) {
  for (const minute of [0, 30]) {
    if (hour === 20 && minute === 30) continue
    const value = `${String(hour).padStart(2, '0')}:${minute === 0 ? '00' : '30'}`
    const label = `${hour % 12 || 12}:${minute === 0 ? '00' : '30'}${hour < 12 ? 'am' : 'pm'}`
    TIME_OPTIONS.push({ value, label })
  }
}

interface DateParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** Requests can be made up to this many years ahead. */
export const MAX_YEARS_AHEAD = 2

/** The most characters each date box accepts. The form also strips anything that is not a digit. */
export const DATE_PART_LENGTH = { Day: 2, Month: 2, Year: 4 } as const

type DateCheck = { parts: DateParts; error?: undefined } | { parts?: undefined; error: string }

/**
 * Checks one date and time as typed, and returns either its parts or the most
 * specific message for what is wrong. `name` is "start" or "end" and is used in the message.
 */
function checkDateTime(day: string, month: string, year: string, time: string, name: 'start' | 'end', now: Date): DateCheck {
  const d = day.trim()
  const m = month.trim()
  const y = year.trim()

  if (!d && !m && !y && !time) return { error: `Enter the requested ${name} date and time` }

  const missing = [!d && 'day', !m && 'month', !y && 'year'].filter(Boolean)
  if (missing.length > 0) return { error: `Requested ${name} date must include a ${missing.join(' and ')}` }

  if (!/^\d+$/.test(d) || !/^\d+$/.test(m) || !/^\d+$/.test(y)) {
    return { error: `Requested ${name} date must only include numbers` }
  }
  if (Number(m) < 1 || Number(m) > 12) return { error: `Requested ${name} month must be between 1 and 12` }
  if (Number(d) < 1 || Number(d) > 31) return { error: `Requested ${name} day must be between 1 and 31` }
  if (y.length !== 4) return { error: `Requested ${name} year must have 4 numbers, for example ${now.getFullYear()}` }

  const timeMatch = /^(\d{2}):(\d{2})$/.exec(time)
  if (!timeMatch) return { error: `Select a requested ${name} time` }

  const parts = {
    year: Number(y),
    month: Number(m),
    day: Number(d),
    hour: Number(timeMatch[1]),
    minute: Number(timeMatch[2]),
  }
  // Date rolls invalid dates forward (31 February becomes 3 March), so check it kept the same day.
  const check = new Date(parts.year, parts.month - 1, parts.day)
  const real = check.getFullYear() === parts.year && check.getMonth() === parts.month - 1 && check.getDate() === parts.day
  if (!real) {
    return { error: `Requested ${name} date must be a real date. ${MONTH_NAMES[parts.month - 1]} ${parts.year} does not have ${parts.day} days` }
  }

  if (parts.year > now.getFullYear() + MAX_YEARS_AHEAD) {
    return { error: `Requested ${name} date must be within the next ${MAX_YEARS_AHEAD} years` }
  }
  return { parts }
}

/** A number that sorts in time order, used to compare two local date-times. */
function sortable(p: DateParts): number {
  return ((((p.year * 100 + p.month) * 100 + p.day) * 100 + p.hour) * 100 + p.minute)
}

/** The same, ignoring the time of day. */
function sortableDay(p: DateParts): number {
  return (p.year * 100 + p.month) * 100 + p.day
}

function toIso(p: DateParts): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${p.year}-${two(p.month)}-${two(p.day)}T${two(p.hour)}:${two(p.minute)}:00`
}

function partsOf(date: Date): DateParts {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: date.getHours(),
    minute: date.getMinutes(),
  }
}

/**
 * The full schema for the request form: the single-field rules above plus the rules
 * that compare fields (location levels, and the start and end date and time).
 * `now` is passed in so the past-date rules can be tested with a fixed time.
 *
 * The date rules report against "start" and "end", because each is one answer
 * made of four boxes.
 */
export function createRequestSchema(now: Date) {
  return fields.superRefine((v, context) => {
    const fail = (field: RequestField, message: string) =>
      context.addIssue({ code: 'custom', path: [field], message })

    // Ask for one location level at a time, since each list depends on the one above.
    if (!v.regionId) fail('regionId', 'Select a region')
    else if (!v.siteId) fail('siteId', 'Select a site')
    else if (!v.buildingId) fail('buildingId', 'Select a building')

    const today = partsOf(now)
    const start = checkDateTime(v.startDay, v.startMonth, v.startYear, v.startTime, 'start', now)
    const end = checkDateTime(v.endDay, v.endMonth, v.endYear, v.endTime, 'end', now)

    if (!start.parts) fail('start', start.error)
    else if (sortableDay(start.parts) < sortableDay(today)) {
      fail('start', 'Requested start date is in the past. Enter today or a later date')
    } else if (sortable(start.parts) <= sortable(today)) {
      fail('start', 'Requested start time has already passed today. Select a later time or a later date')
    }

    if (!end.parts) fail('end', end.error)
    else if (sortableDay(end.parts) < sortableDay(today)) {
      fail('end', 'Requested end date is in the past. Enter today or a later date')
    } else if (start.parts && sortableDay(end.parts) < sortableDay(start.parts)) {
      fail('end', 'Requested end date must be the same as or after the start date')
    } else if (start.parts && sortable(end.parts) <= sortable(start.parts)) {
      fail('end', 'Requested end time must be after the start time')
    }
  })
}

/**
 * Runs the schema and returns one message per invalid field. An empty object means the form is valid.
 * The form itself uses the schema through React Hook Form; this is for tests and other plain code.
 */
export function validateRequest(values: RequestFormValues, now: Date): RequestErrors {
  const result = createRequestSchema(now).safeParse(values)
  const errors: RequestErrors = {}
  if (result.success) return errors
  for (const issue of result.error.issues) {
    const field = issue.path[0] as RequestField
    // Keep the first message for each field.
    if (!(field in errors)) errors[field] = issue.message
  }
  return errors
}

/** Converts valid form values to the body the API expects. Call only after validateRequest passes. */
export function toRequestBody(v: RequestFormValues): CreateRequestBody {
  // "now" only affects the past-date rules, which validateRequest has already applied.
  const now = new Date()
  const start = checkDateTime(v.startDay, v.startMonth, v.startYear, v.startTime, 'start', now).parts
  const end = checkDateTime(v.endDay, v.endMonth, v.endYear, v.endTime, 'end', now).parts
  if (!start || !end) throw new Error('toRequestBody was called with an invalid date')

  return {
    costCode: v.costCode.trim(),
    budgetHolderName: v.budgetHolderName.trim(),
    budgetHolderEmail: v.budgetHolderEmail.trim(),
    buildingId: Number(v.buildingId),
    startAt: toIso(start),
    endAt: toIso(end),
    sinkRequired: v.sink === 'yes',
    couchRequired: v.couch === 'yes',
    additionalRequirements: v.additionalRequirements.trim(),
    termsAccepted: v.termsAccepted,
  }
}

/** Maps field names in a 400 response from the API to the fields on this form. */
export const SERVER_FIELD_MAP: Record<string, RequestField> = {
  costCode: 'costCode',
  budgetHolderName: 'budgetHolderName',
  budgetHolderEmail: 'budgetHolderEmail',
  buildingId: 'buildingId',
  startAt: 'start',
  endAt: 'end',
  sinkRequired: 'sink',
  couchRequired: 'couch',
  additionalRequirements: 'additionalRequirements',
  termsAccepted: 'termsAccepted',
}