import {
    useEffect,
    useState,
} from 'react';

import {
    Controller,
    useForm,
    useWatch,
} from 'react-hook-form';
import {
    Link,
    useNavigate,
} from 'react-router';

import { zodResolver } from '@hookform/resolvers/zod';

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
    createRequestSchema,
    EMPTY_REQUEST,
    MAX_REQUIREMENTS_LENGTH,
    REQUEST_FIELDS,
    type RequestErrors,
    type RequestFormValues,
    SERVER_FIELD_MAP,
    toRequestBody,
} from '../lib/requestForm';
import { useAsync } from '../lib/useAsync';

function SectionHeading({ children }: { children: string }) {
  return <h2 className="mb-4 mt-10 text-2xl font-bold">{children}</h2>
}

export function NewRequestPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [focusKey, setFocusKey] = useState(0)

  const { register, control, handleSubmit, setValue, setError, trigger, subscribe, formState } = useForm<RequestFormValues>({
    defaultValues: EMPTY_REQUEST,
    // A new schema is made for each check, so the past-date rules use the current time.
    resolver: (values, context, options) => zodResolver(createRequestSchema(new Date()))(values, context, options),
    // The error summary takes focus instead of the first invalid field.
    shouldFocusError: false,
  })

  // After the first attempt to submit, check the whole form again on every change, so each
  // message disappears as soon as its answer is fixed. The whole form is checked because
  // the date messages depend on several boxes at once.
  const { isSubmitted } = formState
  useEffect(() => {
    if (!isSubmitted) return
    // subscribe() returns the function that stops listening, which React calls on clean-up.
    return subscribe({ formState: { values: true }, callback: () => void trigger() })
  }, [isSubmitted, subscribe, trigger])

  // The values the page itself needs to react to.
  const regionId = useWatch({ control, name: 'regionId' })
  const siteId = useWatch({ control, name: 'siteId' })
  const additionalRequirements = useWatch({ control, name: 'additionalRequirements' })

  // Each list reloads when its parent selection changes.
  const regions = useAsync(() => api.regions(), [])
  const sites = useAsync(() => (regionId ? api.sites(regionId) : Promise.resolve([])), [regionId])
  const buildings = useAsync(() => (siteId ? api.buildings(siteId) : Promise.resolve([])), [siteId])

  // One message per field, including "start" and "end", which each cover four boxes.
  const fieldErrors = formState.errors as Record<string, { message?: string } | undefined>
  const errors: RequestErrors = {}
  for (const { field } of REQUEST_FIELDS) {
    const message = fieldErrors[field]?.message
    if (message) errors[field] = message
  }
  const summary = REQUEST_FIELDS.filter(({ field }) => errors[field]).map(({ field, inputId }) => ({
    inputId,
    text: errors[field]!,
  }))

  async function submit(values: RequestFormValues) {
    setFormError(null)
    try {
      const created = await api.createRequest(toRequestBody(values))
      navigate(`/requests/${created.id}`, { state: { justSubmitted: true } })
    } catch (error) {
      const apiError = toApiError(error)
      // Show any rule the server enforced that the browser did not catch next to its field.
      let shown = 0
      for (const [serverField, messages] of Object.entries(apiError.fieldErrors)) {
        const field = SERVER_FIELD_MAP[serverField]
        if (field && messages.length > 0) {
          setError(field as keyof RequestFormValues, { type: 'server', message: messages[0] })
          shown++
        }
      }
      if (apiError.status !== 400 || shown === 0) setFormError(apiError.message)
      setFocusKey((key) => key + 1)
    }
  }

  const toOptions = (items: { id: number; name: string }[] | null) =>
    (items ?? []).map((item) => ({ value: String(item.id), label: item.name }))
  const remaining = MAX_REQUIREMENTS_LENGTH - additionalRequirements.length
  const selectedRegion = regions.data?.find((region) => String(region.id) === regionId)
  const selectedSite = sites.data?.find((site) => String(site.id) === siteId)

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

      <form onSubmit={handleSubmit(submit, () => setFocusKey((key) => key + 1))} noValidate>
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
          error={errors.costCode}
          {...register('costCode')}
        />
        <TextInput
          id="budgetHolderName"
          label="Budget holder name"
          width="max-w-md"
          autoComplete="off"
          error={errors.budgetHolderName}
          {...register('budgetHolderName')}
        />
        <TextInput
          id="budgetHolderEmail"
          label="Budget holder email address"
          type="email"
          spellCheck={false}
          autoComplete="off"
          error={errors.budgetHolderEmail}
          {...register('budgetHolderEmail')}
        />

        <SectionHeading>Location</SectionHeading>
        <SelectInput
          id="regionId"
          label="Region"
          hint="Choose a region to see its sites"
          placeholder="Choose a region"
          options={toOptions(regions.data)}
          error={errors.regionId}
          // Choosing a different region clears the site and building chosen under the old one.
          {...register('regionId', {
            onChange: () => {
              setValue('siteId', '')
              setValue('buildingId', '')
            },
          })}
        />
        <SelectInput
          id="siteId"
          label="Site"
          hint={selectedRegion ? `Sites in ${selectedRegion.name}` : 'Choose a region first'}
          placeholder="Choose a site"
          options={toOptions(sites.data)}
          disabled={!regionId}
          error={errors.siteId}
          {...register('siteId', { onChange: () => setValue('buildingId', '') })}
        />
        <SelectInput
          id="buildingId"
          label="Building"
          hint={selectedSite ? `Buildings at ${selectedSite.name}` : 'Choose a site first'}
          placeholder="Choose a building"
          options={toOptions(buildings.data)}
          disabled={!siteId}
          error={errors.buildingId}
          {...register('buildingId')}
        />

        <SectionHeading>Date and time</SectionHeading>
        <DateTimeFields
          prefix="start"
          legend="Requested start date and time"
          control={control}
          error={errors.start}
        />
        <DateTimeFields
          prefix="end"
          legend="Requested end date and time"
          control={control}
          error={errors.end}
        />

        <SectionHeading>Additional requirements</SectionHeading>
        <Controller
          control={control}
          name="sink"
          render={({ field }) => (
            <YesNoRadios
              name="sink"
              legend="Do you need a sink?"
              value={field.value}
              error={errors.sink}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="couch"
          render={({ field }) => (
            <YesNoRadios
              name="couch"
              legend="Do you need a clinical couch?"
              value={field.value}
              error={errors.couch}
              onChange={field.onChange}
            />
          )}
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
            rows={5}
            className={controlClass(Boolean(errors.additionalRequirements), 'max-w-none')}
            aria-describedby={`${describedBy('additionalRequirements', 'hint', errors.additionalRequirements)} additionalRequirements-count`}
            {...register('additionalRequirements')}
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
              className="size-6 accent-nhs-text"
              aria-describedby={describedBy('termsAccepted', undefined, errors.termsAccepted)}
              {...register('termsAccepted')}
            />
            I accept the terms and conditions
          </label>
        </FormGroup>

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Button type="submit" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? 'Submitting…' : 'Submit request'}
          </Button>
          <Link to="/requests">Cancel</Link>
        </div>
      </form>
    </div>
  )
}