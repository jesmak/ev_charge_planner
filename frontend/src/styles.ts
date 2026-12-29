import { css } from "lit";

import { fadeStyles } from "./fade";
import { lookDialog, lookHeader, lookLine, lookMessage, lookPills, lookPlot, lookScroll, lookSwitch, lookTip } from "./look";
import { PLOT_SIDE, plotStyles } from "./plot";
import { HISTORY_CHART, LIST_LEAST, MESSAGE, PART_GAP, TILE, TILE_GAP } from "./size";

export const cardStyles = [
    lookHeader,
    lookScroll,
    fadeStyles,
    lookMessage,
    lookLine,
    lookPlot,
    lookPills,
    lookSwitch,
    lookTip,
    lookDialog,
    plotStyles,
    css`
        :host {
            display: block;
            --charge-color: var(--ev-charge-color, var(--success-color, #43a047));
            --charged-color: color-mix(in srgb, var(--charge-color) 50%, var(--card-background-color, #fff));
            --idle-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
            --over-color: color-mix(in srgb, var(--error-color, #db4437) 42%, transparent);
            --past-color: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            --charge-ground: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            --charge-lit: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            --charge-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
            --charge-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            --charge-slide: 0.6s ease-out;
            --charge-fold: var(--ha-animation-duration-normal, 250ms) ease;
        }
        /* In a sections view the card fills a cell whose rows are set in the layout tab. */
        :host(:not([in-dialog])) {
            height: 100%;
        }
        ha-card {
            display: flex;
            flex-direction: column;
            gap: calc(${PART_GAP}px + var(--gap-grows, 0px));
            justify-content: safe center;
            box-sizing: border-box;
            position: relative;
            padding: 16px;
            scrollbar-width: thin;
            /* A popup may reach over the card's edge, so nothing is cut. */
            transition: none;
        }
        ha-card.narrow {
            padding: 12px;
        }
        ha-card.narrow > .history {
            --look-pad: 12px;
        }
        ha-card.line {
            padding: 0;
            gap: 0;
        }
        /* The card grows with the day that opens. */
        ha-card.sliding {
            transition: height var(--charge-fold);
        }
        ha-card > * {
            flex: none;
        }
        b {
            font-weight: 500;
            color: var(--primary-text-color);
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            padding: 0;
            cursor: pointer;
        }
        button:disabled {
            cursor: default;
        }
        button:focus-visible,
        select:focus-visible,
        input:focus-visible,
        .look-plot:focus-visible,
        .strip-bar:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }
        .message {
            font-size: 13px;
            line-height: ${MESSAGE}px;
            color: var(--secondary-text-color);
        }
        .look-line[role="button"] {
            cursor: pointer;
        }
        .look-line:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
            border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
        }
        /* The line keeps its place when there is nothing to say. */
        .look-sub {
            height: 16px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        /* The last button's icon ends where the parts under it do. */
        .buttons {
            flex: none;
            display: flex;
            margin-inline-end: -6px;
        }
        .icon-button {
            flex: none;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }
        .icon-button.on {
            color: var(--primary-color);
        }
        .icon-button.close {
            width: 40px;
            height: 40px;
            margin-inline-end: -10px;
        }
        ha-icon {
            display: flex;
        }

        /* The battery and the plan */
        .battery {
            position: relative;
            height: 36px;
            border-radius: 8px;
            overflow: hidden;
            box-sizing: border-box;
            border: 1px solid var(--charge-border);
            background: var(--charge-ground);
        }
        .battery > * {
            position: absolute;
            top: 0;
            bottom: 0;
        }
        .battery .level {
            left: 0;
            background: color-mix(in srgb, var(--charge-color) 55%, transparent);
            transition: width var(--charge-slide);
        }
        .battery .added {
            background: repeating-linear-gradient(45deg, var(--charge-color) 0 5px, transparent 5px 10px);
            opacity: 0.4;
            transition:
                left var(--charge-slide),
                width var(--charge-slide);
        }
        .battery .mark {
            width: 2px;
            margin-left: -2px;
            background: var(--primary-text-color);
            transition: left var(--charge-slide);
        }
        .battery .figures {
            inset: 0;
            display: flex;
            align-items: center;
            padding: 0 12px;
            font-size: 12px;
            white-space: nowrap;
        }
        /* Before the target's mark, or at the bar's end when the mark is too far left to reach it there. */
        .battery .figures span {
            position: absolute;
            text-shadow: 0 0 3px var(--card-background-color, #fff);
        }
        .battery .figures b {
            font-size: 15px;
        }
        .plan-line {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            font-size: 13px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        .plan-line span {
            flex: none;
        }
        .plan-line b {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .progress {
            height: 4px;
            margin-top: 6px;
            border-radius: 2px;
            overflow: hidden;
            background: var(--charge-track);
        }
        .progress div {
            height: 100%;
            border-radius: 2px;
            background: var(--charge-color);
            transition: width var(--charge-slide);
        }

        /* The charts. The plan's takes the room the rows leave over. */
        .curve {
            flex: 1 1 var(--chart);
            min-height: 52px;
        }
        .strip {
            flex: none;
        }
        .quarters,
        .days-plot,
        .mini {
            cursor: crosshair;
            touch-action: pan-y;
        }
        .quarters svg {
            position: absolute;
            inset: 0 ${PLOT_SIDE}px;
            width: calc(100% - ${2 * PLOT_SIDE}px);
            height: 100%;
            display: block;
            overflow: visible;
        }
        .strip .frame {
            display: block;
            flex: none;
        }
        .strip .axis {
            margin: 0;
        }
        .strip .marked {
            font-weight: 600;
            color: var(--primary-text-color);
        }
        .strip-bar {
            position: relative;
            cursor: crosshair;
            touch-action: pan-y;
        }
        .track {
            position: relative;
            height: 14px;
            border-radius: 7px;
            overflow: hidden;
            box-sizing: border-box;
            border: 1px solid var(--charge-border);
            background: var(--charge-ground);
        }
        .strip-bar i {
            position: absolute;
            top: 0;
            height: 100%;
        }
        .track.split {
            height: 20px;
        }
        .track.split .slot {
            height: 9px;
        }
        .strip-prices {
            position: absolute;
            inset: 10px 0 0;
        }
        .strip-bar .moment {
            top: -3px;
            height: calc(100% + 6px);
            width: 2px;
            margin-left: -1px;
            border-radius: 1px;
            background: var(--primary-text-color);
        }
        .strip-bar .now {
            background: var(--primary-color);
        }
        .strip .look-tip {
            bottom: calc(100% + 8px);
        }
        .look-plot line,
        .look-plot path {
            vector-effect: non-scaling-stroke;
        }
        .grid {
            stroke: var(--charge-track);
        }
        .slot.planned {
            fill: var(--charge-color);
            background: var(--charge-color);
        }
        .slot.charged {
            fill: var(--charged-color);
            background: var(--charged-color);
        }
        .slot.idle {
            fill: var(--idle-color);
        }
        /* The price keeps the mode from charging. */
        .slot.over {
            fill: var(--over-color);
        }
        .slot.past {
            fill: var(--past-color);
        }
        .slot.unpriced {
            opacity: 0.35;
        }
        .limit {
            fill: none;
            vector-effect: non-scaling-stroke;
            stroke: var(--warning-color, #ffa600);
            stroke-width: 1.5;
            stroke-dasharray: 4 4;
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
        .track .idle {
            background: var(--charge-lit);
        }
        .pointed {
            fill: var(--primary-text-color);
            background: var(--primary-text-color);
            opacity: 0.16;
        }
        .look-legend i {
            flex: none;
            margin-inline-end: 5px;
        }
        .mark-box {
            width: 10px;
            height: 10px;
            border-radius: 3px;
        }
        .mark-box.planned {
            background: var(--charge-color);
        }
        .mark-box.charged {
            background: var(--charged-color);
        }
        .dash {
            width: 14px;
            border-top: 1.5px dashed var(--warning-color, #ffa600);
        }
        .stem {
            height: 10px;
            border-left: 2px solid var(--primary-text-color);
        }
        .ramp i {
            width: 40px;
            height: 8px;
            margin: 0 5px;
            border-radius: 3px;
            background: linear-gradient(to right in oklab, var(--success-color, #43a047), var(--error-color, #db4437));
        }

        /* The modes */
        .modes {
            position: relative;
            display: flex;
            gap: 3px;
            padding: 3px;
            border-radius: 10px;
            background: var(--charge-ground);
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
            border-radius: 8px;
            font-size: 12px;
            /* The icon's height, so both are centred on the same pixels in any font. */
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 18px;
        }
        .modes button.on {
            color: var(--primary-color);
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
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
            width: 18px;
            height: 18px;
        }
        .blinks {
            animation: blink 0.8s ease-in-out infinite alternate;
        }
        @keyframes blink {
            to {
                opacity: 0.25;
            }
        }
        .setting {
            display: flex;
            align-items: center;
            height: 32px;
            margin-top: -4px;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .setting > span {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        /* Two lines fill the line's height, so the card is as high whatever the program says. */
        .setting .outlook {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            font-size: 12px;
            line-height: 16px;
            white-space: normal;
        }
        .setting .select {
            flex: 0 1 auto;
            overflow: visible;
        }
        .setting .about {
            margin-inline-start: 4px;
        }
        .bubble {
            position: fixed;
            inset: auto;
            margin: 0;
            box-sizing: border-box;
            overflow-y: auto;
            padding: 10px 12px;
            border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
            border-radius: 10px;
            background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
            color: var(--primary-text-color);
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
            font-size: 13px;
            line-height: 18px;
        }
        .bubble div {
            margin-top: 6px;
        }
        .bubble span {
            display: block;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .bubble > button {
            display: block;
            width: calc(100% + 12px);
            margin-inline: -6px;
            padding: 7px 6px;
            border-radius: 6px;
            text-align: start;
        }
        .bubble > span + button {
            margin-top: 4px;
        }
        .bubble > button.on {
            color: var(--primary-color);
        }

        /* The figures */
        .tiles {
            position: relative;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: ${TILE_GAP}px;
        }
        .tile {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
            height: ${TILE}px;
            box-sizing: border-box;
            padding: 6px 10px;
            border-radius: 12px;
            background: var(--charge-ground);
            text-align: start;
        }
        /* The last of an odd number, with a popup after it or without. */
        .tile:nth-child(odd):not(:has(+ .tile)) {
            grid-column: 1 / -1;
        }
        ha-card.narrow .tile {
            gap: 6px;
            padding: 6px 8px;
        }
        .tile-text {
            flex: 0 1 auto;
            min-width: 0;
        }
        .tile-text > * {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .tile-text span {
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-text b {
            font-size: 14px;
            line-height: 20px;
            font-weight: 400;
        }
        /* As wide in every tile, whatever its text. */
        .mini {
            flex: 0 0 clamp(36px, 100% - 84px, 120px);
            height: 34px;
            margin-inline-start: auto;
        }
        .mini svg {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            display: block;
        }
        .mini .area {
            fill: var(--primary-color);
            fill-opacity: 0.12;
        }
        .mini .trend {
            fill: none;
            stroke: var(--primary-color);
            stroke-width: 1.5;
            stroke-linejoin: round;
        }
        .mini .at {
            stroke: var(--secondary-text-color);
            stroke-dasharray: 2 2;
        }

        /* The history */
        .days-label {
            flex: none;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .days-label.chosen {
            color: var(--primary-color);
        }
        .history {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: ${PART_GAP}px;
            container-type: inline-size;
        }
        .history > * {
            flex: none;
        }
        .totals {
            display: grid;
            grid-auto-flow: column;
            grid-auto-columns: 1fr;
            gap: ${TILE_GAP}px;
        }
        .total {
            min-width: 0;
            padding: 8px 10px;
            border-radius: 12px;
            background: var(--charge-ground);
            white-space: nowrap;
        }
        .total > * {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .total span {
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .total b {
            font-size: 18px;
            line-height: 28px;
            font-weight: 400;
        }
        @container (max-width: 380px) {
            .totals {
                grid-auto-columns: auto;
            }
            .total {
                padding-inline: 8px;
            }
            .total b {
                font-size: 14px;
            }
        }
        /* A charge's times on a 12-hour clock need more than the bars' column has here. */
        @container (max-width: 316px) {
            .charge .date {
                width: 10px;
            }
        }
        /* It takes the room the rows leave over. */
        .history > .day-chart {
            flex: 1 1 ${HISTORY_CHART}px;
        }
        .field {
            position: absolute;
            inset: 0;
        }
        /* The bars end under the legend. */
        .field.under-legend {
            top: 24px;
        }
        .rule-line {
            position: absolute;
            left: 0;
            right: 0;
            height: 1px;
            background: var(--charge-track);
        }
        .bars {
            position: absolute;
            inset: 0 ${PLOT_SIDE}px;
            display: flex;
        }
        .bar {
            flex: 1 1 0;
            min-width: 0;
            padding: 0 1px;
            display: flex;
            align-items: flex-end;
            border: none;
            border-radius: 2px;
            background: none;
            font: inherit;
        }
        button.bar {
            cursor: pointer;
        }
        /* The day the totals show: the pointed one's tint, fainter. */
        .bar[aria-pressed="true"] {
            background: color-mix(in srgb, var(--secondary-text-color) 7%, transparent);
        }
        .bar.on {
            background: var(--charge-lit);
        }
        .bar:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
        }
        .bar i {
            width: 100%;
            border-radius: 3px 3px 0 0;
            transition:
                height var(--charge-slide),
                background-color var(--charge-slide);
        }
        .days {
            flex: 1 1 auto;
            min-height: ${LIST_LEAST}px;
            /* Room for the lit line and its focus ring at the start. The end has the scrollbar's. */
            margin-inline-start: -6px;
            padding-inline-start: 6px;
        }
        /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's lit area. */
        .narrow .days {
            --look-before-bar: 5px;
        }
        .day + .day {
            border-top: 1px solid var(--divider-color);
        }
        .day-line,
        .charge {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 10px;
            text-align: start;
            font-variant-numeric: tabular-nums;
        }
        .day-line {
            position: relative;
            height: 40px;
            font-size: 13px;
            color: var(--primary-text-color);
        }
        .listing {
            position: relative;
        }
        .day > button::after,
        .listing::after {
            content: "";
            position: absolute;
            inset: 2px -4px;
            border-radius: 8px;
            pointer-events: none;
        }
        .day > button:focus-visible,
        .listing:focus-visible {
            outline: none;
        }
        .day > button:focus-visible::after,
        .listing:focus-visible::after {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
        }
        .date {
            flex: none;
            width: 42px;
        }
        .day-bar {
            flex: 1 1 0;
            min-width: 0;
            white-space: nowrap;
        }
        .day-bar i {
            display: block;
            height: 4px;
            border-radius: 2px;
        }
        .amount {
            flex: none;
            width: 60px;
            text-align: end;
            white-space: nowrap;
        }
        .chevron {
            flex: none;
            display: flex;
            justify-content: center;
            width: 15px;
            height: 20px;
            overflow: hidden;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }
        .chevron ha-icon {
            flex: none;
            transition: transform var(--charge-fold);
        }
        .day.open .chevron ha-icon,
        .period.open .chevron ha-icon {
            transform: rotate(90deg);
        }
        .fold {
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows var(--charge-fold);
        }
        .day.open .fold,
        .period.open .fold {
            grid-template-rows: 1fr;
        }
        .fold > div {
            min-height: 0;
            overflow: hidden;
        }
        .charge {
            font-size: 12px;
            line-height: 24px;
            color: var(--secondary-text-color);
        }
        .charge:last-child {
            padding-bottom: 8px;
        }

        /* The popups */
        .popup {
            position: fixed;
            /* Placed over the card by the shared placeDialog(). */
            inset: auto;
            margin: 0;
            box-sizing: border-box;
            /* The browser's own keeps a dialog narrower than a card as wide as the window. */
            max-width: none;
            max-height: calc(100dvh - 16px);
            padding: 0;
            overflow: hidden;
            border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
            border-radius: var(--ha-card-border-radius, 12px);
            background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
            color: var(--primary-text-color);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
            /* As .look-dialog has it. */
            outline: none;
            animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
        }
        .popup[open] {
            display: flex;
        }
        .popup-content {
            flex: 1 1 auto;
            min-width: 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: ${PART_GAP}px;
            padding: 16px;
            box-sizing: border-box;
        }
        .popup-content > :not(.history) {
            flex: none;
        }
        .popup-content > .history {
            flex: 0 1 auto;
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
        .row > span:first-child {
            flex: 1;
            color: var(--secondary-text-color);
        }
        /* A control too wide to be beside its name is under it, still at the end. */
        .row > :last-child {
            margin-inline-start: auto;
        }
        .row + .row {
            border-top: 1px solid var(--charge-track);
        }
        .note {
            padding-bottom: 10px;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        select,
        input[type="time"],
        input[type="text"] {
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
            height: auto;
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
        /* The number and its unit in one field, as wide as a price needs. */
        .stepper label {
            display: flex;
            align-items: center;
            gap: 3px;
            box-sizing: border-box;
            height: 32px;
            padding: 0 8px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            cursor: text;
        }
        .stepper label:focus-within {
            border-color: var(--primary-color);
        }
        .stepper input[type="text"] {
            width: 38px;
            height: auto;
            padding: 0;
            border: 0;
            outline: none;
            background: none;
            text-align: end;
            font-variant-numeric: tabular-nums;
        }
        .stepper small {
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .stepper button {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            --mdc-icon-size: 18px;
        }
        .stepper button:disabled {
            opacity: 0.4;
        }
        .take {
            flex: none;
            height: 32px;
            padding: 0 16px;
            border-radius: 999px;
            background: var(--primary-color);
            color: var(--text-primary-color, #fff);
            font-size: 13px;
        }
        .take:disabled,
        .link:disabled {
            opacity: 0.4;
        }

        /* The programs. As high as the dialog lets them be, not as a card in its cell. */
        ev-charge-programs {
            height: auto;
        }
        .body {
            --look-pad: 16px;
            flex: 0 1 auto !important;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: 10px;
            /* It clips, and a text button's hover and focus ring start before the text. */
            margin-inline-start: -12px;
            padding-inline-start: 12px;
        }
        .body > * {
            flex: none;
        }
        .body.list {
            gap: 0;
        }
        /* The thumb would change size on every frame of a slide. */
        .body.sliding::-webkit-scrollbar-thumb {
            background: transparent;
        }
        .body > .row {
            padding: 0;
            min-height: 36px;
            border: 0;
        }
        .row input[type="text"] {
            min-width: 0;
        }
        .row > input[type="text"] {
            flex: 0 1 210px;
        }
        .back {
            margin-inline: -6px 2px;
        }
        .link {
            display: flex;
            align-items: center;
            align-self: flex-start;
            gap: 4px;
            height: 32px;
            margin-inline-start: -8px;
            padding: 0 10px 0 8px;
            border-radius: 16px;
            font-size: 13px;
            font-weight: 500;
            color: var(--primary-color);
            --mdc-icon-size: 18px;
        }
        .link.remove {
            color: var(--error-color, #db4437);
        }
        .foot {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .wrong {
            flex: 1;
            min-width: 0;
            text-align: end;
            font-size: 12px;
            line-height: 16px;
            color: var(--error-color, #db4437);
        }
        .listing {
            display: flex;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 8px 0;
            text-align: start;
            font-size: 13px;
            line-height: 18px;
            --mdc-icon-size: 20px;
        }
        .listing + .listing {
            border-top: 1px solid var(--charge-track);
        }
        .listing > span:not(.chevron),
        .summary > span:not(.chevron) {
            flex: 1;
            min-width: 0;
        }
        .listing small,
        .summary small {
            display: block;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .listing em {
            font-size: 12px;
            font-style: normal;
            color: var(--primary-color);
        }
        .period {
            padding: 0 12px;
            border: 1px solid var(--divider-color);
            border-radius: 10px;
        }
        .summary {
            display: flex;
            align-items: center;
            gap: 10px;
            /* As wide as the period's frame, for its focus ring to go around the text. */
            width: calc(100% + 24px);
            margin-inline: -12px;
            padding: 8px 12px;
            border-radius: 9px;
            text-align: start;
            font-size: 13px;
            line-height: 18px;
        }
        .summary:focus-visible {
            outline-offset: -2px;
        }
        .summary i {
            flex: none;
            width: 10px;
            height: 10px;
            border-radius: 50%;
        }
        /* A fold clips, and the controls' focus rings reach past them. */
        .period > .fold {
            margin-inline: -12px;
        }
        .period > .fold > div {
            padding-inline: 12px;
        }
        .fields {
            border-top: 1px solid var(--charge-track);
            padding-bottom: 6px;
        }
        .period > .row > b {
            flex: 1;
        }
        .clocks {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .week-days {
            display: flex;
            gap: 4px;
        }
        .week-days button {
            box-sizing: border-box;
            min-width: 30px;
            height: 28px;
            padding: 0 4px;
            border: 1px solid var(--divider-color);
            border-radius: 14px;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .week-days .on {
            color: var(--primary-color);
            border-color: var(--primary-color);
            background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        }
        .kind-ready {
            background: var(--primary-color);
        }
        .kind-price {
            background: var(--warning-color, #ffa600);
        }
        .kind-always {
            background: var(--success-color, #43a047);
        }
        .kind-none {
            background: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
        }
        .week {
            display: grid;
            grid-template-columns: max-content 1fr;
            align-items: center;
            gap: 3px 8px;
            font-size: 11px;
            line-height: 14px;
            color: var(--secondary-text-color);
        }
        .day-strip {
            position: relative;
            height: 12px;
            border-radius: 4px;
            overflow: hidden;
            background: var(--charge-track);
        }
        .day-strip i {
            position: absolute;
            top: 0;
            bottom: 0;
        }
        .hours {
            position: relative;
            height: 14px;
        }
        .hours span {
            position: absolute;
            white-space: nowrap;
            transform: translateX(-50%);
        }
        .hours span:first-child {
            transform: none;
        }
        .hours span:last-child {
            transform: translateX(-100%);
        }

        /* A tap would leave it on. */
        @media (hover: hover) {
            .icon-button:hover {
                color: var(--primary-text-color);
                background: var(--charge-lit);
            }
            .modes button:not(.on):not(:disabled):hover {
                color: var(--primary-text-color);
            }
            button.tile:hover,
            .day > button:hover::after,
            .listing:hover::after {
                background: var(--charge-lit);
            }
            .day > button:hover .chevron,
            .summary:hover .chevron,
            .listing:hover .chevron {
                color: var(--primary-text-color);
            }
            .stepper button:not(:disabled):hover,
            .stepper label:not(:focus-within):hover,
            .week-days button:not(.on):hover,
            select:hover,
            input[type="time"]:hover,
            input[type="text"]:hover {
                border-color: var(--secondary-text-color);
            }
            .bubble > button:hover {
                background: var(--charge-lit);
            }
            .link:not(:disabled):hover {
                text-decoration: underline;
            }
            .take:not(:disabled):hover {
                filter: brightness(1.1);
            }
        }
        @media (prefers-reduced-motion: reduce) {
            *,
            ha-card.sliding {
                transition: none !important;
                animation: none !important;
            }
        }

        /* As high as the window lets it be, as a whole card is mostly charts, which are no use cut. */
        .look-dialog {
            padding: 0;
            max-height: calc(100dvh - 16px);
            overflow: auto;
            /* Without this the browser draws its own bar in place of the one below. */
            scrollbar-color: auto;
        }
        .look-dialog::-webkit-scrollbar {
            width: 4px;
        }
        .look-dialog::-webkit-scrollbar-thumb {
            border-radius: 999px;
            background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
        }
        @supports not selector(::-webkit-scrollbar) {
            .look-dialog {
                scrollbar-width: thin;
                scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
            }
        }
        .look-dialog > * {
            flex: none;
            width: 100%;
        }
        /* The whole card in the dialog draws no frame of its own, as the dialog is its card. Set on the card, not on the
           dialog, whose own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }
    `,
];
