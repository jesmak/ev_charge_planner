"""What charging follows at each moment of the week. No Home Assistant here: moments are aware datetimes."""

from collections.abc import Iterator, Mapping
from dataclasses import asdict, dataclass
from datetime import UTC, datetime, time, timedelta, tzinfo
from enum import StrEnum
from typing import Any, Self

from .const import Target

_DAY = 24 * 60
_WEEK = 7 * _DAY


class Kind(StrEnum):
    """What a rule does."""

    READY = "ready"
    PRICE = "price"
    ALWAYS = "always"
    NONE = "none"


@dataclass(frozen=True)
class Rule:
    """Whether to charge: limit is a price to stay under, target and amount are what ready reaches."""

    kind: Kind
    limit: float | None = None
    target: Target | None = None
    amount: float | None = None

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> Self:
        """Take the parts that the kind has."""
        kind = Kind(data["kind"])
        limit = data.get("limit") if kind in (Kind.READY, Kind.PRICE) else None
        if kind is not Kind.READY:
            return cls(kind, limit)
        return cls(kind, limit, Target(data["target"]), data["amount"])


@dataclass(frozen=True)
class Period:
    """A rule on some weekdays, Monday 0. It may cross midnight, and equal ends mean a whole day."""

    days: tuple[int, ...]
    start: time
    end: time
    rule: Rule

    def minutes(self) -> list[tuple[int, int]]:
        """Return the period's starts and ends in minutes of the week. An end may be past the week's."""
        start, end = self.start.hour * 60 + self.start.minute, self.end.hour * 60 + self.end.minute
        length = (end - start) % _DAY or _DAY
        return [(day * _DAY + start, day * _DAY + start + length) for day in self.days]


@dataclass(frozen=True)
class Program:
    """A base rule, and the periods that replace it."""

    id: str
    name: str
    base: Rule
    periods: tuple[Period, ...] = ()

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> Self:
        """Take a program as the card sends it and the store keeps it."""
        periods = tuple(
            Period(
                tuple(sorted(set(period["days"]))),
                time.fromisoformat(period["start"]),
                time.fromisoformat(period["end"]),
                Rule.from_dict(period["rule"]),
            )
            for period in data["periods"]
        )
        return cls(data["id"], data["name"].strip(), Rule.from_dict(data["base"]), periods)

    def as_dict(self) -> dict[str, Any]:
        """Return the program for the card and the store."""
        periods = [
            {
                "days": list(period.days),
                "start": period.start.isoformat("minutes"),
                "end": period.end.isoformat("minutes"),
                "rule": asdict(period.rule),
            }
            for period in self.periods
        ]
        return {"id": self.id, "name": self.name, "base": asdict(self.base), "periods": periods}

    def problem(self) -> str | None:
        """Return why the program can't be followed."""
        if not self.name:
            return "no_name"
        if any(not period.days for period in self.periods):
            return "no_days"
        rules = [self.base, *(period.rule for period in self.periods)]
        if self.base.kind not in (Kind.PRICE, Kind.NONE) or any(rule.kind is Kind.PRICE and rule.limit is None for rule in rules):
            return "no_limit"
        spans = sorted(span for period in self.periods for span in period.minutes())
        # The first again a week later, as Sunday's period may reach into Monday.
        spans += [(start + _WEEK, end + _WEEK) for start, end in spans[:1]]
        if any(end > following for (_, end), (following, _) in zip(spans, spans[1:], strict=False)):
            return "overlap"
        return None


@dataclass(frozen=True)
class Stretch:
    """A time with one rule. start is the period's own start, also when it is before what was asked for."""

    start: datetime
    end: datetime
    rule: Rule
    in_period: bool


def stretches(program: Program, start: datetime, end: datetime, zone: tzinfo) -> list[Stretch]:
    """Return what the program does from start to end, in order and without gaps."""
    found = sorted(_occurrences(program, start, end, zone), key=lambda stretch: stretch.start)
    result: list[Stretch] = []
    at = start
    for stretch in found:
        if stretch.start > at:
            result.append(Stretch(at, stretch.start, program.base, False))
        result.append(stretch)
        at = stretch.end
    if at < end:
        result.append(Stretch(at, end, program.base, False))
    return result


def _occurrences(program: Program, start: datetime, end: datetime, zone: tzinfo) -> Iterator[Stretch]:
    day, last = start.astimezone(zone).date() - timedelta(days=1), end.astimezone(zone).date()
    while day <= last:
        for period in program.periods:
            if day.weekday() in period.days:
                begins = datetime.combine(day, period.start, zone).astimezone(UTC)
                ends_on = day if period.end > period.start else day + timedelta(days=1)
                ends = datetime.combine(ends_on, period.end, zone).astimezone(UTC)
                if begins < end and ends > start and begins < ends:
                    yield Stretch(begins, ends, period.rule, True)
        day += timedelta(days=1)
