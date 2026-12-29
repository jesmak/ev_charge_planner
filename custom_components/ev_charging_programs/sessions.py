"""What a charging session has taken and cost, counted from the charger's figures."""

from __future__ import annotations

from collections.abc import Callable, Mapping
from dataclasses import asdict, dataclass, field
from datetime import datetime, timedelta
from typing import Any

from .planner import floor_slot
from .prices import SLOT


@dataclass
class Session:
    """A charging session. Its cost is None once any of its energy had no price."""

    start: datetime
    end: datetime
    energy: float = 0.0
    cost: float | None = 0.0
    # Whether price held charging back while the car was plugged in.
    held: bool = False
    full: bool = False
    samples: list[tuple[datetime, float]] = field(default_factory=list)

    def add(self, energy: float, since: datetime, until: datetime, price_at: Callable[[datetime], float | None]) -> None:
        """Add energy taken between two moments, at the prices of the time."""
        self.energy += energy
        self.end = until
        cost = energy_cost(energy, since, until, price_at)
        self.cost = None if cost is None or self.cost is None else self.cost + cost

    def as_dict(self, samples: bool = False) -> dict[str, Any]:
        """Return the session for storage or the card."""
        data = asdict(self)
        data["start"], data["end"] = self.start.isoformat(), self.end.isoformat()
        data.pop("samples")
        if samples:
            data["samples"] = [[moment.isoformat(), power] for moment, power in self.samples]
        return data

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> Session:
        """Return a stored session."""
        data = dict(data)
        data["start"], data["end"] = datetime.fromisoformat(data["start"]), datetime.fromisoformat(data["end"])
        data["samples"] = [(datetime.fromisoformat(moment), power) for moment, power in data.get("samples", [])]
        return cls(**data)


def energy_cost(energy: float, since: datetime, until: datetime, price_at: Callable[[datetime], float | None]) -> float | None:
    """Return the cost of energy taken evenly over the time, as after an outage of the charger's figures."""
    if until <= since:
        price = price_at(until)
        return None if price is None else energy * price
    total, slot = 0.0, floor_slot(since)
    while slot < until:
        part = min(until, slot + SLOT) - max(since, slot)
        price = price_at(slot)
        if price is None:
            return None
        total += price * (part / (until - since))
        slot += SLOT
    return energy * total


def is_idle(session: Session, now: datetime, limit: timedelta) -> bool:
    """Tell whether nothing has been charged for the time."""
    return now - session.end >= limit
