"""Chooses the quarters to charge in. No Home Assistant here: times are aware datetimes, slots are starts in UTC."""

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import UTC, datetime, time, timedelta, tzinfo
from enum import StrEnum
from math import ceil

from .prices import SLOT

# Charging is taken to be flat to this percentage and at half power after it, until sessions have taught otherwise.
SLOW_FROM = 95


class PlanState(StrEnum):
    """Why a ready-by plan is what it is."""

    PLANNED = "planned"
    WAITING_FOR_PRICES = "waiting_for_prices"
    NO_PRICES = "no_prices"
    REACHED = "reached"
    TOO_LATE = "too_late"


@dataclass(frozen=True)
class Window:
    """A daily window in local time. It may cross midnight, and equal ends mean the whole day."""

    start: time
    end: time

    def contains(self, moment: datetime, zone: tzinfo) -> bool:
        """Tell whether the moment is in the window."""
        local = moment.astimezone(zone).time()
        if self.start < self.end:
            return self.start <= local < self.end
        return local >= self.start or local < self.end


@dataclass(frozen=True)
class Plan:
    """The quarters to charge in, and whether they reach the target in time."""

    slots: tuple[datetime, ...]
    state: PlanState
    reachable: bool = True


def floor_slot(moment: datetime) -> datetime:
    """Return the start of the moment's quarter, in UTC."""
    moment = moment.astimezone(UTC)
    return moment.replace(minute=moment.minute // 15 * 15, second=0, microsecond=0)


def slots_between(start: datetime, end: datetime) -> list[datetime]:
    """Return the quarters from the one start is in to the last that ends by end."""
    slot, slots = floor_slot(start), []
    while slot + SLOT <= end:
        slots.append(slot)
        slot += SLOT
    return slots


def price_allows(price: float | None, limit: float, in_safe_window: bool) -> bool:
    """Tell whether the price-steered mode charges. Without a price only the safe window allows it."""
    return in_safe_window if price is None else price < limit


def cheapest(
    prices: Mapping[datetime, float],
    slots: Sequence[datetime],
    count: int,
    shortest_run: int = 1,
    running: int = 0,
    blocked: frozenset[datetime] = frozenset(),
) -> list[datetime]:
    """Return the cheapest of consecutive slots in runs of at least shortest_run, the earlier ones of equal price.

    running is how many quarters have been charged without a break right before the first slot, so that a run under way
    isn't cut short by planning again. Blocked slots are never taken. When they leave too few for count, as many as fit
    are returned, and a run that a blocked slot or the last slot cuts may then be shorter.
    """
    open_slots = [slot for slot in slots if slot not in blocked]
    count = min(count, len(open_slots))
    if count <= 0:
        return []
    shortest_run = min(shortest_run, count + running)
    if shortest_run > 1:
        return _cheapest_runs(prices, slots, count, shortest_run, running, blocked)
    return sorted(sorted(open_slots, key=lambda slot: (prices[slot], slot))[:count])


def _cheapest_runs(
    prices: Mapping[datetime, float], slots: Sequence[datetime], count: int, shortest_run: int, running: int, blocked: frozenset[datetime]
) -> list[datetime]:
    # Best cost by (quarters taken, length of the run the previous slot is in, up to shortest_run), with the slots chosen
    # as a linked list. Run length 0 is a slot not taken.
    best: dict[tuple[int, int], tuple[float, tuple | None]] = {(0, min(running, shortest_run)): (0.0, None)}
    for slot in slots:
        following: dict[tuple[int, int], tuple[float, tuple | None]] = {}
        for (taken, run), (cost, chain) in best.items():
            options = []
            if slot in blocked:
                options.append(((taken, 0), (cost, chain)))
            else:
                if taken < count:
                    options.append(((taken + 1, min(run + 1, shortest_run)), (cost + prices[slot], (slot, chain))))
                if run in (0, shortest_run):
                    options.append(((taken, 0), (cost, chain)))
            for key, value in options:
                if key not in following or value[0] < following[key][0] - 1e-9:
                    following[key] = value
        best = following
    # The most quarters, then a last run that isn't cut short by the end, then the cost. Without blocked slots count
    # always fits in whole runs.
    taken, run = min(best, key=lambda key: (-key[0], 0 < key[1] < shortest_run, best[key][0]))
    chain, chosen = best[taken, run][1], []
    while chain:
        slot, chain = chain
        chosen.append(slot)
    return chosen[::-1]


def without_prices(slots: Sequence[datetime], count: int, safe_window: Window | None, zone: tzinfo) -> list[datetime]:
    """Return quarters by the rule for missing prices: the safe window's latest first, then the latest of the rest."""
    count = max(0, min(count, len(slots)))
    safe = [slot for slot in slots if safe_window and safe_window.contains(slot, zone)]
    in_safe = set(safe)
    others = [slot for slot in slots if slot not in in_safe]
    by_preference = safe[::-1] + others[::-1]
    return sorted(by_preference[:count])


def plan_ready_by(
    now: datetime,
    ready_by: datetime,
    needed: timedelta,
    prices: Mapping[datetime, float],
    zone: tzinfo,
    *,
    expects_prices: bool,
    margin: timedelta = timedelta(0),
    shortest_run: int = 1,
    running: int = 0,
    safe_window: Window | None = None,
    hard_limit: float | None = None,
) -> Plan:
    """Plan the quarters that deliver the needed charging time by ready_by, aiming to finish earlier by the margin.

    While the prices don't reach the deadline the plan follows the rule for missing prices, which charges late enough to
    leave time for them to come. expects_prices tells waiting for a forecast apart from never having one. A quarter whose
    known price is at or above the hard limit is never planned, even when the target then can't be reached.
    """
    count = ceil(needed / SLOT)
    if count <= 0:
        return Plan((), PlanState.REACHED)
    slots = slots_between(now, ready_by - margin)
    if count > len(slots):
        slots = slots_between(now, ready_by)
    if not slots:
        return Plan((), PlanState.TOO_LATE, False)
    blocked = frozenset(slot for slot in slots if hard_limit is not None and slot in prices and prices[slot] >= hard_limit)
    if all(slot in prices for slot in slots):
        chosen = cheapest(prices, slots, count, shortest_run, running, blocked)
        return Plan(tuple(chosen), PlanState.PLANNED, len(chosen) >= count)
    open_slots = [slot for slot in slots if slot not in blocked]
    chosen = without_prices(open_slots, count, safe_window, zone)
    reachable = count <= len(open_slots)
    if not chosen:
        return Plan((), PlanState.NO_PRICES, False)
    if expects_prices and chosen[0] > floor_slot(now):
        return Plan(tuple(chosen), PlanState.WAITING_FOR_PRICES, reachable)
    return Plan(tuple(chosen), PlanState.NO_PRICES, reachable)


def needed_time(
    energy: float, power: float, capacity: float | None = None, soc: float | None = None, slow_extra: timedelta | None = None
) -> timedelta:
    """Return how long charging the energy (kWh) takes at the power (kW), the slow end included when the percentage is known.

    slow_extra is what the slow end has been learned to take beyond full power, for a charge from 95 to 100 %.
    """
    if energy <= 0:
        return timedelta(0)
    duration = timedelta(hours=energy / power)
    if capacity and soc is not None:
        end = min(100.0, soc + energy / capacity * 100)
        share = max(0.0, end - max(soc, SLOW_FROM)) / (100 - SLOW_FROM)
        if slow_extra is None:
            slow_extra = timedelta(hours=capacity * (100 - SLOW_FROM) / 100 / power)
        duration += slow_extra * share
    return duration
