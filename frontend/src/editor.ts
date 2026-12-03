/** The card's visual editor. The height mode is set in YAML only. */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { DEFAULT_SCROLL_INDICATOR, DOMAIN } from "./const";
import { scrollIndicatorData, scrollIndicatorSchema, tidyScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { rowStepData, rowStepSchema, tidyRowStep } from "./rows";
import { DEFAULT_HISTORY_DAYS, HISTORIES, LAYOUTS, PARTS } from "./types";
import type { EvChargeCardConfig } from "./types";

const DEFAULTS: Record<string, unknown> = {
    style: "sentence",
    history: "dialog",
    history_days: DEFAULT_HISTORY_DAYS,
    ...Object.fromEntries(PARTS.map((part) => [part, true])),
};

function schema(config: EvChargeCardConfig, text: (key: string) => string) {
    const select = (name: string, values: readonly string[]) => ({
        name,
        selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } },
    });
    const history = config.history ?? "dialog";
    const charging = history !== "only";
    return [
        { name: "charger", required: true, selector: { config_entry: { integration: DOMAIN } } },
        ...(charging ? [select("style", LAYOUTS)] : []),
        select("history", HISTORIES),
        ...(history === "off" ? [] : [{ name: "history_days", selector: { number: { min: 1, max: 60, mode: "box" } } }]),
        ...(charging
            ? [
                  { name: "car_entities", selector: { entity: { multiple: true } } },
                  {
                      name: "parts",
                      type: "expandable",
                      flatten: true,
                      title: text("editor.parts"),
                      schema: PARTS.map((name) => ({ name, selector: { boolean: {} } })),
                  },
              ]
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
                .data=${{ ...DEFAULTS, ...scrollIndicatorData(rowStepData(this.config), DEFAULT_SCROLL_INDICATOR) }}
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
        if (!config.car_entities?.length) {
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
