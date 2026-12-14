import type { ActionConfig, LovelaceCardConfig } from "./hass";
import type { SizeConfig } from "./list-size";

/** The whole card, or one row that opens it. */
export const LAYOUTS = ["full", "line"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** How the charging is drawn: over the price curve or on a timeline. */
export const CHARTS = ["prices", "timeline"] as const;
export type ChartKind = (typeof CHARTS)[number];

/** Where the history is: in a popup behind a button, or in the card. */
export const HISTORIES = ["button", "card"] as const;
export type HistoryPlace = (typeof HISTORIES)[number];

export const DEFAULT_HISTORY_DAYS = 14;
export const MAX_HISTORY_DAYS = 60;

/** The card's parts in its order, each shown unless set to false. */
export const PARTS = [
    "show_status",
    "show_battery",
    "show_plan",
    "show_chart",
    "show_legend",
    "show_modes",
    "show_settings",
    "show_car",
    "show_session",
    "show_history",
] as const;
export type Part = (typeof PARTS)[number];

/** What a tap, a hold and a double tap on one of the car's figures do, each for the figure's own entity. */
export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

export interface EvChargeCardConfig extends LovelaceCardConfig, SizeConfig, ActionsConfig, Partial<Record<Part, boolean>> {
    /** The charger's config entry. */
    charger?: string;
    layout?: Layout;
    chart?: ChartKind;
    /** The price chart's height in a sections view's rows, its axis included. */
    chart_rows?: number | null;
    history?: HistoryPlace;
    history_days?: number;
    /** No buttons, for a dashboard nobody touches. */
    read_only?: boolean;
    /** Any entities, shown as the car's figures. */
    car_entities?: (string | CarEntity)[];
}

export function showsPart(config: EvChargeCardConfig | undefined, part: Part): boolean {
    return config?.[part] ?? true;
}

/** Where the history is, if it is shown. */
export function historyPlace(config: EvChargeCardConfig | undefined): HistoryPlace | undefined {
    return showsPart(config, "show_history") ? (config?.history ?? "card") : undefined;
}

export interface CarEntity {
    entity: string;
    name?: string;
    /** The hours of the chart beside it. None without. */
    chart_hours?: number;
}

/** The car's entities in one form. One being added in the editor may have no entity yet. */
export function carEntities(config: EvChargeCardConfig | undefined): CarEntity[] {
    return (config?.car_entities ?? [])
        .map((entry) => (typeof entry === "string" ? { entity: entry } : entry))
        .filter((entry) => Boolean(entry?.entity));
}

export interface Session {
    start: string;
    end: string;
    energy: number;
    /** In the currency. Null when some of the energy had no price. */
    cost: number | null;
    held: boolean;
    full: boolean;
}

export type Target = "percent" | "energy" | "time";

/** Whether to charge, and how. A limit is a price to stay under. */
export type Rule =
    | { kind: "ready"; limit?: number | null; target: Target; amount: number }
    | { kind: "price"; limit: number }
    | { kind: "always" | "none" };

/** A rule on some weekdays, Monday 0. Past midnight when it ends before it starts, and a whole day when at the same time. */
export interface Period {
    days: number[];
    start: string;
    end: string;
    rule: Rule;
}

export interface Program {
    /** Empty for one not saved yet. */
    id: string;
    name: string;
    /** What is followed outside the periods. */
    base: Rule;
    periods: Period[];
}

/** What the integration's `ev_charge_planner/charger` command hands over. */
export interface Charger {
    name: string;
    /** The integration's entities by their keys. */
    entities: Record<string, string>;
    currency: string;
    price_kind: "none" | "fixed" | "sensor";
    /** What a price is multiplied by for currency: 0.01 when prices are in hundredths. */
    price_scale: number;
    price_unit: string | null;
    /** Whether the price sensor has coming prices. */
    forecast: boolean;
    power: number | null;
    capacity: number | null;
    counts_energy: boolean;
    /** The quarters' starts, prices and the limits in force. */
    prices: [string, number, number | null][];
    programs: Program[];
    /** The id of the program in use. */
    program: string;
    planned: string[];
    charged: string[];
    session: Session | null;
    last_session: Session | null;
}
