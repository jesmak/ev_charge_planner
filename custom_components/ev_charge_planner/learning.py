"""Learns the charging power and the slow end of a full charge from sessions, and estimates the state of charge."""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta
from itertools import pairwise
from statistics import median
from typing import Any

STEADY_NEEDED = timedelta(minutes=30)
_SESSIONS = 5
# Charging at or over this share of the session's usual power is steady.
_STEADY_SHARE = 0.9
# Below this share of the session's peak nothing is being charged: a pause, or a full battery's trickle.
_IDLE_SHARE = 0.1
# A power within this share of the last sample's is not sampled again, so a sensor's noise doesn't add a sample at every
# reading. The learned power stays within about this share of the true one.
SAMPLE_STEP = 0.02


@dataclass(frozen=True)
class Lesson:
    """What one session taught: its steady power in kW, and how much longer its slow end took than at that power."""

    power: float
    slow_extra: timedelta | None = None


def learn(samples: Sequence[tuple[datetime, float]], reached_full: bool) -> Lesson | None:
    """Learn from a session's power samples (kW), each holding until the next, the last marking the end.

    Return None when there is too little steady charging to learn from.
    """
    parts = [(end - start, power) for (start, power), (end, _) in pairwise(samples)]
    idle = max((power for _, power in parts), default=0) * _IDLE_SHARE
    charging = sorted((power, length) for length, power in parts if power > idle)
    total = sum((length for _, length in charging), timedelta(0))
    if not total:
        return None
    # The power that three quarters of the charging time stays at or under, so a slow end or a pause doesn't lower it.
    passed, usual = timedelta(0), 0.0
    for power, length in charging:
        passed += length
        usual = power
        if passed >= total * 0.75:
            break
    steady = [index for index, (_, power) in enumerate(parts) if power >= usual * _STEADY_SHARE]
    steady_time = sum((parts[index][0] for index in steady), timedelta(0))
    if steady_time < STEADY_NEEDED:
        return None
    power = sum(parts[index][1] * parts[index][0].total_seconds() for index in steady) / steady_time.total_seconds()
    if not reached_full:
        return Lesson(power)
    tail = [(length, kw) for length, kw in parts[steady[-1] + 1 :] if kw > idle]
    extra = sum((length * (1 - kw / power) for length, kw in tail), timedelta(0))
    return Lesson(power, max(extra, timedelta(0)))


def learned_power(lessons: Sequence[Lesson]) -> float | None:
    """Return the median power of the latest sessions."""
    powers = [lesson.power for lesson in lessons[-_SESSIONS:]]
    return median(powers) if powers else None


def learned_slow_extra(lessons: Sequence[Lesson]) -> timedelta | None:
    """Return the median slow end of the latest sessions that reached full."""
    extras = [lesson.slow_extra for lesson in lessons if lesson.slow_extra is not None][-_SESSIONS:]
    return median(extras) if extras else None


class SocEstimate:
    """The state of charge while plugged in, for a car whose own figure doesn't keep up."""

    def __init__(
        self, capacity: float, settled_at: datetime, soc: float, has_full_state: bool, full: bool = False, confirmed: bool = False
    ) -> None:
        """Start from the car's figure, which is believed until settled_at."""
        self._capacity = capacity
        self._settled_at = settled_at
        self._soc = soc
        # Where the charger tells when the battery is full, counting alone can't settle the last percent.
        self._ceiling = 99.0 if has_full_state else 100.0
        self._full = full
        self._confirmed = confirmed

    @property
    def soc(self) -> float:
        """Return the estimate."""
        return 100.0 if self._full or self._confirmed else min(self._soc, self._ceiling)

    def add_energy(self, energy: float) -> None:
        """Take in energy that the charger has given."""
        self._soc = min(100.0, self._soc + energy / self._capacity * 100)

    def add_reading(self, moment: datetime, soc: float) -> None:
        """Take in the car's figure: any while settling, only a higher one after that, where 100 % means full until unplugged."""
        if moment <= self._settled_at or soc > self._soc:
            self._soc = soc
        if moment > self._settled_at and soc >= 100:
            self._confirmed = True

    def set_full(self, full: bool) -> None:
        """Take in whether the charger says the battery is full, which it may also say of a car that has paused charging."""
        self._full = full

    def as_dict(self) -> dict[str, Any]:
        """Return the estimate for storage."""
        return {"settled_at": self._settled_at.isoformat(), "soc": self._soc, "full": self._full, "confirmed": self._confirmed}

    @classmethod
    def restore(cls, capacity: float, has_full_state: bool, data: Mapping[str, Any]) -> SocEstimate:
        """Return a stored estimate."""
        settled_at = datetime.fromisoformat(data["settled_at"])
        return cls(capacity, settled_at, data["soc"], has_full_state, data["full"], data.get("confirmed", False))
