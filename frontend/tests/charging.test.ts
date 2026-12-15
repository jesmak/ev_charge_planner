import { describe, expect, it } from "vitest";

import {
    SLOT_MS,
    between,
    daily,
    hourStart,
    nextTime,
    meanPrice,
    priceScale,
    recent,
    runs,
    sentence,
    slots,
    stepped,
} from "../src/charging";
import type { Said } from "../src/charging";
import type { Charger, Session } from "../src/types";

const slotsIn = (of: Charger, now: number) => slots(of, now, "UTC");

const at = (time: string) => Date.parse(`2026-06-01T${time}:00Z`);
const iso = (time: string) => new Date(at(time)).toISOString();

function charger(changes: Partial<Charger> = {}): Charger {
    return {
        name: "Car",
        entities: {},
        currency: "EUR",
        price_kind: "sensor",
        price_scale: 0.01,
        price_unit: "c/kWh",
        forecast: true,
        power: 0,
        capacity: null,
        counts_energy: true,
        programs: [],
        program: "",
        prices: [],
        planned: [],
        charged: [],
        session: null,
        last_session: null,
        ...changes,
    };
}

function session(start: string, energy: number, cost: number | null): Session {
    return { start, end: start, energy, cost, held: false, full: true };
}

describe("slots", () => {
    it("start at this hour and end where the prices do", () => {
        const list = slotsIn(
            charger({
                prices: [
                    [iso("09:45"), 1, null],
                    [iso("10:00"), 2, null],
                    [iso("12:45"), 3, null],
                ],
            }),
            at("10:20"),
        );
        expect(list[0]).toEqual({ start: at("10:00"), price: 2, planned: false, charged: false });
        expect(list[list.length - 1].start).toBe(at("12:45"));
    });

    it("reach back to the session's start, but not over 12 hours", () => {
        const open = (start: string) => ({ ...session(start, 1, null) });
        expect(slotsIn(charger({ session: open(iso("07:20")) }), at("10:20"))[0].start).toBe(at("07:15"));
        expect(slotsIn(charger({ session: open("2026-05-31T01:00:00Z") }), at("10:20"))[0].start).toBe(at("10:00") - 48 * SLOT_MS);
    });

    it("reach to the plan's end, and 12 hours when no coming prices are known", () => {
        const late = slotsIn(charger({ forecast: false, planned: ["2026-06-02T02:00:00Z"] }), at("10:20"));
        expect(late[late.length - 1].start).toBe(Date.parse("2026-06-02T02:00:00Z"));
        expect(slotsIn(charger({ forecast: false, prices: [[iso("10:15"), 5, null]] }), at("10:20"))).toHaveLength(48);
    });

    it("leave out what an earlier session charged and what the plan has behind it", () => {
        const list = slotsIn(
            charger({
                session: session(iso("08:00"), 1, null),
                charged: [iso("07:00"), iso("08:15")],
                planned: [iso("08:30"), iso("11:00")],
            }),
            at("10:20"),
        );
        expect(list.filter((slot) => slot.charged).map((slot) => slot.start)).toEqual([at("08:15")]);
        const sameHour = slotsIn(charger({ session: session(iso("10:32"), 1, null), charged: [iso("10:00"), iso("10:30")] }), at("10:50"));
        expect(sameHour.filter((slot) => slot.charged).map((slot) => slot.start)).toEqual([at("10:30")]);
        expect(list.filter((slot) => slot.planned).map((slot) => slot.start)).toEqual([at("11:00")]);
    });
});

describe("runs", () => {
    it("find the next pause, the next start and the finish", () => {
        const planned = [iso("10:15"), iso("10:30"), iso("12:00")];
        expect(runs(charger({ planned }), at("10:20"))).toEqual({ pause: at("10:45"), next: at("12:00"), finish: at("12:15") });
        expect(runs(charger({ planned }), at("09:00"))).toEqual({ next: at("10:15"), finish: at("12:15") });
        expect(runs(charger({ planned }), at("12:05"))).toEqual({ finish: at("12:15") });
        expect(runs(charger({ planned }), at("12:15"))).toEqual({});
    });
});

describe("sentence", () => {
    const say = (said: Partial<Said>, changes: Partial<Charger> = {}) =>
        sentence(
            { status: "charging", mode: "Night", ...said },
            charger(changes),
            at("10:20"),
            (key, values) => [key, ...Object.values(values ?? {})].join(" "),
            (time) => new Date(time).toISOString().slice(11, 16),
            (value, digits) => value.toFixed(digits),
        );

    it("tells the power and the next pause while charging", () => {
        const planned = [iso("10:15"), iso("12:00")];
        expect(say({}, { power: 3.52, planned })).toMatchObject({
            title: "status.charging",
            detail: "Sentence.power_pause 3.5 12:15 10:30",
            brief: { text: "sentence.finish 3.5 12:15", short: "12:15" },
        });
        expect(say({}, { power: 3.52 }).detail).toBe("Sentence.power 3.5");
        expect(say({}, { power: null, planned }).detail).toBe("Sentence.pause  12:15 10:30");
        expect(say({}, { power: null })).toMatchObject({ title: "status.charging", detail: undefined });
    });

    it("tells when it starts, or the limit when nothing is planned", () => {
        expect(say({ status: "price_too_high", limit: 8 }, { planned: [iso("12:00")] }).detail).toBe("Sentence.starts 12:00");
        expect(say({ status: "price_too_high", limit: 8 }).detail).toBe("Sentence.limit 8.00 c/kWh");
    });

    it("tells what the charger does by itself while off, and never that a target is out of reach", () => {
        expect(say({ status: "off", charger: "charging" }, { power: 3.42 }).detail).toBe("Charger.charging_power 3.4");
        expect(say({ status: "off", charger: "charging" }, { power: null }).detail).toBe("Charger.charging");
        expect(say({ status: "off", charger: "paused", reachable: false }).detail).toBe("Charger.paused");
    });

    it("has the start's moment alone for where the words don't fit, but not once the target is out of reach", () => {
        const planned = [iso("12:00")];
        const waiting = { status: "waiting_for_slot" };
        expect(say(waiting, { planned }).brief).toEqual({ text: "sentence.starts 12:00", short: "12:00" });
        expect(say({ ...waiting, status: "waiting_for_prices" }, { planned }).brief).toEqual({
            text: "sentence.latest 12:00",
            short: "12:00",
        });
        expect(say({ ...waiting, reachable: false }, { planned }).brief).toEqual({ text: "sentence.unreachable" });
        expect(say({ status: "full" }).brief).toBeUndefined();
    });

    it("names the target that was reached", () => {
        expect(say({ status: "target_reached", target: "80 %" }).detail).toBe("Sentence.target_reached 80 %");
        expect(say({ status: "target_reached" }).detail).toBeUndefined();
    });

    it("tells what is changed to when the car leaves, after what comes before it", () => {
        expect(say({ status: "blocked", leaving: "Night" })).toMatchObject({ detail: "Sentence.leaving Night", brief: undefined });
        const both = say({ status: "price_too_high", leaving: "Night" }, { planned: [iso("12:00")] });
        expect(both.detail).toBe("Sentence.starts 12:00, sentence.leaving Night");
        expect(both.brief?.text).toBe("sentence.starts 12:00");
        expect(say({ status: "blocked" }).detail).toBeUndefined();
    });

    it("warns of a target out of reach, but names the mode of a car not plugged in", () => {
        expect(say({ reachable: false }).detail).toBe("Sentence.unreachable");
        expect(say({ status: "not_plugged", reachable: false }).detail).toBe("Night");
        expect(say({ status: "home_not_plugged", reachable: false })).toMatchObject({ detail: "Night", blinks: true });
    });
});

describe("the history", () => {
    it("puts sessions on local days, over a clock change too", () => {
        // Helsinki's clocks went back on 25 October 2026.
        const sessions = [
            session("2026-10-23T22:30:00Z", 1, 0.1),
            session("2026-10-24T22:30:00Z", 2, 0.4),
            session("2026-10-25T21:30:00Z", 3, null),
            session("2026-10-25T22:30:00Z", 4, 0.4),
        ];
        const now = Date.parse("2026-10-26T10:00:00Z");
        const days = daily(sessions, 3, now, "Europe/Helsinki");
        expect(days.map((day) => day.energy)).toEqual([1, 5, 4]);
        // The day's energy without a price is left out of its mean.
        expect(days[1].price).toBeCloseTo(0.2);
        expect(days.map((day) => day.cost)).toEqual([0.1, 0.4, 0.4]);
        expect(days[1].sessions).toHaveLength(2);
        expect(new Date(days[2].start).toISOString().slice(0, 10)).toBe("2026-10-26");
        expect(recent(sessions, 2, now, "Europe/Helsinki")).toHaveLength(3);
    });

    it("has no mean price without prices", () => {
        expect(meanPrice([session("2026-10-25T21:30:00Z", 3, null)])).toBeUndefined();
    });
});

describe("a price's colour", () => {
    it("stays at the scale's end for a price beyond it", () => {
        expect(between(5, 10, 20)).toBe(0);
        expect(between(15, 10, 20)).toBe(0.5);
        expect(between(31, 10, 20)).toBe(1);
        expect(between(5, 5, 5)).toBe(0);
    });
});

describe("stepped", () => {
    it("goes to the step's next multiple, within the limits", () => {
        expect(stepped(8.6, 0.5, 1, 0, 100)).toBe(9);
        expect(stepped(8.6, 0.5, -1, 0, 100)).toBe(8.5);
        expect(stepped(0.07, 0.01, 1, 0, 1)).toBe(0.08);
        expect(stepped(0.3, 0.1, -1, 0, 1)).toBe(0.2);
        expect(stepped(98, 5, 1, 0, 100)).toBe(100);
        expect(stepped(100, 5, 1, 0, 100)).toBe(100);
    });
});

describe("the zone's clock", () => {
    it("starts its hours where the zone does", () => {
        expect(hourStart(at("10:20"), "UTC")).toBe(at("10:00"));
        // 15.50 in India.
        expect(hourStart(at("10:20"), "Asia/Kolkata")).toBe(at("09:30"));
        expect(slots(charger(), at("10:20"), "Asia/Kolkata")[0].start).toBe(at("09:30"));
    });

    it("finds the next time, today or tomorrow", () => {
        expect(nextTime("12:30:00", at("10:20"), "UTC")).toBe(at("12:30"));
        expect(nextTime("10:20:00", at("10:20"), "UTC")).toBe(at("10:20"));
        expect(nextTime("07:00:00", at("10:20"), "UTC")).toBe(at("07:00") + 24 * 3_600_000);
        expect(nextTime("07:00:00", at("10:20"), "Asia/Kolkata")).toBe(Date.parse("2026-06-02T01:30:00Z"));
        expect(nextTime("unavailable", at("10:20"), "UTC")).toBeUndefined();
    });

    it("finds it over a clock change", () => {
        const night = (day: string) => Date.parse(`${day}T20:00:00Z`);
        expect(nextTime("07:00:00", night("2026-10-24"), "Europe/Helsinki")).toBe(Date.parse("2026-10-25T05:00:00Z"));
        expect(nextTime("07:00:00", night("2026-03-28"), "Europe/Helsinki")).toBe(Date.parse("2026-03-29T04:00:00Z"));
    });
});

describe("the price scale", () => {
    it("has three or four steps, under zero too", () => {
        expect(priceScale(33, 0)).toEqual({ step: 10, above: 4, below: 0 });
        expect(priceScale(41, 0)).toEqual({ step: 20, above: 3, below: 0 });
        expect(priceScale(9, 0)).toEqual({ step: 2.5, above: 4, below: 0 });
        expect(priceScale(30, 1)).toEqual({ step: 10, above: 3, below: 1 });
        expect(priceScale(36, 1)).toEqual({ step: 20, above: 2, below: 1 });
        expect(priceScale(0, 0)).toEqual({ step: 0, above: 0, below: 0 });
        for (let high = 0.013; high < 1000; high *= 1.07) {
            for (const low of [0, high / 50, high / 3, high]) {
                const { step, above, below } = priceScale(high, low);
                expect([3, 4]).toContain(above + below);
                expect(step * above).toBeGreaterThanOrEqual(high * 0.999);
                expect(step * below).toBeGreaterThanOrEqual(low * 0.999);
            }
        }
    });
});
