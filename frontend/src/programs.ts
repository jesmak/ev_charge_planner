/** The programs the charging follows: what they say, and what keeps one from being saved. */
import { clock, lower, upper } from "./charging";
import { dateFormat } from "./format";
import type { Period, Program, Rule } from "./types";

const DAY = 24 * 60;
const WEEK = 7 * DAY;
/** 1 January 2024 was a Monday. */
const MONDAY = Date.UTC(2024, 0, 1);
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** How the card writes things, in its language and the charger's unit. */
export interface Words {
    text: (key: string, values?: Record<string, string>) => string;
    number: (value: number, digits: number, most?: number) => string;
    format: (at: number, options: Intl.DateTimeFormatOptions) => string;
    /** The prices' unit. */
    unit: string;
}

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export function dayName(day: number, words: Words, weekday: "short" | "long" = "short"): string {
    return words.format(MONDAY + day * DAY * 60_000, { weekday, timeZone: "UTC" });
}

/** A period's starts and ends in minutes of the week from Monday's midnight. An end may be past the week's. */
export function spans(period: Period): [number, number][] {
    const start = minutes(period.start);
    const length = (minutes(period.end) - start + DAY) % DAY || DAY;
    return period.days.map((day) => [day * DAY + start, day * DAY + start + length]);
}

/** Why a program can't be saved, as the integration names it. */
export function problem(program: Program, others: Program[]): string | undefined {
    const name = program.name.trim();
    if (!name) {
        return "no_name";
    }
    if (others.some((other) => other.id !== program.id && other.name.toLowerCase() === name.toLowerCase())) {
        return "name_taken";
    }
    if (program.periods.some((period) => !period.days.length)) {
        return "no_days";
    }
    const taken = program.periods.flatMap(spans).sort(([a], [b]) => a - b);
    // The first again a week later, as Sunday's period may reach into Monday.
    const round = [...taken, ...taken.slice(0, 1).map(([start, end]) => [start + WEEK, end + WEEK])];
    return round.some(([, end], index) => index + 1 < round.length && end > round[index + 1][0]) ? "overlap" : undefined;
}

/** The parts of a weekday that the periods take, as shares of the day. */
export function parts(program: Program, day: number): { kind: Rule["kind"]; from: number; to: number }[] {
    const midnight = day * DAY;
    return program.periods.flatMap((period) =>
        spans(period)
            .flatMap(([start, end]) => [
                [start, end],
                [start - WEEK, end - WEEK],
            ])
            .map(([start, end]) => ({
                kind: period.rule.kind,
                from: (Math.max(start, midnight) - midnight) / DAY,
                to: (Math.min(end, midnight + DAY) - midnight) / DAY,
            }))
            .filter(({ from, to }) => to > from),
    );
}

/** Weekdays in words. Runs go around the week, such as Sunday to Thursday. */
export function daysText(days: number[], words: Words): string {
    const said = { "0123456": "every_day", "01234": "weekdays", "56": "weekends", "": "no_days" }[[...days].sort().join("")];
    if (said) {
        return words.text(`program.${said}`);
    }
    const on = (day: number) => days.includes(day % 7);
    const runs = [0, 1, 2, 3, 4, 5, 6]
        .filter((day) => on(day) && !on(day + 6))
        .map((first) => {
            let last = first;
            while (on(last + 1)) {
                last += 1;
            }
            const [from, to] = [first, last % 7].map((day) => dayName(day, words));
            return last === first ? from : last === first + 1 ? words.text("program.two_days", { from, to }) : `${from}–${to}`;
        });
    return upper(runs.join(", "));
}

export function clockText(time: string, words: Words): string {
    return words.format(minutes(time) * 60_000, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
}

export function whenText(period: Period, words: Words): string {
    return words.text("program.when", {
        days: daysText(period.days, words),
        start: clockText(period.start, words),
        end: clockText(period.end, words),
    });
}

export const TARGET_UNITS = { percent: "%", energy: "kWh", time: "h" };

const priceText = (limit: number, words: Words) => `${words.number(limit, 0, 3)}\u00a0${words.unit}`.trim();

const targetText = (rule: Extract<Rule, { kind: "ready" }>, words: Words) =>
    `${words.number(rule.amount, 0, 2)}\u00a0${TARGET_UNITS[rule.target]}`;

/** What a rule does. Ready-by is ready by the end of its period. */
export function ruleText(rule: Rule, words: Words, end = ""): string {
    const under = (limit: number) => words.text("program.under", { limit: priceText(limit, words) });
    switch (rule.kind) {
        case "price":
            return upper(under(rule.limit ?? 0));
        case "ready": {
            const ready = words.text("program.ready", { target: targetText(rule, words), time: clockText(end, words) });
            return typeof rule.limit === "number" ? `${ready}, ${under(rule.limit)}` : ready;
        }
        default:
            return words.text(`program.${rule.kind}`);
    }
}

/** What the program does outside its periods. */
export function otherwiseText(program: Program, words: Words): string {
    return `${words.text("program.otherwise")} ${lower(ruleText(program.base, words))}`;
}

/** A rule as a part of a sentence. */
function doing(rule: Rule, words: Words, end: string): string {
    if ((rule.kind !== "price" && rule.kind !== "ready") || typeof rule.limit !== "number") {
        return lower(ruleText(rule, words, end));
    }
    const limit = priceText(rule.limit, words);
    return rule.kind === "price"
        ? words.text("program.charges_under", { limit })
        : words.text("program.ready_under", { target: targetText(rule, words), time: clockText(end, words), limit });
}

/** What the program does at a moment in the zone, and what it does after that when it is something else. */
export function outlook(program: Program, at: number, zone: string | undefined, words: Words): string {
    const weekday = dateFormat("en-GB", { weekday: "short", timeZone: zone }).format(at);
    const now = WEEKDAYS.indexOf(weekday) * DAY + minutes(clock(at, zone));
    // Sunday's period may reach into Monday, where the week's minutes start again.
    const periodAt = (minute: number) =>
        program.periods.find((period) =>
            spans(period).some(([start, end]) => [minute, minute + WEEK].some((each) => start <= each && each < end)),
        );
    const doingAt = (minute: number) => {
        const period = periodAt(minute);
        return doing(period?.rule ?? program.base, words, period?.end ?? "");
    };
    const said = doingAt(now);
    const next = program.periods
        .flatMap(spans)
        .flat()
        .map((edge) => (edge - now + WEEK) % WEEK || WEEK)
        .sort((a, b) => a - b)
        .find((away) => doingAt((now + away) % WEEK) !== said);
    if (next === undefined) {
        return upper(said);
    }
    const minute = (now + next) % WEEK;
    const period = periodAt(minute);
    const days = next < DAY ? "" : dayName(Math.floor(minute / DAY), words);
    const start = words.format((minute % DAY) * 60_000, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
    const when = period
        ? words.text("program.when", { days, start, end: clockText(period.end, words) })
        : words.text("program.from", { days, start });
    return `${upper(said)}. ${upper(when.trim())} ${doingAt(minute)}.`;
}
