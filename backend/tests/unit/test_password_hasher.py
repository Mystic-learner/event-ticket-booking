from app.core.security import PasswordHasher


def test_verify_accepts_only_the_original_password():
    hasher = PasswordHasher()

    hashed = hasher.hash("correct horse battery")

    assert hashed != "correct horse battery"
    assert hasher.verify("correct horse battery", hashed)
    assert not hasher.verify("wrong horse battery", hashed)
