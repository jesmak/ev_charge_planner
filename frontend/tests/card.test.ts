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
    await vi.waitFor(() => expect(card.renderRoot.querySelector(".header, .sessions, .message")).not.toBeNull());
    await card.updateComplete;
    return { card, callWS, callService };
}

const find = (card: EvChargeCard, selector: string) => card.renderRoot.querySelector<HTMLElement>(selector);

async function openSettings(card: EvChargeCard) {
    find(card, ".gear")!.click();
    await card.updateComplete;
}

async function openLimits(card: EvChargeCard) {
    find(card, '.header [aria-label="Price limits"]')!.click();
    await card.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe("the configuration", () => {
    it("refuses what it doesn't know", () => {
        const card = document.createElement("ev-charge-card");
        const set = (config: Record<string, unknown>) => () => card.setConfig({ type: "custom:ev-charge-card", ...config } as never);
        expect(set({ style: "pie" })).toThrow();
        expect(set({ history: "off" })).toThrow();
        expect(set({ history_days: 0 })).toThrow();
        expect(set({ car_entities: "sensor.range" })).toThrow();
        expect(set({ car_entities: [{ entity: "sensor.range", chart_hours: 101 }] })).toThrow();
        expect(set({ car_entities: [{ entity: "sensor.range", chart_hours: "5" }] })).toThrow();
        expect(set({ style: "timeline", history: "card", history_days: 60, car_entities: [] })).not.toThrow();
    });

    it("asks for the charger when it has none", async () => {
        const { card, callWS } = await mount({ charger: undefined });
        expect(find(card, ".message")?.textContent).toContain("Choose the charger");
        expect(callWS).not.toHaveBeenCalled();
    });

    it("hides the parts switched off", async () => {
        const { card } = await mount({ show_chart: false, show_modes: false, show_session: false, show_history: false });
        for (const part of [".plot", ".legend", ".modes", ".facts", '.header [aria-label="History"]']) {
            expect(find(card, part)).toBeNull();
        }
        expect(find(card, ".header")).not.toBeNull();
    });
});

describe("the card", () => {
    it("shows the battery in place of the progress bar in both layouts, when it is known", async () => {
        const open = { ...session, cost: null };
        for (const style of ["chart", "timeline"] as const) {
            const charging = { "sensor.status": "charging" };
            const shown = (await mount({ style }, charging, { session: open })).card;
            expect(find(shown, ".battery")).not.toBeNull();
            expect(find(shown, ".progress .bar")).toBeNull();
            const hidden = (await mount({ style, show_battery: false }, charging, { session: open })).card;
            expect(find(hidden, ".battery")).toBeNull();
            expect(find(hidden, ".progress .bar")).not.toBeNull();
        }
    });

    it("keeps the legend, without the charging when none is planned", async () => {
        const quarter = 15 * 60_000;
        const planned = [new Date((Math.floor(Date.now() / quarter) + 2) * quarter).toISOString()];
        expect(find((await mount({}, {}, { planned })).card, ".legend .planned")).not.toBeNull();
        const { card } = await mount();
        expect(find(card, ".legend")).not.toBeNull();
        expect(find(card, ".legend .planned")).toBeNull();
        const charted = (await mount({}, {}, { planned, forecast: true })).card;
        expect(find(charted, ".chart .legend .planned")).not.toBeNull();
        expect(find(charted, ".part.legend")).toBeNull();
        const empty = (await mount({}, { "select.mode": "blocked" }, { forecast: true })).card;
        expect(find(empty, ".plot")).not.toBeNull();
        expect(find(empty, ".legend")).toBeNull();
    });

    const quarterPrices = (...prices: number[]): [string, number][] => {
        const start = Math.floor(Date.now() / 3_600_000) * 3_600_000;
        return prices.map((price, index) => [new Date(start + index * 900_000).toISOString(), price]);
    };
    const numbers = (card: EvChargeCard) =>
        [...card.renderRoot.querySelectorAll(".numbers span")].map((number) => number.textContent?.trim());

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

    it("names the car's figures as they are given", async () => {
        const car_entities = [
            "sensor.range",
            { entity: "sensor.fuel", name: "Petrol" },
            { entity: "" },
            { entity: "sensor.gone", name: "Gone" },
        ];
        const { card } = await mount({ car_entities }, { "sensor.range": "40", "sensor.fuel": "70" });
        const names = [...card.renderRoot.querySelectorAll(".named .fact span")].map((name) => name.textContent);
        expect(names).toEqual(["sensor.range", "Petrol"]);
    });

    it("draws a figure's line, and shows what it was at where the mouse is", async () => {
        const car_entities = ["sensor.range", { entity: "sensor.fuel", chart_hours: 10 }, { entity: "sensor.door", chart_hours: 10 }];
        const { card, callWS } = await mount({ car_entities }, { "sensor.range": "40", "sensor.fuel": "70", "sensor.door": "open" }, {});
        const asked = callWS.mock.calls.filter(([message]) => message.type === "history/history_during_period");
        expect(asked.map(([message]) => message.entity_ids)).toEqual([["sensor.fuel", "sensor.door"]]);
        await vi.waitFor(() => expect(find(card, ".trend")).not.toBeNull());
        const tiles = [...card.renderRoot.querySelectorAll<HTMLElement>(".named .fact")];
        expect(tiles.map((tile) => tile.querySelector(".trend") !== null)).toEqual([false, true, false]);
        tiles[1].getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
        const point = async (pointerType: string) => {
            tiles[1].dispatchEvent(new PointerEvent("pointermove", { clientX: 20, pointerType }));
            await card.updateComplete;
            return tiles[1].querySelector("b")!.textContent;
        };
        expect(await point("touch")).toBe("70");
        expect(await point("mouse")).toBe("30");
        tiles[1].dispatchEvent(new PointerEvent("pointerleave"));
        await card.updateComplete;
        expect(tiles[1].querySelector("b")!.textContent).toBe("70");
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
        await vi.waitFor(() => expect(find(card, ".trend .line")?.getAttribute("d")).toMatch(/^M0 8H.*V92/));
    });

    it("keeps its lines when the history can't be read, and reads it again in a minute", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
        try {
            const { card, callWS } = await mount({ car_entities: [{ entity: "sensor.fuel", chart_hours: 10 }] }, { "sensor.fuel": "70" });
            await vi.waitFor(() => expect(find(card, ".trend")).not.toBeNull());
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
            expect(find(card, ".trend")).not.toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });

    it("sets the limits in their own dialog, and the price mode has no settings of its own", async () => {
        const { card } = await mount();
        expect(find(card, ".gear")).toBeNull();
        await openLimits(card);
        expect(find(card, "dialog .title")?.textContent).toBe("Price limits");
        expect(card.renderRoot.querySelectorAll("dialog .stepper")).toHaveLength(1);
    });

    it("shows the schedule's settings before taking it into use, and keeps the mode when closed", async () => {
        const { card, callService } = await mount();
        const scheduled = () => [...card.renderRoot.querySelectorAll<HTMLElement>(".modes button")].find((b) => b.title === "Scheduled")!;
        scheduled().click();
        await card.updateComplete;
        expect(find(card, "dialog .title")?.textContent).toBe("Scheduled");
        expect(callService).not.toHaveBeenCalled();
        find(card, '[aria-label="Close"]')!.click();
        await card.updateComplete;
        expect(callService).not.toHaveBeenCalled();
        scheduled().click();
        await card.updateComplete;
        find(card, ".take")!.click();
        expect(callService.mock.calls).toEqual([["select", "select_option", { option: "scheduled" }, { entity_id: "select.mode" }]]);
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
        await openLimits(card);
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
            find((await mount({}, states, changes)).card, ".explanation")?.textContent;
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
            return find(card, ".line b")?.textContent;
        };
        expect(await line("blocked")).toBe("–");
        expect(await line("not_plugged")).toBeUndefined();
    });

    it("calls a mode that stays by its own name", async () => {
        const { card } = await mount({}, { "select.mode": "scheduled" });
        await openSettings(card);
        expect(find(card, 'option[value="stay"]')?.textContent?.trim()).toBe("Scheduled");
    });

    it("shows no price anywhere without one", async () => {
        const last = { ...session, cost: null };
        const { card } = await mount({ history: "card" }, {}, { price_kind: "none", price_unit: null, last_session: last });
        await vi.waitFor(() => expect(find(card, ".sessions")).not.toBeNull());
        expect(find(card, ".body")?.textContent).not.toMatch(/€|price:|Average price/);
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
    it("shows the pointed day's total, until a tap elsewhere", async () => {
        const { card } = await mount({ history: "card", history_days: 7 });
        await vi.waitFor(() => expect(find(card, ".day-bars")).not.toBeNull());
        const bars = find(card, ".day-bars")!;
        bars.getBoundingClientRect = () => ({ left: 0, width: 70 }) as DOMRect;
        bars.dispatchEvent(new PointerEvent("pointerdown", { clientX: 69, bubbles: true, composed: true }));
        await card.updateComplete;
        expect(find(card, ".tip")?.textContent).toContain("5.0 kWh");
        document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
        await card.updateComplete;
        expect(find(card, ".tip")).toBeNull();
    });
});

describe("reading", () => {
    it("keeps what it has over a failure, and drops it for another charger", async () => {
        const { card, callWS } = await mount({ show_history: false });
        callWS.mockRejectedValue({ code: "unknown_error" });
        const status: HassEntity = { entity_id: "sensor.status", state: "charging", attributes: {} };
        card.hass = { ...card.hass!, states: { ...card.hass!.states, "sensor.status": status } };
        await vi.waitFor(() => expect(callWS).toHaveBeenCalledTimes(2));
        await card.updateComplete;
        expect(find(card, ".header")).not.toBeNull();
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
