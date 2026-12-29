import { describe, expect, it } from "vitest";

import { LEAST_TRAITS, contentHeight, daysHeight, gapGrowth, partHeights, rowsFor, wholeRowsFor } from "../src/size";
import type { Traits } from "../src/size";
import type { EvChargeCardConfig } from "../src/types";

const ALL: Traits = { battery: true, forecast: true, counted: true, priced: true, buttons: true };
const card = (config: Partial<EvChargeCardConfig> = {}): EvChargeCardConfig => ({
    type: "",
    show_session: false,
    ...config,
});
const rows = (config: Partial<EvChargeCardConfig>, traits = ALL) => rowsFor(contentHeight(partHeights(card(config), traits, false), false));

describe("the card's rows", () => {
    it("grow by one with each row of the chart", () => {
        const four = { car_entities: ["a.a", "a.b", "a.c", "a.d"] };
        expect([1, 2, 3, 4].map((chart_rows) => rows({ ...four, chart_rows }))).toEqual([7, 8, 9, 10]);
        expect(rows(four)).toBe(8);
    });

    it("count the car's figures two to a line", () => {
        const height = (car_entities: string[]) => contentHeight(partHeights(card({ car_entities }), ALL, false), false);
        expect(height(["a.a"])).toBe(height(["a.a", "a.b"]));
        expect(height(["a.a", "a.b", "a.c"]) - height(["a.a"])).toBe(56);
        expect(height(["a.a"]) - height([])).toBe(60);
    });

    it("have the timeline where the coming prices aren't known", () => {
        const unknown = { ...ALL, forecast: false };
        expect(partHeights(card(), unknown, false)).toEqual(partHeights(card({ chart: "timeline" }), unknown, false));
    });

    it("leave the history's charts out when there is nothing in it", () => {
        const only = card({ layout: "history" });
        expect(partHeights(only, ALL, true).length).toBe(partHeights(only, ALL, false).length - 1);
    });

    it("are never more at the least than at the settings' own", () => {
        for (const config of [
            card(),
            card({ chart_rows: 1 }),
            card({ chart: "timeline" }),
            card({ layout: "history" }),
            card({ show_session: true }),
        ]) {
            const sum = (parts: number[]) => parts.reduce((total, part) => total + part, 0);
            for (const forecast of [true, false]) {
                const least = sum(partHeights(config, { ...ALL, forecast }, false, "least"));
                expect(sum(partHeights(config, LEAST_TRAITS, false, "least"))).toBeLessThanOrEqual(least);
                expect(least).toBeLessThanOrEqual(sum(partHeights(config, { ...ALL, forecast }, false)));
            }
        }
    });

    it("have the lowest chart at the least, whatever its height is set to", () => {
        const lowest = partHeights(card({ chart_rows: 1 }), ALL, false);
        expect(partHeights(card({ chart_rows: 4 }), ALL, false, "least")).toEqual(lowest);
    });

    it("have no status under the history's title", () => {
        const history = (config: Partial<EvChargeCardConfig>) => partHeights(card({ layout: "history", ...config }), ALL, false)[0];
        expect([history({}), history({ title: "Charges" }), partHeights(card(), ALL, false)[0]]).toEqual([32, 32, 46]);
    });

    it("leave a hidden header out, or its row alone for the icon or the buttons", () => {
        const parts = (title: string | undefined, buttons: boolean) => partHeights(card({ title }), { ...ALL, buttons }, false);
        const whole = parts(undefined, true);
        expect(parts("Garage", false)).toEqual(whole);
        expect(parts(" ", true)).toEqual([32, ...whole.slice(1)]);
        expect(parts(" ", false)).toEqual([32, ...whole.slice(1)]);
        const bare = card({ title: " ", icon_mode: "custom" });
        expect(partHeights(bare, { ...ALL, buttons: true }, false)).toEqual([32, ...whole.slice(1)]);
        expect(partHeights(bare, { ...ALL, buttons: false }, false)).toEqual(whole.slice(1));
        expect(partHeights({ ...bare, icon: "mdi:car" }, { ...ALL, buttons: false }, false)).toEqual([32, ...whole.slice(1)]);
    });

    it("are whole", () => {
        expect(wholeRowsFor(56)).toBe(56);
        expect(wholeRowsFor(57)).toBe(120);
    });
});

describe("the days", () => {
    const day = (start: number, charges: number) => ({ start, sessions: Array.from({ length: charges }) });

    it("are as high as their lines and the charges of the open ones", () => {
        expect(daysHeight([], new Set())).toBe(0);
        expect(daysHeight([day(2, 3), day(1, 1)], new Set())).toBe(81);
        expect(daysHeight([day(2, 3), day(1, 1)], new Set([2, 9]))).toBe(81 + 3 * 24 + 8);
    });
});

describe("the gaps", () => {
    it("take the room left over, up to 12 px each", () => {
        expect(gapGrowth(30, 5)).toBe(6);
        expect(gapGrowth(200, 5)).toBe(12);
        expect(gapGrowth(-4, 5)).toBe(0);
        expect(gapGrowth(30, 0)).toBe(0);
    });
});
