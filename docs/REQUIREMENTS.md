# Requirements traceability

Live table: brief requirement | status | test (file::name). Updated every phase.

| Brief requirement | Status | Test |
|---|---|---|
| Injectable clock returns timezone-aware UTC | done | backend/tests/unit/test_clock.py::test_system_clock_returns_timezone_aware_utc_time |
| Health endpoint responds | done | backend/tests/integration/test_health.py::test_health_endpoint_reports_ok |
| Uniform error body {"error": {"code", "message"}} | done | backend/tests/integration/test_error_format.py::test_domain_error_is_rendered_with_the_uniform_error_body |
| FastAPI validation errors use the uniform shape (VALIDATION_ERROR) | done | backend/tests/integration/test_validation_errors.py::test_request_validation_failure_uses_the_uniform_error_body |
| Passwords hashed with argon2 | done | backend/tests/unit/test_password_hasher.py::test_verify_accepts_only_the_original_password |
| JWT HS256 with sub/iat/exp | done | backend/tests/unit/test_token_issue.py::test_issued_token_carries_subject_and_times_from_the_clock |
| Expired tokens rejected | done | backend/tests/unit/test_token_expiry.py::test_token_is_rejected_once_its_lifetime_has_passed |
| Forged or malformed tokens rejected | done | backend/tests/unit/test_token_rejection.py::test_a_token_signed_with_another_secret_is_rejected |
| Config from env; CORS origins from env | done | backend/tests/unit/test_settings.py::test_environment_variables_override_defaults_and_split_origins |
| Refuse default secret when ENV=production | done | backend/tests/unit/test_settings.py::test_production_refuses_to_start_with_the_default_jwt_secret |
| User email unique, case-insensitive | done | backend/tests/integration/test_user_repository.py::test_a_second_user_whose_email_differs_only_by_case_is_rejected |
| Registration hashes password and assigns role user | done | backend/tests/integration/test_auth_registration.py::test_register_stores_a_hashed_password_and_the_user_role |
| Alembic migrations create the declared schema | done | backend/tests/integration/test_migrations.py::test_upgrade_head_creates_every_table_and_column_the_models_declare |
| POST /api/auth/register returns 201 and never exposes the password | done | backend/tests/integration/test_register_api.py::test_register_creates_a_user_and_never_returns_the_password |
| Registration never accepts a role (mass assignment) | done | backend/tests/integration/test_register_api.py::test_register_rejects_a_role_and_creates_no_account |
| Duplicate email (any case) gives 409 DUPLICATE_EMAIL | done | backend/tests/integration/test_register_api.py::test_register_rejects_a_duplicate_email_in_any_case |
| POST /api/auth/login returns access_token, token_type and user | done | backend/tests/integration/test_login_api.py::test_login_returns_a_bearer_token_for_the_user |
| Same generic INVALID_CREDENTIALS for wrong email or wrong password | done | backend/tests/integration/test_login_api.py::test_wrong_password_and_unknown_email_get_the_same_401_response |
| Unknown email costs a password verification (no timing leak) | done | backend/tests/integration/test_auth_timing.py::test_an_unknown_email_still_costs_one_password_verification |
| Login payload bounds enforced | done | backend/tests/integration/test_login_api.py::test_login_rejects_incomplete_or_oversized_payloads |
| GET /api/auth/me returns the current user | done | backend/tests/integration/test_me_api.py::test_me_returns_the_authenticated_user |
| Protected routes reject missing, malformed, expired tokens and unknown users with 401 UNAUTHENTICATED | done | backend/tests/integration/test_me_api.py::test_me_rejects_an_expired_token |
| Admin-only routes return 403 FORBIDDEN for regular users | done | backend/tests/integration/test_admin_guard.py::test_regular_user_is_forbidden_from_an_admin_only_route |
| CORS origins come from configuration | done | backend/tests/integration/test_cors.py::test_preflight_from_a_configured_origin_is_allowed |
| Password length 8-128 on registration | done | backend/tests/integration/test_register_api.py::test_register_rejects_invalid_fields |
