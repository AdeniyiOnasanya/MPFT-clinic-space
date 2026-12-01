import type { CreateRequestBody } from '../api/types';

export interface RequestFormValues {
  costCode: string
  budgetHolderName: string
  budgetHolderEmail: string
  regionId: string
  siteId: string
  buildingId: string
  startDay: string
  startMonth: string
  startYear: string
  startTime: string
  endDay: string
  endMonth: string
  endYear: string
  endTime: string
  sink: '' | 'yes' | 'no'
  couch: '' | 'yes' | 'no'
  additionalRequirements: string
  termsAccepted: boolean
}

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

export const MAX_REQUIREMENTS_LENGTH = 500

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

/** Returns the parts of a real calendar date and time, or null if any part is missing or invalid. */
function parseParts(day: string, month: string, year: string, time: string): DateParts | null {
  if (!/^\d{1,2}$/.test(day.trim()) || !/^\d{1,2}$/.test(month.trim()) || !/^\d{4}$/.test(year.trim())) return null
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(time)
  if (!timeMatch) return null

  const parts = {
    year: Number(year),
    month: Number(month),
    day: Number(day),
    hour: Number(timeMatch[1]),
    minute: Number(timeMatch[2]),
  }
  // Date rolls invalid dates forward (31 February becomes 3 March), so check it kept the same day.
  const check = new Date(parts.year, parts.month - 1, parts.day)
  const real = check.getFullYear() === parts.year && check.getMonth() === parts.month - 1 && check.getDate() === parts.day
  return real ? parts : null
}

/** A number that sorts in time order, used to compare two local date-times. */
function sortable(p: DateParts): number {
  return ((((p.year * 100 + p.month) * 100 + p.day) * 100 + p.hour) * 100 + p.minute)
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Returns one message per invalid field. An empty object means the form is valid. */
export function validateRequest(v: RequestFormValues, now: Date): RequestErrors {
  const errors: RequestErrors = {}

  if (!v.costCode.trim()) errors.costCode = 'Enter a cost code'
  else if (v.costCode.trim().length > 50) errors.costCode = 'Cost code must be 50 characters or fewer'

  if (!v.budgetHolderName.trim()) errors.budgetHolderName = "Enter the budget holder's name"

  if (!v.budgetHolderEmail.trim()) errors.budgetHolderEmail = "Enter the budget holder's email address"
  else if (!EMAIL_PATTERN.test(v.budgetHolderEmail.trim())) {
    errors.budgetHolderEmail = 'Enter an email address in the correct format, like name@example.nhs.uk'
  }

  if (!v.regionId) errors.regionId = 'Select a region'
  else if (!v.siteId) errors.siteId = 'Select a site'
  else if (!v.buildingId) errors.buildingId = 'Select a building'

  const startEntered = v.startDay && v.startMonth && v.startYear && v.startTime
  const endEntered = v.endDay && v.endMonth && v.endYear && v.endTime
  const start = parseParts(v.startDay, v.startMonth, v.startYear, v.startTime)
  const end = parseParts(v.endDay, v.endMonth, v.endYear, v.endTime)

  if (!startEntered) errors.start = 'Enter the requested start date and time'
  else if (!start) errors.start = 'Requested start date must be a real date'
  else if (sortable(start) <= sortable(partsOf(now))) {
    errors.start = 'Requested start date and time must be in the future'
  }

  if (!endEntered) errors.end = 'Enter the requested end date and time'
  else if (!end) errors.end = 'Requested end date must be a real date'
  else if (start && sortable(end) <= sortable(start)) {
    errors.end = 'Requested end date and time must be after the start date and time'
  }

  if (!v.sink) errors.sink = 'Select yes if you need a sink'
  if (!v.couch) errors.couch = 'Select yes if you need a clinical couch'

  if (v.additionalRequirements.length > MAX_REQUIREMENTS_LENGTH) {
    errors.additionalRequirements = `Any other requirements must be ${MAX_REQUIREMENTS_LENGTH} characters or fewer`
  }

  if (!v.termsAccepted) errors.termsAccepted = 'Confirm that you accept the terms and conditions'

  return errors
}

/** Converts valid form values to the body the API expects. Call only after validateRequest passes. */
export function toRequestBody(v: RequestFormValues): CreateRequestBody {
  const start = parseParts(v.startDay, v.startMonth, v.startYear, v.startTime)
  const end = parseParts(v.endDay, v.endMonth, v.endYear, v.endTime)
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