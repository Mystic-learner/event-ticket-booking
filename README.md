# Event Ticket Booking System

A full-stack event ticket booking app: a FastAPI REST API with JWT authentication and a React single-page app. Users browse and search upcoming events, book tickets and cancel bookings; admins manage events and seats. Built test-first for the Incubyte "TDD Kata: Event Ticket Booking System".

## Features

- Register and log in. Passwords are hashed with Argon2 and sessions use signed JWT bearer tokens.
- Upcoming events, soonest first, with live search by name, category chips, venue, date and price filters, sorting, and removable filter chips.
- Book tickets by choosing a count and confirming in a dialog. The Book button is disabled when an event is sold out or has started.
- My Bookings, with a Cancel button on bookings that can still be cancelled.
- Admin screens to add, edit and delete events and to add seats.
- Light and dark themes, and a responsive layout.

## Architecture

```mermaid
flowchart LR
    Browser["React SPA<br/>Vite and Tailwind"] -->|"JSON and Bearer JWT"| Routers["Routers<br/>app/api"]
    Routers --> Services["Services<br/>business rules"]
    Services --> Repositories["Repositories<br/>SQLAlchemy"]
    Repositories --> DB[("PostgreSQL")]
```

Routers handle HTTP only, services hold every business rule and know nothing about the web framework, and repositories are the only code that talks to the database. Time comes from an injectable clock, so tests never sleep or depend on the real time.

## Tech

| Area | Choice |
|---|---|
| Backend | Python 3.12, FastAPI, SQLAlchemy 2, Alembic migrations, Pydantic v2 |
| Auth | PyJWT (HS256 tokens), argon2-cffi password hashing |
| Database | PostgreSQL 16 through docker compose |
| Frontend | React, Vite, Tailwind CSS, React Router |
| Tests | pytest and pytest-cov, Vitest and React Testing Library |
| Tooling | ruff and black |

## Run it locally

You need Python 3.12, Node.js (built with 22), and Docker for the database.

### Backend, macOS or Linux

```bash
docker compose up -d db
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
alembic upgrade head
python -m app.cli.create_admin --name "Admin" --email admin@example.com
uvicorn app.main:create_app --factory --reload
```

### Backend, Windows PowerShell

```powershell
docker compose up -d db
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
alembic upgrade head
python -m app.cli.create_admin --name "Admin" --email admin@example.com
uvicorn app.main:create_app --factory --reload
```

The admin command asks for a password. To script it, set `ADMIN_PASSWORD` first. The API runs on http://localhost:8000 and its interactive docs are at http://localhost:8000/docs.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens on http://localhost:5173. It calls the API at http://localhost:8000 unless `VITE_API_URL` is set.

### Demo data (optional)

With the backend running and the admin created as above, `scripts/seed-demo.ps1` creates eight events with distinct times and prices. It is a PowerShell script (also runs with `pwsh` on macOS and Linux):

```powershell
$env:ADMIN_PASSWORD = '<the admin password>'
.\scripts\seed-demo.ps1
```

## Environment variables

| Variable | Used by | Default | Purpose |
|---|---|---|---|
| `ENV` | backend | `development` | With `production` the app refuses to start on the default secret |
| `DATABASE_URL` | backend | local compose database | SQLAlchemy URL of the database |
| `JWT_SECRET` | backend | development-only value | Secret that signs tokens. Set your own outside development |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | backend | `60` | Token lifetime |
| `CORS_ORIGINS` | backend | `http://localhost:5173` | Comma-separated allowed origins |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | docker compose | `ticketing` | Database credentials (see `.env.example`) |
| `VITE_API_URL` | frontend | `http://localhost:8000` | Base URL of the API |
| `TEST_DATABASE_URL` | tests | temporary SQLite file | Run the suite against another database |
| `POSTGRES_TEST_URL` | tests | unset | Enables the concurrency test (database name must end in `_test`) |

## API summary

Every route except register, login and health needs an `Authorization: Bearer <token>` header. Errors always have the shape `{"error": {"code": "...", "message": "..."}}`, for example `VALIDATION_ERROR`, `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `DUPLICATE_EMAIL`, `DUPLICATE_EVENT_CODE` and `EVENT_NOT_FOUND`.

| Method and path | Access | Purpose |
|---|---|---|
| `POST /api/auth/register` | public | Create an account (a role is never accepted) |
| `POST /api/auth/login` | public | Returns `access_token`, `token_type` and the user |
| `GET /api/auth/me` | signed in | The current user |
| `GET /api/events` | signed in | Upcoming events, soonest first |
| `GET /api/events/search` | signed in | Filter by `name`, `venue`, `category`, `date_from`, `date_to`, `min_price`, `max_price` |
| `POST /api/events` | admin | Add an event |
| `PUT /api/events/{id}` | admin | Update an event's details |
| `DELETE /api/events/{id}` | admin | Delete an event (refused with 409 if it has bookings) |
| `POST /api/events/{id}/add-seats` | admin | Body `{"seats": n}` |
| `POST /api/events/{id}/book` | signed in | Body `{"tickets": n}` |
| `GET /api/bookings/me` | signed in | The user's bookings with an event summary |
| `POST /api/bookings/{id}/cancel` | owner | Cancel a booking |
| `GET /health` | public | Liveness check |

## Business rules

- Event codes are unique, in any letter case. Adding or updating an event with a code in use gives 409 `DUPLICATE_EVENT_CODE`.
- Tickets must be a whole number of at least 1 and no more than the seats available. Any rejected request leaves the seats unchanged.
- An event that has started cannot be booked.
- A booking stores the user, the event, the ticket count, the total price (price at booking time times tickets), the booking time and a status of confirmed or cancelled.
- Only the owner can cancel, only before the event starts, and never twice. Cancelling returns the tickets to the seats available.
- Booking is atomic. A concurrency test fires 20 simultaneous buyers at an event with 5 seats and checks that exactly 5 succeed.
- Registration never accepts a role. Admins are created with `python -m app.cli.create_admin`.

## Tests

Backend, from `backend/` (uses a temporary SQLite file by default):

```bash
pytest --cov=app
```

Concurrency test on PostgreSQL (create a throwaway database first):

```bash
docker compose exec db psql -U ticketing -c "CREATE DATABASE ticketing_test;"
export POSTGRES_TEST_URL=postgresql+psycopg://ticketing:ticketing@localhost:5432/ticketing_test
pytest -m concurrency
```

In PowerShell, set the variable with `$env:POSTGRES_TEST_URL = 'postgresql+psycopg://ticketing:ticketing@localhost:5432/ticketing_test'`.

Frontend, from `frontend/`:

```bash
npm test
```

### Test report

| Suite | Passed | Failed | Skipped | Line coverage |
|---|---|---|---|---|
| Backend (pytest) | 177 | 0 | 1 | 99% |
| Frontend (Vitest) | 75 | 0 | 0 | not measured |

The full report is [docs/TEST_REPORT.md](docs/TEST_REPORT.md). It is generated from real runs by `scripts/generate_test_report.py`.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Events, light theme](docs/screenshots/events-light.png) |
| ![Events, dark theme](docs/screenshots/events-dark.png) | ![Booking confirmation](docs/screenshots/booking-dialog.png) |
| ![My Bookings](docs/screenshots/my-bookings.png) | ![Admin view](docs/screenshots/admin.png) |

## Project layout

```text
backend/app/{api,core,models,repositories,schemas,services,cli}
backend/migrations     Alembic revisions
backend/tests          unit and integration tests, plus support helpers
frontend/src           React app and its tests
docs/                  requirements traceability, decisions, test report
scripts/               demo seed script, test report generator, dev helpers
prompts/               unedited AI chat history
```

## Process

- Test-driven: each behaviour starts with a failing test (`test: ... (red)`), then the smallest change that passes (`feat: ... (green)`), then cleanup in `refactor:` commits where a step needed it (most did not, so there are few). The git history shows the red and green rhythm.
- Every commit that involved AI carries a `Co-authored-by` trailer after two blank lines. The commit body says what the AI produced and what was decided.
- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) maps each requirement in the brief to a named test. [docs/DECISIONS.md](docs/DECISIONS.md) records design decisions and what was left out.

## Known limitations

- The app is not deployed.
- There is no event detail page, no `image_url` on events and no server-side pagination (see the decision log).
- Double-click booking is blocked in the interface only, not with server-side idempotency keys. Overselling is still impossible because seats are reserved atomically.
- The concurrency test runs only when `POSTGRES_TEST_URL` is set.

## My AI Usage

### Tools

- **Claude (Anthropic)**, through claude.ai chat sessions, for the whole project. The chat history is in [`prompts/`](prompts/) as unedited share links.

### How I used it

- **Planning.** Claude proposed the phase breakdown (scaffold, auth, events, search, booking, cancel, frontend, docs) and the layered architecture: routers, services, repositories.
- **Test-first code.** For each behaviour Claude wrote the failing test and the minimal code, in small red and green commits. Helper scripts refused to commit a red step that did not fail for the right reason, or a green step with a failing suite.
- **Debugging.** Claude diagnosed tooling and test problems: a PowerShell alias that shadowed my commit helper, a linter that removed an import before it was used, missing final newlines that broke the formatter, and a duplicate React key traced to two sibling components.
- **Frontend and design.** Claude built the React screens and iterated on the visual design from my feedback.
- **Documentation.** Claude drafted the requirements table, decision log, test report generator and this README, from facts checked against the code.

### What I did

- I wrote the master prompt that fixed the stack, the domain rules, the security rules, the TDD and commit conventions, and the priorities for the day.
- I ran every command myself on Windows and worked through the real failures: a missing Python launcher, the `gc` alias clash, a seed script that broke on Windows PowerShell 5.1, and formatter errors.
- I reviewed every visible change as a user and rejected what I did not like: an AI-proposed avatar menu that hid the theme toggle and Log out (I had it reverted), over-saturated poster colours, a cluttered login page and decorative waves. When the AI repeated the same mistakes, or a few tests kept failing, I pushed back until they were fixed properly instead of accepting workarounds. I also refined my original prompt as the project went on.
- I checked the results against the brief using test counts, coverage and an audit of the repository.
- Where an AI-written commit message says "I decided", I approved the AI's proposal. Please read it that way.

### Reflection

The AI saved me the most time on the test-first rhythm: it wrote the failing test and the smallest passing change for each step, while I ran every command and checked the output. It also got things wrong. It changed my header into an avatar menu without asking, which hid the theme toggle and Log out, so I had it reverted. Setup was slow at the start because of a missing Python launcher and a PowerShell alias that shadowed my commit helper, and a local Windows PostgreSQL on port 5432 broke my first concurrency run. I caught a script that built my submission bundle from an unfinished repo, and I checked that the screenshots matched their file names. Next time I would ask the AI to confirm before changing anything I can already see, and I would check the environment (Python, ports, aliases) before starting.
