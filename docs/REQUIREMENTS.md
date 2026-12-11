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
| POST /api/auth/register (201), never accepts a role | todo (batch 1C) | |
| POST /api/auth/login, generic INVALID_CREDENTIALS | todo (batch 1C) | |
| GET /api/auth/me and role guard | todo (batch 1C) | |
| Password length 8-128 | todo (batch 1C) | |
