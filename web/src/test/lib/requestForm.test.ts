import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    EMPTY_REQUEST,
    type RequestFormValues,
    toRequestBody,
    validateRequest,
} from '../../lib/requestForm';

// "Now" is fixed so the tests give the same result on any day.
const NOW = new Date(2026, 10, 30, 12, 0) // 30 November 2026, 12:00pm

const VALID: RequestFormValues = {
  costCode: 'CC-48213',
  budgetHolderName: 'Jordan Clarke',
  budgetHolderEmail: 'jordan.clarke@example.nhs.uk',
  regionId: '1',
  siteId: '2',
  buildingId: '3',
  startDay: '14',
  startMonth: '12',
  startYear: '2026',
  startTime: '09:00',
  endDay: '14',
  endMonth: '12',
  endYear: '2026',
  endTime: '12:30',
  sink: 'yes',
  couch: 'no',
  additionalRequirements: '',
  termsAccepted: true,
}

describe('validateRequest', () => {
  it('accepts a complete, valid request', () => {
    expect(validateRequest(VALID, NOW)).toEqual({})
  })

  it('reports every required field on an empty form', () => {
    const errors = validateRequest(EMPTY_REQUEST, NOW)

    expect(errors).toMatchObject({
      costCode: 'Enter a cost code',
      budgetHolderName: "Enter the budget holder's name",
      budgetHolderEmail: "Enter the budget holder's email address",
      regionId: 'Select a region',
      start: 'Enter the requested start date and time',
      end: 'Enter the requested end date and time',
      sink: 'Select yes if you need a sink',
      couch: 'Select yes if you need a clinical couch',
      termsAccepted: 'Confirm that you accept the terms and conditions',
    })
  })

  it('asks for the next location level only', () => {
    expect(validateRequest({ ...VALID, siteId: '', buildingId: '' }, NOW)).toEqual({ siteId: 'Select a site' })
    expect(validateRequest({ ...VALID, buildingId: '' }, NOW)).toEqual({ buildingId: 'Select a building' })
  })

  it('rejects a badly formatted budget holder email', () => {
    expect(validateRequest({ ...VALID, budgetHolderEmail: 'jordan.clarke@example' }, NOW).budgetHolderEmail).toMatch(
      /correct format/,
    )
  })

  it('explains exactly which part of a date is wrong', () => {
    const start = (patch: Partial<RequestFormValues>) => validateRequest({ ...VALID, ...patch }, NOW).start

    expect(start({ startDay: '' })).toBe('Requested start date must include a day')
    expect(start({ startDay: '', startYear: '' })).toBe('Requested start date must include a day and year')
    expect(start({ startMonth: '20' })).toBe('Requested start month must be between 1 and 12')
    expect(start({ startDay: '45' })).toBe('Requested start day must be between 1 and 31')
    expect(start({ startYear: '26' })).toBe('Requested start year must have 4 numbers, for example 2026')
    expect(start({ startTime: '' })).toBe('Select a requested start time')
    expect(start({ startDay: 'ab' })).toBe('Requested start date must only include numbers')
  })

  it('rejects a date that does not exist and says why', () => {
    const errors = validateRequest({ ...VALID, startDay: '31', startMonth: '2', startYear: '2027' }, NOW)

    expect(errors.start).toBe('Requested start date must be a real date. February 2027 does not have 31 days')
  })

  it('rejects a date too far ahead', () => {
    const errors = validateRequest({ ...VALID, startYear: '2030', endYear: '2030' }, NOW)

    expect(errors.start).toBe('Requested start date must be within the next 2 years')
  })

  it('rejects a start date in the past', () => {
    const errors = validateRequest({ ...VALID, startDay: '2', startMonth: '2', startYear: '2025' }, NOW)

    expect(errors.start).toBe('Requested start date is in the past. Enter today or a later date')
  })

  it('rejects a start time that has already passed today', () => {
    const errors = validateRequest({ ...VALID, startDay: '30', startMonth: '11', startTime: '09:00' }, NOW)

    expect(errors.start).toBe('Requested start time has already passed today. Select a later time or a later date')
  })

  it('rejects an end time that is not after the start time on the same day', () => {
    const errors = validateRequest({ ...VALID, endTime: '08:00' }, NOW)

    expect(errors).toEqual({ end: 'Requested end time must be after the start time' })
  })

  it('rejects an end date before the start date', () => {
    const errors = validateRequest({ ...VALID, endDay: '13' }, NOW)

    expect(errors).toEqual({ end: 'Requested end date must be the same as or after the start date' })
  })

  it('rejects additional requirements over 500 characters', () => {
    const errors = validateRequest({ ...VALID, additionalRequirements: 'x'.repeat(501) }, NOW)

    expect(errors.additionalRequirements).toMatch(/500 characters or fewer/)
  })
})

describe('toRequestBody', () => {
  it('builds the API body with local date-times and booleans', () => {
    expect(toRequestBody({ ...VALID, startDay: '4', startMonth: '1', startYear: '2027', endDay: '4', endMonth: '1', endYear: '2027' })).toEqual({
      costCode: 'CC-48213',
      budgetHolderName: 'Jordan Clarke',
      budgetHolderEmail: 'jordan.clarke@example.nhs.uk',
      buildingId: 3,
      startAt: '2027-01-04T09:00:00',
      endAt: '2027-01-04T12:30:00',
      sinkRequired: true,
      couchRequired: false,
      additionalRequirements: '',
      termsAccepted: true,
    })
  })
})