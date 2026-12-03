import type { ScrollIndicatorConfig } from "./fade";
import type { LovelaceCardConfig } from "./hass";
import type { RowStepConfig } from "./rows";

/** How the charging is shown: over the price curve or on a timeline. */
export const LAYOUTS = ["chart", "timeline"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** Where the history is: in a popup behind a button, or in the card. */
export const HISTORIES = ["button", "card"] as const;
export type HistoryPlace = (typeof HISTORIES)[number];

export const DEFAULT_HISTORY_DAYS = 14;

/** The card's parts, each shown unless set to false. */
export const PARTS = [
    "show_status",
    "show_battery",
    "show_progress",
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

export interface EvChargeCardConfig extends LovelaceCardConfig, RowStepConfig, ScrollIndicatorConfig, Partial<Record<Part, boolean>> {
    /** The charger's config entry. */
    charger?: string;
    /** How the charging is shown. Named so, as Home Assistant sets a `layout` on the card itself. */
    style?: Layout;
    history?: HistoryPlace;
    history_days?: number;
    /** Any entities, shown as the car's figures. */
    car_entities?: (string | CarEntity)[];
}

export interface CarEntity {
    entity: string;
    name?: string;
    /** The hours of the line behind it. None without. */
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
    /** Prices by the starts of their quarters. */
    prices: [string, number][];
    planned: string[];
    charged: string[];
    session: Session | null;
    last_session: Session | null;
}
