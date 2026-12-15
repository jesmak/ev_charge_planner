/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    attributes: Record<string, unknown>;
}

/** One part of an entity's name, as `formatEntityName` puts them together. */
export interface NamePart {
    type: "entity" | "device";
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    callWS?<T>(message: Record<string, unknown>): Promise<T>;
    callService?(domain: string, service: string, data: Record<string, unknown>, target: { entity_id: string }): Promise<unknown>;
    formatEntityState?(state: HassEntity, value?: string): string;
    formatEntityName?(state: HassEntity, parts: NamePart[]): string;
    language?: string;
    locale?: { language?: string };
    config?: { time_zone?: string };
}

export interface LovelaceCardConfig {
    type: string;
    [key: string]: unknown;
}

/** A tap, hold or double tap action, which Home Assistant's own handler reads. */
export interface ActionConfig {
    action: string;
    [key: string]: unknown;
}
