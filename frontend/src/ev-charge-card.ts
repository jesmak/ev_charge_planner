/** A dashboard card for one charger: what the charging does and why, its plan, its modes and its history. */
import { LitElement, html, nothing, svg } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { GestureDetector, isTappable } from "./actions";
import type { Gesture } from "./actions";
import {
    SLOT_MS,
    between,
    clock,
    daily,
    hourStart,
    meanPrice,
    nextTime,
    priceScale,
    priceColor,
    recent,
    runs,
    sentence,
    slots as slotsOf,
    stepped,
    totalCost,
} from "./charging";
import type { Day, Sentence, Slot } from "./charging";
import { CARD_VERSION, DOMAIN } from "./const";
import "./editor";
import type { HassEntity, HomeAssistant } from "./hass";
import { gridRows, heightStyle, listHeight, rowsHeight, validHeight, validListRows, validRows } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { lineRest, markBar, measureLine, placeDialog, revealIn } from "./look";
import type { LineFit, LinePart } from "./look";
import { LEGEND_SHARE, NUMBER_GAP, NUMBER_HEIGHT, alongBars, fitLegend, labelFits, numbersRoom } from "./plot";
import { decimals } from "./scale";
import {
    CHART_ROWS,
    DEFAULT_CHART_ROWS,
    LEAST_TRAITS,
    LIST_LEAST,
    chartHeight,
    contentHeight,
    daysHeight,
    gapGrowth,
    overPrices,
    partHeights,
    rowsFor,
    wholeRowsFor,
} from "./size";
import type { Traits } from "./size";
import { cardStyles } from "./styles";
import { HOUR_MS, MAX_TREND_HOURS, midnights, reading, readTrends, trendPaths, valueAt } from "./trend";
import type { Reading } from "./trend";
import { CHARTS, DEFAULT_HISTORY_DAYS, HISTORIES, LAYOUTS, MAX_HISTORY_DAYS, carEntities, historyPlace, showsPart } from "./types";
import type { CarEntity, Charger, EvChargeCardConfig, Part, Session } from "./types";

/** How often the charger is asked for again, besides when its status changes. */
const READ_MS = 60_000;
/** How often after a failure, as a restart is soon over. */
const RETRY_MS = 10_000;
/** How long a changed number is shown before the entity's own state is trusted again. */
const PENDING_MS = 3_000;
/** How often the figures' charts are read again. In between they grow with the states. */
const TRENDS_MS = 600_000;
/** A card narrower than this has 12 px of padding. */
const NARROW_PX = 400;
/** A slide that never tells it has ended is over by then. */
const SLIDE_MS = 1_000;
/** How far past the bars a line across the whole plot is drawn, which the plot then cuts. */
const BEYOND = 100;
/** A missing value, which holds the place of one. */
const DASH = "–";
/** What holds a card to a height or a layout, which the whole card in a line's dialog is without. */
const OWN_OPTIONS = ["layout", "rows", "height", "grid_options", "layout_options"];

const MODE_ICONS: Record<string, string> = {
    price: "mdi:cash-clock",
    always: "mdi:lightning-bolt",
    blocked: "mdi:cancel",
    scheduled: "mdi:calendar-clock",
};

type ModeForm = "both" | "text" | "icon";

export class EvChargeCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by Home Assistant to the kind of view the card is in. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: EvChargeCardConfig;
    @state() private charger?: Charger;
    @state() private sessions?: Session[];
    /** A text key of what went wrong reading the charger. */
    @state() private failed?: string;
    @state() private sessionsFailed = false;
    @state() private now = Date.now();
    /** The quarter a popup is open on. */
    @state() private pointed?: number;
    /** The history's day a popup is open on. */
    @state() private pointedDay?: number;
    /** The car's figure whose chart is pointed at, and the moment. */
    @state() private pointedFigure?: { index: number; time: number };
    /** The history's days that show their charges. */
    @state() private openDays: ReadonlySet<number> = new Set();
    @state() private sliding = false;
    @state() private trends = new Map<string, Reading[]>();
    @state() private dialog?: "history" | "settings";
    /** The mode whose settings are open before it is taken into use. */
    @state() private trying?: string;
    @state() private modeForm: ModeForm = "both";
    /** Numbers just changed, until their entities have them. */
    @state() private pending: Record<string, number> = {};
    /** How much of the chart's height its legend takes. */
    @state() private headroom = 0;
    @state() private narrow = false;
    @state() private lineFit: LineFit = { rest: "words", label: true };

    private timer?: number;
    private slideTimer?: number;
    /** Counts the reads started, so an answer that a later read has overtaken is dropped. */
    private reads = 0;
    private askedAt = 0;
    /** The session the history was last read at. */
    private historyOf?: string;
    /** The entities and hours the charts were last read for, and when. */
    private trendsOf = "";
    private trendsAt = 0;
    /** Whether the charger has a battery level, kept through a moment its status can't be read. */
    private hasBattery = true;
    private readonly gestures = new Map<string, GestureDetector>();
    /** Set while a touch on a figure's chart shows its popup, so the touch isn't also a tap on the figure. */
    private chartTouched = false;
    /** The whole card, drawn in the line's dialog while it is open. */
    private inner?: EvChargeCard;
    private observed?: Element;
    // Measured at once, not in the next frame, so a resized card is never painted half settled.
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measure());
    private readonly outside = (event: Event) => {
        const inside = (name: string) =>
            event.composedPath().some((target) => target instanceof Element && target.matches(name) && this.renderRoot.contains(target));
        if (this.pointed !== undefined && !inside(".quarters")) {
            this.pointed = undefined;
        }
        if (this.pointedDay !== undefined && !inside(".days-plot")) {
            this.pointedDay = undefined;
        }
        if (this.pointedFigure !== undefined && !inside(".mini")) {
            this.pointedFigure = undefined;
        }
    };

    public static getConfigElement(): HTMLElement {
        return document.createElement("ev-charge-card-editor");
    }

    /** The first charger there is, so the card picker's preview shows one. */
    public static async getStubConfig(hass?: HomeAssistant): Promise<Record<string, unknown>> {
        try {
            const entries = await hass?.callWS?.<{ entry_id: string }[]>({ type: "config_entries/get", domain: DOMAIN });
            return entries?.length ? { charger: entries[0].entry_id } : {};
        } catch {
            return {};
        }
    }

    public setConfig(config: EvChargeCardConfig): void {
        const fail = (key: string, options = "") => new Error(translate(browserLanguage(), `common.${key}`).replace("{options}", options));
        if (!config) {
            throw fail("invalid_configuration");
        }
        const known = (value: unknown, values: readonly unknown[]) => value === undefined || value === null || values.includes(value);
        const strange = [
            ...(known(config.layout, LAYOUTS) ? [] : ["layout"]),
            ...(known(config.chart, CHARTS) ? [] : ["chart"]),
            ...(known(config.chart_rows, CHART_ROWS) ? [] : ["chart_rows"]),
            ...(known(config.history, HISTORIES) ? [] : ["history"]),
        ];
        if (strange.length) {
            throw fail("invalid_option", strange.join(", "));
        }
        const days = config.history_days;
        if (days != null && !(Number.isInteger(days) && days >= 1 && days <= MAX_HISTORY_DAYS)) {
            throw fail("invalid_history_days");
        }
        if (config.car_entities != null && !Array.isArray(config.car_entities)) {
            throw fail("invalid_car_entities");
        }
        if (
            carEntities(config).some(
                ({ chart_hours: hours }) => hours != null && !(typeof hours === "number" && hours >= 1 && hours <= MAX_TREND_HOURS),
            )
        ) {
            throw fail("invalid_chart_hours");
        }
        const least = rowsFor(this.leastHeight(config, LEAST_TRAITS));
        if (!validRows(config, least) || !validHeight(config, least) || !validListRows(config)) {
            throw new Error(fail("invalid_size", String(least)).message.replace("{pixels}", String(rowsHeight(least))));
        }
        if (config.charger !== this.config?.charger) {
            // An answer on its way is the earlier charger's.
            this.reads++;
            this.charger = undefined;
            this.sessions = undefined;
            this.sessionsFailed = false;
            this.historyOf = undefined;
            this.failed = undefined;
            this.pointed = undefined;
            this.pointedDay = undefined;
            this.openDays = new Set();
            this.hasBattery = true;
        }
        this.config = config;
    }

    // ---- The height ----

    /** In units of 50 px, for a masonry view. */
    public getCardSize(): number {
        const rows = gridRows(this.config ?? {});
        return Math.ceil((this.isLine() ? 56 : rows ? rows * 64 - 8 : this.ownHeight()) / 50);
    }

    /**
     * The chart and the modes need about a phone's section, so the card takes a whole section. Left to itself it has rows
     * by its settings, so it asks for none, which fits the cell to it.
     */
    public getGridOptions(): Record<string, unknown> {
        const columns = { columns: 12, min_columns: 12 };
        if (this.isLine()) {
            return { ...columns, rows: 1, min_rows: 1, max_rows: 1 };
        }
        const rows = gridRows(this.config ?? {});
        return { ...columns, ...(rows ? { rows } : {}), min_rows: rowsFor(this.leastHeight(this.config ?? { type: "" }, this.traits())) };
    }

    private isLine(): boolean {
        return this.config?.layout === "line";
    }

    /** Until the charger is read it is taken to have everything, which most do. */
    private traits(): Traits {
        const { charger } = this;
        return {
            battery: this.hasBattery,
            forecast: charger?.forecast ?? true,
            counted: charger?.counts_energy ?? true,
            priced: charger ? charger.price_kind !== "none" : true,
        };
    }

    private leastHeight(config: EvChargeCardConfig, traits: Traits): number {
        const list = historyPlace(config) === "card";
        return contentHeight(partHeights(config, traits, false, "least"), list) + (list ? LIST_LEAST : 0);
    }

    /** Whether the history in the card has days to list, or may have until it is read. */
    private hasList(): boolean {
        return (
            historyPlace(this.config) === "card" && (this.sessions === undefined ? !this.sessionsFailed : this.shownSessions().length > 0)
        );
    }

    /** What the days take in the card, up to `list_rows`. */
    private listed(): number {
        const most = listHeight(this.config ?? {});
        return this.sessions ? Math.min(daysHeight(this.chargeDays(), this.openDays), most) : most;
    }

    /** What the card's parts take, its list included. */
    private content(): number {
        const list = this.hasList();
        const empty = historyPlace(this.config) === "card" && !list;
        return contentHeight(partHeights(this.config ?? { type: "" }, this.traits(), empty), list) + (list ? this.listed() : 0);
    }

    private ownHeight(): number {
        return wholeRowsFor(this.content());
    }

    /** Whether the card's height is set from outside: rows of the layout tab, or its own `rows` or `height`. */
    private held(): boolean {
        return !this.isLine() && heightStyle(this.config ?? {}, this.layout) !== "";
    }

    // ---- The card's life ----

    public connectedCallback(): void {
        super.connectedCallback();
        this.timer = window.setInterval(() => {
            const now = Date.now();
            if (now - this.askedAt < (this.failed ? RETRY_MS : READ_MS) - 1_000) {
                return;
            }
            this.now = now;
            void this.read();
            if (this.now - this.trendsAt >= TRENDS_MS) {
                void this.readTrends();
            }
        }, RETRY_MS);
        window.addEventListener("pointerdown", this.outside);
        // Back on the page, what was read may be old. The first time, the first update reads.
        if (this.hasUpdated) {
            this.now = Date.now();
            void this.read();
            void this.readTrends();
            this.requestUpdate();
        }
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        window.clearTimeout(this.slideTimer);
        window.removeEventListener("pointerdown", this.outside);
        this.stopFollowing();
        // Off the page a dialog keeps its open attribute, and would come back open but no longer placed over the card.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]")?.close();
        this.resizes?.disconnect();
        this.observed = undefined;
        this.gestures.forEach((gestures) => gestures.dispose());
        this.gestures.clear();
        this.pointed = undefined;
        this.pointedDay = undefined;
        this.pointedFigure = undefined;
        this.sliding = false;
        this.dialog = undefined;
    }

    /** Home Assistant hands over a new `hass` on every state change, most of which the card doesn't show. */
    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) {
            return true;
        }
        const before = changed.get("hass") as HomeAssistant | undefined;
        return (
            !before ||
            this.language(before) !== this.language() ||
            before.config?.time_zone !== this.hass?.config?.time_zone ||
            this.followed().some((id) => before.states[id] !== this.hass?.states[id])
        );
    }

    private followed(): string[] {
        return [...Object.values(this.charger?.entities ?? {}), ...carEntities(this.config).map(({ entity }) => entity)];
    }

    protected willUpdate(changed: PropertyValues): void {
        const config = changed.get("config") as EvChargeCardConfig | undefined;
        const before = changed.get("hass") as HomeAssistant | undefined;
        const status = this.charger?.entities.status;
        if (
            (changed.has("config") && config?.charger !== this.config?.charger) ||
            (changed.has("hass") && !before) ||
            // The plan is worked out again before the status changes.
            (before && status && before.states[status] !== this.hass?.states[status])
        ) {
            this.now = Date.now();
            void this.read();
        }
        const targets = this.attribute("targets") as Record<string, string> | undefined;
        if (targets) {
            this.hasBattery = this.soc() !== undefined || targets.percent !== undefined;
        }
        const hours = this.trendHours();
        if (this.hass && JSON.stringify([...hours]) !== this.trendsOf) {
            this.pointedFigure = undefined;
            void this.readTrends();
        } else if (before) {
            const news = [...hours.keys()].filter((id) => before.states[id]?.state !== this.hass?.states[id]?.state);
            if (news.length) {
                this.now = Date.now();
                this.trends = new Map(this.trends);
                for (const id of news) {
                    this.trends.set(id, [...(this.trends.get(id) ?? []), reading(this.now, this.hass?.states[id]?.state ?? "")]);
                }
            }
        }
        if (changed.has("hass") && Object.keys(this.pending).length) {
            this.pending = Object.fromEntries(
                Object.entries(this.pending).filter(([id, value]) => Number(this.hass?.states[id]?.state) !== value),
            );
        }
    }

    protected updated(changed: PropertyValues): void {
        if (this.inner && changed.has("hass")) {
            this.inner.hass = this.hass;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card && this.isConnected && card !== this.observed) {
            this.resizes?.disconnect();
            // Its border box, as measuring changes the padding, which would call the observer again.
            this.resizes?.observe(card, { box: "border-box" });
            this.observed = card;
        }
        markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
        this.measure();
        // A history that has just been moved into the card is read at once.
        if (changed.has("config") && this.charger && historyPlace(this.config) === "card" && !this.sessions) {
            void this.readSessions();
        }
    }

    /** What follows the card's width: its padding, what the modes show on their one line, and how the line and the legend fit. */
    private measure(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card?.offsetWidth) {
            return;
        }
        this.narrow = card.offsetWidth < NARROW_PX;
        const modes = card.querySelector<HTMLElement>(".modes");
        if (modes) {
            const room = modes.clientWidth - 6;
            const fits = [...modes.querySelectorAll<HTMLElement>(".ghost")].find((ghost) => ghost.offsetWidth <= room);
            this.modeForm = (fits?.dataset.form ?? "icon") as ModeForm;
        }
        if (this.isLine()) {
            const fit = measureLine(card, this.lineFit);
            if (fit.rest !== this.lineFit.rest) {
                this.lineFit = fit;
            }
            return;
        }
        // Drawn sizes are unscaled, as a dialog slides in scaled.
        const scale = card.getBoundingClientRect().width / card.offsetWidth;
        const plot = card.querySelector<HTMLElement>(".curve .look-plot");
        this.headroom = fitLegend(plot?.querySelector<HTMLElement>(".look-legend") ?? null, plot, scale, true).share;
        for (const days of card.querySelectorAll<HTMLElement>(".days-plot")) {
            fitLegend(days.querySelector<HTMLElement>(".look-legend"), days, scale);
        }
        const grows = card.querySelector(":scope > .chart, :scope > .history .days") !== null;
        const gaps = partHeights(this.config ?? { type: "" }, this.traits(), !this.hasList()).length - 1;
        card.style.setProperty("--gap-grows", `${grows ? 0 : gapGrowth(card.offsetHeight - this.content(), gaps)}px`);
        // Rows set in YAML can be fewer than the card's least, and then it scrolls. Otherwise popups may reach over its edge.
        card.style.overflowY = card.offsetHeight < this.leastHeight(this.config ?? { type: "" }, this.traits()) ? "auto" : "";
    }

    // ---- Drawing ----

    protected render(): TemplateResult | typeof nothing {
        const { config, charger } = this;
        if (!this.hass || !config) {
            return nothing;
        }
        const message = !config.charger ? "no_charger" : charger ? undefined : (this.failed ?? "");
        const line = this.isLine();
        const height = line ? "height: 56px" : heightStyle(config, this.layout) || `height: ${this.ownHeight()}px`;
        const classes = [
            ...(this.narrow ? ["narrow"] : []),
            ...(line ? ["line"] : []),
            ...(this.held() ? ["held"] : []),
            ...(this.hasList() ? ["listed"] : []),
            ...(this.sliding ? ["sliding", "look-sliding"] : []),
        ];
        return html`<ha-card class=${classes.join(" ")} style=${height}>
            ${
                charger && message === undefined
                    ? line
                        ? this.line(charger)
                        : this.whole(charger)
                    : html`<div class="message">${message ? this.text(`common.${message}`) : nothing}</div>`
            }
        </ha-card>`;
    }

    private whole(charger: Charger): TemplateResult {
        const list = slotsOf(charger, this.now, this.zone());
        const charging = this.entity("status")?.state === "charging";
        const battery = this.shows("show_battery") && this.hasBattery;
        return html`
            ${this.header(charger)} ${battery ? this.battery(charger) : nothing}
            ${this.shows("show_plan") ? this.plan(charger, charging, battery) : nothing}
            ${this.shows("show_chart") ? (overPrices(this.config!, this.traits()) ? this.curve(charger, list) : this.strip(charger, list)) : nothing}
            ${this.shows("show_modes") ? this.modes() : nothing} ${this.shows("show_settings") ? this.settings(charger) : nothing}
            ${this.shows("show_car") ? this.car() : nothing} ${this.shows("show_session") ? this.session(charger, charging) : nothing}
            ${
                historyPlace(this.config) === "card"
                    ? html`<div class="history-title"><span class="look-title">${this.text("card.charges")}</span>${this.daysLabel()}</div>
                          ${this.history(charger)}`
                    : nothing
            }
            ${this.dialog === "history" ? this.popup(this.text("card.charges"), this.history(charger), this.daysLabel()) : nothing}
            ${this.dialog === "settings" ? this.settingsDialog(charger) : nothing}
        `;
    }

    private shows(part: Part): boolean {
        return showsPart(this.config, part);
    }

    private entity(key: string): HassEntity | undefined {
        const id = this.charger?.entities[key];
        return id ? this.hass?.states[id] : undefined;
    }

    private attribute(key: string): unknown {
        return this.entity("status")?.attributes[key] ?? undefined;
    }

    private soc(): number | undefined {
        const soc = this.attribute("state_of_charge");
        return typeof soc === "number" ? soc : undefined;
    }

    private value(key: string): number | undefined {
        const entity = this.entity(key);
        if (!entity) {
            return undefined;
        }
        const value = this.pending[entity.entity_id] ?? Number.parseFloat(entity.state);
        return Number.isFinite(value) ? value : undefined;
    }

    // ---- The header ----

    private said(charger: Charger): Sentence {
        const status = this.entity("status")?.state ?? "unavailable";
        return sentence(
            {
                status: status === "unknown" ? "unavailable" : status,
                mode: this.entity("mode")?.state ?? "always",
                schedule: this.entity("schedule")?.state ?? "",
                afterBlocked: this.entity("after_blocked")?.state,
                reason: this.entity("problem")?.attributes.reason as string | undefined,
                reachable: this.attribute("reachable") as boolean | undefined,
                limit: this.limit(),
                target: this.targetText(),
                charger: this.attribute("charger") as string | undefined,
            },
            charger,
            this.now,
            (key, values) => this.text(key, values),
            (at) => this.time(at),
            (value, digits) => this.number(value, 0, digits),
        );
    }

    private iconButton(icon: string, label: string, act: () => void, kind = "", pressed?: boolean): TemplateResult {
        return html`<button
            type="button"
            class="icon-button ${kind}"
            title=${label}
            aria-label=${label}
            aria-pressed=${pressed ?? nothing}
            @click=${act}
        >
            <ha-icon .icon=${icon}></ha-icon>
        </button>`;
    }

    private header(charger: Charger): TemplateResult {
        const off = this.off();
        const buttons = html`<span class="buttons">
            ${
                this.entity("enabled")
                    ? this.iconButton(
                          "mdi:power-standby",
                          this.text(off ? "card.turn_on" : "card.turn_off"),
                          () => void this.call("enabled", "switch", off ? "turn_on" : "turn_off", {}),
                          off ? "" : "on",
                          !off,
                      )
                    : nothing
            }
            ${
                historyPlace(this.config) === "button"
                    ? this.iconButton("mdi:history", this.text("card.history"), () => void this.openDialog("history"))
                    : nothing
            }
        </span>`;
        if (!this.shows("show_status")) {
            return html`<div class="look-header"><span class="look-title" title=${charger.name}>${charger.name}</span>${buttons}</div>`;
        }
        const said = this.said(charger);
        return html`<div class="head" style="--look-state: ${said.color}">
            <div class="look-header">
                <div class="look-disc"><ha-icon .icon=${said.icon}></ha-icon></div>
                <span class="look-title" role="status" title=${said.title}>${said.title}</span>${buttons}
            </div>
            <div class="look-sub" title=${said.detail ?? nothing}>${said.detail ?? nothing}</div>
        </div>`;
    }

    /** Whether the integration is turned off, when it leaves the charger alone. */
    private off(): boolean {
        return this.entity("enabled")?.state === "off";
    }

    private battery(charger: Charger): TemplateResult {
        const soc = this.soc();
        const planned = this.attribute("planned_energy");
        const added =
            soc !== undefined && typeof planned === "number" && charger.capacity
                ? Math.min(100 - soc, (planned / charger.capacity) * 100)
                : 0;
        const targeted =
            !this.off() &&
            this.entity("mode")?.state === "scheduled" &&
            this.entity("schedule")?.state === "ready_by" &&
            this.entity("target")?.state === "percent";
        const target = targeted ? this.value("target_percent") : undefined;
        return html`<div
            class="battery"
            role="meter"
            aria-label=${this.text("card.battery")}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${soc === undefined ? nothing : Math.round(soc)}
        >
            <div class="level" style="width: ${soc ?? 0}%"></div>
            <div class="added" style="left: ${soc ?? 0}%; width: ${added}%"></div>
            ${target === undefined ? nothing : html`<div class="mark" style="left: ${target}%"></div>`}
            <div class="figures">
                <b>${soc === undefined ? DASH : `${this.number(soc, 0)} %`}</b>
                ${target === undefined ? nothing : html`<span>${this.text("card.target", { value: `${this.number(target, 0)} %` })}</span>`}
            </div>
        </div>`;
    }

    /** The line of what is planned, or while charging, of how far it has come. It is there whatever the mode plans. */
    private plan(charger: Charger, charging: boolean, battery: boolean): TemplateResult {
        const priced = charger.price_kind !== "none";
        const session = charging && charger.counts_energy ? charger.session : null;
        const ahead = this.attribute("planned_energy");
        const aheadCost = this.attribute("planned_cost");
        const total = session && typeof ahead === "number" ? session.energy + ahead : undefined;
        const name = !session
            ? this.text("card.plan")
            : total === undefined
              ? `${this.number(session.energy, 1)} kWh`
              : this.text("card.of", { done: this.number(session.energy, 1), total: this.number(total, 1) });
        const said: string[] = [];
        if (session) {
            if (priced && session.cost !== null) {
                said.push(this.text("card.so_far", { cost: this.money(session.cost) }));
                if (typeof aheadCost === "number") {
                    said.push(this.text("card.estimate", { cost: this.money(session.cost + aheadCost) }));
                }
            }
        } else if (typeof ahead === "number") {
            said.push(`${this.number(ahead, 1)} kWh`);
            if (priced && typeof aheadCost === "number") {
                said.push(this.text("card.estimate", { cost: this.money(aheadCost) }));
            }
        }
        const value = said.join(", ") || DASH;
        return html`<div class="plan">
            <div class="plan-line"><span>${name}</span><b title=${value}>${value}</b></div>
            ${
                battery
                    ? nothing
                    : html`<div class="progress"><div style="width: ${session && total ? (session.energy / total) * 100 : 0}%"></div></div>`
            }
        </div>`;
    }

    // ---- The line and its dialog ----

    /** The card in one row, which opens the whole card in a dialog. */
    private line(charger: Charger): TemplateResult {
        const said = this.said(charger);
        const soc = this.shows("show_battery") ? this.soc() : undefined;
        const level = soc === undefined ? undefined : `${this.number(soc, 0)} %`;
        const rest: LinePart[] = [
            ...(level ? [{ long: level, short: level, icon: "mdi:battery", title: `${this.text("card.battery")} ${level}` }] : []),
            ...(said.brief
                ? [{ long: said.brief.text, ...(said.brief.short ? { short: said.brief.short, icon: "mdi:clock-outline" } : {}) }]
                : []),
        ];
        const label = [said.title, said.detail].filter(Boolean).join(", ");
        return html`<div
                class="look-line look-line-inset look-fit-${this.lineFit.rest}"
                style="--look-state: ${said.color}"
                role="button"
                tabindex="0"
                aria-haspopup="dialog"
                title=${label}
                @click=${this.openWhole}
                @keydown=${(event: KeyboardEvent) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        this.openWhole();
                    }
                }}
            >
                <div class="look-disc"><ha-icon .icon=${said.icon}></ha-icon></div>
                <span class="look-line-main">${said.title}</span>
                ${lineRest(rest, this.lineFit)}
            </div>
            <dialog class="look-dialog" aria-label=${charger.name} @close=${this.wholeClosed} @click=${this.wholeClicked}></dialog>`;
    }

    private readonly openWhole = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>(".look-dialog");
        if (!dialog || dialog.open || !this.config) {
            return;
        }
        const inner = document.createElement("ev-charge-card");
        inner.setConfig(
            Object.fromEntries(Object.entries(this.config).filter(([key]) => !OWN_OPTIONS.includes(key))) as EvChargeCardConfig,
        );
        // What is read already, so the dialog opens with it.
        inner.charger = this.charger;
        inner.trends = this.trends;
        inner.hasBattery = this.hasBattery;
        inner.hass = this.hass;
        inner.toggleAttribute("in-dialog", true);
        this.inner = inner;
        dialog.replaceChildren(inner);
        this.openOver(dialog);
        void inner.updateComplete.then(this.place);
    };

    /** Opens a dialog over the card, where it stays through scrolls, resizes and its content's changes. */
    private openOver(dialog: HTMLDialogElement): void {
        dialog.showModal();
        this.place();
        this.dialogResizes.observe(dialog);
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
    }

    private readonly place = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog && card) {
            placeDialog(dialog, card);
        }
    };

    private readonly dialogResizes = new ResizeObserver(this.place);

    private stopFollowing(): void {
        this.dialogResizes.disconnect();
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    private readonly wholeClosed = (): void => {
        this.stopFollowing();
        this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
        this.inner = undefined;
        this.renderRoot.querySelector<HTMLElement>(".look-line")?.focus();
    };

    /** A tap on the backdrop, outside the dialog's box, closes it. */
    private readonly wholeClicked = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) {
            dialog.close();
        }
    };

    // ---- The charts ----

    private curve(charger: Charger, list: Slot[]): TemplateResult {
        const prices = list.map((slot) => slot.price).filter((price) => price !== undefined);
        const limit = this.limit();
        const drawn = limit === undefined ? prices : [...prices, limit];
        const high = Math.max(0, ...drawn);
        const low = Math.max(0, ...drawn.map((price) => -price));
        const { step, above, below } = priceScale(high, low);
        const legend = this.shows("show_legend") ? this.legend(charger, list, false) : [];
        const bottom = below * step;
        // High enough for the bars and the limit to stay under the legend.
        const clear = legend.length ? (high + bottom) / (1 - Math.min(this.headroom, LEGEND_SHARE)) - bottom : 0;
        const end = Math.max(above * step, clear);
        const span = end + bottom || 1;
        const place = (value: number) => ((end - value) / span) * 100;
        const top = step ? Math.floor(end / step + 1e-9) : 0;
        const ticks = Array.from({ length: top + below + 1 }, (_, index) => (top - index) * step);
        const width = 1000 / list.length;
        const across = (name: string, value: number) =>
            svg`<line class=${name} x1=${-BEYOND} x2=${1000 + BEYOND} y1=${place(value)} y2=${place(value)} />`;
        return html`<div class="chart curve" style="--chart: ${chartHeight(this.config?.chart_rows ?? DEFAULT_CHART_ROWS)}px">
            ${this.plot(
                charger,
                list,
                svg`${ticks.filter((tick) => place(tick) > 0.01 && place(tick) < 99.99).map((tick) => across("grid", tick))}
                ${list.map((slot, index) =>
                    slot.price === undefined
                        ? // Planned without a known price, such as a charge kept for the safe window.
                          slot.planned
                            ? svg`<rect class="slot planned unpriced" x=${index * width} width=${width} y="0" height="100" />`
                            : nothing
                        : svg`<rect class="slot ${this.slotClass(slot, limit)}" x=${(index + 0.08) * width} width=${width * 0.84}
                              y=${place(Math.max(slot.price, 0))} height=${Math.max(0.8, place(Math.min(slot.price, 0)) - place(Math.max(slot.price, 0)))} />`,
                )}
                ${limit !== undefined ? across("limit", limit) : nothing}`,
                // Zero goes without saying.
                html`${this.numbers(step ? ticks.filter((tick) => tick !== 0) : [], step, charger.price_unit ?? "", place)}
                ${legend.length ? html`<div class="look-plate look-legend">${legend}</div>` : nothing}`,
            )}
            ${this.axis(list)}
        </div>`;
    }

    /** A scale's numbers, each under its line, the first with the unit. */
    private numbers(ticks: number[], step: number, unit: string, place: (value: number) => number): TemplateResult {
        const number = (tick: number) => this.number(tick, decimals(step));
        return html`<div class="numbers" aria-hidden="true">
            <i class="look-plate" data-room=${numbersRoom(ticks.map(number), unit)}></i>
            ${ticks.map(
                (tick, index) =>
                    html`<span class="look-plate" style="top: ${`min(${place(tick)}%, 100% - ${NUMBER_HEIGHT + 2 * NUMBER_GAP}px)`}"
                        >${number(tick)}${index ? nothing : ` ${unit}`}</span
                    >`,
            )}
        </div>`;
    }

    private strip(charger: Charger, list: Slot[]): TemplateResult {
        const { low, high } = this.priceRange(list);
        const width = 1000 / list.length;
        const priced = charger.forecast;
        return html`<div class="chart strip">
                ${this.plot(
                    charger,
                    list,
                    list.map(
                        (slot, index) =>
                            svg`${
                                slot.price === undefined
                                    ? nothing
                                    : svg`<rect x=${index * width} width=${width} y="0" height="46"
                                          style="fill: ${priceColor(between(slot.price, low, high))}" />`
                            }${
                                slot.planned || slot.charged
                                    ? svg`<rect class="slot ${this.slotClass(slot)}" x=${index * width} width=${width}
                                          y=${priced ? 56 : 14} height=${priced ? 44 : 72} />`
                                    : nothing
                            }`,
                    ),
                )}
                ${this.axis(list)}
            </div>
            ${this.shows("show_legend") ? html`<div class="strip-legend">${this.legend(charger, list, true)}</div>` : nothing}`;
    }

    private priceRange(list: Slot[]): { low: number; high: number } {
        const prices = list.map((slot) => slot.price).filter((price) => price !== undefined);
        return { low: Math.min(...prices), high: Math.max(...prices) };
    }

    private slotClass(slot: Slot, limit = Infinity): string {
        const state = slot.charged ? "charged" : slot.planned ? "planned" : slot.start + SLOT_MS <= this.now ? "past" : "idle";
        return state === "idle" && (slot.price ?? 0) >= limit ? "over" : state;
    }

    /** The quarters' plot, with what is `drawn` behind the lines of the moments and what is `over` them. */
    private plot(charger: Charger, list: Slot[], drawn: unknown, over: TemplateResult | typeof nothing = nothing): TemplateResult {
        const from = list[0].start;
        const to = list[list.length - 1].start + SLOT_MS;
        const across = (at: number) => ((at - from) / (to - from)) * 1000;
        const upright = (name: string, at: number) => svg`<line class=${name} x1=${across(at)} x2=${across(at)} y1="0" y2="100" />`;
        const deadline = this.deadline(from, to);
        const index = list.findIndex((slot) => slot.start === this.pointed);
        const point = (event: PointerEvent) => (this.pointed = list[Math.floor(alongBars(event) * list.length)]?.start);
        return html`<div class="frame">
            <div
                class="look-plot quarters"
                role="img"
                aria-label=${this.text("card.chart")}
                @pointerdown=${point}
                @pointermove=${point}
                @pointerleave=${(event: PointerEvent) => {
                    // A finger lifted leaves the popup to be read, until a tap elsewhere.
                    if (event.pointerType !== "touch") {
                        this.pointed = undefined;
                    }
                }}
            >
                <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                    ${drawn}
                    ${
                        index < 0
                            ? nothing
                            : svg`<rect class="pointed" x=${(index / list.length) * 1000} width=${1000 / list.length} y="0" height="100" />`
                    }
                    ${deadline === undefined ? nothing : upright("deadline", deadline)}
                    ${this.now - from > 2 * SLOT_MS && this.now < to ? upright("now-line", this.now) : nothing}
                </svg>
                ${over}
            </div>
            ${index < 0 ? nothing : this.tip(charger, list[index], (index + 0.5) / list.length)}
        </div>`;
    }

    /** Whether the scheduled mode has a price limit. */
    private limited(): boolean {
        return this.entity("schedule_limit_on")?.state === "on";
    }

    /** The price limit of the mode in use, if it has one. The mode charges only under it. */
    private limit(): number | undefined {
        const mode = this.off() ? undefined : this.entity("mode")?.state;
        return mode === "price" ? this.value("limit") : mode === "scheduled" && this.limited() ? this.value("schedule_limit") : undefined;
    }

    /** The ready-by time, when it is drawn: the next time the clock shows it. */
    private deadline(from: number, to: number): number | undefined {
        if (this.off() || this.entity("mode")?.state !== "scheduled" || this.entity("schedule")?.state !== "ready_by") {
            return undefined;
        }
        const at = nextTime(this.entity("ready_by")?.state ?? "", this.now, this.zone());
        return at !== undefined && at >= from && at <= to ? at : undefined;
    }

    /** A popup's place beside what is pointed at, on the far side from the nearer edge, so it is never cut by the card. */
    private beside(across: number): string {
        return across < 0.5 ? `left: ${across * 100 + 2}%` : `right: ${(1 - across) * 100 + 2}%`;
    }

    private tip(charger: Charger, slot: Slot, across: number): TemplateResult {
        const power = this.attribute("charging_power");
        const energy = slot.planned && typeof power === "number" ? power / 4 : undefined;
        const doing = slot.charged ? "charged" : slot.planned ? "charges_now" : "idle";
        return html`<div class="look-tip tip" style=${this.beside(across)} aria-hidden="true">
            <b>${this.time(slot.start)}–${this.clockText(slot.start + SLOT_MS)}</b>
            ${slot.price === undefined ? nothing : html`<span>${this.number(slot.price, 2)} ${charger.price_unit ?? ""}</span>`}
            <span
                >${this.text(`card.${doing}`)}${energy === undefined || slot.charged ? nothing : ` ${this.number(energy, 2)} kWh`}${
                    energy === undefined || slot.charged || slot.price === undefined
                        ? nothing
                        : `, ${this.money(slot.price * charger.price_scale * energy)}`
                }</span
            >
        </div>`;
    }

    private axis(list: Slot[]): TemplateResult {
        const from = list[0].start;
        const to = list[list.length - 1].start + SLOT_MS;
        const hours = (to - from) / HOUR_MS;
        const step = [1, 2, 3, 4, 6].find((every) => hours / every <= 7) ?? 12;
        const ticks: { at: number; label: string }[] = [];
        for (let at = hourStart(from + HOUR_MS - 1, this.zone()); at < to; at += HOUR_MS) {
            const hour = Number(clock(at, this.zone()).slice(0, 2));
            const share = (at - from) / (to - from);
            if (hour % step === 0) {
                const label = hour === 0 ? this.format(at, { weekday: "short" }) : this.format(at, { hour: "numeric" });
                // A label is centred on its hour, so one at the very edge would reach past the chart.
                if (labelFits(share, label)) {
                    ticks.push({ at: share * 100, label });
                }
            }
        }
        return html`<div class="axis" aria-hidden="true">
            ${ticks.map((tick) => html`<span style="left: ${tick.at}%">${tick.label}</span>`)}
        </div>`;
    }

    /** What the colours and lines are, the limit and the prices as numbers with the unit. */
    private legend(charger: Charger, list: Slot[], strip: boolean): TemplateResult[] {
        const unit = charger.price_unit ?? "";
        const limit = strip ? undefined : this.limit();
        const { low, high } = this.priceRange(list);
        const entries: [boolean, () => TemplateResult][] = [
            [list.some((slot) => slot.planned), () => html`<span><i class="mark-box planned"></i>${this.text("card.charges_now")}</span>`],
            [list.some((slot) => slot.charged), () => html`<span><i class="mark-box charged"></i>${this.text("card.charged")}</span>`],
            [limit !== undefined, () => html`<span><i class="dash"></i>${this.number(limit!, 0, 2)} ${unit}</span>`],
            [
                this.deadline(list[0].start, list[list.length - 1].start + SLOT_MS) !== undefined,
                () => html`<span><i class="stem"></i>${this.text("card.ready_by")}</span>`,
            ],
            [strip && high > low, () => this.ramp(this.number(low, 0), `${this.number(high, 0)} ${unit}`)],
        ];
        return entries.filter(([shown]) => shown).map(([, entry]) => entry());
    }

    private ramp(low: string, high: string): TemplateResult {
        return html`<span class="ramp">${low}<i></i>${high}</span>`;
    }

    // ---- The modes and their settings ----

    private modes(): TemplateResult | typeof nothing {
        const entity = this.entity("mode");
        const options = entity?.attributes.options;
        if (!entity || !Array.isArray(options)) {
            return nothing;
        }
        const label = (mode: string, form: ModeForm) => html`
            ${form === "text" ? nothing : html`<ha-icon .icon=${MODE_ICONS[mode] ?? "mdi:ev-station"}></ha-icon>`}
            ${form === "icon" ? nothing : html`<span>${this.text(`mode.${mode}`)}</span>`}
        `;
        const name = (mode: string) => this.text(`mode.${mode}`);
        const off = this.off();
        return html`<div class="modes ${off ? "off" : ""}" role="group" aria-label=${this.text("card.modes")}>
            ${options.map(
                (mode: string) =>
                    html`<button
                        type="button"
                        ?disabled=${off}
                        class=${mode === entity.state ? "on" : ""}
                        aria-pressed=${mode === entity.state}
                        title=${name(mode)}
                        aria-label=${name(mode)}
                        @click=${() => this.chooseMode(mode)}
                    >
                        ${label(mode, this.modeForm)}
                    </button>`,
            )}
            ${(["both", "text"] as const).map(
                // Unseen, to measure what fits on one line.
                (form) =>
                    html`<div class="ghost" data-form=${form} aria-hidden="true">
                        ${options.map((mode: string) => html`<div>${label(mode, form)}</div>`)}
                    </div>`,
            )}
        </div>`;
    }

    /** What the mode does in a few words, with the whole text as the tooltip and in the mode's dialog. */
    private settings(charger: Charger): TemplateResult {
        const mode = this.entity("mode")?.state ?? "";
        if (MODE_ICONS[mode] === undefined) {
            return html`<div class="setting"><span>${DASH}</span></div>`;
        }
        if (this.off()) {
            return html`<div class="setting">
                <span title=${this.text("info.off", { mode: this.text(`mode.${mode}`) })}>${this.text("short.off")}</span>
            </div>`;
        }
        return html`<div class="setting">
            <span title=${this.explanation(mode, charger)}>${this.summary(mode, charger)}</span>
            ${
                this.hasSettings(mode)
                    ? this.iconButton("mdi:cog-outline", this.text("card.settings"), () => void this.openDialog("settings"), "gear")
                    : nothing
            }
        </div>`;
    }

    private hasSettings(mode: string): boolean {
        return (
            mode === "scheduled" || this.entity(`after_${mode}`) !== undefined || (mode === "price" && this.entity("limit") !== undefined)
        );
    }

    private priceText(charger: Charger, value: number | undefined): string {
        return value === undefined ? DASH : `${this.number(value, 0, 3)} ${charger.price_unit ?? ""}`.trim();
    }

    private entityTime(key: string): string {
        return this.entityClock(this.entity(key)?.state);
    }

    /** What a mode does, in as few words as tell its settings. */
    private summary(mode: string, charger: Charger): string {
        const under = (limit: number | undefined) => this.text("short.under", { limit: this.priceText(charger, limit) });
        const limited = this.limited() ? under(this.value("schedule_limit")) : "";
        const leaves = MODE_ICONS[this.entity(`after_${mode}`)?.state ?? ""] === undefined ? "" : this.text("short.until_leaves");
        const join = (...parts: string[]) => {
            const said = parts.filter(Boolean).join(", ");
            return said.charAt(0).toUpperCase() + said.slice(1);
        };
        switch (mode) {
            case "price":
                return join(under(this.value("limit")));
            case "always":
                return join(this.text("short.any_price"), leaves);
            case "blocked":
                return join(leaves || this.text("short.for_now"));
            default:
                return this.entity("schedule")?.state === "ready_by"
                    ? join(this.text("short.ready_by", { target: this.targetText() ?? DASH, time: this.entityTime("ready_by") }), limited)
                    : join(
                          this.text("short.window", { start: this.entityTime("window_start"), end: this.entityTime("window_end") }),
                          limited,
                      );
        }
    }

    /** What a mode does, with the settings as they are now. */
    private explanation(mode: string, charger: Charger): string {
        const set = this.entity(`after_${mode}`)?.state ?? "";
        const after = MODE_ICONS[set] === undefined ? undefined : this.text(`mode.${set}`);
        if (mode === "scheduled") {
            const what = this.schedule(charger);
            const limit = this.priceText(charger, this.value("schedule_limit"));
            return `${after ? this.text("info.then", { what, mode: after }) : what}.${this.limited() ? ` ${this.text("info.only_under", { limit })}` : ""}`;
        }
        const limit = this.priceText(charger, this.value("limit"));
        return this.text(`info.${mode}${after ? "_changes" : ""}`, { limit, mode: after ?? "" });
    }

    private schedule(charger: Charger): string {
        if (this.entity("schedule")?.state !== "ready_by") {
            return this.text("info.window", { start: this.entityTime("window_start"), end: this.entityTime("window_end") });
        }
        const kind = this.entity("target")?.state === "percent" ? "percent" : "amount";
        return this.text(charger.forecast ? `info.${kind}_cheapest` : `info.${kind}`, {
            target: this.targetText() ?? DASH,
            time: this.entityTime("ready_by"),
        });
    }

    /** The segmented control of a setting that has two choices. */
    private choice(options: [string, boolean, () => void][]): TemplateResult {
        return html`<span class="segments" role="group">
            ${options.map(
                ([label, on, act]) =>
                    html`<button type="button" class="segment ${on ? "on" : ""}" aria-pressed=${on} title=${label} @click=${act}>
                        <span>${label}</span>
                    </button>`,
            )}
        </span>`;
    }

    private fields(mode: string, charger: Charger): TemplateResult {
        if (mode !== "scheduled") {
            const leaves = this.entity(`after_${mode}`)
                ? html`<div class="row"><span>${this.text("card.when_leaves")}</span>${this.afterwards(mode)}</div>`
                : nothing;
            return html`<div>${mode === "price" ? this.priceRow("limit", "card.price_limit", charger) : nothing}${leaves}</div>`;
        }
        const ready = this.entity("schedule")?.state === "ready_by";
        return html`${this.choice(
                (["ready_by", "window"] as const).map((kind) => [
                    this.text(`card.schedule_${kind}`),
                    (kind === "ready_by") === ready,
                    () => this.select("schedule", kind),
                ]),
            )}
            <div>
                ${
                    ready
                        ? html`<div class="row"><span>${this.text("card.time")}</span>${this.clockInput("ready_by", "card.time")}</div>
                              ${this.target()}`
                        : html`<div class="row">
                                  <span>${this.text("card.starts")}</span>${this.clockInput("window_start", "card.starts")}
                              </div>
                              <div class="row"><span>${this.text("card.ends")}</span>${this.clockInput("window_end", "card.ends")}</div>`
                }
                ${this.scheduleLimit(charger)}
                <div class="row"><span>${this.text("card.afterwards")}</span>${this.afterwards("scheduled")}</div>
            </div>`;
    }

    /** The schedule's price limit, off or on with its price. */
    private scheduleLimit(charger: Charger): TemplateResult | typeof nothing {
        if (!this.entity("schedule_limit_on")) {
            return nothing;
        }
        const limited = this.limited();
        return html`<div class="row">
                <span>${this.text("card.price_limit")}</span>
                ${this.choice(
                    [false, true].map((on) => [
                        this.text(on ? "card.limit_on" : "card.limit_off"),
                        limited === on,
                        () => void this.call("schedule_limit_on", "switch", on ? "turn_on" : "turn_off", {}),
                    ]),
                )}
            </div>
            ${limited ? this.priceRow("schedule_limit", "card.only_under", charger) : nothing}`;
    }

    private settingsDialog(charger: Charger): TemplateResult | typeof nothing {
        const mode = this.trying ?? this.entity("mode")?.state ?? "";
        return this.hasSettings(mode)
            ? this.popup(
                  this.text(`mode.${mode}`),
                  html`<div class="explanation">${this.explanation(mode, charger)}</div>
                      ${this.fields(mode, charger)}
                      ${
                          this.trying
                              ? html`<button type="button" class="take" @click=${() => this.takeMode(mode)}>
                                    ${this.text("card.take_into_use")}
                                </button>`
                              : nothing
                      }`,
              )
            : nothing;
    }

    /** A schedule left from last time would start at once, so its settings are shown before it is taken into use. */
    private chooseMode(mode: string): void {
        if (mode === "scheduled" && mode !== this.entity("mode")?.state) {
            this.trying = mode;
            void this.openDialog("settings");
            return;
        }
        this.select("mode", mode);
    }

    private takeMode(mode: string): void {
        this.select("mode", mode);
        this.closeDialog();
    }

    private priceRow(key: string, label: string, charger: Charger): TemplateResult {
        const step = charger.price_scale < 1 ? 0.5 : 0.01;
        return html`<div class="row"><span>${this.text(label)}</span>${this.stepper(key, step, charger.price_unit ?? "")}</div>`;
    }

    private targetText(): string | undefined {
        const kind = this.entity("target")?.state ?? "";
        const value = this.value(`target_${kind}`);
        const unit = { percent: "%", energy: "kWh", time: "h" }[kind];
        return value === undefined || !unit ? undefined : `${this.number(value, 0, 2)} ${unit}`;
    }

    private target(): TemplateResult {
        const targets = (this.attribute("targets") ?? {}) as Record<string, string>;
        const kind = this.entity("target")?.state ?? "";
        const steps: Record<string, [number, string]> = { percent: [5, "%"], energy: [0.5, "kWh"], time: [0.5, "h"] };
        const learning = Object.values(targets).includes("learning");
        return html`<div class="row">
                <span>${this.text("card.target_label")}</span>
                <span class="select"
                    ><select
                        aria-label=${this.text("card.target_label")}
                        .value=${kind}
                        @change=${(event: Event) => this.select("target", (event.target as HTMLSelectElement).value)}
                    >
                        ${Object.entries(targets).map(
                            ([target, known]) =>
                                html`<option value=${target} ?selected=${target === kind} ?disabled=${known !== "ok"}>
                                    ${this.text(`card.target_${target}`)}
                                </option>`,
                        )}</select
                    ><ha-icon icon="mdi:chevron-down"></ha-icon
                ></span>
                ${steps[kind] ? this.stepper(`target_${kind}`, ...steps[kind]) : nothing}
            </div>
            ${learning ? html`<div class="note">${this.text("card.learning")}</div>` : nothing}`;
    }

    private afterwards(mode: string): TemplateResult | typeof nothing {
        const key = `after_${mode}`;
        const entity = this.entity(key);
        const options = entity?.attributes.options;
        if (!entity || !Array.isArray(options)) {
            return nothing;
        }
        return html`<span class="select"
            ><select
                aria-label=${this.text(mode === "scheduled" ? "card.afterwards" : "card.when_leaves")}
                @change=${(event: Event) => this.select(key, (event.target as HTMLSelectElement).value)}
            >
                ${options.map(
                    (option: string) =>
                        html`<option value=${option} ?selected=${option === entity.state}>
                            ${this.text(option !== "stay" ? `mode.${option}` : mode === "scheduled" ? "card.stays_scheduled" : `mode.${mode}`)}
                        </option>`,
                )}</select
            ><ha-icon icon="mdi:chevron-down"></ha-icon
        ></span>`;
    }

    private clockInput(key: string, label: string): TemplateResult {
        return html`<input
            type="time"
            aria-label=${this.text(label)}
            .value=${this.entity(key)?.state.slice(0, 5) ?? ""}
            @change=${(event: Event) => {
                const value = (event.target as HTMLInputElement).value;
                if (value) {
                    void this.call(key, "time", "set_value", { time: `${value}:00` });
                }
            }}
        />`;
    }

    private stepper(key: string, step: number, unit: string): TemplateResult {
        const value = this.value(key);
        const attributes = this.entity(key)?.attributes ?? {};
        const min = Number(attributes.min ?? 0);
        const max = Number(attributes.max ?? 1000);
        const button = (direction: 1 | -1) => {
            const label = this.text(direction > 0 ? "card.more" : "card.less");
            return html`<button
                type="button"
                title=${label}
                aria-label=${label}
                ?disabled=${value === undefined || (direction > 0 ? value >= max : value <= min)}
                @click=${() => this.setNumber(key, stepped(value!, step, direction, min, max))}
            >
                <ha-icon icon=${direction > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
            </button>`;
        };
        return html`<span class="stepper"
            >${button(-1)}<b>${value === undefined ? "–" : this.number(value, 0, 3)}<small> ${unit}</small></b
            >${button(1)}</span
        >`;
    }

    private setNumber(key: string, value: number): void {
        const id = this.charger!.entities[key];
        this.pending = { ...this.pending, [id]: value };
        window.setTimeout(() => {
            if (this.pending[id] === value) {
                this.pending = Object.fromEntries(Object.entries(this.pending).filter(([other]) => other !== id));
            }
        }, PENDING_MS);
        void this.call(key, "number", "set_value", { value });
    }

    private select(key: string, option: string): void {
        if (option !== this.entity(key)?.state) {
            void this.call(key, "select", "select_option", { option });
        }
    }

    private async call(key: string, domain: string, service: string, data: Record<string, unknown>): Promise<void> {
        const id = this.charger?.entities[key];
        if (!id) {
            return;
        }
        try {
            await this.hass?.callService?.(domain, service, data, { entity_id: id });
        } catch {
            // Home Assistant shows the failure itself. What was chosen goes back to what the entity has.
            this.pending = {};
            this.requestUpdate();
        }
    }

    // ---- The figures ----

    private tile(name: string, value: string): TemplateResult {
        return html`<div class="tile" title="${name} ${value}">
            <div class="tile-text"><span>${name}</span><b>${value}</b></div>
        </div>`;
    }

    private car(): TemplateResult | typeof nothing {
        const figures = carEntities(this.config);
        if (!figures.length) {
            return nothing;
        }
        return html`<div class="tiles">${figures.map((figure, index) => this.figure(figure, index))} ${this.figureTip(figures)}</div>`;
    }

    private figure({ entity: id, name: given, chart_hours: hours }: CarEntity, index: number): TemplateResult {
        const entity = this.hass?.states[id];
        const name =
            given ||
            (entity && (this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || (entity.attributes.friendly_name as string))) ||
            id;
        const value = entity ? this.stateText(entity) : DASH;
        const content = html`<div class="tile-text"><span>${name}</span><b>${value}</b></div>
            ${hours ? this.trend(id, hours, index) : nothing}`;
        if (!entity || !isTappable(this.config ?? {})) {
            return html`<div class="tile" title="${name} ${value}">${content}</div>`;
        }
        const gestures = this.gesturesFor(id);
        return html`<button
            type="button"
            class="tile"
            aria-label="${name} ${value}"
            @pointerdown=${(event: PointerEvent) => {
                this.chartTouched = event.pointerType === "touch" && (event.target as Element).closest(".mini") !== null;
                if (!this.chartTouched) {
                    gestures.pointerDown(event);
                }
            }}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => {
                // A touch on the chart that became a scroll ends here, with no click to clear the mark.
                this.chartTouched = false;
                gestures.pointerUp();
            }}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => {
                if (this.chartTouched) {
                    this.chartTouched = false;
                } else {
                    gestures.click();
                }
            }}
        >
            ${content}
        </button>`;
    }

    private stateText(entity: HassEntity, value?: string): string {
        return this.hass?.formatEntityState?.(entity, value) ?? value ?? entity.state;
    }

    private gesturesFor(entity: string): GestureDetector {
        let detector = this.gestures.get(entity);
        if (!detector) {
            detector = new GestureDetector(
                () => this.config,
                (gesture) => this.act(entity, gesture),
            );
            this.gestures.set(entity, detector);
        }
        return detector;
    }

    private act(entity: string, gesture: Gesture): void {
        const { tap_action, hold_action, double_tap_action } = this.config ?? {};
        this.dispatchEvent(
            new CustomEvent("hass-action", {
                detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
                bubbles: true,
                composed: true,
            }),
        );
    }

    /** The chart beside a figure, over its latest hours. Empty until its entity has had a number. */
    private trend(id: string, hours: number, index: number): TemplateResult {
        const to = this.now;
        const from = to - hours * HOUR_MS;
        const percent = this.hass?.states[id]?.attributes.unit_of_measurement === "%";
        const paths = trendPaths(this.trends.get(id) ?? [], from, to, percent ? [0, 100] : []);
        const x = (time: number) => ((time - from) / (to - from)) * 1000;
        const upright = (time: number, name: string) => svg`<line class=${name} x1=${x(time)} x2=${x(time)} y1="0" y2="100" />`;
        const point = (event: PointerEvent) => {
            const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
            const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
            this.pointedFigure = { index, time: from + share * (to - from) };
        };
        return html`<div
            class="look-plot mini"
            @pointerdown=${point}
            @pointermove=${point}
            @pointerleave=${(event: PointerEvent) => {
                if (event.pointerType !== "touch") {
                    this.pointedFigure = undefined;
                }
            }}
        >
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                ${[25, 50, 75].map((y) => svg`<line class="grid" x1="0" x2="1000" y1=${y} y2=${y} />`)}
                ${midnights(from, to, this.zone()).map((time) => upright(time, "grid"))}
                ${paths ? svg`<path class="area" d=${paths.area} /><path class="trend" d=${paths.line} />` : nothing}
                ${this.pointedFigure?.index === index ? upright(this.pointedFigure.time, "at") : nothing}
            </svg>
        </div>`;
    }

    /** What the pointed figure was at the moment, over its tile and inside the card. */
    private figureTip(figures: CarEntity[]): TemplateResult | typeof nothing {
        const pointed = this.pointedFigure;
        const { entity: id = "", chart_hours: hours = 0 } = (pointed && figures[pointed.index]) ?? {};
        const entity = this.hass?.states[id];
        if (!pointed || !entity) {
            return nothing;
        }
        const then = valueAt(this.trends.get(id) ?? [], pointed.time);
        // The last tile of an odd number is as wide as both columns.
        const right = pointed.index % 2 === 1 || pointed.index === figures.length - 1;
        const line = Math.floor(pointed.index / 2);
        const lines = Math.ceil(figures.length / 2);
        const share = 1 - (this.now - pointed.time) / (hours * HOUR_MS);
        const place = right ? `right: ${(1 - share) * 20}%` : `left: ${25 + share * 20}%`;
        return html`<div class="look-tip tip" style="${place}; bottom: calc(${((lines - line) / lines) * 100}% + 2px)" aria-hidden="true">
            <b>${this.format(pointed.time, { weekday: "short", day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" })}</b>
            <span>${then === undefined ? DASH : this.stateText(entity, String(then))}</span>
        </div>`;
    }

    /** The charge under way, or the last one and the month. */
    private session(charger: Charger, charging: boolean): TemplateResult | typeof nothing {
        if (!charger.counts_energy) {
            return nothing;
        }
        const energy = (value: number | undefined, digits = 1) => (value === undefined ? DASH : `${this.number(value, digits)} kWh`);
        const money = (value: number | null | undefined) => (value === undefined || value === null ? DASH : this.money(value));
        const facts: [string, string, boolean][] = [];
        if (charging) {
            const { session } = charger;
            const { finish } = runs(charger, this.now);
            const mean = session ? meanPrice([session]) : undefined;
            facts.push(
                ["power", charger.power === null ? DASH : `${this.number(charger.power, 1)} kW`, true],
                ["charged", energy(session?.energy), false],
                ["finish", finish === undefined ? DASH : this.time(finish), false],
                ["mean_price", mean === undefined ? DASH : this.unitPrice(charger, mean), true],
            );
        } else {
            const last = charger.last_session;
            facts.push(
                ["last_charge", energy(last?.energy), false],
                ["its_cost", money(last?.cost), true],
                ["month_energy", energy(this.value("month_energy"), 0), false],
                ["month_cost", money(this.value("month_cost")), true],
            );
        }
        // Without prices there are two whether it charges or not, so the card's height stays.
        const shown = facts.filter(([, , priced]) => charger.price_kind !== "none" || !priced);
        return html`<div class="tiles">${shown.map(([key, value]) => this.tile(this.text(`card.${key}`), value))}</div>`;
    }

    // ---- The history ----

    private days(): number {
        return this.config?.history_days ?? DEFAULT_HISTORY_DAYS;
    }

    private daysLabel(): TemplateResult {
        const days = new Intl.NumberFormat(this.language(), { style: "unit", unit: "day", unitDisplay: "long" }).format(this.days());
        return html`<span class="days-label">${days}</span>`;
    }

    private shownSessions(): Session[] {
        return recent(this.sessions ?? [], this.days(), this.now, this.zone());
    }

    /** The days that had charges, the latest first. */
    private chargeDays(): Day[] {
        return daily(this.shownSessions(), this.days(), this.now, this.zone())
            .filter((day) => day.sessions.length)
            .reverse();
    }

    private history(charger: Charger): TemplateResult {
        if (!this.sessions) {
            return html`<div class="message">${this.text(this.sessionsFailed ? "common.unavailable" : "card.loading")}</div>`;
        }
        const shown = this.shownSessions();
        if (!shown.length) {
            return html`<div class="message">${this.text("card.no_sessions")}</div>`;
        }
        const priced = charger.price_kind !== "none";
        const counted = charger.counts_energy;
        const bars = daily(shown, this.days(), this.now, this.zone());
        const prices = bars.map((day) => day.price).filter((price) => price !== undefined);
        const [low, high] = [Math.min(...prices), Math.max(...prices)];
        const color = (price: number | undefined) =>
            price === undefined ? "var(--success-color, #43a047)" : priceColor(between(price, low, high));
        const mean = meanPrice(shown);
        const cost = totalCost(shown);
        const total = (key: string, value: string) =>
            html`<div class="total"><span>${this.text(`card.${key}`)}</span><b>${value}</b></div>`;
        return html`<div class="history">
            ${
                counted
                    ? html`<div class="totals">
                              ${total(
                                  "energy",
                                  `${this.number(
                                      shown.reduce((sum, session) => sum + session.energy, 0),
                                      1,
                                  )} kWh`,
                              )}
                              ${priced ? total("cost", cost === undefined ? DASH : this.money(cost)) : nothing}
                              ${priced ? total("mean_price", mean === undefined ? DASH : this.unitPrice(charger, mean)) : nothing}
                          </div>
                          ${this.dayChart(charger, bars, color, priced && high > low ? this.ramp(...this.priceEnds(charger, low, high)) : undefined)}`
                    : nothing
            }
            <div class="days look-scroll">
                ${this.chargeDays().map((day) => this.day(charger, day, Math.max(...bars.map((bar) => bar.energy)), color))}
            </div>
        </div>`;
    }

    /** The cheapest and the dearest day's price, the unit on the last. */
    private priceEnds(charger: Charger, low: number, high: number): [string, string] {
        const digits = charger.price_scale < 1 ? 0 : 2;
        const number = (price: number) => this.number(charger.price_unit ? price / charger.price_scale : price, digits);
        return [number(low), `${number(high)} ${charger.price_unit ?? `${charger.currency}/kWh`}`];
    }

    /** The days' energy as bars in the colours of their prices, with the day's figures in a popup. */
    private dayChart(charger: Charger, bars: Day[], color: (price?: number) => string, ramp?: TemplateResult): TemplateResult {
        const most = Math.max(...bars.map((day) => day.energy));
        const { step, above } = priceScale(most, 0);
        const top = above * step || 1;
        const place = (value: number) => (1 - value / top) * 100;
        const ticks = Array.from({ length: above }, (_, index) => (above - index) * step);
        const point = (event: PointerEvent) => (this.pointedDay = bars[Math.floor(alongBars(event) * bars.length)]?.start);
        const index = bars.findIndex((day) => day.start === this.pointedDay);
        const date = (day: Day) => this.format(day.start, { day: "numeric", month: "numeric", timeZone: "UTC" });
        const centre = (at: number) => (at + 0.5) / bars.length;
        const every = Math.ceil(bars.length / 5);
        const labelled = bars.map((day, at) => ({ at, label: date(day) })).filter(({ at, label }) => labelFits(centre(at), label));
        return html`<div class="chart day-chart">
            <div class="frame">
                <div
                    class="look-plot days-plot"
                    role="img"
                    aria-label=${this.text("card.charges")}
                    @pointerdown=${point}
                    @pointermove=${point}
                    @pointerleave=${(event: PointerEvent) => {
                        if (event.pointerType !== "touch") {
                            this.pointedDay = undefined;
                        }
                    }}
                >
                    <div class="field ${ramp ? "under-legend" : ""}">
                        ${ticks.map((tick) => html`<i class="rule-line" style="top: ${place(tick)}%"></i>`)}
                        <div class="bars">
                            ${bars.map(
                                (day) =>
                                    html`<div class="bar ${day.start === this.pointedDay ? "on" : ""}">
                                        <div style="height: ${(day.energy / top) * 100}%; background-color: ${color(day.price)}"></div>
                                    </div>`,
                            )}
                        </div>
                        ${this.numbers(ticks, step, "kWh", place)}
                    </div>
                    ${ramp ? html`<div class="look-plate look-legend">${ramp}</div>` : nothing}
                </div>
                ${index < 0 ? nothing : this.dayTip(charger, bars[index], centre(index))}
            </div>
            <div class="axis" aria-hidden="true">
                ${labelled
                    .filter((_, place) => (labelled.length - 1 - place) % every === 0)
                    .map(({ at, label }) => html`<span style="left: ${centre(at) * 100}%">${label}</span>`)}
            </div>
        </div>`;
    }

    private dayTip(charger: Charger, day: Day, across: number): TemplateResult {
        const line = (key: string, value: string) => html`<span><span>${this.text(`card.${key}`)}</span><b>${value}</b></span>`;
        return html`<div class="look-tip tip" style=${this.beside(across)} aria-hidden="true">
            <b>${this.format(day.start, { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" })}</b>
            ${line("energy", `${this.number(day.energy, 1)} kWh`)}
            ${charger.price_kind === "none" || day.cost === undefined ? nothing : line("cost", this.money(day.cost))}
            ${charger.price_kind === "none" || day.price === undefined ? nothing : line("mean_price", this.unitPrice(charger, day.price))}
        </div>`;
    }

    /** A day's line, which opens to its charges. */
    private day(charger: Charger, day: Day, most: number, color: (price?: number) => string): TemplateResult {
        const open = this.openDays.has(day.start);
        const counted = charger.counts_energy;
        const money = (cost: number | null | undefined) =>
            charger.price_kind === "none"
                ? nothing
                : html`<span class="amount">${cost === null || cost === undefined ? DASH : this.money(cost)}</span>`;
        const energy = (value: number) => (counted ? html`<span class="amount">${this.number(value, 1)} kWh</span>` : nothing);
        return html`<div class="day ${open ? "open" : ""}">
            <button type="button" aria-expanded=${open} @click=${(event: Event) => this.toggleDay(event, day.start)}>
                <span class="date">${this.format(day.start, { day: "numeric", month: "numeric", timeZone: "UTC" })}</span>
                <span class="day-bar"
                    >${
                        counted && most > 0
                            ? html`<i style="width: ${(day.energy / most) * 100}%; background-color: ${color(day.price)}"></i>`
                            : nothing
                    }</span
                >
                ${energy(day.energy)} ${money(day.cost)}
                <span class="chevron"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
            </button>
            <div class="fold" ?inert=${!open} @transitionend=${this.slid}>
                <div>
                    ${day.sessions.map(
                        (session) =>
                            html`<div class="charge">
                                <span class="date"></span>
                                <span class="day-bar"
                                    >${this.clockText(Date.parse(session.start))}–${this.clockText(Date.parse(session.end))}</span
                                >
                                ${energy(session.energy)} ${money(session.cost)}
                                <span class="chevron"></span>
                            </div>`,
                    )}
                </div>
            </div>
        </div>`;
    }

    private toggleDay(event: Event, start: number): void {
        const line = (event.currentTarget as HTMLElement).closest<HTMLElement>(".day")!;
        const open = new Set(this.openDays);
        if (!open.delete(start)) {
            open.add(start);
        }
        this.openDays = open;
        this.sliding = true;
        window.clearTimeout(this.slideTimer);
        this.slideTimer = window.setTimeout(() => this.slideEnded(line), SLIDE_MS);
    }

    private readonly slid = (event: TransitionEvent): void => {
        if (event.propertyName === "grid-template-rows" && event.target === event.currentTarget) {
            this.slideEnded((event.currentTarget as HTMLElement).closest<HTMLElement>(".day")!);
        }
    };

    private slideEnded(line: HTMLElement): void {
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
        const scroller = line.closest<HTMLElement>(".days");
        if (scroller && line.classList.contains("open")) {
            revealIn(scroller, line, line);
        }
    }

    // ---- The dialogs ----

    private popup(title: string, content: unknown, aside: unknown = nothing): TemplateResult {
        return html`<dialog
            class="popup"
            aria-labelledby="dialog-title"
            @close=${() => {
                this.stopFollowing();
                this.dialog = undefined;
                this.trying = undefined;
            }}
            @click=${(event: Event) => event.target === event.currentTarget && this.closeDialog()}
        >
            <div class="popup-content">
                <div class="look-header">
                    <span id="dialog-title" class="look-title">${title}</span>${aside}
                    ${this.iconButton("mdi:close", this.text("card.close"), this.closeDialog, "close")}
                </div>
                ${content}
            </div>
        </dialog>`;
    }

    private async openDialog(which: "history" | "settings"): Promise<void> {
        this.dialog = which;
        if (which === "history") {
            void this.readSessions();
        }
        await this.updateComplete;
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>(".popup");
        if (dialog) {
            this.openOver(dialog);
        }
    }

    private readonly closeDialog = () => {
        this.renderRoot.querySelector<HTMLDialogElement>(".popup")?.close();
    };

    // ---- Texts ----

    private format(at: number, options: Intl.DateTimeFormatOptions): string {
        return new Intl.DateTimeFormat(this.language(), { timeZone: this.zone(), ...options }).format(at);
    }

    private clockText(at: number): string {
        return this.format(at, { hour: "numeric", minute: "2-digit" });
    }

    /** A moment's clock, with its weekday unless it is within the next 18 hours. */
    private time(at: number): string {
        return at - this.now < 18 * HOUR_MS ? this.clockText(at) : `${this.clockText(at)} (${this.format(at, { weekday: "short" })})`;
    }

    private entityClock(value: string | undefined): string {
        const at = Date.parse(`2000-01-01T${value}Z`);
        return Number.isNaN(at) ? "–" : this.format(at, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
    }

    private number(value: number, digits: number, most = digits): string {
        return new Intl.NumberFormat(this.language(), { minimumFractionDigits: digits, maximumFractionDigits: most }).format(value);
    }

    private money(value: number): string {
        try {
            return new Intl.NumberFormat(this.language(), { style: "currency", currency: this.charger!.currency }).format(value);
        } catch {
            // A currency Home Assistant has that isn't a code.
            return `${this.number(value, 2)} ${this.charger!.currency}`;
        }
    }

    /** A price in currency per kWh, in the price sensor's unit. */
    private unitPrice(charger: Charger, price: number): string {
        const hundredths = charger.price_scale < 1;
        return charger.price_unit
            ? `${this.number(price / charger.price_scale, hundredths ? 1 : 3)} ${charger.price_unit}`
            : `${this.money(price)}/kWh`;
    }

    private zone(): string | undefined {
        return this.hass?.config?.time_zone;
    }

    private language(hass = this.hass): string {
        return hass?.locale?.language ?? hass?.language ?? browserLanguage();
    }

    private text(key: string, values: Record<string, string> = {}): string {
        return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), translate(this.language(), key));
    }

    // ---- Reading ----

    private async read(): Promise<void> {
        const hass = this.hass;
        const entry = this.config?.charger;
        if (!hass?.callWS || !entry || !this.isConnected) {
            return;
        }
        const read = ++this.reads;
        this.askedAt = Date.now();
        try {
            const charger = await hass.callWS<Charger>({ type: `${DOMAIN}/charger`, entry_id: entry });
            if (read !== this.reads) {
                return;
            }
            this.charger = charger;
            this.failed = undefined;
            const latest = charger.last_session?.start ?? "";
            if ((historyPlace(this.config) === "card" || this.dialog === "history") && this.historyOf !== latest) {
                void this.readSessions();
            }
        } catch (error) {
            if (read !== this.reads) {
                return;
            }
            // What was read earlier stays in view over a passing failure, such as a restart.
            this.failed = (error as { code?: string })?.code === "not_found" ? "not_found" : "unavailable";
        }
    }

    /** The hours each entity's line is drawn for, the most of them for one shown many times. */
    private trendHours(): Map<string, number> {
        const hours = new Map<string, number>();
        for (const { entity, chart_hours: its } of this.shows("show_car") ? carEntities(this.config) : []) {
            if (its) {
                hours.set(entity, Math.max(its, hours.get(entity) ?? 0));
            }
        }
        return hours;
    }

    private async readTrends(): Promise<void> {
        const hours = this.trendHours();
        const wanted = JSON.stringify([...hours]);
        this.trendsOf = wanted;
        this.trendsAt = Date.now();
        if (!hours.size || !this.hass?.callWS) {
            return;
        }
        const asked = this.trendsAt;
        try {
            const trends = await readTrends(this.hass, hours, asked);
            if (wanted === this.trendsOf && asked === this.trendsAt) {
                for (const [id, readings] of trends) {
                    // What came meanwhile may not be in the answer.
                    readings.push(...(this.trends.get(id) ?? []).filter((entry) => entry.time > asked));
                }
                this.now = Date.now();
                this.trends = trends;
            }
        } catch {
            // The lines stay as they were, and are read again in a minute.
            if (asked === this.trendsAt) {
                this.trendsAt = 0;
            }
        }
    }

    private async readSessions(): Promise<void> {
        const entry = this.config?.charger;
        const latest = this.charger?.last_session?.start ?? "";
        try {
            const sessions = await this.hass?.callWS?.<Session[]>({ type: `${DOMAIN}/sessions`, entry_id: entry });
            if (entry === this.config?.charger) {
                this.sessions = sessions;
                this.sessionsFailed = false;
                this.historyOf = latest;
            }
        } catch {
            // Read again with the charger, as it isn't marked read.
            if (entry === this.config?.charger) {
                this.sessionsFailed = true;
            }
        }
    }

    public static get styles(): CSSResultGroup {
        return cardStyles;
    }
}

if (!customElements.get("ev-charge-card")) {
    const registry = window as unknown as { customCards?: Record<string, unknown>[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "ev-charge-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/ev_charge_planner#ev-charge-card",
        preview: true,
    });
    customElements.define("ev-charge-card", EvChargeCard);
    console.info(
        `%c  EV-CHARGE-CARD \n%c  ${CARD_VERSION}    `,
        "color: lightblue; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );
}

declare global {
    interface HTMLElementTagNameMap {
        "ev-charge-card": EvChargeCard;
    }
}
