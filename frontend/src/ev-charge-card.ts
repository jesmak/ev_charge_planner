/** A dashboard card for one charger: what the charging does and why, its plan, its modes and its history. */
import { LitElement, html, nothing, svg } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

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
} from "./charging";
import type { Day, Slot } from "./charging";
import { CARD_VERSION, DEFAULT_SCROLL_INDICATOR, DOMAIN } from "./const";
import "./editor";
import { ScrollFade, scrollIndicator, validScrollIndicator } from "./fade";
import type { HassEntity, HomeAssistant } from "./hass";
import { gridMinRows, heightCardSize, heightStyle, validHeight } from "./height";
import { browserLanguage, translate } from "./localize/localize";
import { LEGEND_SHARE, NUMBER_GAP, NUMBER_HEIGHT, fitLegend, labelFits, numbersRoom } from "./plot";
import { ROW_PX, drawnScale, fillLimit, filledHeight, filledStyle, spareRoom, validRowStep } from "./rows";
import { decimals } from "./scale";
import { CHART_HEIGHT, AXIS_HEIGHT, GAP, MINIMUM_HEIGHT, PADDING, cardStyles } from "./styles";
import { HOUR_MS, MAX_TREND_HOURS, midnights, reading, readTrends, trendPaths, valueAt } from "./trend";
import type { Reading } from "./trend";
import { carEntities, DEFAULT_HISTORY_DAYS, HISTORIES, LAYOUTS } from "./types";
import type { Charger, EvChargeCardConfig, HistoryPlace, Part, Session } from "./types";

/** How often the charger is asked for again, besides when its status changes. */
const READ_MS = 60_000;
/** How long a changed number is shown before the entity's own state is trusted again. */
const PENDING_MS = 3_000;
/** How often the lines behind the figures are read again. In between they grow with the states. */
const TRENDS_MS = 600_000;
/** The most sessions listed, the latest. */
const LISTED = 30;

const MODE_ICONS: Record<string, string> = {
    price: "mdi:cash-clock",
    always: "mdi:lightning-bolt",
    blocked: "mdi:cancel",
    scheduled: "mdi:calendar-clock",
};

type ModeForm = "both" | "text" | "icon";

/** A tile's least width, for a long word of an entity's name, and what its padding and border take. */
const TILE_WIDTH = 98;
const TILE_EDGES = 18;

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
    /** The car's figure whose line the mouse is on, and the moment it is at. */
    @state() private pointedFigure?: { index: number; time: number };
    @state() private trends = new Map<string, Reading[]>();
    @state() private dialog?: "history" | "settings" | "limits";
    /** The mode whose settings are open before it is taken into use. */
    @state() private trying?: string;
    @state() private modeForm: ModeForm = "both";
    /** Numbers just changed, until their entities have them. */
    @state() private pending: Record<string, number> = {};
    @state() private filled = 0;
    /** How much of the chart's height its legend takes. */
    @state() private headroom = 0;
    /** Held to a height that leaves a row or more over the parts, which then stay at the top. */
    @state() private topped = false;

    private timer?: number;
    private frame?: number;
    /** Counts the reads started, so an answer that a later read has overtaken is dropped. */
    private reads = 0;
    /** The session the history was last read at. */
    private historyOf?: string;
    /** The entities and hours the lines were last read for, and when. */
    private trendsOf = "";
    private trendsAt = 0;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    private readonly outside = (event: Event) => {
        const inside = (name: string) => event.composedPath().some((target) => (target as HTMLElement).classList?.contains(name));
        if (this.pointed !== undefined && !inside("plot")) {
            this.pointed = undefined;
        }
        if (this.pointedDay !== undefined && !inside("day-bars")) {
            this.pointedDay = undefined;
        }
    };

    constructor() {
        super();
        new ScrollFade(
            this,
            () => (this.held() ? [...this.renderRoot.querySelectorAll<HTMLElement>(".body")] : []),
            () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR),
        );
    }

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
        const fail = (key: string) => new Error(translate(browserLanguage(), `common.${key}`));
        if (!config) {
            throw fail("invalid_configuration");
        }
        if (!validHeight(config)) {
            throw fail("invalid_height");
        }
        if (!validRowStep(config)) {
            throw fail("invalid_row_step");
        }
        if (!validScrollIndicator(config)) {
            throw fail("invalid_scroll_indicator");
        }
        if (config.style != null && !LAYOUTS.includes(config.style)) {
            throw fail("invalid_style");
        }
        if (config.history != null && !HISTORIES.includes(config.history)) {
            throw fail("invalid_history");
        }
        if (
            config.history_days != null &&
            !(Number.isInteger(config.history_days) && config.history_days >= 1 && config.history_days <= 60)
        ) {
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
        }
        this.config = config;
    }

    /** In units of 50 px, for a masonry view. */
    public getCardSize(): number {
        return heightCardSize(this.config ?? {}, 8, MINIMUM_HEIGHT);
    }

    /** The chart and the modes need about a phone's section, so the card takes a whole section. */
    public getGridOptions(): Record<string, unknown> {
        return { columns: 12, min_columns: 12, rows: "auto", min_rows: gridMinRows(MINIMUM_HEIGHT) };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.timer = window.setInterval(() => {
            this.now = Date.now();
            void this.read();
            if (this.now - this.trendsAt >= TRENDS_MS) {
                void this.readTrends();
            }
        }, READ_MS);
        window.addEventListener("pointerdown", this.outside);
        // Back on the page, what was read may be old. The first time, the first update reads.
        if (this.hasUpdated) {
            this.now = Date.now();
            void this.read();
            void this.readTrends();
        }
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        window.removeEventListener("pointerdown", this.outside);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
        this.pointed = undefined;
        this.pointedDay = undefined;
        this.pointedFigure = undefined;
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

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const message = !this.config.charger ? "no_charger" : !this.charger ? (this.failed ?? "") : undefined;
        if (message !== undefined) {
            return html`<ha-card class=${this.cardClass()} style=${this.cardStyle()}
                ><div class="content">
                    <div class="body"><div class="part message">${message ? this.text(`common.${message}`) : nothing}</div></div>
                </div></ha-card
            >`;
        }
        return this.card(this.charger!);
    }

    private card(charger: Charger): TemplateResult {
        const battery = this.shows("show_battery") && this.soc() !== undefined;
        const strip = this.config!.style === "timeline" || !charger.forecast;
        const list = slotsOf(charger, this.now, this.zone());
        const charging = this.entity("status")?.state === "charging";
        return html`
            <ha-card class=${this.cardClass()} style=${this.cardStyle()}>
                <div class="content">
                    ${this.header(charger)}
                    <div class="body">
                        ${battery ? this.battery(charger) : nothing}
                        ${charging && this.shows("show_progress") ? this.progress(charger, battery) : nothing}
                        ${!charging && this.shows("show_plan") ? this.plan(charger) : nothing}
                        ${this.shows("show_chart") ? (strip ? this.strip(charger, list) : this.curve(charger, list)) : nothing}
                        ${
                            strip && this.shows("show_chart") && this.shows("show_legend")
                                ? html`<div class="part legend">${this.legend(charger, list, strip)}</div>`
                                : nothing
                        }
                        ${this.shows("show_modes") ? this.modes() : nothing}
                        ${this.shows("show_settings") ? this.settings(charger) : nothing} ${this.shows("show_car") ? this.car() : nothing}
                        ${this.shows("show_session") ? this.session(charger, charging) : nothing}
                        ${
                            this.place() === "card"
                                ? html`<div class="part history-title ruled">${this.text("card.charges")}${this.daysLabel()}</div>
                                      ${this.history(charger)}`
                                : nothing
                        }
                    </div>
                </div>
                ${this.dialog === "history" ? this.historyDialog(charger) : nothing}
                ${this.dialog === "settings" ? this.settingsDialog() : nothing}
                ${this.dialog === "limits" ? this.limitsDialog(charger) : nothing}
            </ha-card>
        `;
    }

    /** Where the history is, if it is shown. */
    private place(): HistoryPlace | undefined {
        return this.shows("show_history") ? (this.config?.history ?? "card") : undefined;
    }

    private shows(part: Part): boolean {
        return this.config?.[part] ?? true;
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

    // The header

    private header(charger: Charger): TemplateResult | typeof nothing {
        const enabled = this.entity("enabled");
        const power = enabled
            ? html`<button
                  type="button"
                  class="icon-button power ${this.off() ? "" : "on"}"
                  title=${this.text(this.off() ? "card.turn_on" : "card.turn_off")}
                  aria-label=${this.text(this.off() ? "card.turn_on" : "card.turn_off")}
                  aria-pressed=${!this.off()}
                  @click=${() => void this.call("enabled", "switch", this.off() ? "turn_on" : "turn_off", {})}
              >
                  <ha-icon icon="mdi:power-standby"></ha-icon>
              </button>`
            : nothing;
        const history =
            this.place() === "button"
                ? html`<button
                      type="button"
                      class="icon-button"
                      title=${this.text("card.history")}
                      aria-label=${this.text("card.history")}
                      @click=${this.openHistory}
                  >
                      <ha-icon icon="mdi:history"></ha-icon>
                  </button>`
                : nothing;
        // The limits are set seldom, so they have a dialog of their own rather than a place in the modes' settings.
        const limits =
            this.entity("limit") || this.entity("hard_limit")
                ? html`<button
                      type="button"
                      class="icon-button"
                      title=${this.text("card.limits")}
                      aria-label=${this.text("card.limits")}
                      @click=${this.openLimits}
                  >
                      <ha-icon icon="mdi:cog-outline"></ha-icon>
                  </button>`
                : nothing;
        const buttons = html`${power}${limits}${history}`;
        if (!this.shows("show_status")) {
            return power === nothing && limits === nothing && history === nothing
                ? nothing
                : html`<div class="part header bare"><span class="name">${charger.name}</span>${buttons}</div>`;
        }
        const status = this.entity("status")?.state ?? "unavailable";
        const said = sentence(
            {
                status: status === "unknown" ? "unavailable" : status,
                mode: this.entity("mode")?.state ?? "always",
                schedule: this.entity("schedule")?.state ?? "",
                afterBlocked: this.entity("after_blocked")?.state,
                reason: this.entity("problem")?.attributes.reason as string | undefined,
                reachable: this.attribute("reachable") as boolean | undefined,
                limit: this.value("limit"),
                hardLimit: this.value("hard_limit"),
                charger: this.attribute("charger") as string | undefined,
            },
            charger,
            this.now,
            (key, values) => this.text(key, values),
            (at) => this.time(at),
            (value, digits) => this.number(value, 0, digits),
        );
        return html`<div class="part header" style="--tone: var(--${said.color}-color)">
            <div class="disc"><ha-icon .icon=${said.icon}></ha-icon></div>
            <div class="said" role="status"><b>${said.title}</b>${said.detail ? html`<span>${said.detail}</span>` : nothing}</div>
            ${buttons}
        </div>`;
    }

    /** Whether the integration is turned off, when it leaves the charger alone. */
    private off(): boolean {
        return this.entity("enabled")?.state === "off";
    }

    private battery(charger: Charger): TemplateResult | typeof nothing {
        const soc = this.soc();
        if (soc === undefined) {
            return nothing;
        }
        const planned = this.attribute("planned_energy");
        const added = typeof planned === "number" && charger.capacity ? Math.min(100 - soc, (planned / charger.capacity) * 100) : 0;
        const targeted =
            !this.off() &&
            this.entity("mode")?.state === "scheduled" &&
            this.entity("schedule")?.state === "ready_by" &&
            this.entity("target")?.state === "percent";
        const target = targeted ? this.value("target_percent") : undefined;
        return html`<div
            class="part battery"
            role="meter"
            aria-label=${this.text("card.battery")}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${Math.round(soc)}
        >
            <div class="level" style="width: ${soc}%"></div>
            ${added > 0 ? html`<div class="added" style="left: ${soc}%; width: ${added}%"></div>` : nothing}
            ${target === undefined ? nothing : html`<div class="mark" style="left: ${target}%"></div>`}
            <div class="figures">
                <b>${this.number(soc, 0)} %</b>
                ${target === undefined ? nothing : html`<span class=${target < 60 ? "away" : ""}>${this.text("card.target", { value: `${this.number(target, 0)} %` })}</span>`}
            </div>
        </div>`;
    }

    private progress(charger: Charger, battery: boolean): TemplateResult | typeof nothing {
        const session = charger.session;
        if (!session || !charger.counts_energy) {
            return nothing;
        }
        const left = this.attribute("planned_energy");
        const total = typeof left === "number" ? session.energy + left : undefined;
        const ahead = this.attribute("planned_cost");
        const cost =
            session.cost === null || charger.price_kind === "none"
                ? undefined
                : [
                      this.text("card.so_far", { cost: this.money(session.cost) }),
                      ...(typeof ahead === "number" ? [this.text("card.estimate", { cost: this.money(session.cost + ahead) })] : []),
                  ].join(", ");
        return html`<div class="part progress">
            ${total && !battery ? html`<div class="bar"><div style="width: ${(session.energy / total) * 100}%"></div></div>` : nothing}
            <div class="line">
                <span
                    >${
                        total
                            ? this.text("card.of", { done: this.number(session.energy, 1), total: this.number(total, 1) })
                            : `${this.number(session.energy, 1)} kWh`
                    }</span
                >${cost ? html`<b>${cost}</b>` : nothing}
            </div>
        </div>`;
    }

    private plan(charger: Charger): TemplateResult | typeof nothing {
        const energy = this.attribute("planned_energy");
        if (typeof energy !== "number") {
            // Keeps its line when a mode plans nothing, so choosing one doesn't move the modes.
            const status = this.entity("status")?.state ?? "";
            const none = ["off", "not_plugged", "full", "unavailable", "unknown", ""].includes(status);
            return none || typeof this.attribute("charging_power") !== "number"
                ? nothing
                : html`<div class="part line"><span>${this.text("card.plan")}</span><b>–</b></div>`;
        }
        const cost = this.attribute("planned_cost");
        const parts = [`${this.number(energy, 1)} kWh`];
        if (typeof cost === "number" && charger.price_kind !== "none") {
            parts.push(this.text("card.estimate", { cost: this.money(cost) }));
        }
        return html`<div class="part line"><span>${this.text("card.plan")}</span><b>${parts.join(", ")}</b></div>`;
    }

    // The charts

    private curve(charger: Charger, list: Slot[]): TemplateResult {
        const prices = list.map((slot) => slot.price).filter((price) => price !== undefined);
        const limit = this.entity("mode")?.state === "price" && !this.off() ? this.value("limit") : undefined;
        const cap = this.capShown() ? this.value("hard_limit") : undefined;
        const drawn = [...prices, ...[limit, cap].filter((value) => value !== undefined)];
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
        // Zero goes without saying, and the first number says the unit.
        const numbers = step ? ticks.filter((tick) => tick !== 0) : [];
        const number = (tick: number) => this.number(tick, decimals(step));
        const unit = charger.price_unit ?? "";
        const width = 1000 / list.length;
        return html`<div class="part chart">
            <div class="frame">
                ${this.plot(
                    charger,
                    list,
                    svg`${ticks
                        .filter((tick) => place(tick) > 0.01 && place(tick) < 99.99)
                        .map((tick) => svg`<line class="grid" x1="0" x2="1000" y1=${place(tick)} y2=${place(tick)} />`)}
                    ${list.map((slot, index) =>
                        slot.price === undefined
                            ? // Planned without a known price, such as a charge kept for the safe window.
                              slot.planned
                                ? svg`<rect class="slot planned unpriced" x=${index * width} width=${width} y="0" height="100" />`
                                : nothing
                            : svg`<rect class="slot ${this.slotClass(slot)}" x=${(index + 0.08) * width} width=${width * 0.84}
                                  y=${place(Math.max(slot.price, 0))} height=${Math.max(0.8, place(Math.min(slot.price, 0)) - place(Math.max(slot.price, 0)))} />`,
                    )}
                    ${limit === undefined ? nothing : svg`<line class="limit" x1="0" x2="1000" y1=${place(limit)} y2=${place(limit)} />`}
                    ${cap === undefined ? nothing : svg`<line class="limit cap" x1="0" x2="1000" y1=${place(cap)} y2=${place(cap)} />`}`,
                    html`<div class="numbers" aria-hidden="true">
                        <i data-room=${numbersRoom(numbers.map(number), unit)}></i>
                        ${numbers.map(
                            (tick, index) =>
                                html`<span style="top: ${`min(${place(tick)}%, 100% - ${NUMBER_HEIGHT + 2 * NUMBER_GAP}px)`}"
                                    >${number(tick)}${index ? nothing : ` ${unit}`}</span
                                >`,
                        )}
                    </div>`,
                )}
                ${legend.length ? html`<div class="legend inside">${legend}</div>` : nothing}
            </div>
            ${this.axis(list)}
        </div>`;
    }

    private strip(charger: Charger, list: Slot[]): TemplateResult {
        const { low, high } = this.priceRange(list);
        const width = 1000 / list.length;
        const priced = charger.forecast;
        return html`<div class="part strip">
            <div class="frame">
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
            </div>
            ${this.axis(list)}
        </div>`;
    }

    private priceRange(list: Slot[]): { low: number; high: number } {
        const prices = list.map((slot) => slot.price).filter((price) => price !== undefined);
        return { low: Math.min(...prices), high: Math.max(...prices) };
    }

    private slotClass(slot: Slot): string {
        return slot.charged ? "charged" : slot.planned ? "planned" : slot.start + SLOT_MS <= this.now ? "past" : "idle";
    }

    private plot(charger: Charger, list: Slot[], drawn: unknown, numbers: TemplateResult | typeof nothing = nothing): TemplateResult {
        const from = list[0].start;
        const to = list[list.length - 1].start + SLOT_MS;
        const across = (at: number) => ((at - from) / (to - from)) * 1000;
        const deadline = this.deadline(from, to);
        const index = list.findIndex((slot) => slot.start === this.pointed);
        return html`<div
            class="plot"
            role="img"
            aria-label=${this.text("card.chart")}
            @pointerdown=${(event: PointerEvent) => this.point(event, list)}
            @pointermove=${(event: PointerEvent) => this.point(event, list)}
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
                ${deadline === undefined ? nothing : svg`<line class="deadline" x1=${across(deadline)} x2=${across(deadline)} y1="0" y2="100" />`}
                ${
                    this.now - from > 2 * SLOT_MS && this.now < to
                        ? svg`<line class="now-line" x1=${across(this.now)} x2=${across(this.now)} y1="0" y2="100" />`
                        : nothing
                }
            </svg>
            ${numbers} ${index < 0 ? nothing : this.tip(charger, list[index], (index + 0.5) / list.length)}
        </div>`;
    }

    /** The hard limit is drawn where it decides: the price-steered and scheduled modes, and always on that obeys it. */
    private capShown(): boolean {
        const mode = this.entity("mode")?.state;
        const always = mode === "always" && this.entity("always_hard_limit")?.state === "on";
        return !this.off() && this.entity("hard_limit") !== undefined && (mode === "price" || mode === "scheduled" || always);
    }

    /** The ready-by time, when it is drawn: the next time the clock shows it. */
    private deadline(from: number, to: number): number | undefined {
        if (this.off() || this.entity("mode")?.state !== "scheduled" || this.entity("schedule")?.state !== "ready_by") {
            return undefined;
        }
        const at = nextTime(this.entity("ready_by")?.state ?? "", this.now, this.zone());
        return at !== undefined && at >= from && at <= to ? at : undefined;
    }

    private tip(charger: Charger, slot: Slot, across: number): TemplateResult {
        // On the far side from the nearer edge, so it is never cut by the card.
        const side = across < 0.5 ? `left: ${across * 100 + 2}%` : `right: ${(1 - across) * 100 + 2}%`;
        const power = this.attribute("charging_power");
        const energy = slot.planned && typeof power === "number" ? power / 4 : undefined;
        const doing = slot.charged ? "charged" : slot.planned ? "charges_now" : "idle";
        return html`<div class="tip" style=${side} aria-hidden="true">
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

    private legend(charger: Charger, list: Slot[], strip: boolean): TemplateResult[] {
        const entries: [boolean, TemplateResult][] = [
            [list.some((slot) => slot.planned), html`<span><i class="dot planned"></i>${this.text("card.charges_now")}</span>`],
            [list.some((slot) => slot.charged), html`<span><i class="dot charged"></i>${this.text("card.charged")}</span>`],
            [
                !strip && this.entity("mode")?.state === "price" && charger.forecast && !this.off(),
                html`<span><i class="dash"></i>${this.text("card.limit")}</span>`,
            ],
            [!strip && charger.forecast && this.capShown(), html`<span><i class="dash cap"></i>${this.text("card.hard_limit")}</span>`],
            [
                this.deadline(list[0].start, list[list.length - 1].start + SLOT_MS) !== undefined,
                html`<span><i class="stem"></i>${this.text("card.ready_by")}</span>`,
            ],
            [
                strip && list.some((slot) => slot.price !== undefined),
                html`<span class="ramp">${this.text("card.cheap")}<i></i>${this.text("card.dear")}</span>`,
            ],
        ];
        return entries.filter(([shown]) => shown).map(([, entry]) => entry);
    }

    private point(event: PointerEvent, list: Slot[]): void {
        const plot = (event.currentTarget as HTMLElement).getBoundingClientRect();
        this.pointed = list[Math.floor(((event.clientX - plot.left) / plot.width) * list.length)]?.start;
    }

    // The modes and their settings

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
        return html`<div class="part modes ${off ? "off" : ""}" role="group" aria-label=${this.text("card.modes")}>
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

    /** What the mode does. As high as the longest mode's text, so choosing a mode doesn't move the modes. */
    private settings(charger: Charger): TemplateResult | typeof nothing {
        const entity = this.entity("mode");
        const options = entity?.attributes.options;
        if (!entity || !Array.isArray(options) || !options.includes(entity.state)) {
            return nothing;
        }
        if (this.off()) {
            return html`<div class="part settings">
                <div class="explanations">
                    <span class="explanation">${this.text("info.off", { mode: this.text(`mode.${entity.state}`) })}</span>
                </div>
            </div>`;
        }
        const label = this.text("card.settings");
        return html`<div class="part settings">
            <div class="explanations">
                ${options.map((mode: string) =>
                    mode === entity.state
                        ? html`<span class="explanation">${this.explanation(mode, charger)}</span>`
                        : html`<span class="unseen" aria-hidden="true">${this.explanation(mode, charger)}</span>`,
                )}
            </div>
            ${
                this.hasSettings(entity.state)
                    ? html`<button type="button" class="icon-button gear" title=${label} aria-label=${label} @click=${this.openSettings}>
                          <ha-icon icon="mdi:cog-outline"></ha-icon>
                      </button>`
                    : nothing
            }
        </div>`;
    }

    private hasSettings(mode: string): boolean {
        return (
            mode === "scheduled" ||
            this.entity(`after_${mode}`) !== undefined ||
            (mode === "always" && this.entity("always_hard_limit") !== undefined)
        );
    }

    /** What a mode does, with the settings as they are now. */
    private explanation(mode: string, charger: Charger): string {
        const set = this.entity(`after_${mode}`)?.state ?? "";
        const after = MODE_ICONS[set] === undefined ? undefined : this.text(`mode.${set}`);
        // The window's own text tells of the cap, as do always on's.
        const ready = mode === "scheduled" && this.entity("schedule")?.state === "ready_by";
        const never = this.entity("hard_limit") && (mode === "price" || ready) ? ` ${this.text("info.never_over_cap")}` : "";
        if (mode === "scheduled") {
            const what = this.schedule(charger);
            return `${after ? this.text("info.then", { what, mode: after }) : what}.${never}`;
        }
        const limit = this.value("limit");
        const price = limit === undefined ? "–" : `${this.number(limit, 0, 3)} ${charger.price_unit ?? ""}`.trim();
        const capped = mode === "always" && this.entity("always_hard_limit")?.state === "on" ? "_capped" : "";
        return `${this.text(`info.${mode}${capped}${after ? "_changes" : ""}`, { limit: price, mode: after ?? "" })}${never}`;
    }

    private schedule(charger: Charger): string {
        const clock = (key: string) => this.entityClock(this.entity(key)?.state);
        if (this.entity("schedule")?.state !== "ready_by") {
            const window = this.entity("hard_limit") ? "info.window_capped" : "info.window";
            return this.text(window, { start: clock("window_start"), end: clock("window_end") });
        }
        const kind = this.entity("target")?.state === "percent" ? "percent" : "amount";
        return this.text(charger.forecast ? `info.${kind}_cheapest` : `info.${kind}`, {
            target: this.targetText(),
            time: clock("ready_by"),
        });
    }

    private fields(mode: string): TemplateResult {
        if (mode !== "scheduled") {
            const leaves = this.entity(`after_${mode}`)
                ? html`<div class="row"><span>${this.text("card.when_leaves")}</span>${this.afterwards(mode)}</div>`
                : nothing;
            return html`${leaves}${mode === "always" ? this.capObeyed() : nothing}`;
        }
        const ready = this.entity("schedule")?.state === "ready_by";
        return html`<div class="row">
                <span class="choice" role="group">
                    ${(["ready_by", "window"] as const).map(
                        (kind) =>
                            html`<button
                                type="button"
                                class=${(kind === "ready_by") === ready ? "on" : ""}
                                aria-pressed=${(kind === "ready_by") === ready}
                                @click=${() => this.select("schedule", kind)}
                            >
                                ${this.text(`card.schedule_${kind}`)}
                            </button>`,
                    )}
                </span>
            </div>
            ${
                ready
                    ? html`<div class="row"><span>${this.text("card.time")}</span>${this.clockInput("ready_by", "card.time")}</div>
                          ${this.target()}`
                    : html`<div class="row"><span>${this.text("card.starts")}</span>${this.clockInput("window_start", "card.starts")}</div>
                          <div class="row"><span>${this.text("card.ends")}</span>${this.clockInput("window_end", "card.ends")}</div>`
            }
            <div class="row"><span>${this.text("card.afterwards")}</span>${this.afterwards("scheduled")}</div>`;
    }

    /** Whether always on obeys the hard limit. */
    private capObeyed(): TemplateResult | typeof nothing {
        const obeys = this.entity("always_hard_limit")?.state;
        if (obeys === undefined) {
            return nothing;
        }
        return html`<div class="row">
            <span>${this.text("card.hard_limit")}</span>
            <span class="choice" role="group">
                ${([false, true] as const).map(
                    (on) =>
                        html`<button
                            type="button"
                            class=${(obeys === "on") === on ? "on" : ""}
                            aria-pressed=${(obeys === "on") === on}
                            @click=${() => void this.call("always_hard_limit", "switch", on ? "turn_on" : "turn_off", {})}
                        >
                            ${this.text(on ? "card.cap_obeyed" : "card.cap_ignored")}
                        </button>`,
                )}
            </span>
        </div>`;
    }

    private settingsDialog(): TemplateResult | typeof nothing {
        const mode = this.trying ?? this.entity("mode")?.state ?? "";
        const take = this.trying
            ? html`<button type="button" class="take" @click=${() => this.takeMode(mode)}>${this.text("card.take_into_use")}</button>`
            : nothing;
        return this.hasSettings(mode)
            ? this.popup(
                  this.text(`mode.${mode}`),
                  html`<div>${this.fields(mode)}</div>
                      ${take}`,
              )
            : nothing;
    }

    /** A schedule left from last time would start at once, so its settings are shown before it is taken into use. */
    private chooseMode(mode: string): void {
        if (mode === "scheduled" && mode !== this.entity("mode")?.state) {
            this.trying = mode;
            void this.openSettings();
            return;
        }
        this.select("mode", mode);
    }

    private takeMode(mode: string): void {
        this.select("mode", mode);
        this.closeDialog();
    }

    private limitsDialog(charger: Charger): TemplateResult {
        const step = charger.price_scale < 1 ? 0.5 : 0.01;
        const row = (key: string, label: string) =>
            this.entity(key)
                ? html`<div class="row"><span>${this.text(label)}</span>${this.stepper(key, step, charger.price_unit ?? "")}</div>`
                : nothing;
        return this.popup(
            this.text("card.limits"),
            html`<div>${row("limit", "card.price_limit")}${row("hard_limit", "card.hard_limit")}</div>`,
        );
    }

    private readonly openLimits = async () => {
        this.dialog = "limits";
        await this.updateComplete;
        this.renderRoot.querySelector("dialog")?.showModal();
    };

    private readonly openSettings = async () => {
        this.dialog = "settings";
        await this.updateComplete;
        this.renderRoot.querySelector("dialog")?.showModal();
    };

    private targetText(): string {
        const kind = this.entity("target")?.state ?? "";
        const value = this.value(`target_${kind}`);
        const unit = { percent: "%", energy: "kWh", time: "h" }[kind];
        return value === undefined || !unit ? "–" : `${this.number(value, 0, 2)} ${unit}`;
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
                            ${this.text(`mode.${option === "stay" ? mode : option}`)}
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

    // The figures

    private car(): TemplateResult | typeof nothing {
        const figures = carEntities(this.config).flatMap(({ entity: id, name, chart_hours }) => {
            const entity = this.hass?.states[id];
            return entity ? [{ entity, given: name, hours: chart_hours }] : [];
        });
        if (!figures.length) {
            return nothing;
        }
        return html`<div class="part facts named ${figures.length === 4 ? "four" : ""}">
            ${figures.map(({ entity, given, hours }, index) => {
                const name =
                    given ||
                    this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) ||
                    String(entity.attributes.friendly_name ?? entity.entity_id);
                const value = this.hass?.formatEntityState?.(entity) ?? entity.state;
                const line = hours ? this.trend(entity, hours, index) : undefined;
                if (!line) {
                    return html`<button type="button" class="fact" title="${name} ${value}" @click=${() => this.moreInfo(entity.entity_id)}>
                        <b>${value}</b><span>${name}</span>
                    </button>`;
                }
                const pointed = this.pointedFigure?.index === index ? this.pointedFigure.time : undefined;
                const then = pointed === undefined ? undefined : valueAt(line.readings, pointed);
                const shown =
                    pointed === undefined
                        ? value
                        : then === undefined
                          ? "–"
                          : (this.hass?.formatEntityState?.(entity, String(then)) ?? String(then));
                return html`<button
                    type="button"
                    class="fact"
                    @click=${() => this.moreInfo(entity.entity_id)}
                    @pointermove=${(event: PointerEvent) => this.pointFigure(event, index, line.from, line.to)}
                    @pointerleave=${() => (this.pointedFigure = undefined)}
                >
                    ${line.drawing}<b>${shown}</b
                    ><span
                        class=${pointed === undefined ? "" : "covered"}
                        data-when=${
                            pointed === undefined ? nothing : this.format(pointed, { weekday: "short", hour: "numeric", minute: "2-digit" })
                        }
                        >${name}</span
                    >
                </button>`;
            })}
        </div>`;
    }

    /** The line behind a figure, when its entity has had a number. */
    private trend(entity: HassEntity, hours: number, index: number) {
        const readings = this.trends.get(entity.entity_id) ?? [];
        const to = this.now;
        const from = to - hours * HOUR_MS;
        const paths = trendPaths(readings, from, to, entity.attributes.unit_of_measurement === "%" ? [0, 100] : []);
        if (!paths) {
            return undefined;
        }
        const x = (time: number) => ((time - from) / (to - from)) * 1000;
        const upright = (time: number, name: string) => svg`<line class=${name} x1=${x(time)} x2=${x(time)} y1="0" y2="100" />`;
        const drawing = html`<svg class="trend" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
            ${[25, 50, 75].map((y) => svg`<line class="grid" x1="0" x2="1000" y1=${y} y2=${y} />`)}
            ${midnights(from, to, this.zone()).map((time) => upright(time, "grid"))}
            ${svg`<path class="area" d=${paths.area} /><path class="line" d=${paths.line} />`}
            ${this.pointedFigure?.index === index ? upright(this.pointedFigure.time, "at") : nothing}
        </svg>`;
        return { readings, from, to, drawing };
    }

    /** A finger opens the entity's own dialog instead, so only a mouse points. */
    private pointFigure(event: PointerEvent, index: number, from: number, to: number): void {
        if (event.pointerType !== "touch") {
            const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
            const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
            this.pointedFigure = { index, time: from + share * (to - from) };
        }
    }

    private session(charger: Charger, charging: boolean): TemplateResult | typeof nothing {
        const priced = charger.price_kind !== "none";
        const facts: [string, string | undefined][] = [];
        if (charging) {
            const session = charger.session;
            const { finish } = runs(charger, this.now);
            const mean = session ? meanPrice([session]) : undefined;
            facts.push(
                ["power", charger.power === null ? undefined : `${this.number(charger.power, 1)} kW`],
                ["charged", session && charger.counts_energy ? `${this.number(session.energy, 1)} kWh` : undefined],
                ["finish", finish === undefined ? undefined : this.time(finish)],
                ["mean_price", priced && mean !== undefined ? this.unitPrice(charger, mean) : undefined],
            );
        } else {
            const last = charger.last_session;
            const month = this.value("month_energy");
            const cost = this.value("month_cost");
            const counted = charger.counts_energy;
            facts.push(
                ["last_charge", last && counted ? `${this.number(last.energy, 1)} kWh` : undefined],
                ["its_cost", priced && last && last.cost !== null ? this.money(last.cost) : undefined],
                ["month_energy", month === undefined ? undefined : `${this.number(month, 0)} kWh`],
                ["month_cost", priced && cost !== undefined ? this.money(cost) : undefined],
            );
        }
        const shown = facts.filter(([, value]) => value !== undefined);
        return shown.length
            ? html`<div class="part facts ${shown.length === 4 ? "four" : ""}">
                  ${shown.map(([key, value]) => html`<div class="fact" title=${this.text(`card.${key}`)}><b>${value}</b><span>${this.text(`card.${key}`)}</span></div>`)}
              </div>`
            : nothing;
    }

    private moreInfo(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    // The history

    private days(): number {
        return this.config?.history_days ?? DEFAULT_HISTORY_DAYS;
    }

    private daysLabel(): TemplateResult {
        const days = new Intl.NumberFormat(this.language(), { style: "unit", unit: "day", unitDisplay: "long" }).format(this.days());
        return html`<span>${days}</span>`;
    }

    private history(charger: Charger): TemplateResult | typeof nothing {
        if (!this.sessions) {
            return this.sessionsFailed ? html`<div class="part message">${this.text("common.unavailable")}</div>` : nothing;
        }
        const zone = this.zone();
        const shown = recent(this.sessions, this.days(), this.now, zone);
        if (!shown.length) {
            return html`<div class="part message">${this.text("card.no_sessions")}</div>`;
        }
        const priced = charger.price_kind !== "none";
        const counted = charger.counts_energy;
        const bars = daily(shown, this.days(), this.now, zone);
        const most = Math.max(...bars.map((day) => day.energy));
        const prices = bars.map((day) => day.price).filter((price) => price !== undefined);
        const [low, high] = [Math.min(...prices), Math.max(...prices)];
        const color = (price: number | undefined) =>
            price === undefined ? "var(--success-color, #43a047)" : priceColor(between(price, low, high));
        const energy = shown.reduce((total, session) => total + session.energy, 0);
        const costs = shown.filter((session) => session.cost !== null);
        const mean = meanPrice(shown);
        const longest = Math.max(...shown.map((session) => session.energy));
        const facts: [string, string][] = [
            ...(counted ? [["energy", `${this.number(energy, 1)} kWh`] as [string, string]] : []),
            ...(priced && costs.length
                ? [["cost", this.money(costs.reduce((total, session) => total + session.cost!, 0))] as [string, string]]
                : []),
            ...(priced && mean !== undefined ? [["mean_price", this.unitPrice(charger, mean)] as [string, string]] : []),
        ];
        return html`
            ${
                facts.length
                    ? html`<div class="part facts">
                          ${facts.map(([key, value]) => html`<div class="fact"><b>${value}</b><span>${this.text(`card.${key}`)}</span></div>`)}
                      </div>`
                    : nothing
            }
            ${
                counted && most > 0
                    ? html`<div class="part days">
                          <div
                              class="day-bars"
                              @pointerdown=${(event: PointerEvent) => this.pointDay(event, bars)}
                              @pointermove=${(event: PointerEvent) => this.pointDay(event, bars)}
                              @pointerleave=${(event: PointerEvent) => {
                                  if (event.pointerType !== "touch") {
                                      this.pointedDay = undefined;
                                  }
                              }}
                          >
                              ${bars.map(
                                  (day) =>
                                      html`<div class="day ${day.start === this.pointedDay ? "on" : ""}">
                                          <div style="height: ${(day.energy / most) * 100}%; background: ${color(day.price)}"></div>
                                      </div>`,
                              )}
                              ${this.dayTip(charger, bars, priced)}
                          </div>
                          <div class="day-axis">
                              <span>${this.format(bars[0].start, { day: "numeric", month: "numeric", timeZone: "UTC" })}</span
                              ><span>${prices.length > 1 && priced ? this.text("card.color_note") : nothing}</span
                              ><span
                                  >${this.format(bars[bars.length - 1].start, { day: "numeric", month: "numeric", timeZone: "UTC" })}</span
                              >
                          </div>
                      </div>`
                    : nothing
            }
            <div class="part sessions">
                ${shown
                    .slice(-LISTED)
                    .reverse()
                    .map(
                        (session) =>
                            html`<div class="charge">
                                <b>${this.format(Date.parse(session.start), { day: "numeric", month: "numeric" })}</b>
                                <span>${this.clockText(Date.parse(session.start))}–${this.clockText(Date.parse(session.end))}</span>
                                <span class="amount">${counted ? `${this.number(session.energy, 1)} kWh` : nothing}</span>
                                <span class="amount">${priced && session.cost !== null ? this.money(session.cost) : nothing}</span>
                                ${counted && longest > 0 ? html`<i style="width: ${(session.energy / longest) * 100}%; background: ${color(meanPrice([session]))}"></i>` : nothing}
                            </div>`,
                    )}
            </div>
        `;
    }

    private pointDay(event: PointerEvent, bars: Day[]): void {
        const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
        this.pointedDay = bars[Math.floor(((event.clientX - box.left) / box.width) * bars.length)]?.start;
    }

    private dayTip(charger: Charger, bars: Day[], priced: boolean): TemplateResult | typeof nothing {
        const index = bars.findIndex((day) => day.start === this.pointedDay);
        if (index < 0) {
            return nothing;
        }
        const day = bars[index];
        const across = (index + 0.5) / bars.length;
        const side = across < 0.5 ? `left: ${across * 100 + 4}%` : `right: ${(1 - across) * 100 + 4}%`;
        return html`<div class="tip" style=${side} aria-hidden="true">
            <b>${this.format(day.start, { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" })}</b>
            <span>${this.number(day.energy, 1)} kWh</span>
            ${priced && day.price !== undefined ? html`<span>${this.unitPrice(charger, day.price)}</span>` : nothing}
        </div>`;
    }

    private historyDialog(charger: Charger): TemplateResult {
        return this.popup(this.text("card.charges"), this.history(charger), this.daysLabel());
    }

    private popup(title: string, content: unknown, aside: unknown = nothing): TemplateResult {
        return html`<dialog
            aria-labelledby="dialog-title"
            @close=${() => {
                this.dialog = undefined;
                this.trying = undefined;
            }}
            @click=${(event: Event) => event.target === event.currentTarget && this.closeDialog()}
        >
            <div class="dialog-content">
                <div class="history-title">
                    <span id="dialog-title" class="title">${title}</span>${aside}
                    <button
                        type="button"
                        class="icon-button"
                        title=${this.text("card.close")}
                        aria-label=${this.text("card.close")}
                        @click=${this.closeDialog}
                    >
                        <ha-icon icon="mdi:close"></ha-icon>
                    </button>
                </div>
                ${content}
            </div>
        </dialog>`;
    }

    private readonly openHistory = async () => {
        this.dialog = "history";
        void this.readSessions();
        await this.updateComplete;
        this.renderRoot.querySelector("dialog")?.showModal();
    };

    private readonly closeDialog = () => {
        this.renderRoot.querySelector("dialog")?.close();
    };

    // Texts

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

    // Reading

    private async read(): Promise<void> {
        const hass = this.hass;
        const entry = this.config?.charger;
        if (!hass?.callWS || !entry || !this.isConnected) {
            return;
        }
        const read = ++this.reads;
        try {
            const charger = await hass.callWS<Charger>({ type: `${DOMAIN}/charger`, entry_id: entry });
            if (read !== this.reads) {
                return;
            }
            this.charger = charger;
            this.failed = undefined;
            const latest = charger.last_session?.start ?? "";
            if ((this.place() === "card" || this.dialog === "history") && this.historyOf !== latest) {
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

    // The height

    /** Whether the card's height is set from outside: a fixed height, a limit, or rows set in the layout tab. */
    private held(): boolean {
        return heightStyle(this.config ?? {}, this.layout, MINIMUM_HEIGHT) !== "";
    }

    protected updated(changed: PropertyValues): void {
        const card = this.renderRoot.querySelector("ha-card");
        if (card && this.isConnected) {
            this.resizes?.observe(card);
            this.measureSoon();
        }
        // A history that has just been moved into the card is read at once.
        if (changed.has("config") && this.charger && this.place() === "card" && !this.sessions) {
            void this.readSessions();
        }
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            if (!this.fitModes()) {
                this.fillRows();
            }
        });
    }

    /** Chooses what the modes show on their one line. Whether it changed, and the card is drawn again. */
    private fitModes(): boolean {
        const row = this.renderRoot.querySelector<HTMLElement>(".modes");
        if (!row?.clientWidth) {
            return false;
        }
        const style = getComputedStyle(row);
        const room = row.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
        const fits = [...row.querySelectorAll<HTMLElement>(".ghost")].find((ghost) => ghost.offsetWidth <= room);
        const form = (fits?.dataset.form ?? "icon") as ModeForm;
        const changed = form !== this.modeForm;
        this.modeForm = form;
        return changed;
    }

    /** Makes the tiles of a group wide enough for its widest value, which wraps them before it is cut. */
    private fitTiles(card: HTMLElement, scale: number): void {
        for (const facts of card.querySelectorAll<HTMLElement>(".facts.named, .facts.four")) {
            // A past value under the mouse doesn't move the tiles.
            if (this.pointedFigure && facts.classList.contains("named")) {
                continue;
            }
            const widths = [...facts.querySelectorAll("b")].map((value) => {
                const range = document.createRange();
                range.selectNodeContents(value);
                return range.getBoundingClientRect().width / scale;
            });
            facts.style.setProperty("--tile", `${Math.max(TILE_WIDTH, Math.ceil(Math.max(...widths)) + TILE_EDGES)}px`);
        }
    }

    /**
     * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
     * with `row_step: half`, so the cards under it stay on the rows. The chart takes the room left over.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const body = card?.querySelector<HTMLElement>(".body");
        if (!card || !body || !card.clientWidth) {
            return;
        }
        // Drawn sizes are unscaled, as the padding and border added to them are the layout's. The chart counts for its own
        // height, as it takes the spare room.
        const scale = drawnScale(card);
        this.fitTiles(card, scale);
        this.headroom = fitLegend(card.querySelector(".legend.inside"), card.querySelector(".chart .plot"), scale);
        const parts = [...card.querySelectorAll<HTMLElement>(".content > .part, .body > .part")];
        const heights = parts.map((part) => {
            if (part.classList.contains("chart")) {
                return CHART_HEIGHT + AXIS_HEIGHT;
            }
            return part.getBoundingClientRect().height / scale;
        });
        const style = getComputedStyle(card);
        const needed =
            heights.reduce((sum, height) => sum + height, 0) +
            GAP * Math.max(0, parts.length - 1) +
            2 * PADDING +
            px(style.borderTopWidth) +
            px(style.borderBottomWidth);
        const limit = fillLimit(this.config ?? {}, this.layout, MINIMUM_HEIGHT);
        if (!limit) {
            this.filled = 0;
            this.topped = spareRoom(card.getBoundingClientRect().height / scale, needed) >= ROW_PX;
            return;
        }
        this.topped = false;
        this.filled = filledHeight(needed, this.config ?? {}, limit);
    }

    private cardClass(): string {
        return [this.topped ? "topped" : "", this.held() ? "held" : ""].filter(Boolean).join(" ");
    }

    private cardStyle(): string {
        return filledStyle(this.config ?? {}, this.layout, MINIMUM_HEIGHT, this.filled);
    }

    public static get styles(): CSSResultGroup {
        return cardStyles;
    }
}

const px = (value: string) => Number.parseFloat(value) || 0;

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
