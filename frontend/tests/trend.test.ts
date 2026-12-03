import { describe, expect, it, vi } from "vitest";

import { HOUR_MS, midnights, reading, readTrends, since, trendPaths, valueAt } from "../src/trend";
import type { Reading } from "../src/trend";

const list: Reading[] = [{ time: 0, value: 10 }, { time: 50, value: 20 }, { time: 60 }, { time: 80, value: 10 }];

describe("a tile's line", () => {
    it("takes only numbers as values", () => {
        expect(["1.5", "0", "", " ", "unavailable", "on"].map((state) => reading(0, state).value)).toEqual([
            1.5,
            0,
            undefined,
            undefined,
            undefined,
            undefined,
        ]);
    });

    it("has the value there was at a moment", () => {
        expect([-1, 0, 49, 50, 60, 90].map((time) => valueAt(list, time))).toEqual([undefined, 10, 10, 20, undefined, 10]);
    });

    it("starts with the value it already had", () => {
        expect(since(list, 55).map(({ time, value }) => [time, value])).toEqual([
            [55, 20],
            [60, undefined],
            [80, 10],
        ]);
    });

    it("goes in steps and breaks where nothing is known", () => {
        expect(trendPaths(list, 0, 100)).toEqual({
            line: "M0 92H500V8H600M800 92H1000",
            area: "M0 92H500V8H600V100H0ZM800 92H1000V100H800Z",
        });
    });

    it("is in the middle when its value stays the same, and nowhere without a number", () => {
        expect(trendPaths([{ time: 0, value: 21 }], 0, 100)?.line).toBe("M0 50H1000");
        expect(trendPaths([{ time: 0 }], 0, 100)).toBeUndefined();
    });

    it("reaches to the values it is given", () => {
        expect(trendPaths([{ time: 0, value: 75 }], 0, 100, [0, 100])?.line).toBe("M0 30.8H1000");
    });

    it("has a lowest of zero at the bottom", () => {
        expect(
            trendPaths(
                [
                    { time: 0, value: 0 },
                    { time: 50, value: 5 },
                ],
                0,
                100,
            )?.line,
        ).toBe("M0 99H500V8H1000");
        expect(trendPaths([{ time: 0, value: 0 }], 0, 100)?.line).toBe("M0 99H1000");
    });

    it("keeps the extremes of more readings than it has room for", () => {
        const many = Array.from({ length: 50_000 }, (_, time) => ({
            time,
            value: time === 20_003 ? 500 : time === 30_007 ? -500 : time % 7,
        }));
        const { line } = trendPaths(many, 0, 50_000)!;
        expect(line.length).toBeLessThan(20_000);
        expect(line).toContain("V8H");
        expect(line).toContain("V92H");
    });

    it("has the zone's midnights, over a clock change too", () => {
        const at = (time: string) => Date.parse(time);
        expect(midnights(at("2026-03-28T10:00Z"), at("2026-03-30T10:00Z"), "Europe/Helsinki")).toEqual([
            at("2026-03-28T22:00Z"),
            at("2026-03-29T21:00Z"),
        ]);
    });

    it("is read for as many hours as each entity has", async () => {
        const callWS = vi.fn((message: Record<string, unknown>) =>
            Promise.resolve(Object.fromEntries((message.entity_ids as string[]).map((id) => [id, [{ s: "5", lu: 7 }]]))),
        );
        const now = 200 * HOUR_MS;
        const hours = new Map(Object.entries({ "sensor.a": 48, "sensor.b": 12, "sensor.c": 48 }));
        const trends = await readTrends({ states: {}, callWS: callWS as never }, hours, now);
        expect(callWS.mock.calls.map(([{ start_time, entity_ids }]) => [start_time, entity_ids])).toEqual([
            [new Date(now - 48 * HOUR_MS).toISOString(), ["sensor.a", "sensor.c"]],
            [new Date(now - 12 * HOUR_MS).toISOString(), ["sensor.b"]],
        ]);
        expect(trends.get("sensor.b")).toEqual([{ time: 7000, value: 5 }]);
    });
});
