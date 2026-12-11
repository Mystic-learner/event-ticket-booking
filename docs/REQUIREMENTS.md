# Requirements traceability

Source of truth: the Incubyte "TDD Kata: Event Ticket Booking System" brief. Updated every phase.

| Brief requirement | Status | Test |
|---|---|---|
| **Auth** | | |
| POST /api/auth/register creates an account (201), never returns the password | done | backend/tests/integration/test_register_api.py::test_register_creates_a_user_and_never_returns_the_password |
| Registration never accepts a role | done | backend/tests/integration/test_register_api.py::test_register_rejects_a_role_and_creates_no_account |
| Duplicate email rejected in any case | done | backend/tests/integration/test_register_api.py::test_register_rejects_a_duplicate_email_in_any_case |
| Password length 8-128 | done | backend/tests/integration/test_register_api.py::test_register_rejects_invalid_fields |
| POST /api/auth/login returns a token | done | backend/tests/integration/test_login_api.py::test_login_returns_a_bearer_token_for_the_user |
| Generic INVALID_CREDENTIALS, no account enumeration | done | backend/tests/integration/test_login_api.py::test_wrong_password_and_unknown_email_get_the_same_401_response |
| Passwords hashed with argon2 | done | backend/tests/unit/test_password_hasher.py::test_verify_accepts_only_the_original_password |
| Token-based auth (JWT HS256, sub/iat/exp) | done | backend/tests/unit/test_token_issue.py::test_issued_token_carries_subject_and_times_from_the_clock |
| Expired and forged tokens rejected | done | backend/tests/unit/test_token_expiry.py::test_token_is_rejected_once_its_lifetime_has_passed |
| Protected routes answer 401 without a valid token | done | backend/tests/integration/test_me_api.py::test_me_requires_a_token |
| Admin-only routes answer 403 for regular users | done | backend/tests/integration/test_admin_guard.py::test_regular_user_is_forbidden_from_an_admin_only_route |
| Admin accounts can be created (brief silent on how) | done | backend/tests/integration/test_create_admin_cli.py::test_cli_creates_an_admin_who_can_log_in |
| **Platform** | | |
| Real database, not in-memory (PostgreSQL via compose, Alembic) | done | backend/tests/integration/test_migrations.py::test_upgrade_head_creates_every_table_and_column_the_models_declare |
| Uniform error body | done | backend/tests/integration/test_error_format.py::test_domain_error_is_rendered_with_the_uniform_error_body |
| CORS origins from configuration | done | backend/tests/integration/test_cors.py::test_preflight_from_a_configured_origin_is_allowed |
| **Events (all protected)** | | |
| POST /api/events (admin) with id, event code, name, venue, category, date and time, price, seats available | todo (2B) | |
| Unique event code on add and update, clear error | todo (2B) | |
| GET /api/events lists upcoming events | todo (2B) | |
| PUT /api/events/:id (admin) | todo (2B) | |
| DELETE /api/events/:id (admin) | todo (2B) | |
| GET /api/events/search by name, venue, category, date range, price range | todo (3) | |
| POST /api/events/:id/add-seats (admin) | todo (3) | |
| **Bookings (all protected)** | | |
| POST /api/events/:id/book with {"tickets": n}; seats decrease | todo (3) | |
| Tickets must be a whole number >= 1 and <= seats available; seats unchanged on failure | todo (3) | |
| Past events cannot be booked | todo (3) | |
| Booking record: user, event, tickets, total price at booking time, booked at, status | todo (3) | |
| Concurrent bookings cannot oversell | todo (3) | |
| POST /api/bookings/:id/cancel: owner only, before the event starts, seats returned, no double cancel | todo (4) | |
| GET /api/bookings/me | todo (4) | |
| **Frontend (React, Tailwind, HTML5, CSS3)** | | |
| Register and login forms | todo (5) | |
| Dashboard of upcoming events, search and filter | todo (5) | |
| Book button with ticket count; disabled when sold out or started | todo (5) | |
| My Bookings with Cancel on cancellable bookings | todo (5) | |
| Admin UI: add, update, delete events, add seats | todo (5) | |
| Responsive, visually appealing design | todo (5) | |
| **Process and deliverables** | | |
| Red-Green-Refactor history, high coverage | in progress | git log |
| Co-authored-by trailer on every AI commit, two blank lines before it | in progress | git log |
| README: explanation, setup (backend and frontend), screenshots, My AI Usage, test report | todo (6) | |
| prompts/ holds the unedited chat history of every session | todo, export at each checkpoint | |
| Fresh repo, first commit after receiving the assessment | done | git log |
| Submission: public link or git bundle (verified) | todo (6) | |
| Optional: deployed app | todo (6) | |
