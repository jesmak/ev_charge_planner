/** The card's visual editor. The height mode is set in YAML only. */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { DEFAULT_SCROLL_INDICATOR, DOMAIN } from "./const";
import { scrollIndicatorData, scrollIndicatorSchema, tidyScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { rowStepData, rowStepSchema, tidyRowStep } from "./rows";
import { MAX_TREND_HOURS } from "./trend";
import { carEntities, DEFAULT_HISTORY_DAYS, HISTORIES, LAYOUTS, PARTS } from "./types";
import type { EvChargeCardConfig } from "./types";

const DEFAULTS: Record<string, unknown> = {
    style: "chart",
    history: "card",
    history_days: DEFAULT_HISTORY_DAYS,
    ...Object.fromEntries(PARTS.map((part) => [part, true])),
};

function carField(text: (key: string) => string) {
    return {
        name: "car_entities",
        selector: {
            object: {
                multiple: true,
                label_field: "entity",
                description_field: "name",
                fields: {
                    entity: { label: text("editor.car_entity"), required: true, selector: { entity: {} } },
                    // ha-form's computeHelper doesn't reach a field in here.
                    name: { label: text("editor.car_name"), description: text("editor.car_name_helper"), selector: { text: {} } },
                    chart_hours: {
                        label: text("editor.car_chart_hours"),
                        description: text("editor.car_chart_hours_helper"),
                        selector: { number: { min: 1, max: MAX_TREND_HOURS, mode: "box" } },
                    },
                },
            },
        },
    };
}

function schema(config: EvChargeCardConfig, text: (key: string) => string) {
    const select = (name: string, values: readonly string[]) => ({
        name,
        selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } },
    });
    return [
        { name: "charger", required: true, selector: { config_entry: { integration: DOMAIN } } },
        select("style", LAYOUTS),
        {
            name: "parts",
            type: "expandable",
            flatten: true,
            title: text("editor.parts"),
            schema: PARTS.map((name) => ({ name, selector: { boolean: {} } })),
        },
        ...((config.show_car ?? true) ? [carField(text)] : []),
        ...((config.show_history ?? true)
            ? [select("history", HISTORIES), { name: "history_days", selector: { number: { min: 1, max: 60, mode: "box" } } }]
            : []),
        ...rowStepSchema(config, text),
        ...scrollIndicatorSchema(text),
    ];
}

export class EvChargeCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: EvChargeCardConfig = { type: "custom:ev-charge-card" };

    public setConfig(config: EvChargeCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${{
                    ...DEFAULTS,
                    ...scrollIndicatorData(rowStepData(this.config), DEFAULT_SCROLL_INDICATOR),
                    car_entities: carEntities(this.config),
                }}
                .schema=${schema(this.config, (key) => this.text(key))}
                .computeLabel=${(entry: { name: string }) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: { name: string }) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    private valueChanged(event: CustomEvent<{ value: EvChargeCardConfig }>): void {
        const config: EvChargeCardConfig = tidyScrollIndicator(tidyRowStep(event.detail.value), DEFAULT_SCROLL_INDICATOR);
        if (!config.charger) {
            delete config.charger;
        }
        // A bare entity id where nothing else is set.
        const entities = carEntities(config).map(({ entity, name, chart_hours }) =>
            name || chart_hours ? { entity, ...(name ? { name } : {}), ...(chart_hours ? { chart_hours } : {}) } : entity,
        );
        if (entities.length) {
            config.car_entities = entities;
        } else {
            delete config.car_entities;
        }
        // The defaults are shown in the form but left out of the configuration.
        for (const [key, value] of Object.entries(DEFAULTS)) {
            if (config[key] === value || config[key] === undefined || config[key] === null) {
                delete config[key];
            }
        }
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

if (!customElements.get("ev-charge-card-editor")) {
    customElements.define("ev-charge-card-editor", EvChargeCardEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "ev-charge-card-editor": EvChargeCardEditor;
    }
}
