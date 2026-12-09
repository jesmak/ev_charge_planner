import { css } from "lit";

import { fadeStyles } from "./fade";
import { plotStyles } from "./plot";

export const PADDING = 16;
export const GAP = 12;
export const CHART_HEIGHT = 124;
export const AXIS_HEIGHT = 18;
/** The header and a part under it, the least a held card shows. */
export const MINIMUM_HEIGHT = 136;

export const cardStyles = [
    fadeStyles,
    plotStyles,
    css`
        :host {
            --charge-color: var(--ev-charge-color, var(--success-color, #43a047));
            --charged-color: color-mix(in srgb, var(--charge-color) 50%, var(--card-background-color, #fff));
            --idle-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
            --past-color: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
        }
        ha-card {
            /* A popup may reach over the card's edge, so nothing is cut. */
            transition: none;
            container-type: inline-size;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
        }
        .content {
            flex: 1 0 auto;
            display: flex;
            flex-direction: column;
            gap: ${GAP}px;
            padding: ${PADDING}px;
            box-sizing: border-box;
        }
        .body {
            flex: 1 0 auto;
            display: flex;
            flex-direction: column;
            gap: ${GAP}px;
        }
        .held .content {
            flex: 1 1 auto;
            min-height: 0;
        }
        .held .body {
            flex: 1 1 0;
            min-height: 0;
            overflow-y: auto;
            scrollbar-width: thin;
            /* The scrollbar is in the card's padding, so the parts keep their width's right edge. */
            margin-right: -10px;
            padding-right: 10px;
        }
        .part {
            flex: none;
        }
        /* The chart takes the spare room. Without one it is spread between the parts. */
        ha-card:not(.topped) .body:not(:has(.chart)) {
            justify-content: space-between;
        }
        b {
            font-weight: 500;
            color: var(--primary-text-color);
        }
        button {
            font: inherit;
            color: inherit;
            cursor: pointer;
        }
        button:focus-visible,
        select:focus-visible,
        input:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
        }
        .message {
            color: var(--secondary-text-color);
        }
        .header {
            display: flex;
            align-items: center;
            gap: 12px;
            min-height: 44px;
        }
        .header.bare {
            min-height: 36px;
        }
        .name {
            flex: 1;
            min-width: 0;
            font-size: 16px;
            font-weight: 500;
        }
        .disc {
            flex: none;
            width: 44px;
            height: 44px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            color: var(--tone);
            background: color-mix(in srgb, var(--tone) 18%, transparent);
            --mdc-icon-size: 26px;
        }
        .said {
            flex: 1;
            min-width: 0;
            line-height: 20px;
        }
        .said b {
            display: block;
            font-size: 16px;
        }
        .said span {
            display: block;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .held .said b,
        .held .said span {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .icon-button {
            flex: none;
            width: 36px;
            height: 36px;
            padding: 0;
            border: 0;
            border-radius: 50%;
            background: none;
            color: var(--secondary-text-color);
            --mdc-icon-size: 22px;
        }
        .icon-button.power.on {
            color: var(--primary-color);
        }
        /* A tap would leave it on. */
        @media (hover: hover) {
            .icon-button:hover,
            .modes button:hover,
            .choice button:hover {
                color: var(--primary-text-color);
            }
            button.fact:hover,
            .stepper button:not(:disabled):hover,
            select:hover,
            input[type="time"]:hover {
                border-color: var(--secondary-text-color);
            }
        }
        .line {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            column-gap: 12px;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .battery {
            position: relative;
            height: 36px;
            border-radius: 8px;
            overflow: hidden;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            background: var(--plot-ground);
        }
        .battery > * {
            position: absolute;
            top: 0;
            bottom: 0;
        }
        .battery .level {
            left: 0;
            background: color-mix(in srgb, var(--charge-color) 55%, transparent);
        }
        .battery .added {
            background: repeating-linear-gradient(45deg, var(--charge-color) 0 5px, transparent 5px 10px);
            opacity: 0.4;
        }
        .battery .mark {
            width: 2px;
            margin-left: -2px;
            background: var(--primary-text-color);
        }
        .battery .figures {
            inset: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 0 12px;
            font-size: 12px;
        }
        .battery .figures span {
            text-shadow: 0 0 3px var(--card-background-color, #fff);
        }
        .battery .figures .away {
            margin-left: auto;
        }
        .battery .figures b {
            font-size: 15px;
        }
        .progress .bar {
            height: 8px;
            margin-bottom: 6px;
            border-radius: 4px;
            overflow: hidden;
            background: var(--plot-grid);
        }
        .progress .bar div {
            height: 100%;
            background: var(--charge-color);
        }
        .chart {
            display: flex;
            flex-direction: column;
            flex: 1 0 ${CHART_HEIGHT + AXIS_HEIGHT}px;
        }
        .chart .frame {
            position: relative;
            flex: 1 1 0;
            min-height: 0;
            display: flex;
        }
        .strip .frame {
            display: flex;
            height: 40px;
        }
        .plot {
            position: relative;
            flex: 1 1 0;
            min-width: 0;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: var(--plot-radius);
            background: var(--plot-ground);
            cursor: crosshair;
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            display: block;
            border-radius: calc(var(--plot-radius) - 1px);
        }
        /* Side by side without seams. */
        .strip rect {
            shape-rendering: crispEdges;
        }
        .plot line {
            vector-effect: non-scaling-stroke;
        }
        .grid {
            stroke: var(--plot-grid);
        }
        .slot.planned {
            fill: var(--charge-color);
        }
        .slot.charged {
            fill: var(--charged-color);
        }
        .slot.idle {
            fill: var(--idle-color);
        }
        .slot.past {
            fill: var(--past-color);
        }
        .slot.unpriced {
            opacity: 0.35;
        }
        .limit {
            stroke: var(--warning-color, #ffa600);
            stroke-width: 1.5;
            stroke-dasharray: 4 4;
        }
        .limit.cap {
            stroke: var(--error-color, #db4437);
        }
        .deadline {
            stroke: var(--primary-text-color);
            stroke-width: 1.5;
        }
        .now-line {
            stroke: var(--primary-color);
            stroke-width: 1.5;
            stroke-dasharray: 2 3;
        }
        .pointed {
            fill: var(--primary-text-color);
            opacity: 0.16;
        }
        .axis {
            position: relative;
            box-sizing: border-box;
            height: ${AXIS_HEIGHT}px;
            padding-top: 4px;
            font-size: 10.5px;
            line-height: 14px;
            color: var(--secondary-text-color);
            font-variant-numeric: tabular-nums;
        }
        .axis span {
            position: absolute;
            transform: translateX(-50%);
            white-space: nowrap;
        }
        .tip {
            position: absolute;
            top: 4px;
            z-index: 1;
            display: flex;
            flex-direction: column;
            padding: 6px 8px;
            border-radius: 8px;
            background: var(--card-background-color, var(--ha-card-background));
            border: 1px solid var(--divider-color);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            font-size: 11px;
            line-height: 15px;
            color: var(--secondary-text-color);
            pointer-events: none;
            white-space: nowrap;
        }
        .legend {
            display: flex;
            flex-wrap: wrap;
            column-gap: 14px;
            /* Keeps its line when a mode has nothing to tell, so choosing one doesn't move the modes. */
            min-height: 20px;
            font-size: 12px;
            line-height: 20px;
            color: var(--secondary-text-color);
        }
        .legend span {
            display: flex;
            align-items: center;
        }
        .legend i {
            flex: none;
            margin-right: 6px;
        }
        .dot {
            width: 10px;
            height: 10px;
            border-radius: 3px;
        }
        .dot.planned {
            background: var(--charge-color);
        }
        .dot.charged {
            background: var(--charged-color);
        }
        .dash {
            width: 14px;
            border-top: 1.5px dashed var(--warning-color, #ffa600);
        }
        .dash.cap {
            border-top-color: var(--error-color, #db4437);
        }
        .stem {
            height: 10px;
            border-left: 2px solid var(--primary-text-color);
        }
        .legend .ramp i {
            width: 40px;
            height: 8px;
            margin: 0 6px;
            border-radius: 3px;
            background: linear-gradient(to right in oklab, var(--success-color, #43a047), var(--error-color, #db4437));
        }
        .modes {
            position: relative;
            display: flex;
            gap: 3px;
            padding: 3px;
            border-radius: 10px;
            background: var(--plot-ground);
        }
        .modes button,
        .ghost > div {
            flex: 1 1 auto;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            min-width: 0;
            height: 36px;
            padding: 0 6px;
            border: 0;
            border-radius: 8px;
            background: none;
            font-size: 12px;
            /* The icon's height, so both are centred on the same pixels in any font. */
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 18px;
        }
        .modes button.on {
            color: var(--primary-text-color);
            background: color-mix(in srgb, var(--primary-color) 28%, transparent);
        }
        .modes.off button {
            opacity: 0.38;
        }
        .ghost {
            position: absolute;
            visibility: hidden;
            pointer-events: none;
            display: flex;
            gap: 3px;
            width: max-content;
            height: 0;
            overflow: hidden;
        }
        .ghost > div {
            flex: none;
        }
        .modes ha-icon {
            flex: none;
            display: flex;
            width: 18px;
            height: 18px;
        }
        .settings {
            display: flex;
            align-items: center;
            gap: 4px;
            min-height: 44px;
            padding: 6px 4px 6px 12px;
            box-sizing: border-box;
            border-radius: 10px;
            background: var(--plot-ground);
            font-size: 13px;
            line-height: 18px;
        }
        .explanations {
            flex: 1;
            min-width: 0;
            display: grid;
            align-items: center;
        }
        .explanations > span {
            grid-area: 1 / 1;
        }
        .unseen {
            visibility: hidden;
        }
        .row {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px 8px;
            min-height: 44px;
            padding: 4px 0;
            box-sizing: border-box;
            font-size: 13px;
        }
        .row > span:first-child:not(.choice) {
            flex: 1;
            color: var(--secondary-text-color);
        }
        .row + .row {
            border-top: 1px solid var(--plot-grid);
        }
        .note {
            padding-bottom: 10px;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .choice {
            display: flex;
            flex: 1;
            flex-wrap: wrap;
            gap: 6px;
        }
        .choice button {
            flex: 1 1 auto;
            padding: 6px 8px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            background: none;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .choice button.on {
            color: var(--primary-text-color);
            background: color-mix(in srgb, var(--primary-color) 28%, transparent);
        }
        select,
        input[type="time"] {
            max-width: 100%;
            box-sizing: border-box;
            height: 32px;
            padding: 0 8px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            background: var(--card-background-color, #fff);
            color: var(--primary-text-color);
            font: inherit;
            font-size: 13px;
            color-scheme: light dark;
        }
        .select {
            position: relative;
            display: inline-flex;
            max-width: 100%;
        }
        .select select {
            appearance: none;
            padding-right: 30px;
            text-overflow: ellipsis;
        }
        .select ha-icon {
            position: absolute;
            right: 8px;
            top: 0;
            bottom: 0;
            display: flex;
            align-items: center;
            color: var(--secondary-text-color);
            pointer-events: none;
            --mdc-icon-size: 18px;
        }
        option {
            background: var(--card-background-color, #fff);
            color: var(--primary-text-color);
        }
        option:disabled {
            color: var(--disabled-text-color, #888);
        }
        .stepper {
            display: flex;
            align-items: center;
            gap: 4px;
        }
        .stepper b {
            min-width: 64px;
            text-align: center;
            font-variant-numeric: tabular-nums;
        }
        .stepper small {
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .stepper button {
            width: 32px;
            height: 32px;
            padding: 0;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            background: none;
            --mdc-icon-size: 18px;
        }
        .stepper button:disabled {
            opacity: 0.4;
            cursor: default;
        }
        .facts {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .fact {
            position: relative;
            flex: 1 1 64px;
            min-width: 0;
            padding: 6px 8px;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: var(--plot-radius);
            background: var(--plot-ground);
            text-align: left;
            font-size: 11px;
            line-height: 15px;
            color: var(--primary-text-color);
        }
        /*
         * As wide as the widest value, at least a long word of an entity's name, and at most half the line, where a longer
         * value is cut. Four are in a line only where they all fit, otherwise two and two.
         */
        .facts.named,
        .facts.four {
            --basis: min(var(--tile, 98px), 50% - 4px);
        }
        .facts.named .fact {
            flex-basis: var(--basis);
        }
        .facts.four .fact {
            flex-basis: clamp(var(--basis), (4 * var(--basis) + 24px - 100%) * 999, 40%);
        }
        .fact b,
        .fact span {
            position: relative;
            display: block;
            overflow: hidden;
        }
        .fact b {
            white-space: nowrap;
            text-overflow: ellipsis;
        }
        .fact span {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow-wrap: anywhere;
        }
        .fact b {
            font-size: 14px;
            line-height: 19px;
            font-variant-numeric: tabular-nums;
        }
        /* The name keeps its room, so the tile stays as it is while a moment is in its place. */
        .fact .covered {
            color: transparent;
        }
        .fact .covered::after {
            content: attr(data-when);
            position: absolute;
            top: 0;
            left: 0;
            white-space: nowrap;
            color: var(--primary-text-color);
        }
        .trend {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            border-radius: calc(var(--plot-radius) - 1px);
        }
        .trend * {
            vector-effect: non-scaling-stroke;
        }
        .trend .area {
            fill: var(--primary-color);
            fill-opacity: 0.1;
        }
        .trend .line {
            fill: none;
            stroke: var(--primary-color);
            stroke-opacity: 0.45;
            stroke-width: 1.5;
            stroke-linejoin: round;
        }
        .trend .at {
            stroke: var(--secondary-text-color);
            stroke-dasharray: 2 2;
        }
        .history-title {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            font-size: 16px;
            font-weight: 500;
        }
        .history-title > span:not(.title) {
            font-size: 12px;
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .history-title .title {
            flex: 1;
        }
        /* Nothing is above it when the other parts are switched off. */
        .ruled:not(:first-child) {
            padding-top: 12px;
            border-top: 1px solid var(--divider-color);
        }
        .day-bars {
            position: relative;
            cursor: crosshair;
            touch-action: pan-y;
            display: flex;
            align-items: flex-end;
            gap: 2px;
            height: 92px;
            padding: 4px 4px 0;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: var(--plot-radius);
            background: linear-gradient(var(--plot-grid), var(--plot-grid)) 0 50% / 100% 1px no-repeat var(--plot-ground);
        }
        .day {
            flex: 1 1 0;
            height: 100%;
            display: flex;
            align-items: flex-end;
        }
        .day.on {
            background: var(--plot-grid);
        }
        .day div {
            width: 100%;
            border-radius: 3px 3px 0 0;
        }
        .day-axis {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            padding-top: 4px;
            font-size: 10.5px;
            line-height: 14px;
            color: var(--secondary-text-color);
        }
        .sessions {
            display: grid;
            grid-template-columns: auto 1fr auto auto;
            column-gap: 12px;
            font-size: 12px;
            color: var(--secondary-text-color);
            font-variant-numeric: tabular-nums;
        }
        .charge {
            display: grid;
            grid-column: 1 / -1;
            grid-template-columns: subgrid;
            row-gap: 3px;
            padding: 5px 0;
        }
        .amount {
            text-align: right;
            color: var(--primary-text-color);
        }
        .charge i {
            grid-column: 1 / -1;
            height: 4px;
            border-radius: 2px;
        }
        dialog {
            box-sizing: border-box;
            width: min(460px, calc(100vw - 32px));
            max-height: calc(100vh - 32px);
            padding: 0;
            border: 0;
            border-radius: var(--ha-dialog-border-radius, 24px);
            background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
            color: var(--primary-text-color);
            box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
        }
        dialog::backdrop {
            background: rgba(0, 0, 0, 0.6);
        }
        .take {
            width: 100%;
            margin-top: 12px;
            padding: 8px;
            border: 0;
            border-radius: 8px;
            background: var(--primary-color);
            color: var(--text-primary-color, #fff);
            font: inherit;
            font-size: 13px;
        }
        .dialog-content {
            display: flex;
            flex-direction: column;
            gap: ${GAP}px;
            padding: 20px;
        }
    `,
];
