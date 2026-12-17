import { afterEach, expect, it } from "vitest";

import "../src/editor";
import type { EvChargeCardConfig } from "../src/types";

type Form = HTMLElement & {
    schema: { name: string }[];
    data: Record<string, unknown>;
    computeHelper: (entry: { name: string }) => string | undefined;
};

async function editor(config: Partial<EvChargeCardConfig>) {
    const element = document.createElement("ev-charge-card-editor");
    element.setConfig({ type: "custom:ev-charge-card", ...config });
    element.hass = { states: {}, language: "en" };
    document.body.append(element);
    await element.updateComplete;
    const form = element.renderRoot.querySelector<Form>("ha-form")!;
    const change = (value: Record<string, unknown>) => {
        let sent: unknown;
        element.addEventListener("config-changed", (event) => (sent = (event as CustomEvent<{ config: unknown }>).detail.config));
        form.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
        return sent;
    };
    return { form, change, names: form.schema.map(({ name }) => name) };
}

afterEach(() => document.body.replaceChildren());

const icons = async (config: Partial<EvChargeCardConfig>) => (await editor(config)).names.filter((name) => name.startsWith("icon"));

it("asks for an icon only with one of the user's own, and for its colour only while there is an icon with a status", async () => {
    expect(await icons({})).toEqual(["icon_mode", "icon_color"]);
    expect(await icons({ icon_mode: "custom" })).toEqual(["icon_mode", "icon"]);
    expect(await icons({ icon: "mdi:car" })).toEqual(["icon_mode", "icon", "icon_color"]);
    expect(await icons({ layout: "history" })).toEqual(["icon_mode"]);
    expect(await icons({ layout: "history", icon: "mdi:car" })).toEqual(["icon_mode", "icon"]);
});

it("shows an icon without a mode as the user's own", async () => {
    expect((await editor({ icon: "mdi:car" })).form.data.icon_mode).toBe("custom");
    expect((await editor({})).form.data.icon_mode).toBe("auto");
});

it("keeps the defaults out of the configuration, and the user's icon out of the automatic one", async () => {
    const type = "custom:ev-charge-card";
    const { change } = await editor({ icon: "mdi:car" });
    expect(change({ type, layout: "full", icon_mode: "auto", icon: "mdi:car", icon_color: true })).toEqual({ type });
    expect(change({ type, icon_mode: "custom", icon: "", icon_color: false })).toEqual({ type, icon_mode: "custom", icon_color: false });
});

it("names the history's default title in its helper", async () => {
    expect((await editor({ layout: "history" })).form.computeHelper({ name: "title" })).toContain("the title shown is Charges.");
});
