# MPFT Clinic Space

A small internal web application for requesting clinical space. Requesters submit a request for a building and a time. Administrators accept or reject each request, and the requester is emailed the decision.

Built for the Applications Developer (Band 6) practical exercise.

| Layer | Technology |
| --- | --- |
| API | ASP.NET Core Web API on .NET 10 (C#) |
| Database | SQL Server 2022 with Entity Framework Core migrations |
| Web app | React, TypeScript, Vite, Tailwind CSS with NHS Design System colours |
| Email | SMTP (MailKit), captured locally by Mailpit |
| Tests | xUnit (API), Vitest and React Testing Library (web app) |

## 1. Run the application locally

You need Docker Desktop and Node.js 22 or later.

```bash
cp .env.example .env
docker compose up --build -d
cd web
npm install
npm run dev
```

The first command block starts SQL Server, Mailpit and the API in Docker. The web app runs with Node.

| What | Address |
| --- | --- |
| Web app | http://localhost:5173 |
| API | http://localhost:5080 |
| Emails (Mailpit) | http://localhost:8025 |

Sign in with one of these accounts:

| Role | Email | Password |
| --- | --- | --- |
| Requester | riley.green@example.nhs.uk | Password123! |
| Administrator | pat.jones@example.nhs.uk | AdminPass!23 |

To stop everything: `docker compose down`.

## 2. Database setup, migrations and seed data

There is nothing to set up by hand. When the API starts it creates the database, applies the migrations and loads the seed data.

- **Migrations** are in `src/ClinicSpace.Api/Data/Migrations`.
- **Seed data** is in `src/ClinicSpace.Api/Data/SeedData.cs` and comes from the exercise workbook: 11 regions, 22 sites, 44 buildings and 14 users. It is loaded only when the tables are empty, and passwords are hashed as they are loaded.
- **All 14 users** can sign in. Requesters share the first password above and administrators share the second.
- **To start again with an empty database:** `docker compose down -v`, then `docker compose up --build -d`.

## 3. Run the automated tests

The API tests need the .NET 10 SDK. Neither set of tests needs Docker.

```bash
dotnet test              # 36 API tests
cd web && npm test       # 29 web app tests
```

The API tests start the real application in memory, with an in-memory SQLite database and a fake email sender. They cover sign-in, role-based access, validation, creating a request, decisions and the email.

## 4. Demonstrate the email notification

1. Sign in as the requester and submit a request.
2. Sign out, sign in as the administrator, open the request and accept or reject it.
3. Open Mailpit at http://localhost:8025. The email to the requester is there, with the decision, the booking details and a link to the request.

Email is configured in the `Email` section of `src/ClinicSpace.Api/appsettings.Development.json`. By default it sends by SMTP to Mailpit. Two other options:

- **A real mail server:** change `SmtpHost`, `SmtpPort`, `SmtpUseStartTls`, `SmtpUsername` and `SmtpPassword`.
- **No mail server:** set `Mode` to `File`, and each email is written as a text file in the folder named by `FileDirectory`.

If an email cannot be sent, the decision is still saved, the error is logged and the administrator is told.

## 5. Assumptions, design decisions and trade-offs

**Assumptions**

- A request is for a building, not a room, because the supplied data stops at building level.
- Start and end are UK local times, offered in half-hour steps from 7:00am to 8:00pm.
- The start must be in the future and the end must be after the start.
- Cost code is free text, because no format was given.
- Only requesters create requests. Administrators only review them.
- A decision is final. An accepted or rejected request cannot be changed.
- An administrator can give a reason with a decision, and it is included in the email.
- The application does not check whether the space is already booked.

**Design decisions and trade-offs**

- **Sign-in uses a cookie the browser's scripts cannot read** (HttpOnly, SameSite=Strict). Passwords are hashed with ASP.NET Core's `PasswordHasher`. In a live system this would be replaced by Microsoft Entra.
- **The API enforces access.** Every endpoint requires sign-in, and administrator endpoints require the administrator role. A requester who asks for someone else's request gets "not found". The web app's route guard only improves the experience.
- **Validation runs twice.** The web app validates for quick feedback (React Hook Form and Zod), and the API repeats every rule because the browser cannot be trusted.
- **Email sits behind one interface** (`IEmailSender`), so SMTP, file and the test fake are interchangeable. Email is sent during the request. A live system would use a queue with retries.
- **Tests use SQLite, not SQL Server.** They are fast and need no Docker, but do not exercise SQL Server-specific behaviour.
- **Only the API, database and mail catcher run in Docker.** The web app runs with Node so that changes show immediately during development.
- **Tailwind with NHS Design System values, not the `nhsuk-frontend` package.** The components follow NHS patterns but are not the official implementation.
- **Optional extras included:** search, filter and sort on the administrator list, created and updated timestamps, and accessibility (labels, error summary, visible focus, status as text as well as colour).
- **Left out to keep the scope proportionate:** pagination, sign-in rate limiting, a full audit history and end-to-end browser tests.

**Structure**

```text
src/ClinicSpace.Api/          the API: Domain, Data, Features (Auth, Locations, Requests, Email)
tests/ClinicSpace.Api.Tests/  API tests
web/                          the web app (see web/README.md)
docs/screenshots/             evidence
```

## 6. AI-assisted development

I used Claude (Anthropic) as an assistant:

- **Where it helped:** discussing the technology choices, producing a clickable prototype of the screens, and drafting code, tests and documentation at my direction.
- **How I validated it:** I built the project myself one step at a time, ran each step and its tests on my own machine, and fixed what failed, including package security warnings, a MailKit version difference and a compiler warning in the tests.
- **How I adapted it:** I treated the output as a first draft. I reviewed it, restructured parts of the code, strengthened the form validation and simplified how the project is run, so the result matches how I would build and maintain it.

I understand the code and the decisions above and can explain them.

## Evidence

Screenshots of sign-in, creating a request, My requests, the administrator view, the accept and reject process, and the email are in `docs/screenshots`.