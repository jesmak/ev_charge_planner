/**
 * The card's visual editor, in the shared order: the layout, the charger, the parts shown with each one's settings, and
 * the interactions. A setting the parts have no use for is hidden and stays in the configuration. The line opens the
 * whole card, so it has the same settings. The card's height is set in YAML only.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { DOMAIN } from "./const";
import {
    Typing,
    dropdown,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    interactionsSection,
    layoutField,
    listRowsField,
    shownField,
    typedOnly,
} from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { CHART_ROWS, DEFAULT_CHART_ROWS } from "./size";
import { MAX_TREND_HOURS } from "./trend";
import { CHARTS, DEFAULT_HISTORY_DAYS, HISTORIES, LAYOUTS, MAX_HISTORY_DAYS, PARTS, historyPlace, showsPart } from "./types";
import type { CarEntity, EvChargeCardConfig } from "./types";

type FormData = Record<string, unknown>;

const DEFAULTS: FormData = {
    layout: "full",
    chart: "prices",
    chart_rows: DEFAULT_CHART_ROWS,
    history: "card",
    history_days: DEFAULT_HISTORY_DAYS,
    read_only: false,
};

/** The fields typed into, whose change waits for a pause. */
const TYPED = ["chart_rows", "history_days", "list_rows"];

const number = (name: string, min: number, max: number, unit?: string) => ({
    name,
    selector: { number: { min, max, step: 1, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } },
});

export class EvChargeCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: EvChargeCardConfig = { type: "custom:ev-charge-card" };
    /** The car's figure whose settings are open. */
    @state() private open?: number;
    private readonly typing = new Typing(this, () => this.send());

    public setConfig(config: EvChargeCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        const { config } = this;
        const text = (key: string) => this.text(key);
        const shows = (part: (typeof PARTS)[number]) => showsPart(config, part);
        const first = [
            layoutField(LAYOUTS, text),
            { name: "charger", required: true, selector: { config_entry: { integration: DOMAIN } } },
            shownField(
                PARTS.filter((part) => part !== "show_legend" || (shows("show_chart") && config.chart !== "timeline")),
                (part) => text(`editor.${part}`),
            ),
            ...(shows("show_chart")
                ? [
                      dropdown("chart", CHARTS, text),
                      ...(config.chart === "timeline" ? [] : [number("chart_rows", CHART_ROWS[0], CHART_ROWS[CHART_ROWS.length - 1])]),
                  ]
                : []),
        ];
        const last = [
            ...(shows("show_history") ? [dropdown("history", HISTORIES, text), number("history_days", 1, MAX_HISTORY_DAYS)] : []),
            ...(historyPlace(config) === "card" ? listRowsField(heightStyle(config, "grid") !== "") : []),
            { name: "read_only", selector: { boolean: {} } },
            ...(shows("show_car") && this.figures().length ? [interactionsSection()] : []),
        ];
        return html`${this.form(first, this.data(), (value) => this.changed(value))} ${shows("show_car") ? this.car() : nothing}
        ${this.form(last, this.data(), (value) => this.changed(value))}`;
    }

    private form(schema: FormData[], data: FormData, changed: (value: FormData) => void): TemplateResult {
        return html`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry: { name: string }) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry: { name: string }) => helperOf((key) => this.text(key), entry.name)}
            @value-changed=${(event: CustomEvent<{ value: FormData }>) => {
                event.stopPropagation();
                changed({ ...event.detail.value });
            }}
        ></ha-form>`;
    }

    /** The defaults are shown in the form but left out of the configuration. */
    private data(): FormData {
        return { ...DEFAULTS, ...this.config, shown: PARTS.filter((part) => showsPart(this.config, part)) };
    }

    private changed({ shown, ...value }: FormData): void {
        const ticked = shown as string[] | undefined;
        // The legend's tick is out of the form while there is no chart, and stays as it was.
        const offered = PARTS.filter((part) => part !== "show_legend" || showsPart(this.config, "show_chart"));
        for (const part of ticked ? offered : []) {
            value[part] = ticked!.includes(part) ? undefined : false;
        }
        for (const [key, set] of Object.entries(value)) {
            if (set === undefined || set === null || set === "" || DEFAULTS[key] === set) {
                delete value[key];
            }
        }
        this.set(value as EvChargeCardConfig, TYPED);
    }

    private set(config: EvChargeCardConfig, typed: readonly string[]): void {
        const waits = typedOnly(config, this.config, typed);
        this.config = config;
        this.typing.changed(waits);
    }

    // ---- The car's figures ----

    /** The figures in one form. One just added has no entity yet. */
    private figures(): CarEntity[] {
        return (this.config.car_entities ?? []).map((entry) => (typeof entry === "string" ? { entity: entry } : entry));
    }

    private car(): TemplateResult {
        const figures = this.figures();
        const texts = { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") };
        return editorList(
            figures.map((figure, index) => {
                const entity = this.hass?.states[figure.entity];
                const name =
                    figure.name ||
                    (entity &&
                        (this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || (entity.attributes.friendly_name as string))) ||
                    figure.entity;
                return {
                    icon: figure.chart_hours ? "mdi:chart-line" : "mdi:car-info",
                    title: name || this.text("editor.car_new"),
                    sub: name === figure.entity ? "" : figure.entity,
                    open: this.open === index,
                    toggle: () => (this.open = this.open === index ? undefined : index),
                    tools: editorTools(
                        index,
                        figures.length,
                        texts,
                        (by) => this.move(index, by),
                        () => {
                            this.open = undefined;
                            this.setFigures(figures.filter((_, other) => other !== index));
                        },
                    ),
                    form: () =>
                        this.form(
                            [
                                { name: "entity", required: true, selector: { entity: {} } },
                                { name: "name", selector: { text: {} } },
                                number("chart_hours", 1, MAX_TREND_HOURS, "h"),
                            ],
                            { ...figure },
                            (value) => {
                                const after = value as unknown as CarEntity;
                                const waits = typedOnly(after, figure, ["name", "chart_hours"]);
                                this.setFigures(
                                    figures.map((other, at) => (at === index ? after : other)),
                                    waits,
                                );
                            },
                        ),
                };
            }),
            { heading: this.text("editor.car_entities"), none: this.text("editor.car_none"), add: this.text("editor.car_add") },
            () => {
                this.open = figures.length;
                this.setFigures([...figures, { entity: "" }]);
            },
        );
    }

    private move(index: number, by: number): void {
        const figures = this.figures();
        figures.splice(index + by, 0, ...figures.splice(index, 1));
        this.open = this.open === index ? index + by : this.open === index + by ? index : this.open;
        this.setFigures(figures);
    }

    /** A bare entity id where nothing else is set. */
    private setFigures(figures: CarEntity[], typed = false): void {
        const list = figures.map(({ entity, name, chart_hours: hours }) =>
            name || hours ? { entity, ...(name ? { name } : {}), ...(hours ? { chart_hours: hours } : {}) } : entity,
        );
        const config = { ...this.config };
        if (list.length) {
            config.car_entities = list;
        } else {
            delete config.car_entities;
        }
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
    }

    static styles = editorListStyle;
}

if (!customElements.get("ev-charge-card-editor")) {
    customElements.define("ev-charge-card-editor", EvChargeCardEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "ev-charge-card-editor": EvChargeCardEditor;
    }
}
