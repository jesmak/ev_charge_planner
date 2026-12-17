/** The programs in the card's dialog: their list, and one of them being changed. */
import { LitElement, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";

import { lower, stepped } from "./charging";
import { ScrollFade } from "./fade";
import { markBar, revealIn } from "./look";
import { TARGET_UNITS, dayName, otherwiseText, parts, problem, ruleText, whenText } from "./programs";
import type { Words } from "./programs";
import { cardStyles } from "./styles";
import type { Charger, Period, Program, Rule, Target } from "./types";

const DAYS = [0, 1, 2, 3, 4, 5, 6];
const KINDS = ["ready", "price", "always", "none"] as const;
/** Each target's first amount, its step, and its least and most. */
const AMOUNTS: Record<Target, [number, number, number, number]> = {
    percent: [100, 5, 5, 100],
    energy: [10, 1, 0.5, 200],
    time: [3, 0.5, 0.25, 48],
};
const LIMIT_MOST = 1000;

/** A setting with a few choices that are too long or too many for buttons. */
export function chooser(label: string, options: [string, string, boolean?][], chosen: string, choose: (value: string) => void) {
    return html`<span class="select"
        ><select aria-label=${label} .value=${live(chosen)} @change=${(event: Event) => choose((event.target as HTMLSelectElement).value)}>
            ${options.map(
                ([value, name, off]) =>
                    html`<option value=${value} ?selected=${value === chosen} ?disabled=${Boolean(off)}>${name}</option>`,
            )}</select
        ><ha-icon icon="mdi:chevron-down"></ha-icon
    ></span>`;
}

export class ProgramEditor extends LitElement {
    @property({ attribute: false }) public charger!: Charger;
    @property({ attribute: false }) public words!: Words;
    /** Which targets can be counted: ok, or learning until something has been charged. */
    @property({ attribute: false }) public targets: Record<string, string> = {};
    /** Sends a command to the integration, and fails with its error. */
    @property({ attribute: false }) public send!: (command: string, message: Record<string, unknown>) => Promise<unknown>;
    @property({ attribute: false }) public close!: () => void;
    /** The program as changed, undefined while the list is shown. */
    @state() private draft?: Program;
    /** The draft as it was opened. */
    private opened = "";
    @state() private openPeriod = -1;
    @state() private deleting = false;
    @state() private busy = false;
    @state() private failure?: string;

    /** Whether something changed would be lost by closing. */
    public get changed(): boolean {
        return this.draft !== undefined && JSON.stringify(this.draft) !== this.opened;
    }

    constructor() {
        super();
        new ScrollFade(this, () => this.renderRoot.querySelectorAll<HTMLElement>(".look-scroll"));
    }

    protected willUpdate(): void {
        if (!this.hasUpdated) {
            this.edit(this.charger.programs.find(({ id }) => id === this.charger.program));
        }
    }

    protected updated(changed: PropertyValues): void {
        const scroller = this.renderRoot.querySelector<HTMLElement>(".look-scroll");
        markBar(this, scroller);
        const open = this.renderRoot.querySelector<HTMLElement>(".period.open");
        if (changed.has("openPeriod") && scroller && open) {
            revealIn(scroller, open, open);
        }
    }

    protected render(): TemplateResult {
        const { draft } = this;
        const text = this.words.text;
        return html`<div class="look-header">
                ${draft ? this.icon("mdi:arrow-left", text("program.list"), () => this.edit(undefined), "back") : nothing}
                <span class="look-title">${draft ? draft.name.trim() || "–" : text("program.list")}</span>
                ${this.icon("mdi:close", text("card.close"), this.close, "close")}
            </div>
            ${draft ? this.program(draft) : this.list()}`;
    }

    private icon(icon: string, label: string, act: () => void, kind: string): TemplateResult {
        return html`<button type="button" class="icon-button ${kind}" title=${label} aria-label=${label} @click=${act}>
            <ha-icon .icon=${icon}></ha-icon>
        </button>`;
    }

    // ---- The list ----

    private list(): TemplateResult {
        const text = this.words.text;
        return html`<div class="body look-scroll">
                ${this.charger.programs.map(
                    (program) =>
                        html`<button type="button" class="listing" @click=${() => this.edit(program)}>
                            <span>
                                <b>${program.name}</b>
                                ${this.lines(program).map((line) => html`<small>${line}</small>`)}
                            </span>
                            ${program.id === this.charger.program ? html`<em>${text("program.in_use")}</em>` : nothing}
                            <ha-icon icon="mdi:chevron-right"></ha-icon>
                        </button>`,
                )}
            </div>
            <div class="foot">
                <button type="button" class="link" @click=${this.create}>
                    <ha-icon icon="mdi:plus"></ha-icon>${text("program.create")}
                </button>
            </div>`;
    }

    private lines(program: Program): string[] {
        return program.periods.length
            ? [
                  ...program.periods.map(
                      (period) => `${whenText(period, this.words)}, ${lower(ruleText(period.rule, this.words, period.end))}`,
                  ),
                  otherwiseText(program, this.words),
              ]
            : [ruleText(program.base, this.words)];
    }

    private edit(program: Program | undefined): void {
        this.draft = program && structuredClone(program);
        this.opened = JSON.stringify(this.draft);
        this.openPeriod = -1;
        this.deleting = false;
        this.failure = undefined;
    }

    private readonly create = (): void => {
        const name = this.words.text("program.new");
        const taken = this.charger.programs.map((program) => program.name);
        let free = name;
        for (let count = 2; taken.includes(free); count += 1) {
            free = `${name} ${count}`;
        }
        const base: Rule = this.priced() ? { kind: "price", limit: this.usualLimit() } : { kind: "none" };
        this.edit({ id: "", name: free, base, periods: [] });
    };

    // ---- One program ----

    private priced(): boolean {
        return this.charger.price_kind === "sensor";
    }

    /** A limit to begin with, from the program itself or the first that has one. */
    private usualLimit(): number {
        const rules = [...(this.draft ? [this.draft] : []), ...this.charger.programs].flatMap((program) => [
            program.base,
            ...program.periods.map(({ rule }) => rule),
        ]);
        const limits = rules.flatMap((rule) => ("limit" in rule && typeof rule.limit === "number" ? [rule.limit] : []));
        return limits[0] ?? 0.1 / this.charger.price_scale;
    }

    private change(changes: Partial<Program>): void {
        this.draft = { ...this.draft!, ...changes };
        this.failure = undefined;
        this.deleting = false;
    }

    private changePeriod(index: number, changes: Partial<Period>): void {
        this.change({ periods: this.draft!.periods.map((period, at) => (at === index ? { ...period, ...changes } : period)) });
    }

    private program(draft: Program): TemplateResult {
        const text = this.words.text;
        const wrong = problem(draft, this.charger.programs) ?? this.failure;
        return html`<div class="body look-scroll">
                <div class="row">
                    <span>${text("program.name")}</span>
                    <input
                        type="text"
                        aria-label=${text("program.name")}
                        maxlength="60"
                        .value=${live(draft.name)}
                        @input=${(event: Event) => this.change({ name: (event.target as HTMLInputElement).value })}
                    />
                </div>
                ${draft.periods.length ? this.week(draft) : nothing}
                ${draft.periods.map((period, index) => this.period(period, index, index === this.openPeriod))}
                <button type="button" class="link" @click=${this.addPeriod}>
                    <ha-icon icon="mdi:plus"></ha-icon>${text("program.add_period")}
                </button>
                ${this.base(draft)}
            </div>
            <div class="foot">
                ${
                    draft.id && this.charger.programs.length > 1
                        ? html`<button type="button" class="link remove" ?disabled=${this.busy} @click=${this.deleteProgram}>
                              ${text(this.deleting ? "program.confirm_delete" : "program.delete")}
                          </button>`
                        : nothing
                }
                <span class="wrong" role="status">${wrong ? text(`program.error_${wrong}`) : nothing}</span>
                <button type="button" class="take" ?disabled=${this.busy || wrong !== this.failure} @click=${this.save}>
                    ${text("program.save")}
                </button>
            </div>`;
    }

    /** The week as a picture: a line for each day, with the periods in their rules' colours. */
    private week(draft: Program): TemplateResult {
        return html`<div class="week" aria-hidden="true">
            ${DAYS.map(
                (day) =>
                    html`<span>${dayName(day, this.words)}</span>
                        <div class="day-strip">
                            ${parts(draft, day).map(
                                ({ kind, from, to }) =>
                                    html`<i class="kind-${kind}" style="left: ${from * 100}%; width: ${(to - from) * 100}%"></i>`,
                            )}
                        </div>`,
            )}
            <span></span>
            <div class="hours">
                ${[0, 6, 12, 18, 24].map(
                    (hour) =>
                        html`<span style="left: ${(hour / 24) * 100}%"
                            >${this.words.format(hour * 3_600_000, { hour: "numeric", timeZone: "UTC" })}</span
                        >`,
                )}
            </div>
        </div>`;
    }

    private period(period: Period, index: number, open: boolean): TemplateResult {
        const text = this.words.text;
        const { rule } = period;
        const clock = (key: "start" | "end") =>
            html`<input
                type="time"
                aria-label=${text(`program.${key}`)}
                .value=${live(period[key])}
                @change=${(event: Event) => {
                    const { value } = event.target as HTMLInputElement;
                    if (value) {
                        this.changePeriod(index, { [key]: value.slice(0, 5) });
                    }
                    this.requestUpdate();
                }}
            />`;
        return html`<div class="period ${open ? "open" : ""}">
            <button type="button" class="summary" aria-expanded=${open} @click=${() => (this.openPeriod = open ? -1 : index)}>
                <i class="kind-${rule.kind}"></i>
                <span><b>${whenText(period, this.words)}</b><small>${ruleText(rule, this.words, period.end)}</small></span>
                <ha-icon .icon=${open ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
            </button>
            ${
                open
                    ? html`<div class="fields">
                          <div class="row">
                              <span>${text("program.days")}</span>
                              <span class="week-days" role="group" aria-label=${text("program.days")}>
                                  ${DAYS.map((day) => {
                                      const on = period.days.includes(day);
                                      const days = on ? period.days.filter((other) => other !== day) : [...period.days, day].sort();
                                      return html`<button
                                          type="button"
                                          class=${on ? "on" : ""}
                                          aria-pressed=${on}
                                          aria-label=${dayName(day, this.words, "long")}
                                          title=${dayName(day, this.words, "long")}
                                          @click=${() => this.changePeriod(index, { days })}
                                      >
                                          ${dayName(day, this.words)}
                                      </button>`;
                                  })}
                              </span>
                          </div>
                          <div class="row">
                              <span>${text("program.clock")}</span><span class="clocks">${clock("start")}–${clock("end")}</span>
                          </div>
                          <div class="row">
                              <span>${text("program.charging")}</span>
                              ${chooser(
                                  text("program.charging"),
                                  KINDS.filter((kind) => kind !== "price" || this.priced() || kind === rule.kind).map((kind) => [
                                      kind,
                                      text(`program.kind_${kind}`),
                                  ]),
                                  rule.kind,
                                  (kind) => this.changePeriod(index, { rule: this.freshRule(kind as Rule["kind"]) }),
                              )}
                          </div>
                          ${rule.kind === "ready" ? this.ready(rule, index) : nothing}
                          ${rule.kind === "price" ? this.limit(rule.limit, (limit) => this.changePeriod(index, { rule: { ...rule, limit } })) : nothing}
                          <button type="button" class="link remove" @click=${() => this.removePeriod(index)}>
                              ${text("program.delete_period")}
                          </button>
                      </div>`
                    : nothing
            }
        </div>`;
    }

    private freshRule(kind: Rule["kind"]): Rule {
        if (kind === "price") {
            return { kind, limit: this.usualLimit() };
        }
        const target = this.targets.percent === "ok" ? "percent" : "time";
        return kind === "ready" ? { kind, limit: null, target, amount: AMOUNTS[target][0] } : { kind };
    }

    private ready(rule: Extract<Rule, { kind: "ready" }>, index: number): TemplateResult {
        const text = this.words.text;
        const set = (changes: Partial<typeof rule>) => this.changePeriod(index, { rule: { ...rule, ...changes } });
        const targets = Object.entries({ ...this.targets, [rule.target]: this.targets[rule.target] ?? "ok" });
        const [, step, least, most] = AMOUNTS[rule.target];
        const limited = typeof rule.limit === "number";
        return html`<div class="row">
                <span>${text("card.target_label")}</span>
                ${chooser(
                    text("card.target_label"),
                    targets.map(([target, known]) => [target, text(`card.target_${target}`), known !== "ok"]),
                    rule.target,
                    (target) => set({ target: target as Target, amount: AMOUNTS[target as Target][0] }),
                )}
                ${this.stepper(text("card.target_label"), rule.amount, step, least, most, TARGET_UNITS[rule.target], (amount) => set({ amount }))}
            </div>
            ${Object.values(this.targets).includes("learning") ? html`<div class="note">${text("card.learning")}</div>` : nothing}
            ${
                this.priced() || limited
                    ? html`<div class="row">
                              <span>${text("card.price_limit")}</span>
                              ${this.choice([
                                  [text("card.limit_off"), !limited, () => set({ limit: null })],
                                  [text("card.limit_on"), limited, () => limited || set({ limit: this.usualLimit() })],
                              ])}
                          </div>
                          ${limited ? this.limit(rule.limit!, (limit) => set({ limit })) : nothing}`
                    : nothing
            }`;
    }

    private base(draft: Program): TemplateResult {
        const text = this.words.text;
        const { base } = draft;
        const price = base.kind === "price";
        return html`<div class="period">
            <div class="row">
                <b>${text(draft.periods.length ? "program.otherwise" : "program.always_base")}</b>
                ${
                    this.priced() || price
                        ? this.choice([
                              [text("program.kind_none"), !price, () => this.change({ base: { kind: "none" } })],
                              [text("program.kind_price"), price, () => price || this.change({ base: this.freshRule("price") })],
                          ])
                        : html`<span>${text("program.kind_none")}</span>`
                }
            </div>
            ${price ? this.limit(base.limit, (limit) => this.change({ base: { kind: "price", limit } })) : nothing}
        </div>`;
    }

    private limit(limit: number, set: (limit: number) => void): TemplateResult {
        const label = this.words.text("card.only_under");
        const step = this.charger.price_scale < 1 ? 1 : 0.01;
        return html`<div class="row">
            <span>${label}</span>${this.stepper(label, limit, step, -LIMIT_MOST, LIMIT_MOST, this.words.unit, set)}
        </div>`;
    }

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

    /** A number that is stepped with the buttons or typed. */
    private stepper(
        label: string,
        value: number,
        step: number,
        least: number,
        most: number,
        unit: string,
        set: (value: number) => void,
    ): TemplateResult {
        const button = (direction: 1 | -1) => {
            const name = this.words.text(direction > 0 ? "card.more" : "card.less");
            return html`<button
                type="button"
                title=${name}
                aria-label=${name}
                ?disabled=${direction > 0 ? value >= most : value <= least}
                @click=${() => set(stepped(value, step, direction, least, most))}
            >
                <ha-icon icon=${direction > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
            </button>`;
        };
        return html`<span class="stepper"
            >${button(-1)}<label
                ><input
                    type="text"
                    inputmode="decimal"
                    aria-label=${label}
                    .value=${live(this.words.number(value, 0, 3))}
                    @change=${(event: Event) => {
                        const typed = (event.target as HTMLInputElement).value.replace(",", ".").replace("−", "-").trim();
                        if (typed && Number.isFinite(Number(typed))) {
                            set(Math.min(most, Math.max(least, Number(typed))));
                        }
                        this.requestUpdate();
                    }}
                /><small>${unit}</small></label
            >${button(1)}</span
        >`;
    }

    private readonly addPeriod = (): void => {
        const periods = this.draft!.periods;
        this.change({ periods: [...periods, { days: [...DAYS], start: "21:00", end: "07:00", rule: this.freshRule("ready") }] });
        this.openPeriod = periods.length;
    };

    private removePeriod(index: number): void {
        this.change({ periods: this.draft!.periods.filter((_, at) => at !== index) });
        this.openPeriod = -1;
    }

    private readonly save = (): Promise<void> => {
        const { id, ...program } = this.draft!;
        return this.ask("save_program", { program: id ? { id, ...program } : program });
    };

    private readonly deleteProgram = async (): Promise<void> => {
        if (!this.deleting) {
            this.deleting = true;
            return;
        }
        await this.ask("delete_program", { program_id: this.draft!.id });
    };

    private async ask(command: string, message: Record<string, unknown>): Promise<void> {
        this.busy = true;
        this.failure = undefined;
        try {
            await this.send(command, message);
            this.close();
        } catch {
            this.failure = "not_saved";
        } finally {
            this.busy = false;
        }
    }

    public static get styles(): CSSResultGroup {
        return cardStyles;
    }
}

if (!customElements.get("ev-charge-programs")) {
    customElements.define("ev-charge-programs", ProgramEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "ev-charge-programs": ProgramEditor;
    }
}
