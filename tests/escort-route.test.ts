// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import CultivationScene from "../src/qi-cultivation/CultivationScene.vue";
import ExpeditionPanel from "../src/expedition/ExpeditionPanel.vue";
import type { Intent } from "../src/core";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Path, type State } from "../src/core";
import { arrayChoices } from "../src/expedition/presentation";
import { escortSeal } from "../src/qi-cultivation/escort-seal";
import type { CultivationAction } from "../src/qi-cultivation/rules";
import { expeditionSession } from "../tools/expedition-simulation";
import { foundationStep } from "../tools/foundation-playthrough";

function delivery(path: Path) {
  const route = expeditionSession(42, path);
  route.send({ type: "expedition", action: "accept" });
  route.send({ type: "expedition", action: "enter" });
  route.fight();
  expect(route.state.expedition.cargo).toBe("guarded");
  return route;
}

const follow = { type: "expedition", action: "followCart", id: "borrow-rope" } as const;
it("护车守住整篓，山祠旧事可用来手工取签，不能伪造灵器拓纸或重领", () => {
  const s = delivery("wood").state;
  expect(arrayChoices(s).find(a => a.label.includes("护根取签"))?.intent).toMatchObject({ action: "followCart" });
  const dry = { ...s, herbs: 0, study: 0 };
  const result = dispatch(dry, follow);
  expect(result).toMatchObject({ month: dry.month + 1, herbs: 2, stones: dry.stones + 4, seed: dry.seed, expedition: { cleared: 2 } });
  expect(result.expedition.last).toContain("护根结");
  expect(result.expedition.arrayApproach).toBeUndefined();
  expect(migrateSave(structuredClone(result))).toEqual(result);
  expect(dispatch(result, { ...follow, id: "again" })).toBe(result);
  const aid = structuredClone(s);
  aid.adventure.rescueChoice = "supplies";
  expect(arrayChoices(aid).some(a => a.label.includes("双人捞签"))).toBe(true);
  expect(dispatch(aid, follow).expedition.last).toContain("脚夫");
  aid.expedition.cargo = "scattered";
  expect(dispatch(aid, follow).expedition.last).toContain("两个药包");
  for (const cargo of ["scattered", undefined] as const) {
    const noRope = { ...s, expedition: { ...s.expedition, cargo } };
    expect(arrayChoices(noRope).some(a => a.label.includes("借篓绳"))).toBe(false);
    expect(dispatch(noRope, follow)).toBe(noRope);
  }
  const interrupted = dispatch({ ...s, month: 11, age: s.age + 11 - s.month }, follow);
  expect(interrupted.pending).toBeTruthy();
  expect(interrupted.expedition.cleared).toBe(1);
  expect(interrupted.stones).toBe(s.stones);
  const legacy = structuredClone(s);
  legacy.adventure.rescueChoice = "legacy";
  expect(dispatch(legacy, follow)).toBe(legacy);
});

function move(s: State, action: CultivationAction) {
  return dispatch(s, { type: "qiJourney", action, id: action + s.seen.length });
}

function cross(relic: "sword" | "vial" | "manual") {
  const p = delivery(relic === "sword" ? "sword" : "wood");
  if (relic !== "manual") p.send({ type: "equipRelic", relic });
  p.send({ type: "expedition", action: relic === "sword" ? "severCurrent" : relic === "vial" ? "returnCurrent" : "followCart" });
  for (let i = 0; i < 500 && p.state.pending?.kind !== "relic"; i++) p.send(foundationStep(p.state));
  expect(p.state.pending?.kind).toBe("relic");
  const start = move(p.state, "cultivation:relic");
  expect(move(start, "cultivation:escortSeal")).toBe(start);
  return move(start, "cultivation:circulate");
}

it("截涌可趁低压直开石匣，不能替玩家取丹或在高压下强行施展", () => {
  const s = cross("sword");
  const danger = move(s, "cultivation:circulate");
  expect(move(danger, "cultivation:escortSeal")).toBe(danger);
  const open = move(s, "cultivation:escortSeal");
  expect(open).toMatchObject({ month: s.month, seed: s.seed, herbs: s.herbs, pills: s.pills,
    pending: { kind: "relic" }, qiJourney: { cultivation: { work: null, relic: true } } });
  expect(open.qiJourney.cultivation.last).toContain("并指作剑");
  expect(move(migrateSave(structuredClone(s)), "cultivation:escortSeal")).toEqual(open);
  expect(move(open, "cultivation:escortSeal")).toBe(open);
  expect(validState(open)).toBe(true);
});

it("接回流能在两次误撞后借压脱险，不可反复回息，手工取签不冒认灵器经历", () => {
  const manual = cross("manual");
  expect(escortSeal(manual)).toBeUndefined();
  expect(move(manual, "cultivation:escortSeal")).toBe(manual);
  const danger = move(move(cross("vial"), "cultivation:circulate"), "cultivation:circulate");
  expect(danger.qiJourney.cultivation.work).toMatchObject({ pressure: 4, vigor: 4 });
  const safe = move(danger, "cultivation:escortSeal");
  expect(safe.qiJourney.cultivation.work).toMatchObject({ progress: 4, pressure: 0, vigor: 8 });
  expect(validState(safe)).toBe(true);
  expect(move(safe, "cultivation:escortSeal")).toBe(safe);
  expect(move(safe, "cultivation:circulate").qiJourney.cultivation.relic).toBe(true);
});

it("古阵和丹匣都由玩家点选，界面展示打算和代价", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const sent: Intent[] = [];
  const onAct = (intent: Intent) => { sent.push(intent); };
  const button = (text: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.includes(text));
  const deliveryState = delivery("wood").state;
  const array = createApp({ render: () => h(ExpeditionPanel, { game: deliveryState, busy: false, onAct }) });
  try {
    array.mount(host);
    expect(button("护根取签")?.textContent).toContain("不取拓纸");
    button("护根取签")!.click();
    expect(sent).toEqual([{ type: "expedition", action: "followCart" }]);
  } finally {
    array.unmount();
  }
  const caseState = cross("sword");
  const scene = createApp({ render: () => h(CultivationScene, { game: caseState, busy: false, onAct }) });
  try {
    scene.mount(host);
    host.querySelector<HTMLButtonElement>('[data-hotspot="work"]')!.click();
    await nextTick();
    button("放下线头")?.click();
    await nextTick();
    expect(button("连破余封")?.textContent).toContain("灵息 −5");
    button("连破余封")!.click();
    expect(sent[1]).toEqual({ type: "qiJourney", action: "cultivation:escortSeal" });
  } finally {
    scene.unmount();
    host.remove();
  }
});
