# MPFT Clinic Space: web app

The React front end for MPFT Clinic Space. Requesters use it to request clinical space and track their requests; administrators use it to review, accept or reject them.

See the [main README](../README.md) for the whole project, including how to start the API, the database and the mail catcher.

## Technology

- React with TypeScript, built with Vite
- Tailwind CSS, themed with NHS Design System colours
- React Router for pages and role-based route guards
- React Hook Form with Zod schemas for forms and validation
- Vitest and React Testing Library for tests
- Oxlint for linting

## Run it

You need Node.js 22 or later. Start the API first (see the main README), then:

```bash
npm install
npm run dev
```

Open http://localhost:5173.

The dev server forwards any request under `/api` to the API at http://localhost:5080. The browser therefore sees a single origin, which is what lets the sign-in cookie work without any cross-origin setup. The setting is in `vite.config.ts`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server with live reload |
| `npm test` | Runs all tests once |
| `npm run lint` | Checks the code with Oxlint |
| `npm run build` | Type-checks, then builds the app into `dist/` |
| `npm run preview` | Serves the built app locally |

## Structure

```text
src/
  api/          typed API client and the shapes the API returns
  auth/         who is signed in, and the route guard for roles
  components/   reusable components, one per file
    form/       form components: inputs, error summary, date and time fields
  lib/          form schemas, date formatting, data loading
  pages/        one file per screen
  test/         all tests, laid out to mirror lib/ and pages/
```

## How it is put together

- **Pages are built from shared components.** Buttons, form fields, the error summary, status tags and the request table live in `src/components`, so every screen looks and behaves the same way.
- **Form rules live in schemas.** `src/lib/requestForm.ts` and `src/lib/signInForm.ts` describe each form's fields, rules and messages once. The pages use them through React Hook Form, and the tests run the same schemas directly.
- **The API is the authority.** The route guard decides what a user sees, and the forms validate for quick feedback, but the API enforces access and repeats every rule. A rule that only the API catches is shown next to its field.
- **Errors are handled in one place.** `src/api/client.ts` turns every failed call into one error type, so pages show a clear message when the API is unreachable or rejects a request.

## Accessibility

The screens follow NHS Design System patterns and aim for WCAG 2.2 AA:

- every control has a visible label, with hints and errors linked to it
- after a failed submit, an error summary takes focus and links to each field
- focus is always visible
- status is shown as text as well as colour
- touch targets are at least 44px
- tables become labelled cards on small screens
- a skip link jumps to the main content

## Tests

```bash
npm test
```

There are 29 tests. Those in `src/test/lib` check the form rules and date formatting as plain functions. Those in `src/test/pages` drive the request form and the admin review page the way a person would, finding controls by their visible labels, against a stand-in for the API.