import {
    type FormEvent,
    useState,
} from 'react';

import {
    Link,
    useNavigate,
} from 'react-router';

import {
    api,
    toApiError,
} from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/Button';
import { ErrorMessage } from '../components/ErrorMessage';
import { DateTimeFields } from '../components/form/DateTimeFields';
import { ErrorSummary } from '../components/form/ErrorSummary';
import { FieldError } from '../components/form/FieldError';
import {
    controlClass,
    describedBy,
} from '../components/form/fieldHelpers';
import { FormGroup } from '../components/form/FormGroup';
import { Hint } from '../components/form/Hint';
import { SelectInput } from '../components/form/SelectInput';
import { TextInput } from '../components/form/TextInput';
import { YesNoRadios } from '../components/form/YesNoRadios';
import { PageHeading } from '../components/PageHeading';
import {
    EMPTY_REQUEST,
    MAX_REQUIREMENTS_LENGTH,
    REQUEST_FIELDS,
    type RequestErrors,
    type RequestFormValues,
    SERVER_FIELD_MAP,
    toRequestBody,
    validateRequest,
} from '../lib/requestForm';
import { useAsync } from '../lib/useAsync';

function SectionHeading({ children }: { children: string }) {
  return <h2 className="mb-4 mt-10 text-2xl font-bold">{children}</h2>
}

export function NewRequestPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState<RequestFormValues>(EMPTY_REQUEST)
  // Errors are only shown after the first attempt to submit. This holds the time of
  // the latest attempt, which the "start must be in the future" rule is checked against.
  const [checkedAt, setCheckedAt] = useState<Date | null>(null)
  const [serverErrors, setServerErrors] = useState<RequestErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [focusKey, setFocusKey] = useState(0)
  const [saving, setSaving] = useState(false)

  // Each list reloads when its parent selection changes.
  const regions = useAsync(() => api.regions(), [])
  const sites = useAsync(() => (values.regionId ? api.sites(values.regionId) : Promise.resolve([])), [values.regionId])
  const buildings = useAsync(
    () => (values.siteId ? api.buildings(values.siteId) : Promise.resolve([])),
    [values.siteId],
  )

  function change(patch: Partial<RequestFormValues>) {
    setValues((current) => ({ ...current, ...patch }))
    setServerErrors({})
  }

  const errors: RequestErrors = { ...serverErrors, ...(checkedAt ? validateRequest(values, checkedAt) : {}) }
  const summary = REQUEST_FIELDS.filter(({ field }) => errors[field]).map(({ field, inputId }) => ({
    inputId,
    text: errors[field]!,
  }))

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const now = new Date()
    setCheckedAt(now)
    setFormError(null)
    setFocusKey((key) => key + 1)
    if (Object.keys(validateRequest(values, now)).length > 0) return

    setSaving(true)
    try {
      const created = await api.createRequest(toRequestBody(values))
      navigate(`/requests/${created.id}`, { state: { justSubmitted: true } })
    } catch (error) {
      const apiError = toApiError(error)
      // Show any rule the server enforced that the browser did not catch next to its field.
      const mapped: RequestErrors = {}
      for (const [serverField, messages] of Object.entries(apiError.fieldErrors)) {
        const field = SERVER_FIELD_MAP[serverField]
        if (field && messages.length > 0) mapped[field] = messages[0]
      }
      if (apiError.status === 400 && Object.keys(mapped).length > 0) setServerErrors(mapped)
      else setFormError(apiError.message)
      setFocusKey((key) => key + 1)
    } finally {
      setSaving(false)
    }
  }

  const toOptions = (items: { id: number; name: string }[] | null) =>
    (items ?? []).map((item) => ({ value: String(item.id), label: item.name }))
  const remaining = MAX_REQUIREMENTS_LENGTH - values.additionalRequirements.length
  const selectedRegion = regions.data?.find((region) => String(region.id) === values.regionId)
  const selectedSite = sites.data?.find((site) => String(site.id) === values.siteId)

  return (
    <div className="max-w-2xl">
      <ErrorSummary errors={summary} focusKey={focusKey} />
      {formError && <ErrorMessage>{formError}</ErrorMessage>}
      {regions.error && <ErrorMessage>The list of locations could not be loaded. Refresh the page to try again.</ErrorMessage>}

      <PageHeading caption="New request">Request clinical space</PageHeading>
      <p>
        Answer all questions unless they are marked optional. An administrator will review your request and email you
        their decision.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <SectionHeading>Your details</SectionHeading>
        <dl className="mb-6">
          <div className="border-b border-nhs-border py-3 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold">Name</dt>
            <dd className="sm:col-span-2">{user?.name}</dd>
          </div>
          <div className="border-b border-nhs-border py-3 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold">Email address</dt>
            <dd className="sm:col-span-2">{user?.email}</dd>
          </div>
        </dl>

        <SectionHeading>Budget</SectionHeading>
        <TextInput
          id="costCode"
          label="Cost code"
          hint="For example, CC-48213"
          width="max-w-xs"
          value={values.costCode}
          error={errors.costCode}
          onChange={(event) => change({ costCode: event.target.value })}
        />
        <TextInput
          id="budgetHolderName"
          label="Budget holder name"
          width="max-w-md"
          autoComplete="off"
          value={values.budgetHolderName}
          error={errors.budgetHolderName}
          onChange={(event) => change({ budgetHolderName: event.target.value })}
        />
        <TextInput
          id="budgetHolderEmail"
          label="Budget holder email address"
          type="email"
          spellCheck={false}
          autoComplete="off"
          value={values.budgetHolderEmail}
          error={errors.budgetHolderEmail}
          onChange={(event) => change({ budgetHolderEmail: event.target.value })}
        />

        <SectionHeading>Location</SectionHeading>
        <SelectInput
          id="regionId"
          label="Region"
          hint="Choose a region to see its sites"
          placeholder="Choose a region"
          options={toOptions(regions.data)}
          value={values.regionId}
          error={errors.regionId}
          onChange={(event) => change({ regionId: event.target.value, siteId: '', buildingId: '' })}
        />
        <SelectInput
          id="siteId"
          label="Site"
          hint={selectedRegion ? `Sites in ${selectedRegion.name}` : 'Choose a region first'}
          placeholder="Choose a site"
          options={toOptions(sites.data)}
          disabled={!values.regionId}
          value={values.siteId}
          error={errors.siteId}
          onChange={(event) => change({ siteId: event.target.value, buildingId: '' })}
        />
        <SelectInput
          id="buildingId"
          label="Building"
          hint={selectedSite ? `Buildings at ${selectedSite.name}` : 'Choose a site first'}
          placeholder="Choose a building"
          options={toOptions(buildings.data)}
          disabled={!values.siteId}
          value={values.buildingId}
          error={errors.buildingId}
          onChange={(event) => change({ buildingId: event.target.value })}
        />

        <SectionHeading>Date and time</SectionHeading>
        <DateTimeFields
          prefix="start"
          legend="Requested start date and time"
          values={values}
          error={errors.start}
          onChange={change}
        />
        <DateTimeFields
          prefix="end"
          legend="Requested end date and time"
          values={values}
          error={errors.end}
          onChange={change}
        />

        <SectionHeading>Additional requirements</SectionHeading>
        <YesNoRadios
          name="sink"
          legend="Do you need a sink?"
          value={values.sink}
          error={errors.sink}
          onChange={(sink) => change({ sink })}
        />
        <YesNoRadios
          name="couch"
          legend="Do you need a clinical couch?"
          value={values.couch}
          error={errors.couch}
          onChange={(couch) => change({ couch })}
        />
        <FormGroup error={errors.additionalRequirements}>
          <label htmlFor="additionalRequirements" className="mb-1 block font-bold">
            Any other requirements (optional)
          </label>
          <Hint id="additionalRequirements">For example, step-free access or space for more than 2 people</Hint>
          {errors.additionalRequirements && (
            <FieldError id="additionalRequirements">{errors.additionalRequirements}</FieldError>
          )}
          <textarea
            id="additionalRequirements"
            name="additionalRequirements"
            rows={5}
            className={controlClass(Boolean(errors.additionalRequirements), 'max-w-none')}
            aria-describedby={`${describedBy('additionalRequirements', 'hint', errors.additionalRequirements)} additionalRequirements-count`}
            value={values.additionalRequirements}
            onChange={(event) => change({ additionalRequirements: event.target.value })}
          />
          <span
            id="additionalRequirements-count"
            aria-live="polite"
            className={`mt-1 block text-base ${remaining < 0 ? 'font-bold text-nhs-red' : 'text-nhs-secondary'}`}
          >
            {remaining >= 0
              ? `You have ${remaining} characters remaining`
              : `You have ${-remaining} ${remaining === -1 ? 'character' : 'characters'} too many`}
          </span>
        </FormGroup>

        <SectionHeading>Terms and conditions</SectionHeading>
        <details className="mb-4">
          <summary className="cursor-pointer text-nhs-blue underline">Read the terms and conditions</summary>
          <div className="mt-2 border-l-4 border-nhs-border bg-white p-4">
            <p>
              Placeholder. The terms and conditions for using clinical space will be added here before the service
              goes live.
            </p>
          </div>
        </details>
        <FormGroup error={errors.termsAccepted}>
          {errors.termsAccepted && <FieldError id="termsAccepted">{errors.termsAccepted}</FieldError>}
          <label htmlFor="termsAccepted" className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              id="termsAccepted"
              name="termsAccepted"
              className="size-6 accent-nhs-text"
              aria-describedby={describedBy('termsAccepted', undefined, errors.termsAccepted)}
              checked={values.termsAccepted}
              onChange={(event) => change({ termsAccepted: event.target.checked })}
            />
            I accept the terms and conditions
          </label>
        </FormGroup>

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Button type="submit" disabled={saving}>
            {saving ? 'Submitting…' : 'Submit request'}
          </Button>
          <Link to="/requests">Cancel</Link>
        </div>
      </form>
    </div>
  )
}