import { afterEach, describe, expect, it, vi } from "vitest";

import "../src/ev-charge-card";
import type { EvChargeCard } from "../src/ev-charge-card";
import type { HassEntity } from "../src/hass";
import type { Charger, EvChargeCardConfig, Session } from "../src/types";

const session: Session = { start: new Date().toISOString(), end: new Date().toISOString(), energy: 5, cost: 0.5, held: false, full: true };

const base: Charger = {
    name: "Car",
    entities: {
        mode: "select.mode",
        schedule: "select.schedule",
        target: "select.target",
        after_scheduled: "select.after",
        limit: "number.limit",
        target_percent: "number.percent",
        target_time: "number.time",
        ready_by: "time.ready",
        status: "sensor.status",
    },
    currency: "EUR",
    price_kind: "sensor",
    price_scale: 0.01,
    price_unit: "c/kWh",
    forecast: false,
    power: 0,
    capacity: 12,
    counts_energy: true,
    prices: [],
    planned: [],
    charged: [],
    session: null,
    last_session: session,
};

// 30 for five hours, then 70.
const started = Date.now() / 1000 - 10 * 3600;
const history = {
    "sensor.fuel": [
        { s: "30", lu: started },
        { s: "70", lu: started + 5 * 3600 },
    ],
    "sensor.door": [{ s: "open", lu: started }],
};

async function mount(config: Partial<EvChargeCardConfig> = {}, states: Record<string, string> = {}, changes: Partial<Charger> = {}) {
    const all: Record<string, string> = {
        "select.mode": "price",
        "select.schedule": "ready_by",
        "select.target": "percent",
        "select.after": "stay",
        "number.limit": "8.5",
        "number.percent": "80",
        "number.time": "2",
        "time.ready": "07:00:00",
        "sensor.status": "price_too_high",
        ...states,
    };
    const attributes: Record<string, Record<string, unknown>> = {
        "select.mode": { options: ["price", "always", "blocked", "scheduled"] },
        "select.after": { options: ["stay", "price"] },
        "number.limit": { min: -1000, max: 1000 },
        "sensor.status": { state_of_charge: 40, planned_energy: 3, targets: { percent: "learning", time: "ok" } },
    };
    const entities = Object.fromEntries(
        Object.entries(all).map(([id, state]): [string, HassEntity] => [id, { entity_id: id, state, attributes: attributes[id] ?? {} }]),
    );
    const callWS = vi.fn((message: Record<string, unknown>): Promise<unknown> =>
        Promise.resolve(
            message.type === "history/history_during_period"
                ? history
                : String(message.type).endsWith("sessions")
                  ? [session]
                  : { ...base, ...changes },
        ),
    );
    const callService = vi.fn(() => Promise.resolve());
    const card = document.createElement("ev-charge-card");
    card.setConfig({ type: "custom:ev-charge-card", charger: "entry", ...config });
    card.hass = { states: entities, callWS: callWS as never, callService, language: "en" };
    document.body.append(card);
    await vi.waitFor(() => expect(card.renderRoot.querySelector(".look-header, .look-line, .message")).not.toBeNull());
    await card.updateComplete;
    return { card, callWS, callService };
}

const find = (card: EvChargeCard, selector: string) => card.renderRoot.querySelector<HTMLElement>(selector);

/** The schedule's price limit. */
const limited = { schedule_limit: "number.cap", schedule_limit_on: "switch.cap" };

async function openSettings(card: EvChargeCard) {
    find(card, ".setting .gear")!.click();
    await card.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe("the configuration", () => {
    it("refuses what it doesn't know", () => {
        const card = document.createElement("ev-charge-card");
        const set = (config: Record<string, unknown>) => () => card.setConfig({ type: "custom:ev-charge-card", ...config } as never);
        expect(set({ chart: "pie" })).toThrow("chart");
        expect(set({ layout: "compact" })).toThrow("layout");
        expect(set({ chart_rows: 5 })).toThrow("chart_rows");
        expect(set({ rows: 2 })).toThrow(/at least \d+, height at least \d{3},/);
        expect(set({ history: "off" })).toThrow();
        expect(set({ history_days: 0 })).toThrow();
        expect(set({ car_entities: "sensor.range" })).toThrow();
        expect(set({ car_entities: [{ entity: "sensor.range", chart_hours: 101 }] })).toThrow();
        expect(set({ car_entities: [{ entity: "sensor.range", chart_hours: "5" }] })).toThrow();
        expect(
            set({ layout: "line", chart: "timeline", chart_rows: null, history: "card", history_days: 60, car_entities: [] }),
        ).not.toThrow();
    });

    it("asks for the charger when it has none", async () => {
        const { card, callWS } = await mount({ charger: undefined });
        expect(find(card, ".message")?.textContent).toContain("Choose the charger");
        expect(callWS).not.toHaveBeenCalled();
    });

    it("hides the parts switched off", async () => {
        const { card } = await mount({ show_chart: false, show_modes: false, show_session: false, show_history: false });
        for (const part of [".quarters", ".look-legend", ".modes", ".tiles", '.buttons [aria-label="History"]']) {
            expect(find(card, part)).toBeNull();
        }
        expect(find(card, ".look-header")).not.toBeNull();
    });
});

describe("the card", () => {
    it("shows the battery in place of the progress line, in both charts, when it is known", async () => {
        const open = { ...session, cost: null };
        for (const chart of ["prices", "timeline"] as const) {
            const charging = { "sensor.status": "charging" };
            const shown = (await mount({ chart }, charging, { session: open })).card;
            expect(find(shown, ".battery")).not.toBeNull();
            expect(find(shown, ".progress")).toBeNull();
            const hidden = (await mount({ chart, show_battery: false }, charging, { session: open })).card;
            expect(find(hidden, ".battery")).toBeNull();
            expect(find(hidden, ".progress div")!.style.width).toBe("62.5%");
        }
    });

    it("keeps its height whatever the charging does", async () => {
        const height = async (states: Record<string, string>, changes: Partial<Charger> = {}) =>
            find((await mount({ history: "button" }, states, { forecast: true, ...changes })).card, "ha-card")!.style.height;
        const idle = await height({});
        expect(idle).toBe("504px");
        expect(await height({ "sensor.status": "charging" }, { session })).toBe(idle);
        expect(await height({ "select.mode": "blocked", "sensor.status": "blocked" })).toBe(idle);
        expect(await height({ "sensor.status": "unavailable" })).toBe(idle);
    });

    it("tells the limits in the legend as numbers, and the charging only when some is planned", async () => {
        const quarter = 15 * 60_000;
        const planned = [new Date((Math.floor(Date.now() / quarter) + 2) * quarter).toISOString()];
        const charted = (await mount({}, {}, { planned, forecast: true })).card;
        const legend = (card: EvChargeCard) =>
            [...card.renderRoot.querySelectorAll(".look-legend > span")].map((entry) => entry.textContent);
        expect(legend(charted)).toEqual(["Charges", "8.5 c/kWh"]);
        expect(legend((await mount({}, {}, { forecast: true })).card)).toEqual(["8.5 c/kWh"]);
        // The timeline's legend keeps its line, as its height is the card's.
        const strip = (await mount()).card;
        expect(find(strip, ".strip-legend")?.textContent?.trim()).toBe("");
        const empty = (await mount({}, { "select.mode": "blocked" }, { forecast: true })).card;
        expect(find(empty, ".quarters")).not.toBeNull();
        expect(find(empty, ".look-legend")).toBeNull();
    });

    it("draws the mode's own limit, and reddens the bars at it and over", async () => {
        const quarter = 15 * 60_000;
        const from = Math.floor(Date.now() / quarter) * quarter;
        const prices = [5, 8.5, 20, 30, 40].map((price, index): [string, number] => [
            new Date(from + index * quarter).toISOString(),
            price,
        ]);
        const entities = { ...base.entities, ...limited };
        const drawn = async (states: Record<string, string>) => {
            const all = { "number.cap": "30", "switch.cap": "on", ...states };
            const { card } = await mount({}, all, { forecast: true, prices, entities });
            return [
                [...card.renderRoot.querySelectorAll("line.limit")].map((line) => line.getAttribute("class")),
                card.renderRoot.querySelectorAll(".slot.over").length,
            ];
        };
        expect(await drawn({})).toEqual([["limit"], 4]);
        expect(await drawn({ "select.mode": "scheduled" })).toEqual([["limit"], 2]);
        expect(await drawn({ "select.mode": "scheduled", "switch.cap": "off" })).toEqual([[], 0]);
        expect(await drawn({ "select.mode": "always" })).toEqual([[], 0]);
    });

    const quarterPrices = (...prices: number[]): [string, number][] => {
        const start = Math.floor(Date.now() / 3_600_000) * 3_600_000;
        return prices.map((price, index) => [new Date(start + index * 900_000).toISOString(), price]);
    };
    const numbers = (card: EvChargeCard) =>
        [...card.renderRoot.querySelectorAll(".curve .numbers span")].map((number) => number.textContent?.trim());

    it("has the scale's numbers without zero, the unit on the first and the same decimals on all", async () => {
        const { card } = await mount({}, {}, { forecast: true, prices: quarterPrices(9, 4, 2, 1) });
        expect(numbers(card)).toEqual(["10.0 c/kWh", "7.5", "5.0", "2.5"]);
        // The measuring has them all, with the unit.
        expect(find(card, ".numbers [data-room]")!.dataset.room).toBe("10.0 c/kWh\n7.5 c/kWh\n5.0 c/kWh\n2.5 c/kWh");
    });

    it("has the scale's steps under zero, still without zero", async () => {
        const { card } = await mount({}, {}, { forecast: true, prices: quarterPrices(30, -1) });
        expect(numbers(card)).toEqual(["30 c/kWh", "20", "10", "-10"]);
    });

    it("leaves room for the legend over the bars and the limit, which without a legend end at the scale's top", async () => {
        const mocks = [
            vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(18),
            vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(120),
            vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300),
            vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300),
        ];
        const limit = (card: EvChargeCard) => Number(find(card, "line.limit")?.getAttribute("y1"));
        try {
            const states = { "number.limit": "10" };
            const changes = { forecast: true, prices: quarterPrices(9, 4) };
            const { card } = await mount({}, states, changes);
            // The legend takes 18 and its two gaps of 3 of the 120.
            await vi.waitFor(() => expect(limit(card)).toBeCloseTo(20));
            // A legend higher than 30 % of the chart is over the bars instead.
            mocks[0].mockReturnValue(80);
            const high = (await mount({}, states, changes)).card;
            await vi.waitFor(() => expect(limit(high)).toBeCloseTo(30));
            expect(limit((await mount({ show_legend: false }, states, changes)).card)).toBeCloseTo(0);
        } finally {
            mocks.forEach((mock) => mock.mockRestore());
        }
    });

    const tiles = (card: EvChargeCard) => [...card.renderRoot.querySelectorAll<HTMLElement>(".tile")];

    it("names the car's figures as they are given, and keeps the place of one that is gone", async () => {
        const car_entities = [
            "sensor.range",
            { entity: "sensor.fuel", name: "Petrol" },
            { entity: "" },
            { entity: "sensor.gone", name: "Gone" },
        ];
        const { card } = await mount({ car_entities, show_session: false }, { "sensor.range": "40", "sensor.fuel": "70" });
        expect(tiles(card).map((tile) => [...tile.querySelectorAll("span, b")].map((part) => part.textContent))).toEqual([
            ["sensor.range", "40"],
            ["Petrol", "70"],
            ["Gone", "–"],
        ]);
        expect(tiles(card).map((tile) => tile.localName)).toEqual(["button", "button", "div"]);
    });

    it("draws a figure's chart, and shows what it was at where the pointer is", async () => {
        const car_entities = ["sensor.range", { entity: "sensor.fuel", chart_hours: 10 }, { entity: "sensor.door", chart_hours: 10 }];
        const states = { "sensor.range": "40", "sensor.fuel": "70", "sensor.door": "open" };
        const { card, callWS } = await mount({ car_entities, show_session: false }, states);
        const asked = callWS.mock.calls.filter(([message]) => message.type === "history/history_during_period");
        expect(asked.map(([message]) => message.entity_ids)).toEqual([["sensor.fuel", "sensor.door"]]);
        await vi.waitFor(() => expect(find(card, ".mini .trend")).not.toBeNull());
        expect(tiles(card).map((tile) => tile.querySelector(".mini") !== null)).toEqual([false, true, true]);
        // A text has no line, but its chart holds its place.
        expect(tiles(card)[2].querySelector(".trend")).toBeNull();
        const chart = tiles(card)[1].querySelector<HTMLElement>(".mini")!;
        chart.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
        chart.dispatchEvent(new PointerEvent("pointermove", { clientX: 20, pointerType: "mouse" }));
        await card.updateComplete;
        expect(find(card, ".tiles .look-tip span")?.textContent).toBe("30");
        expect(tiles(card)[1].querySelector("b")!.textContent).toBe("70");
        chart.dispatchEvent(new PointerEvent("pointerleave"));
        await card.updateComplete;
        expect(find(card, ".tiles .look-tip")).toBeNull();
    });

    it("opens a figure's own entity, but not at a touch on its chart, which shows a value", async () => {
        const { card } = await mount({ car_entities: [{ entity: "sensor.fuel", chart_hours: 10 }] }, { "sensor.fuel": "70" });
        const opened: string[] = [];
        card.addEventListener("hass-action", (event) => {
            const { config, action } = (event as CustomEvent<{ config: { entity: string }; action: string }>).detail;
            opened.push(`${action} ${config.entity}`);
        });
        const chart = find(card, ".mini")!;
        chart.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
        const press = (target: HTMLElement, pointerType: string) => {
            target.dispatchEvent(new PointerEvent("pointerdown", { pointerType, bubbles: true, composed: true }));
            target.dispatchEvent(new PointerEvent("pointerup", { pointerType, bubbles: true, composed: true }));
            target.click();
        };
        press(chart, "touch");
        await card.updateComplete;
        expect(opened).toEqual([]);
        expect(find(card, ".tiles .look-tip")).not.toBeNull();
        press(chart, "mouse");
        press(find(card, ".tile-text")!, "touch");
        await card.updateComplete;
        expect(opened).toEqual(["tap sensor.fuel", "tap sensor.fuel"]);
        // A touch elsewhere closes the popup.
        expect(find(card, ".tiles .look-tip")).toBeNull();
    });

    it("keeps the states that come while the history is read", async () => {
        const { card, callWS } = await mount({}, { "sensor.fuel": "70" });
        let answer: (rows: unknown) => void = () => undefined;
        callWS.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
        card.setConfig({ type: "custom:ev-charge-card", charger: "entry", car_entities: [{ entity: "sensor.fuel", chart_hours: 10 }] });
        await card.updateComplete;
        const asked = answer;
        await new Promise((resolve) => setTimeout(resolve, 5));
        const fuel = { ...card.hass!.states["sensor.fuel"]!, state: "50" };
        card.hass = { ...card.hass!, states: { ...card.hass!.states, "sensor.fuel": fuel } };
        await card.updateComplete;
        asked({ "sensor.fuel": [{ s: "70", lu: started }] });
        await vi.waitFor(() => expect(find(card, ".mini .trend")?.getAttribute("d")).toMatch(/^M0 8H.*V92/));
    });

    it("keeps its lines when the history can't be read, and reads it again in a minute", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
        try {
            const { card, callWS } = await mount({ car_entities: [{ entity: "sensor.fuel", chart_hours: 10 }] }, { "sensor.fuel": "70" });
            await vi.waitFor(() => expect(find(card, ".mini .trend")).not.toBeNull());
            const reads = () => callWS.mock.calls.filter(([message]) => message.type === "history/history_during_period").length;
            const working = callWS.getMockImplementation()!;
            callWS.mockImplementation((message) =>
                message.type === "history/history_during_period" ? Promise.reject(new Error()) : working(message),
            );
            vi.advanceTimersByTime(660_000);
            const before = reads();
            await new Promise((resolve) => setTimeout(resolve));
            vi.advanceTimersByTime(60_000);
            expect(before).toBe(2);
            expect(reads()).toBe(3);
            await card.updateComplete;
            expect(find(card, ".mini .trend")).not.toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });

    it("sets each mode's price limit in its settings, the schedule's only when it has one", async () => {
        const steppers = async (states: Record<string, string>) => {
            const { card, callService } = await mount(
                {},
                { "number.cap": "30", ...states },
                { entities: { ...base.entities, ...limited } },
            );
            await openSettings(card);
            const rows = [...card.renderRoot.querySelectorAll("dialog .stepper b")].map((value) => value.textContent?.trim());
            const on = [...card.renderRoot.querySelectorAll<HTMLElement>("dialog .segment")].find((segment) => segment.title === "On");
            on?.click();
            return [rows, callService.mock.calls];
        };
        expect(await steppers({})).toEqual([["8.5 c/kWh"], []]);
        expect((await steppers({ "select.mode": "scheduled", "switch.cap": "on" }))[0]).toContain("30 c/kWh");
        const [rows, calls] = await steppers({ "select.mode": "scheduled", "switch.cap": "off" });
        expect(rows).not.toContain("30 c/kWh");
        expect(calls).toEqual([["switch", "turn_on", {}, { entity_id: "switch.cap" }]]);
    });

    it("opens its dialogs over itself", async () => {
        const { card } = await mount();
        find(card, "ha-card")!.getBoundingClientRect = () => ({ left: 200, top: 100, bottom: 600, width: 400 }) as DOMRect;
        await openSettings(card);
        const { left, top, width } = find(card, "dialog")!.style;
        expect([left, top, width]).toEqual(["200px", "100px", "400px"]);
    });

    it("shows the schedule's settings before taking it into use, and keeps the mode when closed", async () => {
        const { card, callService } = await mount();
        const scheduled = () => [...card.renderRoot.querySelectorAll<HTMLElement>(".modes button")].find((b) => b.title === "Scheduled")!;
        scheduled().click();
        await card.updateComplete;
        expect(find(card, "dialog .look-title")?.textContent).toBe("Scheduled");
        expect(callService).not.toHaveBeenCalled();
        find(card, '[aria-label="Close"]')!.click();
        await card.updateComplete;
        expect(callService).not.toHaveBeenCalled();
        scheduled().click();
        await card.updateComplete;
        find(card, ".take")!.click();
        expect(callService.mock.calls).toEqual([["select", "select_option", { option: "scheduled" }, { entity_id: "select.mode" }]]);
    });

    it("offers no modes or settings and draws no limit while control is off", async () => {
        const changes = { entities: { ...base.entities, enabled: "switch.enabled" }, forecast: true, prices: quarterPrices(9, 4) };
        const on = await mount({}, { "switch.enabled": "on" }, changes);
        expect(find(on.card, "line.limit")).not.toBeNull();
        expect(find(on.card, ".setting .gear")).not.toBeNull();
        const { card, callService } = await mount({}, { "switch.enabled": "off", "sensor.status": "off" }, changes);
        expect(find(card, "line.limit")).toBeNull();
        expect(find(card, ".setting .gear")).toBeNull();
        const modes = [...card.renderRoot.querySelectorAll<HTMLButtonElement>(".modes button")];
        expect(modes.map((button) => button.disabled)).toEqual([true, true, true, true]);
        modes[1].click();
        expect(callService).not.toHaveBeenCalled();
    });

    it("chooses a mode, but not the one it has", async () => {
        const { card, callService } = await mount();
        const buttons = card.renderRoot.querySelectorAll<HTMLElement>(".modes button");
        buttons[0].click();
        buttons[1].click();
        expect(callService.mock.calls).toEqual([["select", "select_option", { option: "always" }, { entity_id: "select.mode" }]]);
    });

    it("steps from the number just chosen, before its entity has it", async () => {
        const { card, callService } = await mount();
        await openSettings(card);
        const plus = () => card.renderRoot.querySelectorAll<HTMLElement>(".stepper button")[1];
        plus().click();
        await card.updateComplete;
        plus().click();
        expect(callService.mock.calls.map((call) => (call as unknown[])[2])).toEqual([{ value: 9 }, { value: 9.5 }]);
    });

    it("greys out a target that waits for a charge and says why", async () => {
        const { card } = await mount({}, { "select.mode": "scheduled" });
        await openSettings(card);
        expect(find(card, 'option[value="percent"]')?.hasAttribute("disabled")).toBe(true);
        expect(find(card, 'option[value="time"]')?.hasAttribute("disabled")).toBe(false);
        expect(find(card, ".note")?.textContent).toContain("one charge needed");
    });

    it("explains the mode as it is set", async () => {
        const said = async (states: Record<string, string>, changes: Partial<Charger> = {}) =>
            find((await mount({}, states, changes)).card, ".setting span")?.title;
        expect(await said({})).toBe("The car charges when the price of electricity is under 8.5 c/kWh.");
        expect(await said({ "select.mode": "always" })).toBe("Charging is always on, whatever the price of electricity.");
        const ready = { "select.mode": "scheduled", "select.target": "time" };
        expect(await said({ ...ready, "select.after": "price" }, { forecast: true })).toBe(
            "The car is charged at the cheapest times for 2 h in all, so that charging is done by 7:00 AM, after which the mode changes to By price.",
        );
        expect(await said({ ...ready, "select.target": "percent" })).toBe(
            "The car is charged so that the battery level is 80 % by 7:00 AM.",
        );
    });

    it("says the mode in a few words", async () => {
        const said = async (states: Record<string, string>, cap = false) => {
            const entities = {
                ...base.entities,
                ...(cap ? limited : {}),
                after_always: "select.always",
            };
            const all = { "number.cap": "30", "switch.cap": "on", "select.always": "stay", ...states };
            return find((await mount({}, all, { entities })).card, ".setting span")?.textContent;
        };
        expect(await said({})).toBe("Under 8.5 c/kWh");
        expect(await said({ "select.mode": "always" })).toBe("Whatever the price");
        expect(await said({ "select.mode": "always", "select.always": "price" }, true)).toBe("Whatever the price, until the car leaves");
        expect(await said({ "select.mode": "blocked" })).toBe("Until further notice");
        expect(await said({ "select.mode": "scheduled" }, true)).toBe("80 % by 7:00 AM, under 30 c/kWh");
    });

    it("has no settings to open in a mode without any", async () => {
        const { card } = await mount({}, { "select.mode": "always" });
        expect(find(card, ".gear")).toBeNull();
    });

    it("keeps the plan's line when a mode plans nothing", async () => {
        const line = async (status: string) => {
            const { card } = await mount();
            const states = { ...card.hass!.states };
            states["sensor.status"] = { entity_id: "sensor.status", state: status, attributes: { charging_power: 3.5 } };
            card.hass = { ...card.hass!, states };
            await card.updateComplete;
            return find(card, ".plan-line b")?.textContent;
        };
        expect(await line("blocked")).toBe("–");
        expect(await line("not_plugged")).toBe("–");
    });

    it("says that the scheduled mode stays", async () => {
        const { card } = await mount({}, { "select.mode": "scheduled" });
        await openSettings(card);
        expect(find(card, 'option[value="stay"]')?.textContent?.trim()).toBe("Stays scheduled");
    });

    it("shows no price anywhere without one", async () => {
        const last = { ...session, cost: null };
        const { card } = await mount({ history: "card" }, {}, { price_kind: "none", price_unit: null, last_session: last });
        await vi.waitFor(() => expect(find(card, ".day")).not.toBeNull());
        expect(find(card, "ha-card")?.textContent).not.toMatch(/€|price:|Average price|Cost|cost/);
    });

    it("reads the sessions only where the history is", async () => {
        const types = (callWS: { mock: { calls: Record<string, unknown>[][] } }) => callWS.mock.calls.map(([message]) => message.type);
        expect(types((await mount({ history: "button" })).callWS)).toEqual(["ev_charge_planner/charger"]);
        expect(types((await mount({ history: "card", show_history: false })).callWS)).toEqual(["ev_charge_planner/charger"]);
        const { callWS } = await mount({ history: "card" });
        expect(new Set(types(callWS))).toEqual(new Set(["ev_charge_planner/charger", "ev_charge_planner/sessions"]));
    });

    it("says when the charger is gone", async () => {
        const card = document.createElement("ev-charge-card");
        card.setConfig({ type: "custom:ev-charge-card", charger: "gone" });
        card.hass = { states: {}, language: "en", callWS: () => Promise.reject({ code: "not_found" }) };
        document.body.append(card);
        await vi.waitFor(() => expect(find(card, ".message")?.textContent).toContain("was not found"));
    });
});

describe("the history", () => {
    it("shows the pointed day's figures, until a tap elsewhere", async () => {
        const { card } = await mount({ history: "card", history_days: 7 });
        await vi.waitFor(() => expect(find(card, ".days-plot")).not.toBeNull());
        const bars = find(card, ".days-plot")!;
        bars.getBoundingClientRect = () => ({ left: 0, width: 80 }) as DOMRect;
        bars.dispatchEvent(new PointerEvent("pointerdown", { clientX: 72, bubbles: true, composed: true }));
        await card.updateComplete;
        const figures = [...card.renderRoot.querySelectorAll(".day-chart .look-tip span b")].map((figure) => figure.textContent);
        expect(figures).toEqual(["5.0 kWh", "€0.50", "10.0 c/kWh"]);
        document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
        await card.updateComplete;
        expect(find(card, ".look-tip")).toBeNull();
    });

    it("opens a day to its charges", async () => {
        const { card } = await mount({ history: "card" });
        await vi.waitFor(() => expect(find(card, ".day")).not.toBeNull());
        expect(find(card, ".fold")?.hasAttribute("inert")).toBe(true);
        find(card, ".day button")!.click();
        await card.updateComplete;
        expect(find(card, ".fold")?.hasAttribute("inert")).toBe(false);
        expect(card.renderRoot.querySelectorAll(".charge")).toHaveLength(1);
    });

    it("says in its dialog that it is being read", async () => {
        const { card, callWS } = await mount({ history: "button" });
        let answer: (sessions: Session[]) => void = () => undefined;
        callWS.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
        HTMLDialogElement.prototype.showModal = () => undefined;
        find(card, '.buttons [aria-label="History"]')!.click();
        await card.updateComplete;
        expect(find(card, "dialog .message")?.textContent).toBe("Loading…");
        answer([session]);
        await vi.waitFor(() => expect(find(card, "dialog .day")).not.toBeNull());
    });
});

describe("the line", () => {
    it("says the state and the battery, and opens the whole card with what is read", async () => {
        const { card, callWS } = await mount({ layout: "line", rows: 12, history: "button" });
        expect(find(card, ".look-line-main")?.textContent).toBe("Too expensive");
        expect(find(card, ".look-rest-long")?.textContent?.replace(/\s+/g, " ").trim()).toBe("40 % · The limit is 8.5 c/kWh");
        expect(card.getGridOptions()).toMatchObject({ rows: 1, max_rows: 1 });
        const dialog = find(card, ".look-dialog") as HTMLDialogElement;
        dialog.showModal = () => dialog.setAttribute("open", "");
        find(card, ".look-line")!.click();
        const whole = dialog.querySelector("ev-charge-card")!;
        await whole.updateComplete;
        expect(whole.renderRoot.querySelector(".modes")).not.toBeNull();
        expect((whole.renderRoot.querySelector("ha-card") as HTMLElement).style.height).not.toBe("56px");
        expect(callWS).toHaveBeenCalled();
    });

    it("opens again after it was taken off the page with its dialog open", async () => {
        const { card } = await mount({ layout: "line", history: "button" });
        const dialog = find(card, ".look-dialog") as HTMLDialogElement;
        dialog.showModal = () => dialog.setAttribute("open", "");
        find(card, ".look-line")!.click();
        card.remove();
        document.body.append(card);
        await card.updateComplete;
        expect(dialog.open).toBe(false);
        find(card, ".look-line")!.click();
        expect(dialog.open).toBe(true);
        expect(dialog.querySelector("ev-charge-card")).not.toBeNull();
    });
});

describe("reading", () => {
    it("asks again in ten seconds after a failure, as after a restart", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
        try {
            const card = document.createElement("ev-charge-card");
            card.setConfig({ type: "custom:ev-charge-card", charger: "entry", history: "button" });
            const callWS = vi.fn((): Promise<unknown> => Promise.reject({ code: "not_found" }));
            card.hass = { states: {}, language: "en", callWS: callWS as never };
            document.body.append(card);
            await vi.waitFor(() => expect(find(card, ".message")?.textContent).toContain("was not found"));
            callWS.mockImplementation(() => Promise.resolve(base));
            vi.advanceTimersByTime(10_000);
            await vi.waitFor(() => expect(find(card, ".look-header")).not.toBeNull());
            expect(callWS).toHaveBeenCalledTimes(2);
            vi.advanceTimersByTime(50_000);
            expect(callWS).toHaveBeenCalledTimes(2);
            vi.advanceTimersByTime(10_000);
            expect(callWS).toHaveBeenCalledTimes(3);
        } finally {
            vi.useRealTimers();
        }
    });

    it("keeps what it has over a failure, and drops it for another charger", async () => {
        const { card, callWS } = await mount({ show_history: false });
        callWS.mockRejectedValue({ code: "unknown_error" });
        const status: HassEntity = { entity_id: "sensor.status", state: "charging", attributes: {} };
        card.hass = { ...card.hass!, states: { ...card.hass!.states, "sensor.status": status } };
        await vi.waitFor(() => expect(callWS).toHaveBeenCalledTimes(2));
        await card.updateComplete;
        expect(find(card, ".look-header")).not.toBeNull();
        card.setConfig({ type: "custom:ev-charge-card", charger: "other", show_history: false });
        await vi.waitFor(() => expect(find(card, ".message")?.textContent).toContain("isn't available"));
    });

    it("leaves out the answer of a charger no longer chosen", async () => {
        const { card, callWS } = await mount({ show_history: false });
        let answer: (charger: unknown) => void = () => undefined;
        callWS.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
        card.setConfig({ type: "custom:ev-charge-card", charger: "other", show_history: false });
        await card.updateComplete;
        card.setConfig({ type: "custom:ev-charge-card" });
        answer(base);
        await new Promise((resolve) => setTimeout(resolve));
        card.setConfig({ type: "custom:ev-charge-card", charger: undefined, show_history: false });
        await card.updateComplete;
        expect((card as unknown as { charger?: Charger }).charger).toBeUndefined();
    });

    it("isn't drawn again for states it doesn't show", async () => {
        const { card } = await mount();
        const update = vi.spyOn(card as unknown as { render(): unknown }, "render");
        const other: HassEntity = { entity_id: "sensor.other", state: "1", attributes: {} };
        card.hass = { ...card.hass!, states: { ...card.hass!.states, "sensor.other": other } };
        await card.updateComplete;
        expect(update).not.toHaveBeenCalled();
    });

    it("says when the history can't be read", async () => {
        const card = document.createElement("ev-charge-card");
        card.setConfig({ type: "custom:ev-charge-card", charger: "entry", history: "card" });
        const callWS = (message: Record<string, unknown>) =>
            String(message.type).endsWith("sessions") ? Promise.reject(new Error()) : Promise.resolve(base);
        card.hass = { states: {}, language: "en", callWS: callWS as never };
        document.body.append(card);
        await vi.waitFor(() => expect(find(card, ".message")?.textContent).toContain("isn't available"));
    });
});
