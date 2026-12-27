// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { dispatch, type Intent, type State } from "../src/core";
import { createCultivator } from "../tools/cultivator-fixture";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import GoldenCorePanel from "../src/golden-core/GoldenCorePanel.vue";
import SectContestScene from "../src/sect-contest/SectContestScene.vue";
import ArtifactScene from "../src/artifact-growth/ArtifactScene.vue";
import { freshSpirit } from "../src/combat";
import { openRival } from "../src/combat/rivals";
import { challenges, isGuestBout } from "../src/foundation-journey/content";
import type { BattleId } from "../src/foundation-journey/state";

let app: App;
beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { app?.unmount(); document.body.replaceChildren(); vi.useRealTimers(); });

const chapters = { garden: GoldenCorePanel, contest: SectContestScene, forge: ArtifactScene, journey: FoundationPanel };
function encounter(chapter: keyof typeof chapters, enemy = 1, turn = 0, id: BattleId = "rescue") {
  const s = createCultivator("观澜", "wood", 42);
  s.realm = chapter === "forge" ? 2 : 1;
  s.foundationJourney.cultivation = 420;
  s.journey.branch = "dan";
  const duel = { hp: 1000, enemy, turn, effect: "none" };
  switch (chapter) {
    case "garden":
      s.goldenCore.expedition = "path";
      s.goldenCore.route = "share";
      s.goldenCore.duel = duel;
      break;
    case "contest":
      s.sectContest.stage = "entered";
      s.sectContest.duel = duel;
      break;
    case "forge":
      s.outerSea.met = true;
      s.outerSea.location = "ferry";
      s.itemGrowth.golden.heard = true;
      s.itemGrowth.golden.duel = { ...duel, kind: "claim", preparation: "sense", broken: false };
      break;
    case "journey":
      s.foundationJourney.location = "snow";
      s.foundationJourney.duel = { ...duel, id, ruleset: 2, aid: false, ...(isGuestBout(id) ? openRival(s.version, challenges[id].foe) : {}) };
      break;
  }
  return s;
}

function mount(chapter: keyof typeof chapters, s: State) {
  const state = shallowRef(s);
  const commands: Intent[] = [];
  const onAct = (intent: Intent) => {
    commands.push(intent);
    state.value = dispatch(state.value, { ...intent, id: "middle-" + commands.length });
  };
  const host = document.body.appendChild(document.createElement("div"));
  const panel = chapters[chapter];
  app = createApp({ render: () => h(panel, { game: state.value, busy: false, onAct }) });
  app.mount(host);
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim().startsWith(label));
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await nextTick();
  };
  return { state, host, commands, click };
}

it.each([
  ["garden", "goldenCore"],
  ["contest", "sectContest"],
  ["forge", "artifactGrowth"],
] as const)("%s 自动打完本场即交回，绝不代选分药、再登台或温养", async (chapter, type) => {
  const s = encounter(chapter);
  const before = structuredClone(s);
  const { click, state, host, commands } = mount(chapter, s);
  await click("自动斗法");
  expect(host.querySelector(".battle-inspector")).toBeNull();
  expect(commands).toHaveLength(0);
  await click("手动斗法");
  await click("自动斗法");
  await click("开始斗法");
  await click("跳至结算");
  await vi.advanceTimersByTimeAsync(3000);
  expect(commands).toHaveLength(1);
  expect(commands[0]).toMatchObject({ type, action: { kind: "move" } });
  expect(state.value).toEqual(dispatch(before, { ...commands[0], id: "middle-1" }));
  expect(state.value.month).toBe(s.month);
  expect(host.querySelector(".duel-plan")).toBeNull();
  if (chapter === "garden") expect(state.value.goldenCore.expedition).toBe("won");
  if (chapter === "contest") expect(state.value.sectContest.results).toEqual(["win"]);
  if (chapter === "forge") expect(state.value.itemGrowth.golden.blade).toBe("embryo");
});

it.each([["garden", 16], ["contest", 12], ["forge", 18]] as const)(
  "%s 达到回合上限的败局必须交给玩家", async (chapter, limit) => {
    const { click, commands, host } = mount(chapter, encounter(chapter, 10000, limit - 1));
    await click("自动斗法");
    expect(host.querySelector<HTMLButtonElement>(".duel-plan .primary")?.disabled).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(commands).toHaveLength(0);
    expect(host.textContent).toContain("请手动应对");
  },
);

it.each(Object.keys(challenges) as BattleId[])("筑基 %s 有真实对手的回合均可选择自动或手动", async id => {
  const s = encounter("journey", 180, 0, id);
  const { click, commands, host } = mount("journey", s);
  await click("自动斗法");
  expect(host.querySelector(".duel-plan")).not.toBeNull();
  await click("手动斗法");
  expect(commands).toHaveLength(0);
});

it("回访神念副令不交给自动斗法消耗", async () => {
  const s = encounter("journey", 120, 0, "rank1");
  s.realm = 3;
  s.foundationJourney.duel!.spirit = freshSpirit();
  const { click, commands, host } = mount("journey", s);
  await click("护念守身");
  await click("自动斗法");
  expect(host.textContent).toContain("留念");
  const start = () => host.querySelector<HTMLButtonElement>(".duel-plan .primary");
  expect(start()?.disabled).toBe(true);
  await click("手动斗法");
  await click("留念");
  await click("自动斗法");
  expect(start()?.disabled).toBe(false);
  expect(commands).toHaveLength(0);
});

it("试罡未破前不自动击倒石偶，非交锋的续炼仍由玩家操作", async () => {
  const s = encounter("forge");
  s.itemGrowth.golden.duel!.kind = "proof";
  s.itemGrowth.golden.blade = "attuned";
  s.treasures.artifacts = ["tideBlade"];
  const { click, commands, host, state } = mount("forge", s);
  await click("自动斗法");
  expect(host.querySelector<HTMLButtonElement>(".duel-plan .primary")?.disabled).toBe(true);
  expect(host.textContent).toContain("请手动应对");
  await vi.advanceTimersByTimeAsync(1000);
  expect(commands).toHaveLength(0);
  await click("手动斗法");
  expect(host.textContent).toContain("尚未破罡");
  for (const kind of ["seal", "pearl"] as const) {
    const next = structuredClone(s);
    Object.assign(next.itemGrowth.golden.duel!, { kind, hp: 8, enemy: 3 });
    state.value = next;
    await nextTick();
    expect(host.textContent).not.toContain("自动斗法");
  }
});
