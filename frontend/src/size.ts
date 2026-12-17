/**
 * The card's height, from its configuration and what its charger has, never from the card's width or what the charging
 * is doing. The history's list of days is the one part that varies. The card takes whole rows of a sections view, and
 * its chart, or its list without one, has what the rows leave over.
 */
import { rowsHeight } from "./list-size";
import { carEntities, hasIcon, historyView, isHistory, ownTitle, showsPart } from "./types";
import type { EvChargeCardConfig } from "./types";

/** A row of a sections view with the gap under it, and the gap alone. */
const ROW_STEP_PX = 64;
const ROW_GAP_PX = 8;
/** The gap between a card's parts, and its padding and border top and bottom together, with the 16 px padding. */
export const PART_GAP = 12;
const EDGES = 2 * 16 + 2 * 1;

const HEADER = 32;
/** The line under the title, which starts 2 px higher than the title's row ends. */
const SUB = 14;
const BATTERY = 36;
const PLAN = 18;
/** The progress line under the plan, with the gap over it. */
const PROGRESS = 10;
/** The timeline's bar with its axis, and what the prices in the bar's lower half add to it. */
const STRIP = 32;
const STRIP_PRICES = 6;
const MODES = 42;
/** The mode's line is 32 px high, 4 px nearer to the modes than parts are to each other. */
const SETTINGS = 28;
export const TILE = 48;
export const TILE_GAP = 8;
const TOTALS = 60;
export const HISTORY_CHART = 138;
/** The history's line when there is nothing to draw, as high as its icon. */
export const MESSAGE = 20;

/** A day's line with the rule over it, and a charge's line under it with the room under the last one. */
const DAY = 41;
const CHARGE = 24;
const CHARGES_END = 8;
/** The least of the days that stays in view when the card is held lower than its content. */
export const LIST_LEAST = 2 * DAY;

/** The most a card without a chart or a list adds to each gap. */
const GAP_GROWS = 12;

export const CHART_ROWS = [1, 2, 3, 4];
export const DEFAULT_CHART_ROWS = 2;

/** What of a charger decides which of the card's parts there are. */
export interface Traits {
    /** The battery level is known. */
    battery: boolean;
    /** Coming prices are known. */
    forecast: boolean;
    /** The energy taken is counted, and it has a price. */
    counted: boolean;
    priced: boolean;
    /** The header has a button. */
    buttons: boolean;
}

/** A charger that needs the least room, which the least a card can be held to is counted with. */
export const LEAST_TRAITS: Traits = { battery: false, forecast: false, counted: false, priced: false, buttons: false };

type Fill = "least" | "preferred";

/** The chart's height with its axis, so that a row more makes the card a row higher. */
export function chartHeight(rows: number): number {
    return rows * ROW_STEP_PX - PART_GAP;
}

/** Whether the plan is drawn over the prices, which it needs to know. */
export function overPrices(config: EvChargeCardConfig, traits: Traits): boolean {
    return config.chart !== "timeline" && traits.forecast;
}

const tiles = (count: number) => {
    const lines = Math.ceil(count / 2);
    return lines ? [lines * TILE + (lines - 1) * TILE_GAP] : [];
};

/** Whether there is anything to put in the header. */
export function hasHeader(config: EvChargeCardConfig, buttons: boolean): boolean {
    return ownTitle(config) !== "" || hasIcon(config) || buttons;
}

/** The heights of the card's parts but the history's list. `empty` is a history with no charges. */
export function partHeights(config: EvChargeCardConfig, traits: Traits, empty: boolean, fill: Fill = "preferred"): number[] {
    const shows = (part: Parameters<typeof showsPart>[1]) => showsPart(config, part);
    const battery = shows("show_battery") && traits.battery;
    const curve = overPrices(config, traits);
    return [
        ...(hasHeader(config, traits.buttons) ? [HEADER + (!isHistory(config) && ownTitle(config) !== "" ? SUB : 0)] : []),
        ...(battery ? [BATTERY] : []),
        ...(shows("show_plan") ? [PLAN + (battery ? 0 : PROGRESS)] : []),
        ...(shows("show_chart")
            ? curve
                ? [chartHeight(fill === "least" ? CHART_ROWS[0] : (config.chart_rows ?? DEFAULT_CHART_ROWS))]
                : [STRIP + (traits.forecast ? STRIP_PRICES : 0)]
            : []),
        ...(shows("show_modes") ? [MODES] : []),
        ...(shows("show_settings") ? [SETTINGS] : []),
        ...(shows("show_car") ? tiles(carEntities(config).length) : []),
        ...(shows("show_session") && traits.counted ? tiles(traits.priced ? 4 : 2) : []),
        ...(isHistory(config) && empty ? [MESSAGE] : []),
        ...(isHistory(config) && !empty && traits.counted
            ? [
                  ...((config.show_history_totals ?? true) ? [TOTALS] : []),
                  ...(historyView(config, traits.counted) === "chart" ? [HISTORY_CHART] : []),
              ]
            : []),
    ];
}

/** What the parts take with the card's edges and the gaps between them, the list's own gap with it when it has one. */
export function contentHeight(parts: number[], list: boolean): number {
    return EDGES + parts.reduce((total, part) => total + part, 0) + PART_GAP * Math.max(parts.length - 1 + (list ? 1 : 0), 0);
}

/** The height of the days' lines, with the charges of those that are open. The first one has no rule. */
export function daysHeight(days: { start: number; sessions: unknown[] }[], open: ReadonlySet<number>): number {
    const opened = days.filter((day) => open.has(day.start)).reduce((sum, day) => sum + day.sessions.length * CHARGE + CHARGES_END, 0);
    return days.length ? days.length * DAY - 1 + opened : 0;
}

/** What each gap grows by when the rows leave room and there is neither a chart nor a list to take it. */
export function gapGrowth(spare: number, gaps: number): number {
    return gaps > 0 ? Math.min(Math.max(spare, 0) / gaps, GAP_GROWS) : 0;
}

/** The whole rows of a sections view that hold that many pixels. */
export function rowsFor(pixels: number): number {
    return Math.max(1, Math.ceil((pixels + ROW_GAP_PX) / ROW_STEP_PX - 1e-9));
}

export function wholeRowsFor(pixels: number): number {
    return rowsHeight(rowsFor(pixels));
}
