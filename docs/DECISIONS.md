# Decisions

One line each: decision - why - trade-off.

- D-001 LF line endings enforced via .gitattributes - Windows CRLF would break the shell commit hook and add diff noise - none material.
- D-002 Commits go through `git commit -F <file> --cleanup=verbatim` - default cleanup collapses the two blank lines before the trailer - commits must use that route (the hook warns otherwise).
- D-003 commit-msg hook warns, never blocks - brief requires a warning only - a missing trailer is still possible if the warning is ignored.
- D-004 Requirements files pinned from `pip freeze` (transitive deps included) - reproducible installs - longer files.
- D-005 Each dependency is added in the phase that first uses it - keeps the dependency list honest - more small installs.
- D-006 pydantic-settings for env config - typed, validated settings - one extra dependency.
- D-007 Dev helpers live in scripts/dev-helpers.ps1 (cmt avoids the built-in gc alias; wf writes LF files with a final newline) - repeatable commits from PowerShell - Windows-specific.
- D-008 Compose uses dev-only default credentials overridable through .env - one-command local database - defaults must never be used in production.
- D-009 The red clock commit had files without a final newline; fixed by a follow-up style commit, not an amend - history is never rewritten - one extra commit.
- D-010 Settings via pydantic-settings; production refuses the default JWT secret - a leaked default would make every token forgeable - startup fails loudly if ENV=production is misconfigured.
- D-011 Email uniqueness is a unique index on lower(email) and services store lowercase - the database guarantees it on SQLite and PostgreSQL - relies on expression-index support (SQLite 3.9+).
- D-012 The user repository translates IntegrityError to DuplicateEmailError and rolls the session back - services stay free of SQLAlchemy exceptions - a rollback discards other uncommitted work in that transaction, fine because registration is one operation per request.
- D-013 Tests rebuild the schema per test (drop_all/create_all) on a file-based SQLite or TEST_DATABASE_URL - simple isolation that also works on PostgreSQL - slower than rolling back transactions, revisit if the suite gets slow.
- D-014 PyJWT time validation is switched off and expiry is checked against the injected Clock - deterministic tests with no sleeping - we own the expiry logic and its tests.
- D-015 Migrations are hand-written with explicit constraint names and a test compares migrated tables and columns with the models - catches drift between models and migrations - constraint names must be kept in sync by hand.
- D-016 Starlette TestClient prints an httpx deprecation warning - accepted for now, no functional impact - revisit if a replacement is required.
- D-017 The lint helper runs ruff with --fix - import-order nits do not break red/green steps - it can delete an import that is declared before its first use, so imports are added in the same write as their first use.
- D-018 The route handler owns the transaction boundary (one commit per request) and the session dependency closes, and so rolls back, unfinished work - services stay unaware of commits and any error discards partial changes - every writing handler must remember to commit.
- D-019 Registration rejects unknown fields, including role, with 422 instead of silently ignoring them - a privilege-escalation attempt becomes visible and testable - clients sending extra fields get an error.
- D-020 Login runs a decoy Argon2 verification for unknown emails - response times do not reveal which accounts exist - one extra hash per failed unknown-email login; the decoy hash is computed once per hasher.
- D-021 Login accepts any non-empty password up to 128 characters and answers every credential failure with one generic error - no account enumeration, bounded hashing cost - none.
- D-022 Settings, engine, clock, hasher and token service hang off app.state and can be injected through create_app - tests inject a FixedClock and the test database without monkeypatching - state lives per app instance.
- D-023 Two commits pin behaviour that earlier tests already drove (duplicate email over HTTP, generic login failure over HTTP) - no honest red exists for them - they are labelled as API-level coverage, not as red/green.
- D-024 The role is read from the database on every request and is not a token claim - demotion or deletion takes effect immediately - one extra query per authenticated request.
- D-025 HTTPBearer runs with auto_error off and our own UnauthenticatedError - every auth failure keeps the uniform error body - we own the missing-header handling and its tests.
- D-026 Authenticated but unauthorised callers get 403 FORBIDDEN, unauthenticated callers get 401 - the standard split - clients can tell a re-login from a permissions problem.
- D-027 The admin guard is tested through a test-only route mounted in the fixture - no admin endpoint exists yet - the first real admin route in Phase 2 should reuse AdminDep and get its own test.
- D-028 CORS uses an explicit origin list from settings, no wildcard, credentials off - the API uses Bearer tokens, so cookies are not involved - every deployed frontend origin must be listed in CORS_ORIGINS.
- D-029 The create_admin CLI moves to the start of Phase 2 - admins are first needed there - until then the only way to create one is a direct database update.
- D-030 Every /api/events and /api/bookings route requires a valid token, including GET - the brief labels both groups Protected - anonymous visitors see only the login and register pages.
- D-031 Event codes are trimmed, stored uppercase and unique - "ab1" and "AB1" are the same code - clients always see the uppercase form.
- D-032 Seats change only through booking, cancellation and add-seats; PUT cannot set them - one place owns the invariant - an admin cannot directly correct a miscount. Booking uses one conditional UPDATE so concurrent requests cannot oversell.
- D-033 Malformed counts answer 422; state conflicts (not enough seats, event started, duplicate code, already cancelled, cancellation closed, delete blocked) answer 409; cancelling another user's booking answers 403 - clients can tell bad input from a conflicting state.
- D-034 Deleting an event that has bookings is refused with 409 - deleting would erase customers' booking history - an admin cannot remove such an event.
- D-035 Prices are Numeric(10,2) in the database and JSON numbers in responses; each booking stores the unit price and total at booking time - later price edits never change old bookings.
- D-036 Search covers upcoming events only, like the list - one consistent definition of an event that can be acted on - past events are not discoverable.
- D-037 Admin accounts are created by a command line tool (python -m app.cli.create_admin) - the brief requires admin-only routes but names no way to create admins, and registration must not grant privileges - needs shell access to the server.
- D-038 Admins may create events that start in the past - the brief has no rule against it and the no-booking-of-past-events rule needs such events to exist for testing - they never appear in lists.
- D-039 A UtcDateTime column type stores and returns timezone-aware UTC on SQLite and PostgreSQL and refuses naive values - the upcoming and cancellation rules compare against an aware clock - one custom type to maintain.
- D-040 Unknown routes and wrong methods use the uniform error body (NOT_FOUND, METHOD_NOT_ALLOWED) - clients parse one error shape for everything - none.
- D-041 Category is free text, trimmed, stored lowercase, 1-50 characters - the brief lists examples ("e.g.") but not a closed set - typos create new categories.
- D-042 PUT /api/events/:id replaces the six detail fields and rejects a seat count with 422 - one place owns the seat invariant - an admin cannot directly correct a miscount.
- D-043 An event starting exactly now counts as started (upcoming means starts_at > now) - there is no ambiguous instant at which it is both bookable and started - none.
- D-044 Two third-party warnings (Starlette TestClient httpx notice, SQLite Decimal notice) are filtered by message in pytest config - cleaner test output - hides them if they ever matter, so the patterns are narrow.
- D-045 Event code uniqueness is enforced by the database constraint and translated in one repository method used by add and save - concurrent writes cannot slip past an existence check - none.
- D-046 Search matches name and venue as case-insensitive substrings with LIKE wildcards escaped, category as an exact match in any case, and price and date ranges inclusive at both ends; every filter is AND-ed and only upcoming events are searched - predictable results for a search form - substring scans cannot use an index, fine at this scale.
- D-047 Search dates must carry a timezone (ISO 8601, for example 2026-01-04T12:00:00Z), blank text filters mean not supplied, and a reversed range answers 422 INVALID_SEARCH - a naive date has no single meaning and a reversed range can never match - clients must omit empty date and price fields instead of sending blanks.
- D-048 Search lives in its own router module and an EventFilter query object applied by one function - each filter is a small, separately tested addition - one more module.
- D-049 A single event holds at most 1,000,000 seats, enforced by the request schemas and, for add-seats, inside the UPDATE (409 SEAT_LIMIT_EXCEEDED) - a huge count would overflow the integer column and end in a 500 - the database itself does not enforce the limit.
- D-050 Add-seats is one UPDATE seats_available = seats_available + n with the limit in its WHERE clause - concurrent additions are never lost and cannot pass the limit - the service reads the event first only to give a clean 404.
- D-051 A successful booking answers 201 with the booking - a new record is created - none.
- D-052 A booking request is checked in this order: valid ticket count (422), event exists (404), not started (409), enough seats (409) - each failure gets one clear code - none.
- D-053 Booking totals are Numeric(16,2) - the largest price times the largest ticket count does not fit a smaller column - none.
- D-054 The PostgreSQL concurrency test runs only when POSTGRES_TEST_URL names a database ending in _test - it wipes that database - it is skipped otherwise.
- D-055 Cancellation closes at the event start time - same boundary as booking - none.
- D-056 My bookings include event name, venue, start time and can_cancel - the page needs them without extra requests - a slightly larger response.
- D-057 Known limitation: if a booking is made in the same instant an admin deletes the event, PostgreSQL refuses the delete and the admin gets a 500 - no data is lost - not yet translated to a 409.

## D-058: No image_url field on events

Cards render image_url when the API sends one and otherwise show a generated pattern poster per category. Adding the field needs a migration, API and admin form changes late in a one-day task, for little visible gain.

## D-059: No event detail page

Events have no description, lineup or refund policy in the data model. A detail page would need invented data and a schema the brief does not ask for.

## D-060: No server-side pagination

The list is small and already filtered and sorted by the API. Pagination is deferred until the data size justifies the added complexity.

## D-061: Seat levels use fixed thresholds

The API returns seats left but not total capacity, so a percentage rule is not possible. Selling fast and red are 10 seats or fewer, amber is 25 or fewer.

## D-062: Double bookings are blocked in the client only

The confirm button is disabled while the request runs. Server-side idempotency keys would need a schema change and are deferred. Overselling itself is impossible because seats are reserved with one conditional UPDATE.

## D-063: The 10-ticket cap is enforced in the UI only

The API accepts up to MAX_SEATS per booking. Open: enforce a limit server-side only if the brief states one.

