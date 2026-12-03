/** The line behind a figure's tile: an entity's recorded states over the latest hours. */
import { nextTime } from "./charging";
import type { HomeAssistant } from "./hass";

export const HOUR_MS = 3_600_000;
export const MAX_TREND_HOURS = 100;
/** More readings than a tile has room for are thinned to what is seen. */
const COLUMNS = 150;

/** A state from its moment on. Without a value when it wasn't a number, such as while unavailable. */
export interface Reading {
    time: number;
    value?: number;
}

export function reading(time: number, state: string): Reading {
    return state.trim() !== "" && Number.isFinite(Number(state)) ? { time, value: Number(state) } : { time };
}

/** Each entity's readings over the hours it is drawn for, oldest first, with the state it was in at the start. */
export async function readTrends(hass: HomeAssistant, hours: Map<string, number>, now: number): Promise<Map<string, Reading[]>> {
    const trends = new Map<string, Reading[]>();
    await Promise.all(
        [...new Set(hours.values())].map(async (span) => {
            const ids = [...hours].filter(([, its]) => its === span).map(([id]) => id);
            const answer = await hass.callWS!<Record<string, { s: string; lu: number; lc?: number }[]>>({
                type: "history/history_during_period",
                start_time: new Date(now - span * HOUR_MS).toISOString(),
                entity_ids: ids,
                minimal_response: true,
                no_attributes: true,
            });
            for (const id of ids) {
                trends.set(
                    id,
                    (answer[id] ?? []).map((row) => reading((row.lc ?? row.lu) * 1000, row.s)),
                );
            }
        }),
    );
    return trends;
}

export function valueAt(readings: Reading[], time: number): number | undefined {
    return readings.filter((entry) => entry.time <= time).at(-1)?.value;
}

/** The readings from a moment on, the one it was in then moved to it. */
export function since(readings: Reading[], from: number): Reading[] {
    const first = readings.filter((entry) => entry.time <= from).at(-1);
    return [...(first ? [{ ...first, time: from }] : []), ...readings.filter((entry) => entry.time > from)];
}

/** A column's first, lowest, highest and last reading, which are what is seen of it. */
function thinned(readings: Reading[], from: number, to: number): Reading[] {
    if (readings.length <= COLUMNS * 2) {
        return readings;
    }
    const columns = new Map<number, Reading[]>();
    for (const entry of readings) {
        const column = Math.floor(((entry.time - from) / (to - from)) * COLUMNS);
        const list = columns.get(column);
        if (list) {
            list.push(entry);
        } else {
            columns.set(column, [entry]);
        }
    }
    return [...columns.values()].flatMap((list) => {
        const known = list.filter((entry) => entry.value !== undefined);
        const kept = new Set([list[0], list[list.length - 1]]);
        if (known.length) {
            kept.add(known.reduce((low, entry) => (entry.value! < low.value! ? entry : low)));
            kept.add(known.reduce((high, entry) => (entry.value! > high.value! ? entry : high)));
        }
        return list.filter((entry) => kept.has(entry));
    });
}

/**
 * The line in steps and the area under it, 1000 wide and 100 high. Nothing without a number. Scaled to its own values and
 * those it always reaches to, such as a percentage's 0 and 100. A lowest of zero is at the very bottom.
 */
export function trendPaths(
    readings: Reading[],
    from: number,
    to: number,
    reach: number[] = [],
): { line: string; area: string } | undefined {
    const list = thinned(since(readings, from), from, to);
    const values = list.flatMap(({ value }) => (value === undefined ? [] : [value]));
    if (!values.length) {
        return undefined;
    }
    const low = Math.min(...values, ...reach);
    const high = Math.max(...values, ...reach);
    const x = (time: number) => Math.round(((time - from) / (to - from)) * 10_000) / 10;
    // Not quite the edge, which would cut the line in half.
    const bottom = low === 0 ? 99 : 92;
    const flat = low === 0 ? bottom : 50;
    const y = (value: number) => (high > low ? Math.round((bottom - ((value - low) / (high - low)) * (bottom - 8)) * 10) / 10 : flat);
    let line = "";
    let area = "";
    let run: { start: number; path: string } | undefined;
    const end = (time: number) => {
        if (run) {
            line += `${run.path}H${x(time)}`;
            area += `${run.path}H${x(time)}V100H${run.start}Z`;
            run = undefined;
        }
    };
    for (const { time, value } of list) {
        if (value === undefined) {
            end(time);
        } else if (run) {
            run.path += `H${x(time)}V${y(value)}`;
        } else {
            run = { start: x(time), path: `M${x(time)} ${y(value)}` };
        }
    }
    end(to);
    return { line, area };
}

/** The midnights between two moments. */
export function midnights(from: number, to: number, zone: string | undefined): number[] {
    const list: number[] = [];
    let at = nextTime("00:00", from, zone)!;
    while (at < to) {
        list.push(at);
        at = nextTime("00:00", at + HOUR_MS, zone)!;
    }
    return list;
}
