// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { dispatch, type Intent } from "../src/core";
import { openingRun } from "../tools/opening-pace";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import SwordFlightLesson from "../src/wayfaring/SwordFlightLesson.vue";
import FieldSign from "../src/field-signs/FieldSign.vue";
import ShadowPractice from "../src/field-signs/ShadowPractice.vue";
import { observations } from "../src/field-signs/observations";
import { findingHere, findingIds, places } from "../src/field-signs/places";
import { openShadow, shadowBeat, shadowStroke } from "../src/field-signs/shadow-duel";

async function click(host: Element, text: string) {
  const button = [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(text));
  expect(button?.disabled, text).toBe(false);
  button!.click();
  await nextTick();
}

it.each(findingIds.filter((k) => observations[k]))("试探 %s 只给线索，解开后才提交原有指令", async (id) => {
  const { steps, finish } = openingRun("blade", false);
  if (id === "wickBud") finish.adventure.road.stage = "camp";
  const game = id === "wickBud" ? finish : steps.find((x) => findingHere(x.game, id))!.game;
  const place = places[id],
    observation = observations[id]!;
  const host = document.createElement("div"),
    commands: Intent[] = [];
  const app = createApp({
    render: () =>
      h(FieldSign, { game, scene: place.scene, busy: false, onAct: (i: Intent) => commands.push(i) }),
  });
  app.mount(host);
  try {
    await click(host, place.name);
    await click(host, observation.experiment);
    expect(host.textContent).toContain(observation.response);
    expect(commands).toEqual([]);
    await click(host, place.action);
    expect(commands).toEqual([{ type: "qiJourney", action: "entry:" + id }]);
    const next = dispatch(game, { ...commands[0]!, id: "observe" });
    expect(next.qiJourney.traces).toContain(id);
    expect([next.month, next.seed]).toEqual([game.month, game.seed]);
  } finally {
    app.unmount();
  }
});

it("回马刀失手重来，仅提交最终的完整出招序列", async () => {
  const game = openingRun("blade", false).finish;
  game.journey.relics.sword = 1;
  game.journey.equipped = "sword";
  game.sense = 8;
  const commands: Intent[] = [],
    host = document.createElement("div");
  const app = createApp({
    render: () => h(ShadowPractice, { game, busy: false, onAct: (i: Intent) => commands.push(i) }),
  });
  app.mount(host);
  try {
    await click(host, "阵影试招");
    const panel = document.querySelector("dialog.shadow-practice")!;
    for (const text of ["挑战变招", "守势化劲", "凝神辨影"]) await click(panel, text);
    expect(panel.textContent).toContain("回马刀");
    await click(panel, "凝神辨影");
    expect(commands).toEqual([]);
    await click(panel, "从第 3 合");
    expect(panel.textContent).toContain("回马刀");
    await click(panel, "守势化劲");
    await click(panel, "凝神辨影");
    expect(commands).toEqual([
      { type: "shadowDuel", action: { foe: "raider", strokes: ["guard", "discern", "guard", "discern"] } },
    ]);
    const next = dispatch(game, { ...commands[0]!, id: "recover" });
    expect(next.qiJourney.shadows?.raider?.best).toBe(4);
    expect([next.month, next.seed, next.herbs]).toEqual([game.month, game.seed, game.herbs]);
  } finally {
    app.unmount();
  }
});

it.each(["raider", "badger", "python"] as const)("%s 仅在变招降至半势时反扑一次", (foe) => {
  const s = openingRun("blade", false).finish;
  const r = openShadow(s, foe, true);
  r.previous = "guard";
  r.battle.turn = 1;
  r.battle.enemy = Math.floor(r.battle.maxEnemy! / 2);
  const beat = shadowBeat(r);
  expect(beat.title).toBeTruthy();
  expect(shadowBeat({ ...r, hard: false }).title).toBe("");
  expect(shadowBeat({ ...r, previous: "strike" }).move).not.toBe(beat.move);
  const n = shadowStroke(s, r, beat.move)!;
  expect(n.countered).toBe(true);
  expect(shadowBeat(n).title).toBe("");
});

it("走完入门的筑基修士在试剑石可直接与邱星罗问招", async () => {
  const game = structuredClone(mistCheckpoint());
  game.foundationJourney.location = "home";
  game.wayfaring.swordFlight = "none";
  const host = document.createElement("div");
  const app = createApp({ render: () => h(SwordFlightLesson, { game, busy: false }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="stone"]')!.click();
    await nextTick();
    await click(host, "同境问招");
    expect(document.querySelector("dialog.shadow-practice")?.textContent).toContain("变招 · 邱星罗");
  } finally {
    app.unmount();
  }
});

it("元婴同境问招只见山河印影，主动追忆才重温炼气旧招，切回后收起", async () => {
  const game = openingRun("blade", false).finish;
  game.realm = 3;
  const host = document.createElement("div");
  const app = createApp({ render: () => h(ShadowPractice, { game, busy: false }) });
  app.mount(host);
  try {
    await click(host, "同境问招");
    const panel = document.querySelector("dialog.shadow-practice")!;
    expect(panel.textContent).toContain("山河印影");
    expect(panel.textContent).not.toMatch(/劫药客|顾沧遥|邱星罗/);
    await click(panel, "追忆旧境");
    await click(panel, "炼气 · 劫药客");
    expect(panel.textContent).toContain("旧日留影");
    expect(panel.textContent).toContain("34 / 34");
    await click(panel, "回到同境");
    expect(panel.textContent).not.toContain("劫药客");
    expect(panel.textContent).toContain("山河印影");
  } finally {
    app.unmount();
  }
});
