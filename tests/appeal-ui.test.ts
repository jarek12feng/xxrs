// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { dispatch, type Intent } from "../src/core";
import { openingRun } from "../tools/opening-pace";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import SwordFlightLesson from "../src/wayfaring/SwordFlightLesson.vue";
import FieldSign from "../src/field-signs/FieldSign.vue";

import { observations } from "../src/field-signs/observations";
import { findingHere, findingIds, places } from "../src/field-signs/places";
import { openShadow, shadowBeat, shadowStroke } from "../src/field-signs/shadow-duel";

async function click(host: Element, text: string) {
  const button = [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(text));
  expect(button?.disabled, text).toBe(false);
  button!.click();
  await nextTick();
}

it.each(findingIds.filter((k) => places[k].scene !== "road" && observations[k]))("试探 %s 只给线索，解开后才提交原有指令", async (id) => {
  const { steps } = openingRun("blade", false);
  const game = steps.find((x) => findingHere(x.game, id))!.game;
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
