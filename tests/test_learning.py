"""Learning and the estimated state of charge, on made-up sessions."""

from datetime import UTC, datetime, timedelta

from custom_components.ev_charging_programs.learning import Lesson, SocEstimate, learn, learned_power, learned_slow_extra

START = datetime(2026, 1, 10, 18, tzinfo=UTC)


def session(*parts: tuple[float, float]) -> list[tuple[datetime, float]]:
    """Build samples from (minutes, kW) parts."""
    samples, moment = [], START
    for minutes, power in parts:
        samples.append((moment, power))
        moment += timedelta(minutes=minutes)
    return [*samples, (moment, 0)]


def test_steady_power_leaves_out_pauses_and_the_slow_end():
    lesson = learn(session((60, 4), (120, 0), (60, 4.1), (20, 2), (300, 0.05)), reached_full=True)
    assert round(lesson.power, 2) == 4.05
    assert lesson.slow_extra == timedelta(minutes=20) * (1 - 2 / lesson.power)


def test_a_spike_does_not_become_the_usual_power():
    assert round(learn(session((1, 9), (60, 4)), reached_full=False).power, 1) == 4.1


def test_a_long_trickle_after_full_teaches_nothing():
    assert learn(session((60, 4), (600, 0.05)), reached_full=True) == Lesson(4, timedelta(0))
    assert learn(session((60, 4), (20, 2), (300, 0.3)), reached_full=True) == Lesson(4, timedelta(minutes=10))


def test_a_session_that_stops_short_teaches_no_slow_end():
    assert learn(session((60, 4), (10, 2)), reached_full=False) == Lesson(4)


def test_too_little_steady_charging_teaches_nothing():
    assert learn(session((29, 4)), reached_full=True) is None
    assert learn(session((60, 0)), reached_full=True) is None


def test_the_latest_sessions_count():
    lessons = [Lesson(9, timedelta(minutes=10)), *[Lesson(power) for power in (3, 4, 3, 4, 3)]]
    assert learned_power(lessons) == 3
    assert learned_slow_extra(lessons) == timedelta(minutes=10)
    assert learned_power([]) is None and learned_slow_extra([]) is None


def test_the_latest_five_slow_ends_count():
    lessons = [Lesson(4, timedelta(minutes=minutes)) for minutes in (60, 60, 60, 10, 20, 30, 40, 50)]
    assert learned_slow_extra(lessons) == timedelta(minutes=30)
    assert learned_slow_extra(lessons[3:7]) == timedelta(minutes=25)


def estimate(has_full_state=True) -> SocEstimate:
    return SocEstimate(20, START + timedelta(minutes=15), 30, has_full_state)


def test_readings_settle_after_plug_in_and_only_rise_later():
    soc = estimate()
    soc.add_reading(START + timedelta(minutes=10), 20)
    assert soc.soc == 20
    soc.add_energy(4)
    assert soc.soc == 40
    soc.add_reading(START + timedelta(hours=2), 0)
    assert soc.soc == 40
    soc.add_reading(START + timedelta(hours=2), 43)
    assert soc.soc == 43


def test_an_estimate_survives_a_restart():
    soc = estimate()
    soc.add_energy(1)
    restored = SocEstimate.restore(20, True, soc.as_dict())
    restored.add_reading(START + timedelta(hours=1), 0)
    assert restored.soc == 35


def test_the_cars_own_100_settles_it_for_good():
    soc = estimate()
    soc.add_reading(START + timedelta(minutes=10), 100)
    soc.add_reading(START + timedelta(minutes=12), 20)
    assert soc.soc == 20
    soc.add_energy(50)
    soc.add_reading(START + timedelta(hours=2), 100)
    soc.add_reading(START + timedelta(hours=3), 0)
    soc.set_full(False)
    assert SocEstimate.restore(20, True, soc.as_dict()).soc == 100


def test_counting_alone_never_says_full_where_the_charger_can():
    soc = estimate()
    soc.add_energy(50)
    assert soc.soc == 99
    soc.set_full(True)
    assert soc.soc == 100
    without = estimate(has_full_state=False)
    without.add_energy(50)
    assert without.soc == 100
