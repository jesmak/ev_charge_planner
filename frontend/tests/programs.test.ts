import { describe, expect, it } from "vitest";

import { daysText, parts, problem, ruleText } from "../src/programs";
import type { Words } from "../src/programs";
import type { Period, Program } from "../src/types";

const words: Words = {
    text: (key, values) => [key.replace("program.", ""), ...Object.values(values ?? {})].join(" "),
    number: String,
    format: (at, options) => new Intl.DateTimeFormat("en-GB", options).format(at),
    unit: "c/kWh",
};

const period = (days: number[], start: string, end: string): Period => ({ days, start, end, rule: { kind: "always" } });
const program = (periods: Period[], name = "Own"): Program => ({ id: "own", name, base: { kind: "none" }, periods });

describe("a program", () => {
    it("says its days as runs around the week", () => {
        const said = (...days: number[]) => daysText(days, words);
        expect(said(0, 1, 2, 3, 4, 5, 6)).toBe("every_day");
        expect(said(4, 3, 2, 1, 0)).toBe("weekdays");
        expect(said(6, 0, 1, 2, 3)).toBe("Sun–Thu");
        expect(said(4, 5)).toBe("Two_days Fri Sat");
        expect(said(0, 2, 5, 6)).toBe("Wed, Sat–Mon");
        expect(said()).toBe("no_days");
    });

    it("can't have periods that overlap, over midnight and over the week's end either", () => {
        const wrong = (...periods: Period[]) => problem(program(periods), []);
        expect(wrong(period([0], "21:00", "07:00"), period([1], "07:00", "09:00"))).toBeUndefined();
        expect(wrong(period([0], "21:00", "07:00"), period([1], "06:00", "09:00"))).toBe("overlap");
        expect(wrong(period([6], "21:00", "07:00"), period([0], "06:00", "09:00"))).toBe("overlap");
        expect(wrong(period([0, 1, 2, 3, 4, 5, 6], "07:00", "07:00"))).toBeUndefined();
        expect(wrong(period([], "07:00", "09:00"))).toBe("no_days");
    });

    it("needs a name of its own", () => {
        expect(problem(program([], " "), [])).toBe("no_name");
        expect(problem(program([], "own "), [{ ...program([]), id: "other" }])).toBe("name_taken");
        expect(problem(program([]), [program([])])).toBeUndefined();
    });

    it("draws a night on both of its days, and Sunday's on Monday", () => {
        const night = program([period([6], "18:00", "06:00")]);
        expect(parts(night, 6)).toEqual([{ kind: "always", from: 0.75, to: 1 }]);
        expect(parts(night, 0)).toEqual([{ kind: "always", from: 0, to: 0.25 }]);
        expect(parts(night, 1)).toEqual([]);
    });

    it("says its rules", () => {
        expect(ruleText({ kind: "price", limit: 17 }, words)).toBe("Under 17\u00a0c/kWh");
        expect(ruleText({ kind: "ready", limit: 0, target: "time", amount: 2 }, words, "07:00")).toBe(
            "ready 2\u00a0h 7:00, under 0\u00a0c/kWh",
        );
        expect(ruleText({ kind: "ready", limit: null, target: "percent", amount: 90 }, words, "07:00")).toBe("ready 90\u00a0% 7:00");
    });
});
