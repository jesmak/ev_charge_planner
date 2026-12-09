"""The planner's rules, on made-up prices. A night's slots are named by their local time."""

from datetime import UTC, datetime, time, timedelta
from itertools import combinations
from random import Random
from zoneinfo import ZoneInfo

import pytest

from custom_components.ev_charge_planner.planner import (
    PlanState,
    Window,
    cheapest,
    needed_time,
    plan_ready_by,
    price_allows,
    slots_between,
    without_prices,
)
from custom_components.ev_charge_planner.prices import SLOT, read_prices

ZONE = ZoneInfo("Europe/Helsinki")


def at(hour: int, minute: int = 0, day: int = 10) -> datetime:
    return datetime(2026, 1, day, hour, minute, tzinfo=ZONE)


def names(slots) -> list[str]:
    return [slot.astimezone(ZONE).strftime("%H:%M") for slot in slots]


def priced(start: datetime, prices: list[float]) -> dict[datetime, float]:
    return {start.astimezone(UTC) + SLOT * n: price for n, price in enumerate(prices)}


def runs(slots) -> list[int]:
    lengths, previous = [], None
    for slot in slots:
        if previous and previous + SLOT == slot:
            lengths[-1] += 1
        else:
            lengths.append(1)
        previous = slot
    return lengths


def test_cheapest_takes_the_earlier_of_equal_prices():
    prices = priced(at(0), [3, 1, 1, 1, 2])
    assert names(cheapest(prices, list(prices), 2)) == ["00:15", "00:30"]


@pytest.mark.parametrize("seed", range(40))
def test_runs_are_the_cheapest_of_all_choices(seed):
    random = Random(seed)
    prices = priced(at(0), [random.randint(1, 20) for _ in range(11)])
    slots = list(prices)
    count, shortest = random.randint(2, 7), random.randint(2, 3)
    running = random.randint(0, 2)
    shortest_now = min(shortest, count + running)

    def allowed(choice):
        lengths = runs(choice)
        if choice[0] == slots[0]:
            lengths[0] += running
        elif 0 < running < shortest_now:
            return False
        return all(length >= shortest_now for length in lengths)

    best = min(sum(prices[s] for s in c) for c in combinations(slots, count) if allowed(c))
    chosen = cheapest(prices, slots, count, shortest, running)
    assert len(chosen) == count and allowed(chosen)
    assert sum(prices[s] for s in chosen) == best


def test_without_prices_fills_the_safe_window_from_its_end_then_the_latest():
    slots = slots_between(at(18), at(7, day=11))
    window = Window(time(22), time(22, 30))
    assert names(without_prices(slots, 3, window, ZONE)) == ["22:00", "22:15", "06:45"]
    assert names(without_prices(slots, 1, window, ZONE)) == ["22:15"]
    assert names(without_prices(slots, 2, Window(time(0), time(0)), ZONE)) == ["06:30", "06:45"]
    assert names(without_prices(slots, 2, None, ZONE)) == ["06:30", "06:45"]


def test_runs_of_equal_price_are_the_earlier_ones():
    prices = priced(at(0), [5, 1, 1, 1, 1, 5, 1, 1])
    assert names(cheapest(prices, list(prices), 2, 2)) == ["00:15", "00:30"]


def test_window_across_midnight():
    window = Window(time(22), time(7))
    assert [window.contains(at(h), ZONE) for h in (21, 22, 3, 7)] == [False, True, True, False]


def ready(now, prices, minutes=30, **options):
    options.setdefault("expects_prices", True)
    return plan_ready_by(now, at(7, day=11), timedelta(minutes=minutes), prices, ZONE, **options)


def test_ready_by_ignores_prices_after_the_deadline_and_the_margin():
    prices = priced(at(5, day=11), [9, 8, 7, 6, 5, 4, 3, 1, 0, 0])
    assert names(ready(at(5, day=11), prices).slots) == ["06:30", "06:45"]
    assert names(ready(at(5, day=11), prices, margin=timedelta(minutes=15)).slots) == ["06:15", "06:30"]


def test_the_margin_gives_way_when_the_time_is_short():
    prices = priced(at(6, 30, day=11), [5, 5])
    plan = ready(at(6, 30, day=11), prices, margin=timedelta(minutes=15))
    assert names(plan.slots) == ["06:30", "06:45"] and plan.reachable


def test_ready_by_never_plans_a_quarter_at_or_over_the_hard_limit():
    prices = priced(at(5, day=11), [1, 1, 30, 31, 2, 2, 2, 2])
    plan = ready(at(5, day=11), prices, minutes=60, hard_limit=30)
    assert names(plan.slots) == ["05:00", "05:15", "06:00", "06:15"] and plan.reachable


def test_ready_by_under_the_hard_limit_charges_what_it_can_and_says_it_falls_short():
    prices = priced(at(6, day=11), [40, 2, 40, 2])
    plan = ready(at(6, day=11), prices, minutes=60, hard_limit=30)
    assert names(plan.slots) == ["06:15", "06:45"] and not plan.reachable


def test_a_run_cut_by_the_hard_limit_may_be_shorter():
    prices = priced(at(0), [1, 1, 50, 3, 3, 3, 9])
    blocked = frozenset(slot for slot, price in prices.items() if price >= 30)
    assert names(cheapest(prices, list(prices), 5, shortest_run=3, blocked=blocked)) == ["00:00", "00:15", "00:45", "01:00", "01:15"]


def test_a_short_run_at_the_end_counts_when_the_hard_limit_leaves_too_few():
    prices = priced(at(0), [1, 1, 1, 50, 1, 1])
    blocked = frozenset(slot for slot, price in prices.items() if price >= 30)
    assert names(cheapest(prices, list(prices), 5, shortest_run=3, blocked=blocked)) == ["00:00", "00:15", "00:30", "01:00", "01:15"]


def test_without_a_hard_limit_the_last_run_is_never_short():
    prices = priced(at(0), [5, 5, 5, 9, 1, 1])
    # Three at 5 and two at 1 would cost less, but the two would be a short run.
    assert names(cheapest(prices, list(prices), 5, shortest_run=3)) == ["00:15", "00:30", "00:45", "01:00", "01:15"]


def test_a_missing_price_plan_skips_known_quarters_over_the_hard_limit():
    prices = priced(at(6, day=11), [40])
    plan = ready(at(6, day=11), prices, minutes=60, hard_limit=30, expects_prices=False)
    assert names(plan.slots) == ["06:15", "06:30", "06:45"] and not plan.reachable


def test_a_target_out_of_reach_charges_all_the_time_left():
    plan = ready(at(6, 30, day=11), priced(at(6, 30, day=11), [5, 5]), minutes=60)
    assert len(plan.slots) == 2 and not plan.reachable


def test_ready_by_waits_for_prices_and_starts_without_them_at_the_last_moment():
    known = priced(at(18), [1] * 24)
    assert ready(at(18), known).state is PlanState.WAITING_FOR_PRICES
    plan = ready(at(6, 30, day=11), {})
    assert plan.state is PlanState.NO_PRICES and names(plan.slots) == ["06:30", "06:45"]
    assert ready(at(18), {}, expects_prices=False).state is PlanState.NO_PRICES


def test_nothing_is_planned_for_a_reached_target():
    assert ready(at(18), {}, minutes=0).state is PlanState.REACHED


def test_a_passed_deadline_is_too_late_even_with_prices():
    prices = priced(at(5, day=11), [1] * 12)
    plan = ready(at(7, day=11), prices)
    assert plan.state is PlanState.TOO_LATE and not plan.slots and not plan.reachable


def test_a_plan_without_prices_waits_for_its_safe_window_and_then_charges_in_it():
    window = Window(time(22), time(23))
    waiting = ready(at(18), {}, safe_window=window)
    assert waiting.state is PlanState.WAITING_FOR_PRICES and names(waiting.slots) == ["22:30", "22:45"]
    started = ready(at(22, 35), {}, safe_window=window)
    assert started.state is PlanState.NO_PRICES and names(started.slots) == ["22:30", "22:45"]


def test_a_plan_keeps_the_shortest_run_and_the_run_under_way():
    prices = priced(at(5, day=11), [6, 9, 9, 1, 9, 9, 9, 2])
    assert names(ready(at(5, day=11), prices).slots) == ["05:45", "06:45"]
    assert names(ready(at(5, day=11), prices, shortest_run=2).slots) == ["05:30", "05:45"]
    assert names(ready(at(5, day=11), prices, shortest_run=2, running=1).slots) == ["05:00", "05:15"]


def test_a_plan_across_the_autumn_change_counts_the_repeated_hour():
    start, end = datetime(2026, 10, 25, 2, tzinfo=ZONE), datetime(2026, 10, 25, 5, tzinfo=ZONE)
    prices = priced(start, [9] * 8 + [1] * 2 + [9] * 6)
    plan = plan_ready_by(start, end, timedelta(minutes=30), prices, ZONE, expects_prices=True)
    assert len(slots_between(start, end)) == 16
    assert plan.state is PlanState.PLANNED and plan.slots[0] == datetime(2026, 10, 25, 2, tzinfo=UTC) - timedelta(hours=1)


def test_slots_skip_the_hour_the_spring_change_takes():
    slots = slots_between(datetime(2026, 3, 29, 2, tzinfo=ZONE), datetime(2026, 3, 29, 5, tzinfo=ZONE))
    assert names(slots)[3:5] == ["02:45", "04:00"] and len(slots) == 8


def test_price_steering():
    assert price_allows(4, 5, False) and not price_allows(5, 5, True)
    assert price_allows(None, 5, True) and not price_allows(None, 5, False)


def test_needed_time():
    assert needed_time(6, 3) == timedelta(hours=2)
    assert needed_time(0, 3) == timedelta(0)
    # 80 to 90 % never meets the slow end, 90 to 100 % meets all of it, and 97.5 to 100 % half.
    assert needed_time(2, 4, 20, 80) == timedelta(minutes=30)
    assert needed_time(2, 4, 20, 90) == timedelta(minutes=45)
    assert needed_time(0.5, 4, 20, 97.5) == timedelta(minutes=15)
    assert needed_time(2, 4, 20, 90, timedelta(minutes=20)) == timedelta(minutes=50)


def test_prices_of_both_formats():
    ours = {"prices_today": [{"time": "2026-01-10T00:00:00+02:00", "price": 1}, {"time": "2026-01-10T00:15:00+02:00", "price": 2}]}
    assert list(read_prices({**ours, "prices_tomorrow": []}).values()) == [1, 2]
    hourly = {"raw_today": [{"start": at(0), "value": 1}, {"start": at(1), "value": None}], "raw_tomorrow": [{"start": at(2), "value": 3}]}
    assert read_prices(hourly) == {**priced(at(0), [1] * 4), **priced(at(2), [3] * 4)}
    halves = [{"time": "2026-01-10T00:00:00+02:00", "price": 1}, {"time": "2026-01-10T00:30:00+02:00", "price": 2}]
    assert read_prices({"prices_today": halves}) == priced(at(0), [1, 1, 2, 2])
    assert read_prices({}) == {}
