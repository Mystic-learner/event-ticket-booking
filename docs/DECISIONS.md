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
