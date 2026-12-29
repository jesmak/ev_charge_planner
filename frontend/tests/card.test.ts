import { afterEach, describe, expect, it, vi } from "vitest";

import "../src/ev-charge-card";
import type { EvChargeCard } from "../src/ev-charge-card";
import type { HassEntity } from "../src/hass";
import type { Charger, EvChargeCardConfig, Program, Session } from "../src/types";

const session: Session = { start: new Date().toISOString(), end: new Date().toISOString(), energy: 5, cost: 0.5, held: false, full: true };

const programs: Program[] = [
    {
        id: "night",
        name: "Full by morning",
        base: { kind: "price", limit: 8.5 },
        periods: [
            {
                days: [0, 1, 2, 3, 6],
                start: "21:00",
                end: "07:00",
                rule: { kind: "ready", limit: 30, target: "percent", amount: 80 },
            },
        ],
    },
    { id: "price", name: "Price only", base: { kind: "price", limit: 12 }, periods: [] },
];

const base: Charger = {
    name: "Car",
    entities: { mode: "select.mode", program: "select.program", leaving: "select.leaving", status: "sensor.status" },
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
    programs,
    program: "night",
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
        "select.mode": "program",
        "select.program": "Full by morning",
        "select.leaving": "Full by morning",
        "sensor.status": "price_too_high",
        ...states,
    };
    const attributes: Record<string, Record<string, unknown>> = {
        "select.mode": { options: ["program", "always", "blocked"] },
        "select.program": { options: ["Full by morning", "Price only"] },
        "select.leaving": { options: ["stay", "always", "blocked", "Full by morning", "Price only"] },
        "sensor.status": {
            state_of_charge: 40,
            planned_energy: 3,
            targets: { percent: "learning", time: "ok" },
            limit: 8.5,
            target: "percent",
            target_amount: 80,
        },
    };
    const entities = Object.fromEntries(
        Object.entries(all).map(([id, state]): [string, HassEntity] => [
            id,
            { entity_id: id, state, last_changed: new Date(started * 1000).toISOString(), attributes: attributes[id] ?? {} },
        ]),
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
    card.hass = { states: entities, callWS: callWS as never, callService, language: "en", user: { is_admin: true } };
    document.body.append(card);
    await vi.waitFor(() =>
        expect(card.renderRoot.querySelector(".modes, .history, .look-header, .look-line, .look-message")).not.toBeNull(),
    );
    await card.updateComplete;
    return { card, callWS, callService };
}

/** Hands the card a state that changed just now. */
function change(card: EvChargeCard, id: string, state: string) {
    const entity = { ...card.hass!.states[id]!, state, last_changed: new Date().toISOString() };
    card.hass = { ...card.hass!, states: { ...card.hass!.states, [id]: entity } };
}

const find = (card: EvChargeCard, selector: string) => card.renderRoot.querySelector<HTMLElement>(selector);

async function openSettings(card: EvChargeCard) {
    find(card, ".setting .edit")!.click();
    await card.updateComplete;
    const editor = card.renderRoot.querySelector("ev-charge-programs");
    await editor?.updateComplete;
    expect(editor?.renderRoot.querySelector(".look-scroll")?.classList.contains("fades")).toBe(true);
    return editor!;
}

afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
});

describe("the configuration", () => {
    it("refuses what it doesn't know", () => {
        const card = document.createElement("ev-charge-card");
        const set = (config: Record<string, unknown>) => () => card.setConfig({ type: "custom:ev-charge-card", ...config } as never);
        expect(set({ chart: "pie" })).toThrow("chart");
        expect(set({ layout: "compact" })).toThrow("layout");
        expect(set({ chart_rows: 5 })).toThrow("chart_rows");
        expect(set({ rows: 2 })).toThrow(/at least \d+, height at least \d{3},/);
        expect(set({ layout: "off" as never })).toThrow();
        expect(set({ read_only: "yes" })).toThrow("read_only");
        expect(set({ icon_mode: "state" })).toThrow("icon_mode");
        expect(set({ icon_color: "red" })).toThrow("icon_color");
        expect(set({ history_days: 0 })).toThrow();
        expect(set({ history_view: "both" as never })).toThrow();
        expect(set({ car_entities: "sensor.range" })).toThrow();
        expect(set({ car_entities: [{ entity: "sensor.range", chart_hours: 101 }] })).toThrow();
        expect(set({ car_entities: [{ entity: "sensor.range", chart_hours: "5" }] })).toThrow();
        expect(set({ layout: "line", chart: "timeline", chart_rows: null, history_days: 60, car_entities: [] })).not.toThrow();
    });

    it("asks for the charger when it has none", async () => {
        const { card, callWS } = await mount({ charger: undefined });
        expect(find(card, ".look-message")?.textContent.trim()).toBe("Select a charger in the card's settings");
        expect(find(card, ".look-header")).toBeNull();
        expect(callWS).not.toHaveBeenCalled();
        const line = (await mount({ charger: undefined, layout: "line", title: "Garage" })).card;
        expect(find(line, ".look-line")?.textContent.trim()).toBe("Select a charger in the card's settings");
        expect(find(line, ".look-line")?.hasAttribute("role")).toBe(false);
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
            find((await mount({}, states, { forecast: true, ...changes })).card, "ha-card")!.style.height;
        const idle = await height({});
        expect(idle).toBe("504px");
        expect(await height({ "sensor.status": "charging" }, { session })).toBe(idle);
        expect(await height({ "select.mode": "blocked", "sensor.status": "blocked" })).toBe(idle);
        expect(await height({ "sensor.status": "unavailable" })).toBe(idle);
    });

    const quarterPrices = (limit: number | null, ...prices: number[]): Charger["prices"] => {
        const start = Math.floor(Date.now() / 3_600_000) * 3_600_000;
        return prices.map((price, index) => [new Date(start + index * 900_000).toISOString(), price, limit]);
    };

    it("tells the limits in the legend as numbers, and the charging only when some is planned", async () => {
        const quarter = 15 * 60_000;
        const planned = [new Date((Math.floor(Date.now() / quarter) + 2) * quarter).toISOString()];
        const prices = [...quarterPrices(8.5, 9, 4), ...quarterPrices(30, 9, 9, 4).slice(2)];
        const charted = (await mount({}, {}, { planned, forecast: true, prices })).card;
        const legend = (card: EvChargeCard) =>
            [...card.renderRoot.querySelectorAll(".look-legend > span")].map((entry) => entry.textContent);
        expect(legend(charted)).toEqual(["Charges", "8.5 / 30 c/kWh"]);
        expect(legend((await mount({}, {}, { forecast: true, prices })).card)).toEqual(["8.5 / 30 c/kWh"]);
        const empty = (await mount({}, {}, { forecast: true, prices: quarterPrices(null, 9, 4) })).card;
        expect(find(empty, ".quarters")).not.toBeNull();
        expect(find(empty, ".look-legend")).toBeNull();
    });

    it("joins the timeline's quarters, has a line of prices when they are known, and marks the ready-by time", async () => {
        // Forty minutes into an hour, as the line starts at the full hour with what is past.
        const start = Math.floor(Date.now() / 3_600_000) * 3_600_000 + 1_800_000;
        vi.useFakeTimers({ toFake: ["Date"], now: start + 600_000 });
        const iso = (quarter: number) => new Date(start + quarter * 900_000).toISOString();
        const prices = Array.from({ length: 48 }, (_, index): Charger["prices"][number] => [iso(index), index, 8]);
        const planned = [4, 5, 6, 20].map(iso);
        const { card } = await mount({ chart: "timeline" }, {}, { forecast: true, prices, planned });
        expect([...card.renderRoot.querySelectorAll(".track .slot")].map((run) => run.className)).toEqual(
            ["past", "idle", "planned", "idle", "planned", "idle"].map((state) => `slot ${state}`),
        );
        expect(find(card, ".strip-prices")).not.toBeNull();
        expect(find(card, ".axis .marked")).toBeNull();
        const status = card.hass!.states["sensor.status"]!;
        const ready = { ...status, attributes: { ...status.attributes, ready_by: iso(22) } };
        card.hass = { ...card.hass!, states: { ...card.hass!.states, "sensor.status": ready } };
        await card.updateComplete;
        expect(find(card, ".axis .marked")).not.toBeNull();
        expect(find(card, ".strip-bar .moment:not(.now)")).not.toBeNull();
        expect(find(card, ".strip-legend, .look-legend")).toBeNull();
        expect(find((await mount()).card, ".strip-prices")).toBeNull();
    });

    it("draws the limit in steps with a gap where there is none, and reddens the bars at it and over", async () => {
        const start = Math.floor(Date.now() / 900_000 + 4) * 900_000;
        const row = (index: number, price: number, limit: number | null): Charger["prices"][number] => [
            new Date(start + index * 900_000).toISOString(),
            price,
            limit,
        ];
        const prices = [row(0, 5, 8.5), row(1, 8.5, 8.5), row(2, 20, 30), row(3, 30, 30), row(4, 40, null), row(5, 9, 8.5)];
        const { card } = await mount({}, {}, { forecast: true, prices });
        expect(find(card, "path.limit")!.getAttribute("d")).toMatch(
            /^M[\d. ]+H[\d.]+L[\d. ]+H[\d.]+L[\d. ]+H[\d.]+L[\d. ]+H[\d.]+M[\d. ]+H[\d.]+$/,
        );
        expect(card.renderRoot.querySelectorAll(".slot.over")).toHaveLength(3);
    });

    const numbers = (card: EvChargeCard) =>
        [...card.renderRoot.querySelectorAll(".curve .numbers span")].map((number) => number.textContent?.trim());

    it("has the scale's numbers without zero, the unit on the first and the same decimals on all", async () => {
        const { card } = await mount({}, {}, { forecast: true, prices: quarterPrices(8.5, 9, 4, 2, 1) });
        expect(numbers(card)).toEqual(["10.0 c/kWh", "7.5", "5.0", "2.5"]);
        // The measuring has them all, with the unit.
        expect(find(card, ".numbers [data-room]")!.dataset.room).toBe("10.0 c/kWh\n7.5 c/kWh\n5.0 c/kWh\n2.5 c/kWh");
    });

    it("has the scale's steps under zero, still without zero", async () => {
        const { card } = await mount({}, {}, { forecast: true, prices: quarterPrices(8.5, 30, -1) });
        expect(numbers(card)).toEqual(["30 c/kWh", "20", "10", "-10"]);
    });

    it("leaves out the numbers that the legend covers when it reaches them, and gives the unit to the first one left", async () => {
        const mocks = [
            vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(18),
            vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(120),
            vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(50),
        ];
        const left = vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockReturnValue(100);
        try {
            const changes = { forecast: true, prices: quarterPrices(8.5, 9, 4, 2, 1) };
            const all = ["10.0 c/kWh", "7.5", "5.0", "2.5"];
            const { card } = await mount({}, {}, changes);
            expect(numbers(card)).toEqual(all);
            left.mockReturnValue(10);
            const over = (await mount({}, {}, changes)).card;
            await vi.waitFor(() => expect(numbers(over)).toEqual(["7.5 c/kWh", "5.0", "2.5"]));
            // The measuring still has them all, or the legend and the numbers would take turns.
            expect(find(over, ".numbers [data-room]")!.dataset.room).toContain("10.0 c/kWh");
        } finally {
            [...mocks, left].forEach((mock) => mock.mockRestore());
        }
    });

    it("leaves room for the legend over the bars and the limit, which without a legend end at the scale's top", async () => {
        const mocks = [
            vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(18),
            vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(120),
            vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300),
            vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300),
        ];
        const limit = (card: EvChargeCard) => Number(find(card, "path.limit")?.getAttribute("d")?.split(/[ H]/)[1]);
        try {
            const changes = { forecast: true, prices: quarterPrices(10, 9, 4) };
            const { card } = await mount({}, {}, changes);
            // The legend takes 18 and its two gaps of 3 of the 120.
            await vi.waitFor(() => expect(limit(card)).toBeCloseTo(20));
            // A legend higher than 30 % of the chart is over the bars instead.
            mocks[0].mockReturnValue(80);
            const high = (await mount({}, {}, changes)).card;
            await vi.waitFor(() => expect(limit(high)).toBeCloseTo(30));
            expect(limit((await mount({ show_legend: false }, {}, changes)).card)).toBeCloseTo(0);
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
        card.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent<{ entityId: string }>).detail.entityId));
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
        expect(opened).toEqual(["sensor.fuel", "sensor.fuel"]);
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
        change(card, "sensor.fuel", "50");
        await card.updateComplete;
        asked({ "sensor.fuel": [{ s: "70", lu: started }] });
        await vi.waitFor(() => expect(find(card, ".mini .trend")?.getAttribute("d")).toMatch(/^M0 8H.*V92/));
    });

    it("keeps a state that came just before the history was read again, which the recorder hasn't written yet", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
        try {
            const { card, callWS } = await mount({ car_entities: [{ entity: "sensor.fuel", chart_hours: 10 }] }, { "sensor.fuel": "70" });
            await vi.waitFor(() => expect(find(card, ".mini .trend")).not.toBeNull());
            const reads = () => callWS.mock.calls.filter(([message]) => message.type === "history/history_during_period").length;
            vi.advanceTimersByTime(655_000);
            expect(reads()).toBe(1);
            change(card, "sensor.fuel", "50");
            await card.updateComplete;
            vi.advanceTimersByTime(5_000);
            expect(reads()).toBe(2);
            await new Promise((resolve) => setTimeout(resolve));
            await card.updateComplete;
            expect(find(card, ".mini .trend")?.getAttribute("d")).toMatch(/V50H1000$/);
        } finally {
            vi.useRealTimers();
        }
    });

    it("has a state that came just before the history was first read", async () => {
        const { card } = await mount({}, { "sensor.fuel": "70" });
        change(card, "sensor.fuel", "50");
        card.setConfig({ type: "custom:ev-charge-card", charger: "entry", car_entities: [{ entity: "sensor.fuel", chart_hours: 10 }] });
        await vi.waitFor(() => expect(find(card, ".mini .trend")?.getAttribute("d")).toMatch(/V50H1000$/));
    });

    it("isn't drawn again for an entity of the charger it doesn't show", async () => {
        const { card } = await mount(
            {},
            { "sensor.session_energy": "1.0" },
            { entities: { ...base.entities, session_energy: "sensor.session_energy" } },
        );
        const drawn = vi.spyOn(card as unknown as { render: () => unknown }, "render");
        const hass = card.hass!;
        const energy = { entity_id: "sensor.session_energy", state: "1.1", last_changed: "", attributes: {} };
        card.hass = { ...hass, states: { ...hass.states, "sensor.session_energy": energy } };
        await card.updateComplete;
        expect(drawn).not.toHaveBeenCalled();
    });

    it("asks for the charger at once when the status changes, and at the next tick when only its attributes do", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
        try {
            const { card, callWS } = await mount();
            const reads = () => callWS.mock.calls.filter(([message]) => message.type === "ev_charging_programs/charger").length;
            const status = (state: string, power: number) => {
                const hass = card.hass!;
                const before = hass.states["sensor.status"]!;
                const after = { ...before, state, attributes: { ...before.attributes, charging_power: power } };
                card.hass = { ...hass, states: { ...hass.states, "sensor.status": after } };
                return card.updateComplete;
            };
            const first = reads();
            await status("charging", 11);
            expect(reads()).toBe(first + 1);
            await status("charging", 10.9);
            await status("charging", 10.8);
            expect(reads()).toBe(first + 1);
            vi.advanceTimersByTime(10_000);
            expect(reads()).toBe(first + 2);
            vi.advanceTimersByTime(10_000);
            expect(reads()).toBe(first + 2);
        } finally {
            vi.useRealTimers();
        }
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

    it("changes a copy of the program in use, and sends it only when saved", async () => {
        const { card, callWS } = await mount();
        const editor = await openSettings(card);
        const all = (selector: string) => [...editor.renderRoot.querySelectorAll<HTMLElement>(selector)];
        const press = async (element: HTMLElement) => {
            element.click();
            await editor.updateComplete;
        };
        // Whether Escape and a phone's back would close the dialog.
        const closing = () =>
            [new KeyboardEvent("keydown", { key: "Escape", cancelable: true }), new Event("cancel", { cancelable: true })].map((event) =>
                card.renderRoot.querySelector(".popup")!.dispatchEvent(event),
            );
        expect(closing()).toEqual([true, true]);
        expect(all(".look-title")[0].textContent).toBe("Full by morning");
        expect(all(".summary b, .summary small").map((line) => line.textContent)).toEqual([
            "Sun–Thu 9:00 PM–7:00 AM",
            "80\u00a0% by 7:00 AM, under 30\u00a0c/kWh",
        ]);
        await press(all(".summary")[0]);
        expect((all('option[value="percent"]')[0] as HTMLOptionElement).disabled).toBe(true);
        expect(all(".note")[0].textContent).toContain("one charge needed");
        await press(all(".week-days button")[0]);
        const [, limit] = all(".stepper input") as HTMLInputElement[];
        limit.value = "25,5";
        limit.dispatchEvent(new Event("change"));
        await editor.updateComplete;
        await press(all(".stepper")[1].querySelectorAll<HTMLElement>("button")[1]);
        expect(editor.changed).toBe(true);
        expect(closing()).toEqual([false, false]);
        expect(callWS.mock.calls.filter(([message]) => String(message.type).endsWith("program"))).toEqual([]);
        await press(all(".take")[0]);
        const sent = callWS.mock.calls.map(([message]) => message).find(({ type }) => type === "ev_charging_programs/save_program");
        expect(sent).toEqual({
            type: "ev_charging_programs/save_program",
            entry_id: "entry",
            program: {
                ...programs[0],
                periods: [
                    {
                        ...programs[0].periods[0],
                        days: [1, 2, 3, 6],
                        rule: { kind: "ready", limit: 26, target: "percent", amount: 80 },
                    },
                ],
            },
        });
    });

    it("closes on a press beside it only while nothing changed would be lost", async () => {
        const { card } = await mount();
        const editor = await openSettings(card);
        const dialog = find(card, ".popup") as HTMLDialogElement;
        dialog.getBoundingClientRect = () => ({ left: 100, right: 300, top: 100, bottom: 300 }) as DOMRect;
        const close = vi.spyOn(dialog, "close").mockImplementation(() => undefined);
        const beside = () =>
            ["pointerdown", "click"].forEach((type) => dialog.dispatchEvent(new PointerEvent(type, { clientX: 10, clientY: 10 })));
        const name = editor.renderRoot.querySelector<HTMLInputElement>('input[type="text"]')!;
        const rename = (value: string) => {
            name.value = value;
            name.dispatchEvent(new Event("input"));
        };
        rename("Another");
        beside();
        expect(close).not.toHaveBeenCalled();
        rename("Full by morning");
        beside();
        expect(close).toHaveBeenCalledOnce();
    });

    it("turns a target's price limit on and off, and keeps the shut periods out of the Tab key's way", async () => {
        const { card } = await mount();
        const editor = await openSettings(card);
        const one = (selector: string) => editor.renderRoot.querySelector<HTMLElement>(selector)!;
        expect(one(".fold").hasAttribute("inert")).toBe(true);
        one(".summary").click();
        await editor.updateComplete;
        expect(one(".fold").hasAttribute("inert")).toBe(false);
        const limits = () => editor.renderRoot.querySelectorAll(".period .stepper").length;
        const before = limits();
        one(".look-switch").click();
        await editor.updateComplete;
        expect([one(".look-switch").getAttribute("aria-checked"), before - limits()]).toEqual(["false", 1]);
        one(".look-switch").click();
        await editor.updateComplete;
        expect([one(".look-switch").getAttribute("aria-checked"), limits()]).toEqual(["true", before]);
        // Its limit came back as the program's own, so nothing has changed but the number.
        expect(editor.changed).toBe(true);
    });

    it("keeps the program open with what went wrong when it isn't saved", async () => {
        const { card, callWS } = await mount();
        const editor = await openSettings(card);
        callWS.mockRejectedValueOnce({ code: "unknown_error" });
        const save = editor.renderRoot.querySelector<HTMLButtonElement>(".take")!;
        save.click();
        await vi.waitFor(() => expect(editor.renderRoot.querySelector(".wrong")?.textContent).toContain("The change failed"));
        expect(save.disabled).toBe(false);
    });

    it("adds a program from the list, and deletes one only when asked twice", async () => {
        const { card, callWS } = await mount();
        const editor = await openSettings(card);
        const press = async (selector: string) => {
            editor.renderRoot.querySelector<HTMLElement>(selector)!.click();
            await editor.updateComplete;
        };
        const sent = (type: string) =>
            callWS.mock.calls.map(([message]) => message).filter((message) => String(message.type).endsWith(type));
        await press(".foot .remove");
        expect(sent("delete_program")).toEqual([]);
        await press(".foot .remove");
        expect(sent("delete_program")).toMatchObject([{ program_id: "night" }]);
        await press(".back");
        expect([...editor.renderRoot.querySelectorAll(".listing b")].map((name) => name.textContent)).toEqual([
            "Full by morning",
            "Price only",
        ]);
        const told = [...editor.renderRoot.querySelectorAll(".listing small")];
        expect(told.map((line) => line.textContent?.replace(/\s+/g, " "))).toEqual([
            "Sun–Thu 9:00 PM–7:00 AM, 80 % by 7:00 AM, under 30 c/kWh",
            "At other times under 8.5 c/kWh",
            "Under 12 c/kWh",
        ]);
        await press(".foot .link");
        expect(editor.renderRoot.querySelector(".foot .remove")).toBeNull();
        await press(".take");
        expect(sent("save_program")).toMatchObject([
            { program: { name: "New program", base: { kind: "price", limit: 8.5 }, periods: [] } },
        ]);
        expect((sent("save_program")[0].program as Program).id).toBeUndefined();
    });

    it("opens its dialogs over itself", async () => {
        const { card } = await mount();
        find(card, "ha-card")!.getBoundingClientRect = () => ({ left: 200, top: 100, bottom: 600, width: 400 }) as DOMRect;
        await openSettings(card);
        const { left, top, width } = find(card, "dialog")!.style;
        expect([left, top, width]).toEqual(["200px", "100px", "400px"]);
    });

    it("changes the program from its menu, and tells what the one in use does", async () => {
        const { card, callService } = await mount();
        expect(find(card, "#about")?.textContent?.replace(/\s+/g, " ").trim()).toBe(
            "Full by morning Sun–Thu 9:00 PM–7:00 AM80 % by 7:00 AM, under 30 c/kWh At other timesUnder 8.5 c/kWh",
        );
        const menu = find(card, ".setting select") as HTMLSelectElement;
        menu.value = "Price only";
        menu.dispatchEvent(new Event("change"));
        expect(callService.mock.calls).toEqual([["select", "select_option", { option: "Price only" }, { entity_id: "select.program" }]]);
        const other = (await mount({}, { "select.program": "Price only" })).card;
        expect(find(other, "#about")?.textContent?.replace(/\s+/g, " ").trim()).toBe("Price only AlwaysUnder 12 c/kWh");
    });

    it("sets what is changed to when the car leaves, and tells it only when it is something else", async () => {
        const seen = async (states: Record<string, string>) => {
            const { card } = await mount({}, states);
            const button = find(card, '[popovertarget="leaving"]')!;
            return [button.classList.contains("on"), find(card, ".look-sub")?.textContent];
        };
        expect(await seen({})).toEqual([false, "The limit is 8.5 c/kWh"]);
        expect(await seen({ "select.leaving": "stay", "select.mode": "blocked" })).toEqual([false, "The limit is 8.5 c/kWh"]);
        const told = [true, "The limit is 8.5 c/kWh, Full by morning when the car leaves"];
        expect(await seen({ "select.program": "Price only" })).toEqual(told);
        expect(await seen({ "select.mode": "always" })).toEqual(told);
        const { card, callService } = await mount();
        const options = [...card.renderRoot.querySelectorAll<HTMLElement>("#leaving button")];
        expect(options.map((option) => option.textContent?.trim())).toEqual([
            "Keep the current mode",
            "Always on",
            "Blocked",
            "Full by morning",
            "Price only",
        ]);
        options[2].click();
        expect(callService.mock.calls).toEqual([["select", "select_option", { option: "blocked" }, { entity_id: "select.leaving" }]]);
    });

    it("offers no modes or settings and draws no limit while control is off", async () => {
        const changes = { entities: { ...base.entities, enabled: "switch.enabled" }, forecast: true, prices: quarterPrices(8.5, 9, 4) };
        const on = await mount({}, { "switch.enabled": "on" }, changes);
        expect(find(on.card, "path.limit")).not.toBeNull();
        expect(find(on.card, ".setting .edit")).not.toBeNull();
        const { card, callService } = await mount({}, { "switch.enabled": "off", "sensor.status": "off" }, changes);
        expect(find(card, "path.limit")).toBeNull();
        expect(find(card, ".setting .edit")).toBeNull();
        const modes = [...card.renderRoot.querySelectorAll<HTMLButtonElement>(".modes button")];
        expect(modes.map((button) => button.disabled)).toEqual([true, true, true]);
        modes[1].click();
        expect(callService).not.toHaveBeenCalled();
    });

    it("lets only an admin open the programs for changes", async () => {
        const { card } = await mount();
        expect(find(card, ".setting .edit")).not.toBeNull();
        card.hass = { ...card.hass!, user: { is_admin: false } };
        await card.updateComplete;
        expect(find(card, ".setting .edit")).toBeNull();
        expect(find(card, ".setting select")).not.toBeNull();
    });

    it("has nothing to press when read only, and tells what the program does in words", async () => {
        const changes = { entities: { ...base.entities, enabled: "switch.enabled" } };
        const config = { read_only: true, car_entities: [], show_session: false };
        const { card } = await mount(config, { "select.program": "Price only", "switch.enabled": "on" }, changes);
        const history = (await mount({ read_only: true, layout: "history", history_view: "list" })).card;
        await vi.waitFor(() => expect(find(history, ".day")).not.toBeNull());
        const pressed = [card, history].flatMap((each) => [
            ...each.renderRoot.querySelectorAll<HTMLButtonElement>("button, select, [popover]"),
        ]);
        expect(pressed.filter((part) => !part.disabled)).toEqual([]);
        expect(find(card, ".modes .on")?.textContent?.trim()).toBe("Program");
        expect(find(card, ".setting span")?.title.replace(/\s+/g, " ")).toBe("Charges when under 12 c/kWh");
    });

    it("tells what the program does now and next when read only", async () => {
        const { card } = await mount({ read_only: true });
        const said = find(card, ".setting .outlook")?.textContent?.replace(/\s+/g, " ");
        expect(said).toMatch(/charges when under 8.5 c\/kWh/i);
        expect(said).toContain("80 % by 7:00 AM when under 30 c/kWh");
    });

    describe("the icon", () => {
        const disc = (card: EvChargeCard) => {
            const found = find(card, ".look-disc");
            return found && [found.querySelector<HTMLElement & { icon: string }>("ha-icon")!.icon, found.getAttribute("style")];
        };
        const colour = "--look-state: var(--error-color, #db4437)";

        it("is the status's in its colour, the user's own, or none, in both layouts", async () => {
            const states = { "sensor.status": "not_responding" };
            for (const layout of ["full", "line"] as const) {
                const shown = async (config: Partial<EvChargeCardConfig>) => disc((await mount({ layout, ...config }, states)).card);
                const [own, style] = (await shown({}))!;
                expect(own).toMatch(/^mdi:/);
                expect(style).toBe(colour);
                expect(await shown({ icon_color: false })).toEqual([own, null]);
                expect(await shown({ icon: "mdi:car" })).toEqual(["mdi:car", colour]);
                expect(await shown({ icon: "mdi:car", icon_color: false })).toEqual(["mdi:car", null]);
                expect(await shown({ icon: "mdi:car", icon_mode: "auto" })).toEqual([own, colour]);
                expect(await shown({ icon_mode: "custom" })).toBeNull();
            }
        });

        it("stays when the title is hidden, and goes on its own", async () => {
            const { card } = await mount({ title: " " });
            expect(disc(card)).not.toBeNull();
            expect(find(card, ".look-title")?.textContent).toBe("");
            expect(find(card, ".look-sub")).toBeNull();
        });

        it("is the history's own and plain in its layout", async () => {
            const shown = async (config: Partial<EvChargeCardConfig>) => disc((await mount({ layout: "history", ...config })).card);
            expect(await shown({})).toEqual(["mdi:history", null]);
            expect(await shown({ icon: "mdi:car" })).toEqual(["mdi:car", null]);
            expect(await shown({ icon_mode: "custom" })).toBeNull();
        });
    });

    it("has the status under a title of its own, and hides the header and the power button", async () => {
        const changes = { entities: { ...base.entities, enabled: "switch.enabled" } };
        const header = async (config: Partial<EvChargeCardConfig>) => {
            const { card } = await mount(config, { "switch.enabled": "on" }, changes);
            const text = (part: string) => find(card, part)?.textContent;
            return {
                title: text(".head .look-title"),
                sub: text(".head .look-sub"),
                power: Boolean(find(card, ".buttons [title='Turn control off']")),
            };
        };
        const plain = await header({});
        expect(await header({ title: "Garage" })).toEqual({ title: "Garage", sub: `${plain.title} · ${plain.sub}`, power: true });
        expect(await header({ show_power: false })).toEqual({ ...plain, power: false });
        expect(await header({ title: " " })).toEqual({ title: undefined, sub: undefined, power: true });
        const { card } = await mount({ title: " ", icon_mode: "custom", read_only: true }, { "switch.enabled": "on" }, changes);
        expect(find(card, "ha-card")!.firstElementChild?.className).not.toContain("look-header");
    });

    it("chooses a mode, but not the one it has", async () => {
        const { card, callService } = await mount();
        const buttons = card.renderRoot.querySelectorAll<HTMLElement>(".modes button");
        buttons[0].click();
        buttons[1].click();
        expect(callService.mock.calls).toEqual([["select", "select_option", { option: "always" }, { entity_id: "select.mode" }]]);
    });

    it("says what always on and blocked do, with nothing to edit", async () => {
        const said = async (mode: string) => {
            const { card } = await mount({}, { "select.mode": mode });
            return [find(card, ".setting span")?.textContent, find(card, ".setting .edit")];
        };
        expect(await said("always")).toEqual(["Charges at any price", null]);
        expect(await said("blocked")).toEqual(["The car isn't charged", null]);
    });

    it("keeps the plan's line when a mode plans nothing", async () => {
        const line = async (status: string) => {
            const { card } = await mount();
            const states = { ...card.hass!.states };
            states["sensor.status"] = { entity_id: "sensor.status", state: status, last_changed: "", attributes: { charging_power: 3.5 } };
            card.hass = { ...card.hass!, states };
            await card.updateComplete;
            return find(card, ".plan-line b")?.textContent;
        };
        expect(await line("blocked")).toBe("–");
        expect(await line("not_plugged")).toBe("–");
    });

    it("shows no price anywhere without one", async () => {
        const last = { ...session, cost: null };
        const changes: Partial<Charger> = { price_kind: "none", price_unit: null, last_session: last, session: last, programs: [] };
        const parts: [Partial<EvChargeCardConfig>, string][] = [
            [{}, ".tiles"],
            [{ layout: "history" }, ".totals"],
            [{ layout: "history", history_view: "list" }, ".day"],
        ];
        for (const [config, part] of parts) {
            for (const status of ["charging", "waiting_for_car"]) {
                const { card } = await mount(config, { "sensor.status": status, "select.mode": "always" }, changes);
                await vi.waitFor(() => expect(find(card, part)).not.toBeNull());
                expect(find(card, "ha-card")?.textContent).not.toMatch(/€|price:|Average price|Cost|cost/);
            }
        }
    });

    it("reads the sessions only where the history is", async () => {
        const types = (callWS: { mock: { calls: Record<string, unknown>[][] } }) => callWS.mock.calls.map(([message]) => message.type);
        expect(types((await mount()).callWS)).toEqual(["ev_charging_programs/charger"]);
        expect(types((await mount({ show_history: false })).callWS)).toEqual(["ev_charging_programs/charger"]);
        const { callWS } = await mount({ layout: "history" });
        expect(new Set(types(callWS))).toEqual(new Set(["ev_charging_programs/charger", "ev_charging_programs/sessions"]));
    });

    it("says when the charger is gone or can't be read, under only its own icon and title", async () => {
        const without = async (code: string, config: Partial<EvChargeCardConfig> = {}) => {
            const card = document.createElement("ev-charge-card");
            card.setConfig({ type: "custom:ev-charge-card", charger: "gone", ...config });
            card.hass = { states: {}, language: "en", callWS: () => Promise.reject({ code }) };
            document.body.append(card);
            await vi.waitFor(() => expect(find(card, ".look-message")).not.toBeNull());
            return card;
        };
        for (const layout of ["full", "line", "history"] as const) {
            const gone = await without("not_found", { layout });
            expect(find(gone, ".look-message")?.textContent.trim()).toBe("Charger not found");
            expect(find(gone, ".look-header, .look-disc")).toBeNull();
            // A charger that isn't loaded, as while Home Assistant starts, isn't gone.
            for (const code of ["not_loaded", "unknown_error"]) {
                const down = await without(code, { layout });
                expect(find(down, ".look-message")?.textContent.trim()).toBe("The charger's data is not available right now");
            }
        }
        const own = await without("not_found", { title: "Garage", icon: "mdi:car" });
        expect(find(own, ".look-title")?.textContent).toBe("Garage");
        expect(find(own, ".look-disc")?.hasAttribute("style")).toBe(false);
        expect(find(own, ".buttons")).toBeNull();
        expect(find(await without("not_found", { title: " " }), ".look-header")).toBeNull();
    });

    it("is one section wide at the most, and dims itself under its dialogs but not as a line", async () => {
        for (const layout of ["full", "line", "history"] as const) {
            const { card } = await mount({ layout });
            expect(card.getGridOptions()).toMatchObject({ columns: 12, min_columns: 12, max_columns: 12 });
            expect(find(card, "ha-card")?.classList.contains("look-dims")).toBe(layout !== "line");
        }
    });

    it("makes no formatter anew when it is drawn again", async () => {
        const car_entities = [{ entity: "sensor.fuel", chart_hours: 10 }];
        const { card } = await mount({ car_entities }, { "sensor.fuel": "70", "sensor.status": "charging" }, { session });
        const made = [vi.spyOn(Intl, "DateTimeFormat"), vi.spyOn(Intl, "NumberFormat")];
        card.requestUpdate();
        await card.updateComplete;
        made.forEach((spy) => expect(spy).not.toHaveBeenCalled());
        made.forEach((spy) => spy.mockRestore());
    });
});

describe("the history", () => {
    it("shows the pointed day's figures, until a tap elsewhere", async () => {
        const { card } = await mount({ layout: "history", history_days: 7 });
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

    it("is alone in its layout, with the parts chosen for it", async () => {
        const shown = async (config: Partial<EvChargeCardConfig>) => {
            const { card } = await mount({ layout: "history", ...config });
            await vi.waitFor(() => expect(find(card, ".history")).not.toBeNull());
            return [".look-title", ".buttons", ".modes", ".totals", ".day-chart", ".days"].filter((part) => find(card, part));
        };
        expect(await shown({})).toEqual([".look-title", ".totals", ".day-chart"]);
        expect(await shown({ title: " ", icon_mode: "custom", history_view: "none" })).toEqual([".totals"]);
        expect(await shown({ show_history_totals: false, history_view: "list" })).toEqual([".look-title", ".days"]);
    });

    it("shows a pressed bar's day in the totals, until it is pressed again", async () => {
        const { card } = await mount({ layout: "history", history_days: 7 });
        await vi.waitFor(() => expect(find(card, ".days-plot")).not.toBeNull());
        const shown = () => [".days-label", ".total b"].map((part) => find(card, part)?.textContent);
        const press = async (index: number) => {
            card.renderRoot.querySelectorAll<HTMLButtonElement>("button.bar")[index].click();
            await card.updateComplete;
        };
        const all = shown();
        expect(all).toEqual([expect.stringMatching(/^since \d+\/\d+$/), "5.0 kWh"]);
        await press(0);
        expect(shown()[1]).toBe("0.0 kWh");
        expect(shown()[0]).not.toBe(all[0]);
        expect(card.renderRoot.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
        await press(0);
        expect(shown()).toEqual(all);
    });

    it("has no bars to press without the totals or when read only", async () => {
        for (const config of [{ show_history_totals: false }, { read_only: true }]) {
            const { card } = await mount({ layout: "history", ...config });
            await vi.waitFor(() => expect(find(card, ".bar")).not.toBeNull());
            expect(find(card, "button.bar")).toBeNull();
        }
    });

    it("opens a day to its charges", async () => {
        const { card } = await mount({ layout: "history", history_view: "list" });
        await vi.waitFor(() => expect(find(card, ".day")).not.toBeNull());
        expect(find(card, ".fold")?.hasAttribute("inert")).toBe(true);
        expect(find(card, ".days")?.classList.contains("fades")).toBe(true);
        find(card, ".day button")!.click();
        await card.updateComplete;
        expect(find(card, ".fold")?.hasAttribute("inert")).toBe(false);
        expect(card.renderRoot.querySelectorAll(".charge")).toHaveLength(1);
    });

    it("says in its dialog that it is being read", async () => {
        const { card, callWS } = await mount();
        let answer: (sessions: Session[]) => void = () => undefined;
        callWS.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
        HTMLDialogElement.prototype.showModal = () => undefined;
        find(card, '.buttons [aria-label="History"]')!.click();
        await card.updateComplete;
        expect(find(card, "dialog .message")?.textContent).toBe("Loading…");
        answer([session]);
        await vi.waitFor(() => expect(find(card, "dialog .bar")).not.toBeNull());
    });
});

describe("the line", () => {
    it("says the state and the battery, and opens the whole card with what is read", async () => {
        const { card } = await mount({ layout: "line", rows: 12 });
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
    });

    it("opens again after it was taken off the page with its dialog open", async () => {
        const { card } = await mount({ layout: "line" });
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
            card.setConfig({ type: "custom:ev-charge-card", charger: "entry" });
            const callWS = vi.fn((): Promise<unknown> => Promise.reject({ code: "not_found" }));
            card.hass = { states: {}, language: "en", callWS: callWS as never };
            document.body.append(card);
            await vi.waitFor(() => expect(find(card, ".look-message")?.textContent.trim()).toBe("Charger not found"));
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
        const status: HassEntity = { entity_id: "sensor.status", state: "charging", last_changed: "", attributes: {} };
        card.hass = { ...card.hass!, states: { ...card.hass!.states, "sensor.status": status } };
        await vi.waitFor(() => expect(callWS).toHaveBeenCalledTimes(2));
        await card.updateComplete;
        expect(find(card, ".look-header")).not.toBeNull();
        card.setConfig({ type: "custom:ev-charge-card", charger: "other", show_history: false });
        await vi.waitFor(() => expect(find(card, ".look-message")?.textContent).toContain("is not available"));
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

    it("says when the history can't be read", async () => {
        const card = document.createElement("ev-charge-card");
        card.setConfig({ type: "custom:ev-charge-card", charger: "entry", layout: "history" });
        const callWS = (message: Record<string, unknown>) =>
            String(message.type).endsWith("sessions") ? Promise.reject(new Error()) : Promise.resolve(base);
        card.hass = { states: {}, language: "en", callWS: callWS as never };
        document.body.append(card);
        await vi.waitFor(() => expect(find(card, ".look-message")?.textContent.trim()).toBe("The history is not available right now"));
    });

    it("says when the history has no charges", async () => {
        const card = document.createElement("ev-charge-card");
        card.setConfig({ type: "custom:ev-charge-card", charger: "entry", layout: "history" });
        const callWS = (message: Record<string, unknown>) => Promise.resolve(String(message.type).endsWith("sessions") ? [] : base);
        card.hass = { states: {}, language: "en", callWS: callWS as never };
        document.body.append(card);
        await vi.waitFor(() => expect(find(card, ".look-message")?.textContent.trim()).toBe("No charging history"));
        expect(find(card, ".history")).toBeNull();
    });
});

describe("a chart's keys", () => {
    const press = async (card: EvChargeCard, part: HTMLElement, key: string) => {
        part.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
        await card.updateComplete;
    };
    const quarter = 15 * 60_000;
    const now = () => Math.floor(Date.now() / quarter) * quarter;
    const clock = (at: number) => new Date(at).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });

    it.each([true, false])("go along the quarters from the one under way, with coming prices or without", async (forecast) => {
        const start = Math.floor(Date.now() / 3_600_000) * 3_600_000;
        const prices = Array.from({ length: 24 }, (_, at): [string, number, null] => [
            new Date(start + at * quarter).toISOString(),
            at,
            null,
        ]);
        const { card } = await mount({}, {}, { forecast, prices: forecast ? prices : [] });
        const chart = find(card, forecast ? ".quarters" : ".strip-bar")!;
        const told = () => find(card, ".chart .look-tip b")?.textContent;
        expect(chart.tabIndex).toBe(0);
        await press(card, chart, "ArrowRight");
        await press(card, chart, "ArrowRight");
        expect(told()).toBe(`${clock(now() + 2 * quarter)}–${clock(now() + 3 * quarter)}`);
        await press(card, chart, "ArrowLeft");
        expect(told()).toBe(`${clock(now() + quarter)}–${clock(now() + 2 * quarter)}`);
        chart.dispatchEvent(new FocusEvent("blur"));
        await card.updateComplete;
        expect(told()).toBeUndefined();
    });

    it("go along the days, whose bars are one stop for the Tab key", async () => {
        for (const read_only of [false, true]) {
            const { card } = await mount({ layout: "history", history_days: 7, read_only });
            await vi.waitFor(() => expect(find(card, ".days-plot")).not.toBeNull());
            const plot = find(card, ".days-plot")!;
            const told = () => find(card, ".day-chart .look-tip span b")?.textContent;
            const stops = [plot, ...plot.querySelectorAll<HTMLElement>(".bar")].filter((part) => part.getAttribute("tabindex") === "0");
            expect(stops).toHaveLength(1);
            stops[0].focus();
            await press(card, stops[0], "ArrowLeft");
            expect(told()).toBe("0.0 kWh");
            await press(card, stops[0], "End");
            expect(told()).toBe("5.0 kWh");
            expect(card.renderRoot.querySelectorAll('.days-plot [tabindex="0"]')).toHaveLength(read_only ? 0 : 1);
        }
    });

    it("go along a figure's changes", async () => {
        const { card } = await mount({ car_entities: [{ entity: "sensor.fuel", chart_hours: 11 }] }, { "sensor.fuel": "70" });
        await vi.waitFor(() => expect(find(card, ".mini .trend")).not.toBeNull());
        const tile = find(card, "button.tile")!;
        const told = () => find(card, ".tiles .look-tip span")?.textContent;
        await press(card, tile, "ArrowLeft");
        expect(told()).toBe("30");
        await press(card, tile, "ArrowRight");
        expect(told()).toBe("70");
    });
});

it("keeps the timeline's popup after the tap that opened it", async () => {
    const { card } = await mount();
    const bar = find(card, ".strip-bar")!;
    bar.getBoundingClientRect = () => ({ left: 0, width: 80 }) as DOMRect;
    bar.dispatchEvent(new PointerEvent("pointerdown", { clientX: 40, bubbles: true, composed: true }));
    await card.updateComplete;
    expect(find(card, ".strip .look-tip")).not.toBeNull();
});
