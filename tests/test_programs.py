"""The programs: what they do at each moment, and which ones can't be followed."""

from datetime import UTC, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.ev_charging_programs.programs import Program, stretches

HELSINKI = ZoneInfo("Europe/Helsinki")
NONE = {"kind": "none"}


def program(*periods: tuple[tuple[int, ...], str, str], name: str = "Own", base: dict[str, Any] = NONE) -> Program:
    rows = [{"days": days, "start": start, "end": end, "rule": {"kind": "always"}} for days, start, end in periods]
    return Program.from_dict({"id": "own", "name": name, "base": base, "periods": rows})


def told(followed: Program, start: datetime, end: datetime) -> list[tuple[str, str, str]]:
    local = [
        (part.start.astimezone(HELSINKI), part.end.astimezone(HELSINKI), part.rule.kind)
        for part in stretches(followed, start, end, HELSINKI)
    ]
    return [(f"{begins:%a %H:%M}", f"{ends:%a %H:%M}", str(kind)) for begins, ends, kind in local]


def test_a_period_over_midnight_belongs_to_the_day_it_starts_on():
    # Friday 9 January from noon to Sunday noon, local.
    friday = program(((4,), "21:00", "07:00"))
    assert told(friday, datetime(2026, 1, 9, 10, tzinfo=UTC), datetime(2026, 1, 11, 10, tzinfo=UTC)) == [
        ("Fri 12:00", "Fri 21:00", "none"),
        ("Fri 21:00", "Sat 07:00", "always"),
        ("Sat 07:00", "Sun 12:00", "none"),
    ]


def test_a_period_under_way_keeps_its_own_start():
    nightly = program((tuple(range(7)), "21:00", "07:00"))
    assert told(nightly, datetime(2026, 1, 10, 1, tzinfo=UTC), datetime(2026, 1, 10, 2, tzinfo=UTC)) == [
        ("Fri 21:00", "Sat 07:00", "always")
    ]


def test_equal_ends_mean_a_whole_day():
    saturday = program(((5,), "07:00", "07:00"))
    assert told(saturday, datetime(2026, 1, 10, 10, tzinfo=UTC), datetime(2026, 1, 11, 10, tzinfo=UTC))[0] == (
        "Sat 07:00",
        "Sun 07:00",
        "always",
    )


@pytest.mark.parametrize(("day", "hours"), [(datetime(2026, 3, 28, 20, tzinfo=UTC), 9), (datetime(2026, 10, 24, 19, tzinfo=UTC), 11)])
def test_a_night_is_as_long_as_the_clocks_make_it(day, hours):
    # The clocks go forward on 29 March and back on 25 October.
    night = stretches(program((tuple(range(7)), "21:00", "07:00")), day, day + timedelta(hours=1), HELSINKI)
    assert (night[0].end - night[0].start).total_seconds() / 3600 == hours


@pytest.mark.parametrize(
    ("start", "end", "expected"),
    [
        ("03:30", "07:00", [("Sun 01:00", "Sun 04:30", "none"), ("Sun 04:30", "Sun 07:00", "always"), ("Sun 07:00", "Sun 12:00", "none")]),
        ("01:30", "03:30", [("Sun 01:00", "Sun 01:30", "none"), ("Sun 01:30", "Sun 04:30", "always"), ("Sun 04:30", "Sun 12:00", "none")]),
        ("03:30", "04:00", [("Sun 01:00", "Sun 12:00", "none")]),
    ],
)
def test_a_period_may_start_or_end_in_the_hour_the_clocks_skip(start, end, expected):
    # On 29 March the clocks go from 3:00 to 4:00.
    followed = program(((6,), start, end))
    assert told(followed, datetime(2026, 3, 28, 23, tzinfo=UTC), datetime(2026, 3, 29, 9, tzinfo=UTC)) == expected


@pytest.mark.parametrize(
    ("followed", "problem"),
    [
        (program(((0,), "21:00", "07:00"), ((1,), "07:00", "09:00")), None),
        (program(((0,), "21:00", "07:00"), ((1,), "06:00", "09:00")), "overlap"),
        # Sunday's night reaches into Monday.
        (program(((6,), "21:00", "07:00"), ((0,), "06:00", "09:00")), "overlap"),
        (program(((0, 1), "07:00", "07:00")), None),
        (program(((), "21:00", "07:00")), "no_days"),
        (program(name="  "), "no_name"),
        (program(base={"kind": "price", "limit": None}), "no_limit"),
    ],
)
def test_what_cannot_be_followed(followed, problem):
    assert followed.problem() == problem
