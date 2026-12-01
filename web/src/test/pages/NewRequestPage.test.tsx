import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { NewRequestPage } from '../../pages/NewRequestPage';
import {
    mockApi,
    renderPage,
} from '../helpers';

const LOCATIONS = {
  'GET /api/locations/regions': () => ({
    body: [
      { id: 1, name: 'Shropshire' },
      { id: 2, name: 'Staffordshire' },
    ],
  }),
  'GET /api/locations/regions/2/sites': () => ({ body: [{ id: 10, name: 'Cannock Wellbeing Campus' }] }),
  'GET /api/locations/sites/10/buildings': () => ({ body: [{ id: 100, name: 'Cedar House' }] }),
}

describe('NewRequestPage', () => {
  it("shows the requester's name and email from their account", async () => {
    mockApi(LOCATIONS)
    renderPage(<NewRequestPage />)

    expect(await screen.findByText('Riley Green')).toBeInTheDocument()
    expect(screen.getByText('riley.green@example.nhs.uk')).toBeInTheDocument()
  })

  it('keeps site and building disabled until their parent is chosen', async () => {
    mockApi(LOCATIONS)
    const user = userEvent.setup()
    renderPage(<NewRequestPage />)

    const region = screen.getByLabelText('Region')
    const site = screen.getByLabelText('Site')
    const building = screen.getByLabelText('Building')
    expect(site).toBeDisabled()
    expect(building).toBeDisabled()

    await screen.findByRole('option', { name: 'Staffordshire' })
    await user.selectOptions(region, 'Staffordshire')
    expect(site).toBeEnabled()
    expect(building).toBeDisabled()

    await screen.findByRole('option', { name: 'Cannock Wellbeing Campus' })
    await user.selectOptions(site, 'Cannock Wellbeing Campus')
    expect(building).toBeEnabled()
    expect(await screen.findByRole('option', { name: 'Cedar House' })).toBeInTheDocument()
  })

  it('clears site and building when the region changes', async () => {
    mockApi({ ...LOCATIONS, 'GET /api/locations/regions/1/sites': () => ({ body: [] }) })
    const user = userEvent.setup()
    renderPage(<NewRequestPage />)

    await screen.findByRole('option', { name: 'Staffordshire' })
    await user.selectOptions(screen.getByLabelText('Region'), 'Staffordshire')
    await screen.findByRole('option', { name: 'Cannock Wellbeing Campus' })
    await user.selectOptions(screen.getByLabelText('Site'), 'Cannock Wellbeing Campus')
    await user.selectOptions(screen.getByLabelText('Region'), 'Shropshire')

    expect(screen.getByLabelText('Site')).toHaveValue('')
    expect(screen.getByLabelText('Building')).toBeDisabled()
  })

  it('only accepts digits in the date boxes, up to the length of each part', async () => {
    mockApi(LOCATIONS)
    const user = userEvent.setup()
    renderPage(<NewRequestPage />)
    const start = within(screen.getByRole('group', { name: 'Requested start date and time' }))

    await user.type(start.getByLabelText('Day'), 'ab2333')
    await user.type(start.getByLabelText('Month'), '1-2/9')
    await user.type(start.getByLabelText('Year'), '333333')

    expect(start.getByLabelText('Day')).toHaveValue('23')
    expect(start.getByLabelText('Month')).toHaveValue('12')
    expect(start.getByLabelText('Year')).toHaveValue('3333')
  })

  it('shows an error summary and inline errors when an empty form is submitted', async () => {
    const calls = mockApi(LOCATIONS)
    const user = userEvent.setup()
    renderPage(<NewRequestPage />)

    await user.click(screen.getByRole('button', { name: 'Submit request' }))

    const summary = screen.getByRole('alert')
    expect(within(summary).getByRole('heading', { name: 'There is a problem' })).toBeInTheDocument()
    expect(within(summary).getByRole('link', { name: 'Enter a cost code' })).toBeInTheDocument()
    expect(within(summary).getByRole('link', { name: 'Enter the requested start date and time' })).toBeInTheDocument()
    expect(within(summary).getByRole('link', { name: 'Confirm that you accept the terms and conditions' })).toBeInTheDocument()
    expect(summary).toHaveFocus()
    expect(screen.getByLabelText('Cost code')).toHaveAccessibleDescription(/Enter a cost code/)
    expect(calls.some((call) => call.key === 'POST /api/requests')).toBe(false)
  })

  it('submits a valid request and goes to its details page', async () => {
    const calls = mockApi({
      ...LOCATIONS,
      'POST /api/requests': () => ({ status: 201, body: { id: 42, reference: 'CS-000042' } }),
    })
    const user = userEvent.setup()
    renderPage(<NewRequestPage />)
    const nextYear = String(new Date().getFullYear() + 1)

    await user.type(screen.getByLabelText('Cost code'), 'CC-48213')
    await user.type(screen.getByLabelText('Budget holder name'), 'Jordan Clarke')
    await user.type(screen.getByLabelText('Budget holder email address'), 'jordan.clarke@example.nhs.uk')
    await screen.findByRole('option', { name: 'Staffordshire' })
    await user.selectOptions(screen.getByLabelText('Region'), 'Staffordshire')
    await screen.findByRole('option', { name: 'Cannock Wellbeing Campus' })
    await user.selectOptions(screen.getByLabelText('Site'), 'Cannock Wellbeing Campus')
    await screen.findByRole('option', { name: 'Cedar House' })
    await user.selectOptions(screen.getByLabelText('Building'), 'Cedar House')

    const start = within(screen.getByRole('group', { name: 'Requested start date and time' }))
    await user.type(start.getByLabelText('Day'), '14')
    await user.type(start.getByLabelText('Month'), '6')
    await user.type(start.getByLabelText('Year'), nextYear)
    await user.selectOptions(start.getByLabelText('Time'), '9:00am')
    const end = within(screen.getByRole('group', { name: 'Requested end date and time' }))
    await user.type(end.getByLabelText('Day'), '14')
    await user.type(end.getByLabelText('Month'), '6')
    await user.type(end.getByLabelText('Year'), nextYear)
    await user.selectOptions(end.getByLabelText('Time'), '12:30pm')

    await user.click(within(screen.getByRole('group', { name: 'Do you need a sink?' })).getByLabelText('Yes'))
    await user.click(within(screen.getByRole('group', { name: 'Do you need a clinical couch?' })).getByLabelText('No'))
    await user.click(screen.getByLabelText('I accept the terms and conditions'))
    await user.click(screen.getByRole('button', { name: 'Submit request' }))

    expect(await screen.findByText('Navigated to another page')).toBeInTheDocument()
    const post = calls.find((call) => call.key === 'POST /api/requests')
    expect(post?.body).toEqual({
      costCode: 'CC-48213',
      budgetHolderName: 'Jordan Clarke',
      budgetHolderEmail: 'jordan.clarke@example.nhs.uk',
      buildingId: 100,
      startAt: `${nextYear}-06-14T09:00:00`,
      endAt: `${nextYear}-06-14T12:30:00`,
      sinkRequired: true,
      couchRequired: false,
      additionalRequirements: '',
      termsAccepted: true,
    })
  })

  it('shows a rule enforced by the server next to its field', async () => {
    mockApi({
      ...LOCATIONS,
      'POST /api/requests': () => ({
        status: 400,
        body: { title: 'One or more validation errors occurred.', errors: { BuildingId: ['Select a building'] } },
      }),
    })
    const user = userEvent.setup()
    renderPage(<NewRequestPage />)
    const nextYear = String(new Date().getFullYear() + 1)

    await user.type(screen.getByLabelText('Cost code'), 'CC-48213')
    await user.type(screen.getByLabelText('Budget holder name'), 'Jordan Clarke')
    await user.type(screen.getByLabelText('Budget holder email address'), 'jordan.clarke@example.nhs.uk')
    await screen.findByRole('option', { name: 'Staffordshire' })
    await user.selectOptions(screen.getByLabelText('Region'), 'Staffordshire')
    await screen.findByRole('option', { name: 'Cannock Wellbeing Campus' })
    await user.selectOptions(screen.getByLabelText('Site'), 'Cannock Wellbeing Campus')
    await screen.findByRole('option', { name: 'Cedar House' })
    await user.selectOptions(screen.getByLabelText('Building'), 'Cedar House')
    for (const legend of ['Requested start date and time', 'Requested end date and time']) {
      const group = within(screen.getByRole('group', { name: legend }))
      await user.type(group.getByLabelText('Day'), '14')
      await user.type(group.getByLabelText('Month'), '6')
      await user.type(group.getByLabelText('Year'), nextYear)
      await user.selectOptions(group.getByLabelText('Time'), legend.includes('start') ? '9:00am' : '12:30pm')
    }
    await user.click(within(screen.getByRole('group', { name: 'Do you need a sink?' })).getByLabelText('Yes'))
    await user.click(within(screen.getByRole('group', { name: 'Do you need a clinical couch?' })).getByLabelText('No'))
    await user.click(screen.getByLabelText('I accept the terms and conditions'))
    await user.click(screen.getByRole('button', { name: 'Submit request' }))

    await waitFor(() =>
      expect(within(screen.getByRole('alert')).getByRole('link', { name: 'Select a building' })).toBeInTheDocument(),
    )
  })
})