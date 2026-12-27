// @vitest-environment happy-dom
import { it, expect } from "vitest";
import { createApp, h, shallowRef, nextTick } from "vue";
import ArtifactScene from "../src/artifact-growth/ArtifactScene.vue";
import { artifactPayoffCheckpoint } from "../tools/artifact-payoff-checkpoint";
import { dispatch, type Intent } from "../src/core";
import { battleSettlementKey, type SettlementField } from "../src/scene2d/combat/battle-settlement";
it("温养现场收回与出战发公共命令，细则默认折叠，出战后可直接试罡", async () => {
  const game = shallowRef(artifactPayoffCheckpoint());
  const busy = shallowRef(false);
  const activeField = shallowRef<SettlementField | null>(null);
  let serial = 0;
  const finishing: boolean[] = [];
  const app = createApp({
    render: () =>
      h(ArtifactScene, {
        game: game.value,
        busy: busy.value,
        onFinishing: (active: boolean) => finishing.push(active),
        onAct: (intent: Intent) => {
          game.value = dispatch(game.value, {
            ...intent,
            id: `artifact-ui-${++serial}`,
          });
        },
      }),
  });
  const root = document.body.appendChild(document.createElement("div"));
  app.provide(battleSettlementKey, { current: shallowRef(null), activeField, continueBattle: () => {} });
  app.mount(root);
  try {
    const button = (text: string) =>
      Array.from(root.querySelectorAll("button")).find((b) =>
        b.textContent?.includes(text),
      )!;
    expect(root.textContent).toContain("尚未出战");
    expect(root.querySelector(".bench-blade")?.getAttribute("src")).toContain("tide-blade");
    const blade = root.querySelector<HTMLButtonElement>('button[data-hotspot="blade"]');
    expect(blade?.contains(root.querySelector(".bench-blade"))).toBe(true);
    blade!.click();
    await nextTick();
    expect(root.querySelector(".narrative-inspector h3")?.textContent).toContain("台上的潮纹剑");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(document.activeElement).toBe(blade);
    blade!.click();
    await nextTick();
    expect(root.querySelector(".scene-landscape")?.getAttribute("style")).toContain("tide-dike-council");
    expect(root.textContent).toContain("灵石 24 中品");
    expect(
      (
        Array.from(root.querySelectorAll("details")).find((d) =>
          d.textContent?.includes("查看法宝用法"),
        ) as HTMLDetailsElement
      ).open,
    ).toBe(false);
    expect(root.querySelector(".artifact-loadout button")?.textContent).toContain("出战潮纹剑");
    expect(button("赴试罡石台")).toBeUndefined();
    expect(button("出战潮纹剑").disabled).toBe(true);
    for (const b of Array.from(
      root.querySelectorAll(".artifact-loadout button"),
    ).filter((b) => b.textContent?.trim().startsWith("收回"))) {
      (b as HTMLButtonElement).click();
      await nextTick();
    }
    expect(button("出战潮纹剑").disabled).toBe(false);
    expect(root.querySelector(".artifact-loadout details")?.textContent).toContain("守势或辨影后正确反击");
    button("出战潮纹剑").click();
    await nextTick();
    expect(game.value.treasures.artifacts).toContain("tideBlade");
    expect(root.textContent).toContain("可以试剑");
    busy.value = true;
    await nextTick();
    expect(
      Array.from(root.querySelectorAll(".artifact-loadout button")).every(
        (b) => (b as HTMLButtonElement).disabled,
      ),
    ).toBe(true);
    busy.value = false;
    await nextTick();
    button("赴试罡石台").click();
    await nextTick();
    expect(game.value.itemGrowth.golden.duel?.kind).toBe("proof");
    expect(root.querySelector(".rival-read")?.textContent).toContain("潮锋试罡");
    expect(root.querySelector(".artifact-loadout")).toBeNull();
    expect(root.querySelector(".bench-blade")).toBeNull();
    expect(root.querySelector('.scene-landscape[style*="secret-realms/old-armory"]')).not.toBeNull();
    button("撤回药船").click();
    await nextTick();
    expect(root.querySelector(".combat-field")).toBeNull();
    expect(root.querySelector(".artifact-result")?.textContent).toContain("未添伤势");
    button("赴试罡石台").click();
    await nextTick();
    // Answer the sword spirit's charged third hit, then guard to prime only the killing blow.
    const sequence = ["破绽反击", "破绽反击", "凝神辨影", "守势化劲", "破绽反击"];
    for (const [i, move] of sequence.entries()) {
      expect(button(move), game.value.itemGrowth.golden.last + " / " + i).toBeDefined();
      if (i === sequence.length - 1) activeField.value = "story";
      button(move).click();
      await nextTick();
      if (i === 0) {
        expect(root.querySelector('.rival-cast[data-school="blade"]')?.textContent).toContain("潮锋试罡");
        expect(root.querySelector('.artifact-contact[role="status"]')?.textContent).toContain('贴着胸甲的罡衣');
        expect(root.querySelector('.combat-commands')?.textContent).not.toContain('承伤');
      }
      expect(root.querySelector(".combat-field")?.getAttribute("data-art")).toBe(i === 4 ? "tideCut" : null);
    }
    expect(finishing).toEqual([true]);
    expect(root.textContent).not.toContain(game.value.itemGrowth.golden.last);
    button("跳过招式演出").click();
    await nextTick();
    expect(finishing).toEqual([true, false]);
    expect(root.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("ready");
    expect(root.querySelector(".bench-blade")).toBeNull();
    activeField.value = null;
    await nextTick();
    expect(root.querySelector(".combat-field")).toBeNull();
    expect(game.value.itemGrowth.golden.proven).toBe(true);
    expect(root.querySelector(".artifact-result")?.textContent).toBe(game.value.itemGrowth.golden.last);
  } finally {
    app.unmount();
    root.remove();
  }
}, 30000);
