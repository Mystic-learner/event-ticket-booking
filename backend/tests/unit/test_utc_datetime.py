from datetime import UTC, datetime, timedelta, timezone

import pytest

from app.core.utc_datetime import UtcDateTime

IST = timezone(timedelta(hours=5, minutes=30))


def test_aware_values_are_converted_to_utc_when_written():
    stored = UtcDateTime().process_bind_param(datetime(2026, 3, 1, 23, 30, tzinfo=IST), None)

    assert stored == datetime(2026, 3, 1, 18, 0, tzinfo=UTC)
    assert stored.utcoffset() == timedelta(0)


def test_naive_values_are_rejected_when_written():
    with pytest.raises(ValueError):
        UtcDateTime().process_bind_param(datetime(2026, 3, 1, 18, 0), None)


def test_values_read_back_are_aware_utc_even_if_the_database_drops_the_zone():
    value = UtcDateTime().process_result_value(datetime(2026, 3, 1, 18, 0), None)

    assert value == datetime(2026, 3, 1, 18, 0, tzinfo=UTC)
    assert value.utcoffset() == timedelta(0)


def test_none_passes_through_in_both_directions():
    column_type = UtcDateTime()

    assert column_type.process_bind_param(None, None) is None
    assert column_type.process_result_value(None, None) is None
