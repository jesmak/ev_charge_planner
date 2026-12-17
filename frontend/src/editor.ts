/**
 * The card's visual editor, in the shared order: the layout, the title, the charger, the parts shown with each one's
 * settings. A setting the parts have no use for is hidden and stays in the configuration. The line
 * opens the whole card, so it has the same settings. The history alone has only its own. The card's height is set in YAML only.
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
import {
    CHARTS,
    DEFAULT_HISTORY_DAYS,
    HISTORY_VIEWS,
    ICON_MODES,
    LAYOUTS,
    MAX_HISTORY_DAYS,
    PARTS,
    hasIcon,
    iconModeOf,
    isHistory,
    showsPart,
} from "./types";
import type { CarEntity, EvChargeCardConfig, Part } from "./types";

type FormData = Record<string, unknown>;

const DEFAULTS: FormData = {
    layout: "full",
    icon_mode: "auto",
    icon_color: true,
    chart: "prices",
    chart_rows: DEFAULT_CHART_ROWS,
    show_history_totals: true,
    history_view: "chart",
    history_days: DEFAULT_HISTORY_DAYS,
    read_only: false,
};

/** The fields typed into, whose change waits for a pause. */
const TYPED = ["title", "chart_rows", "history_days", "list_rows"];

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
        const shows = (part: Part) => showsPart(config, part);
        const header = [
            layoutField(LAYOUTS, text),
            { name: "title", selector: { text: {} } },
            dropdown("icon_mode", ICON_MODES, text),
            ...(iconModeOf(config) === "custom" ? [{ name: "icon", selector: { icon: {} } }] : []),
            // The history alone has no status to colour its icon by.
            ...(hasIcon(config) && !isHistory(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : []),
            { name: "charger", required: true, selector: { config_entry: { integration: DOMAIN } } },
        ];
        const readOnly = { name: "read_only", selector: { boolean: {} } };
        // The same for the history's own layout and the popup, whose list no height of the card's holds.
        const history = (held: boolean) => [
            { name: "show_history_totals", selector: { boolean: {} } },
            dropdown("history_view", HISTORY_VIEWS, text),
            number("history_days", 1, MAX_HISTORY_DAYS),
            ...(config.history_view === "list" ? listRowsField(held) : []),
        ];
        if (isHistory(config)) {
            const schema = [...header, ...history(heightStyle(config, "grid") !== ""), readOnly];
            return this.form(schema, this.data(), (value) => this.changed(value));
        }
        const first = [
            ...header,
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
            // Read only, there is no button to open it with.
            ...(shows("show_history") && !config.read_only ? history(false) : []),
            readOnly,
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
            .computeHelper=${(entry: { name: string }) =>
                entry.name === "title" && isHistory(this.config)
                    ? helperOf((key) => this.text(key), "title_history", this.text("card.charges"))
                    : helperOf((key) => this.text(key), entry.name)}
            @value-changed=${(event: CustomEvent<{ value: FormData }>) => {
                event.stopPropagation();
                changed({ ...event.detail.value });
            }}
        ></ha-form>`;
    }

    /** The defaults are shown in the form but left out of the configuration. */
    private data(): FormData {
        const parts = isHistory(this.config) ? {} : { shown: PARTS.filter((part) => showsPart(this.config, part)) };
        return { ...DEFAULTS, ...this.config, icon_mode: iconModeOf(this.config), ...parts };
    }

    private changed({ shown, ...value }: FormData): void {
        // The legend's tick is out of the form while there is no chart, and stays as it was.
        const offered = PARTS.filter((part) => part !== "show_legend" || showsPart(this.config, "show_chart"));
        for (const part of Array.isArray(shown) ? offered : []) {
            value[part] = (shown as string[]).includes(part) ? undefined : false;
        }
        // The card's own icon needs no icon, and one kept in the YAML would turn the mode back.
        if (value.icon_mode === "auto") {
            delete value.icon;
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
