from app.core.security import PasswordHasher


def test_verify_rejects_a_malformed_hash_instead_of_raising():
    assert not PasswordHasher().verify("whatever", "not-a-valid-hash")
