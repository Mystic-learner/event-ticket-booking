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
| POST /api/events (admin) with id, event code, name, venue, category, date and time, price, seats available | done | backend/tests/integration/test_events_create_api.py::test_admin_creates_an_event |
| Event fields validated (types, lengths, price, seats, timezone-aware date) | done | backend/tests/integration/test_events_create_api.py::test_create_rejects_invalid_fields |
| Event write routes are admin only (401 anonymous, 403 user) | done | backend/tests/integration/test_events_guards_api.py::test_admin_routes_answer_403_for_regular_users |
| Unique event code on add, clear error (409 DUPLICATE_EVENT_CODE) | done | backend/tests/integration/test_events_create_rules_api.py::test_a_duplicate_code_in_any_case_is_rejected_with_409 |
| Unique event code on update, clear error | done | backend/tests/integration/test_events_update_api.py::test_update_rejects_a_code_used_by_another_event |
| GET /api/events lists upcoming events, soonest first, for signed-in users | done | backend/tests/integration/test_events_list_api.py::test_list_returns_upcoming_events_soonest_first |
| PUT /api/events/:id (admin) updates details, never seats | done | backend/tests/integration/test_events_update_api.py::test_admin_updates_the_details_of_an_event |
| Unknown event answers 404 EVENT_NOT_FOUND | done | backend/tests/integration/test_events_update_api.py::test_update_of_an_unknown_event_answers_404 |
| DELETE /api/events/:id (admin) | done | backend/tests/integration/test_events_delete_api.py::test_admin_deletes_an_event |
| DELETE refused with 409 when the event has bookings | done | backend/tests/integration/test_events_delete_booked_api.py::test_an_event_with_bookings_cannot_be_deleted |
| GET /api/events/search by name, venue, category, date range, price range (upcoming only, signed-in users) | done | backend/tests/integration/test_events_search_api.py::test_search_filters_upcoming_events_over_http |
| Search rejects malformed or contradictory parameters (422) | done | backend/tests/integration/test_events_search_validation_api.py::test_search_rejects_invalid_parameters |
| Search treats LIKE wildcards literally | done | backend/tests/integration/test_event_search_repository.py::test_percent_and_underscore_in_a_search_term_are_matched_literally |
| POST /api/events/:id/add-seats (admin), body {"seats": n}, seats increase | done | backend/tests/integration/test_events_add_seats_api.py::test_admin_adds_seats_and_the_new_total_accumulates |
| Seat count to add must be a whole number >= 1; seats unchanged on failure | done | backend/tests/integration/test_events_add_seats_api.py::test_add_seats_rejects_invalid_counts_and_changes_nothing |
| Adding seats to an unknown event answers 404 | done | backend/tests/integration/test_events_add_seats_api.py::test_add_seats_to_an_unknown_event_answers_404 |
| Per-event seat limit (1,000,000) on create and add-seats | done | backend/tests/integration/test_events_add_seats_api.py::test_add_seats_refuses_to_exceed_the_per_event_limit |
| add-seats is admin only (401 anonymous, 403 user) | done | backend/tests/integration/test_events_add_seats_guards_api.py::test_add_seats_answers_403_for_regular_users |
| **Bookings (all protected)** | | |
| POST /api/events/:id/book with {"tickets": n}; seats decrease | done | backend/tests/integration/test_booking_api.py::test_a_signed_in_user_books_tickets |
| Tickets must be a whole number >= 1 and <= seats available; seats unchanged on failure | done | backend/tests/integration/test_booking_api.py::test_booking_rejects_invalid_ticket_counts_and_keeps_the_seats |
| Past events cannot be booked | done | backend/tests/integration/test_booking_service.py::test_booking_a_started_event_is_refused |
| Booking record: user, event, tickets, total price at booking time, booked at, status | done | backend/tests/integration/test_booking_service.py::test_booking_takes_seats_and_records_the_price_at_booking_time |
| Concurrent bookings cannot oversell | done | backend/tests/integration/test_booking_concurrency.py::test_concurrent_bookings_never_oversell |
| POST /api/bookings/:id/cancel: owner only, before the event starts, seats returned, no double cancel | done | backend/tests/integration/test_booking_cancel_rules.py::test_only_the_owner_can_cancel |
| GET /api/bookings/me | done | backend/tests/integration/test_my_bookings_api.py::test_my_bookings_show_the_event_and_whether_they_can_be_cancelled |
| **Frontend (React, Tailwind, HTML5, CSS3)** | | |
| Register and login forms | done | frontend/src/login.test.jsx |
| Dashboard of upcoming events, search and filter | done | frontend/src/events.test.jsx |
| Book button with ticket count; disabled when sold out or started | done | frontend/src/events.test.jsx |
| My Bookings with Cancel on cancellable bookings | done | frontend/src/bookings.test.jsx |
| Admin UI: add, update, delete events, add seats | done | frontend/src/admin.test.jsx |
| Responsive, visually appealing design | todo (5) | |
| **Process and deliverables** | | |
| Red-Green-Refactor history, high coverage | in progress | git log |
| Co-authored-by trailer on every AI commit, two blank lines before it | in progress | git log |
| README: explanation, setup (backend and frontend), screenshots, My AI Usage, test report | in progress: screenshots and my own AI reflection are still to be added | README.md, docs/TEST_REPORT.md |
| prompts/ holds the unedited chat history of every session | todo, export at each checkpoint | |
| Fresh repo, first commit after receiving the assessment | done | git log |
| Submission: public link or git bundle (verified) | todo (6) | |
| Optional: deployed app | todo (6) | |
