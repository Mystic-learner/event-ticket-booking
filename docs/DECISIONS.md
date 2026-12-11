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
