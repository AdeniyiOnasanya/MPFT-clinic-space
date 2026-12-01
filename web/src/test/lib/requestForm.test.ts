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

  it('rejects a date that does not exist', () => {
    const errors = validateRequest({ ...VALID, startDay: '31', startMonth: '2', startYear: '2027' }, NOW)

    expect(errors.start).toBe('Requested start date must be a real date')
  })

  it('rejects a start in the past', () => {
    const errors = validateRequest({ ...VALID, startDay: '30', startMonth: '11', startTime: '09:00' }, NOW)

    expect(errors.start).toBe('Requested start date and time must be in the future')
  })

  it('rejects an end that is not after the start', () => {
    const errors = validateRequest({ ...VALID, endTime: '08:00' }, NOW)

    expect(errors).toEqual({ end: 'Requested end date and time must be after the start date and time' })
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