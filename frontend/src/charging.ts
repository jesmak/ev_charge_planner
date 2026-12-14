/** What the card works out from what the integration hands over. */
import { niceUp } from "./scale";
import type { Charger, Session } from "./types";

export const SLOT_MS = 15 * 60_000;
const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const DAY_MINUTES = 24 * 60;

const clocks = new Map<string | undefined, Intl.DateTimeFormat>();

/** The clock at a moment in a time zone, as the entities have it, such as 07:00. */
export function clock(at: number, zone: string | undefined): string {
    // Kept, as making a formatter is slow and the chart needs the clock many times each time it is drawn.
    let format = clocks.get(zone);
    if (!format) {
        format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });
        clocks.set(zone, format);
    }
    return format.format(at);
}

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** The start of the zone's own hour, which isn't UTC's in a zone with a half-hour offset. */
export function hourStart(at: number, zone: string | undefined): number {
    return Math.floor(at / MINUTE_MS) * MINUTE_MS - (minutes(clock(at, zone)) % 60) * MINUTE_MS;
}

/** The next moment a zone's clock shows a time, such as 07:00. */
export function nextTime(time: string, now: number, zone: string | undefined): number | undefined {
    const wanted = minutes(time);
    if (Number.isNaN(wanted)) {
        return undefined;
    }
    const from = Math.ceil(now / MINUTE_MS) * MINUTE_MS;
    const at = from + ((wanted - minutes(clock(from, zone)) + DAY_MINUTES) % DAY_MINUTES) * MINUTE_MS;
    // A clock change on the way moves it.
    const off = (wanted - minutes(clock(at, zone)) + 1.5 * DAY_MINUTES) % DAY_MINUTES;
    return at + (off - DAY_MINUTES / 2) * MINUTE_MS;
}

export interface Slot {
    start: number;
    price?: number;
    /** The price limit in force then. */
    limit?: number;
    planned: boolean;
    charged: boolean;
}

/** The quarters drawn: from this hour, or the session's start up to 12 hours back, to the end of what is known. */
export function slots(charger: Charger, now: number, zone: string | undefined): Slot[] {
    const prices = new Map(charger.prices.map(([start, price, limit]) => [Date.parse(start), { price, limit: limit ?? undefined }]));
    const planned = new Set(charger.planned.map((start) => Date.parse(start)));
    const charged = new Set(charger.charged.map((start) => Date.parse(start)));
    const hour = hourStart(now, zone);
    const session = charger.session ? Math.floor(Date.parse(charger.session.start) / SLOT_MS) * SLOT_MS : hour;
    const from = Math.min(hour, Math.max(session, hour - 12 * HOUR_MS));
    // Without coming prices, the next 12 hours, for the plan to have its place.
    const known = charger.forecast ? Math.max(hour + HOUR_MS, ...[...prices.keys()].map((start) => start + SLOT_MS)) : hour + 12 * HOUR_MS;
    const to = Math.min(Math.max(known, ...[...planned].map((start) => start + SLOT_MS)), hour + 36 * HOUR_MS);
    const found: Slot[] = [];
    for (let start = from; start < to; start += SLOT_MS) {
        found.push({
            start,
            ...(charger.forecast ? prices.get(start) : undefined),
            planned: planned.has(start) && start + SLOT_MS > now,
            charged: charged.has(start) && charger.session !== null && start >= session,
        });
    }
    return found;
}

/** When the run under way ends for a pause, and when the next one and the whole plan do. */
export function runs(charger: Charger, now: number): { pause?: number; next?: number; finish?: number } {
    const starts = charger.planned
        .map((start) => Date.parse(start))
        .filter((start) => start + SLOT_MS > now)
        .sort((a, b) => a - b);
    if (!starts.length) {
        return {};
    }
    const finish = starts[starts.length - 1] + SLOT_MS;
    if (starts[0] > now) {
        return { next: starts[0], finish };
    }
    const last = starts.findIndex((start, index) => starts[index + 1] !== start + SLOT_MS);
    return last === starts.length - 1 ? { finish } : { pause: starts[last] + SLOT_MS, next: starts[last + 1], finish };
}

export interface Sentence {
    icon: string;
    /** The colour of the state, which the icon and its disc have. */
    color: string;
    /** Whether the icon blinks, as the user has something to do. */
    blinks: boolean;
    title: string;
    /** The line under the title. */
    detail?: string;
    /** What the line layout says of it, and the moment alone for where the words don't fit. */
    brief?: { text: string; short?: string };
}

export interface Said {
    status: string;
    /** The mode, or the program it follows. */
    mode: string;
    /** The mode or the program changed to when the car leaves, when it is another than the one in use. */
    leaving?: string;
    reason?: string;
    reachable?: boolean;
    /** The price limit in force. */
    limit?: number;
    /** What ready-by charges to, with its unit. */
    target?: string;
    /** What the charger does by itself while the integration is off. */
    charger?: string;
}

/** A text with its first letter in upper case. */
export const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

const COLORS = {
    success: "var(--success-color, #43a047)",
    warning: "var(--warning-color, #ffa600)",
    error: "var(--error-color, #db4437)",
    info: "var(--info-color, #039be5)",
    neutral: "var(--secondary-text-color)",
};

const LOOKS: Record<string, [string, keyof typeof COLORS]> = {
    off: ["mdi:power-standby", "neutral"],
    unavailable: ["mdi:help-circle", "neutral"],
    charging: ["mdi:lightning-bolt", "success"],
    full: ["mdi:battery-check", "success"],
    target_reached: ["mdi:check", "success"],
    not_responding: ["mdi:alert-circle", "error"],
    blocked: ["mdi:cancel", "error"],
    not_plugged: ["mdi:power-plug-off", "neutral"],
    home_not_plugged: ["mdi:power-plug-off", "error"],
    price_too_high: ["mdi:cash-clock", "warning"],
    no_price: ["mdi:database-off", "warning"],
    waiting_for_prices: ["mdi:timer-sand", "warning"],
    target_unavailable: ["mdi:help-circle", "warning"],
    too_late: ["mdi:clock-alert", "warning"],
};

/** What the charging does, in a title, and what comes next, in a line. */
export function sentence(
    said: Said,
    charger: Charger,
    now: number,
    text: (key: string, values?: Record<string, string>) => string,
    time: (at: number) => string,
    number: (value: number, digits: number) => string,
): Sentence {
    const { pause, next, finish } = runs(charger, now);
    const [icon, color] = LOOKS[said.status] ?? ["mdi:clock-outline", "info"];
    const starts = (key = "starts") => (next === undefined ? undefined : text(`sentence.${key}`, { time: time(next) }));
    const price = (value: number) => `${number(value, 2)} ${charger.price_unit ?? ""}`.trim();
    const power = charger.power ? number(charger.power, 1) : undefined;
    let detail: string | undefined;
    let brief: Sentence["brief"];
    switch (said.status) {
        case "off":
            if (said.charger) {
                detail = said.charger === "charging" && power ? text("charger.charging_power", { power }) : text(`charger.${said.charger}`);
            }
            break;
        case "charging": {
            const powered = power ? "power_" : "";
            if (finish === undefined) {
                detail = power && text("sentence.power", { power });
                break;
            }
            const times = { power: power ?? "", time: time(finish) };
            detail =
                pause === undefined
                    ? text(`sentence.${powered}finish`, times)
                    : text(`sentence.${powered}pause`, { ...times, pause: time(pause) });
            brief = { text: text("sentence.finish", times), short: times.time };
            break;
        }
        case "price_too_high":
            detail = starts() ?? (said.limit === undefined ? undefined : text("sentence.limit", { limit: price(said.limit) }));
            break;
        case "waiting_for_prices":
            detail = starts("latest");
            break;
        case "waiting_for_slot":
        case "waiting_for_period":
        case "no_price":
            detail = starts();
            break;
        case "waiting_for_car":
        case "target_unavailable":
        case "too_late":
            detail = text(`sentence.${said.status}`);
            break;
        case "target_reached":
            detail = said.target && text("sentence.target_reached", { target: said.target });
            break;
        case "not_plugged":
        case "home_not_plugged":
            detail = said.mode;
            break;
        case "not_responding":
            detail = said.reason ? text(`reason.${said.reason}`) : undefined;
            break;
    }
    if (
        said.reachable === false &&
        !["off", "not_plugged", "home_not_plugged", "full", "target_reached", "not_responding"].includes(said.status)
    ) {
        detail = text("sentence.unreachable");
        brief = undefined;
    } else if (!brief && detail && next !== undefined && (detail === starts() || detail === starts("latest"))) {
        brief = { text: detail, short: time(next) };
    }
    const leaving = said.leaving && text("sentence.leaving", { mode: said.leaving });
    return {
        icon,
        color: COLORS[color],
        blinks: said.status === "home_not_plugged",
        title: text(`status.${said.status}`),
        detail: upper([detail, leaving].filter(Boolean).join(", ")) || undefined,
        // One row has no room for what happens later.
        brief: brief ?? (detail ? { text: detail } : undefined),
    };
}

export interface Day {
    start: number;
    energy: number;
    /** Undefined when none of the day's energy has a price. */
    price?: number;
    /** In the currency, of the sessions that have one. */
    cost?: number;
    /** The day's sessions, the oldest first. */
    sessions: Session[];
}

/** One for each zone, as making one is slow and the history asks for every charge's day on every redraw. */
const dates = new Map<string | undefined, Intl.DateTimeFormat>();

/** The local day's number, so that days compare across a clock change. */
function dayNumber(at: number, zone: string | undefined): number {
    let format = dates.get(zone);
    if (!format) {
        format = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
        dates.set(zone, format);
    }
    return Math.round(Date.parse(`${format.format(at)}T00:00:00Z`) / DAY_MS);
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** What sessions cost, leaving out those without a price. Undefined when none has one. */
export function totalCost(sessions: Session[]): number | undefined {
    const costs = sessions.flatMap(({ cost }) => (cost === null ? [] : [cost]));
    return costs.length ? sum(costs) : undefined;
}

/** The mean price of sessions, in currency per kWh, by the energy that has a price. */
export function meanPrice(sessions: Session[]): number | undefined {
    const priced = sessions.filter((session) => session.cost !== null && session.energy > 0);
    const energy = sum(priced.map((session) => session.energy));
    return energy > 0 ? sum(priced.map((session) => session.cost!)) / energy : undefined;
}

/** The sessions of the last days, today included, the oldest first. */
export function recent(sessions: Session[], days: number, now: number, zone: string | undefined): Session[] {
    const first = dayNumber(now, zone) - days + 1;
    // All charges ever are kept, so most are told to be older without working out their day.
    const oldest = now - (days + 1) * DAY_MS;
    return sessions.filter(({ start }) => Date.parse(start) >= oldest && dayNumber(Date.parse(start), zone) >= first);
}

/** The days with their sessions, each by when it started. */
export function daily(sessions: Session[], days: number, now: number, zone: string | undefined): Day[] {
    const today = dayNumber(now, zone);
    const dayOf = sessions.map((session) => dayNumber(Date.parse(session.start), zone));
    return Array.from({ length: days }, (_, index) => {
        const day = today - days + 1 + index;
        const own = sessions.filter((_, at) => dayOf[at] === day);
        // Noon in UTC is the same date in UTC, which the day is written in.
        return {
            start: day * DAY_MS + 12 * HOUR_MS,
            energy: sum(own.map((session) => session.energy)),
            price: meanPrice(own),
            cost: totalCost(own),
            sessions: own,
        };
    });
}

/** Where a price is between the cheapest and the dearest, 0 to 1. One beyond either is at that end. */
export function between(price: number, low: number, high: number): number {
    return high > low ? Math.min(Math.max((price - low) / (high - low), 0), 1) : 0;
}

/** A scale of three or four round steps, from `low` under zero to `high` over it. */
export function priceScale(high: number, low: number): { step: number; above: number; below: number } {
    let step = niceUp((high + low) / 4);
    const count = (value: number) => (step && value > 0 ? Math.ceil(value / step - 1e-9) : 0);
    // Rounded up on each side of zero, there may be one too many.
    while (count(high) + count(low) > 4) {
        step = niceUp(step * 1.01);
    }
    return { step, above: count(high), below: count(low) };
}

/** The colour of a price, from cheap to dear, in the theme's colours. */
export function priceColor(share: number): string {
    return `color-mix(in oklab, var(--error-color, #db4437) ${Math.round(share * 100)}%, var(--success-color, #43a047))`;
}

/** The quarters' prices as a gradient from the cheapest one's colour to the dearest one's, clear where none is known. */
export function priceLine(list: Slot[]): string {
    const prices = list.map(({ price }) => price).filter((price) => price !== undefined);
    const [low, high] = [Math.min(...prices), Math.max(...prices)];
    const color = ({ price }: Slot) => (price === undefined ? "transparent" : priceColor(between(price, low, high)));
    return `linear-gradient(to right, ${list.map((slot, index) => `${color(slot)} ${((index + 0.5) / list.length) * 100}%`).join(", ")})`;
}

/** The next value of a stepped number, on the step's multiples and within its limits. */
export function stepped(value: number, step: number, direction: 1 | -1, min: number, max: number): number {
    const places = Math.round((value / step) * 1e6) / 1e6;
    const next = (direction > 0 ? Math.floor(places) + 1 : Math.ceil(places) - 1) * step;
    return Math.round(Math.min(max, Math.max(min, next)) * 1e6) / 1e6;
}
