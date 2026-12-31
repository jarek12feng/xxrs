import {qiCultivationStep} from '../tools/qi-cultivation-policy';
import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { describe, expect, it } from "vitest";
import { dispatch, eventView, validState, type State, type Intent } from "../src/core";

import { actionReceipt } from "../src/action-feedback";
import { luchiView } from "../src/characters";

import { foundationReunion } from "../src/foundation-scenes";
const send = (s: State, intent: Intent) =>
  dispatch(s, { ...intent, id: `risk-${s.seen.length}` });
const choose = (s: State, option: string) =>
  ({ type: "choose", instanceId: s.pending!.id, option }) as const;
function waiting(month = 24) {
  const s = createGame("旧路新行", "sword", 42, "perceptive");
  s.month = month;
  s.age += month;
  s.qi = 180;
  s.sense = 8;
  s.story.stage = "waiting";
  s.story.luchi = "companion";
  s.memories.letter = s.memories.visit = true;
  return s;
}

it("只替陆迟收信不听身世，坐下续茶或追问进山才听到寻亲的打算", () => {
  const s = waiting(12);
  s.memories.letter = s.memories.visit = false;
  s.wisdom = 8;
  s.pending = { id: "1:12:letter", kind: "letter" };
  const reply = (option: string) => {
    const intent = choose(s, option);
    const next = send(s, intent);
    expect(next.memories.confided).toBe(option !== "leave");
    return actionReceipt(s, next, intent)?.person?.response;
  };
  expect(reply("leave")).not.toMatch(/雾岭|我爹/);
  expect(reply("listen")).toContain("我爹进山");
  expect(reply("read")).toContain("雾岭找我爹");
  s.realm = 1;
  expect(reply("read")).toContain("你走在我前头");
});
function crossing(solo = false) {
  const s = waiting(36);
  s.story.stage = "crossing";
  if (solo) {
    s.story.choice = "missed";
    s.story.luchi = "distant";
  }
  s.pending = { id: "1:36:crossing", kind: "crossing" };
  return s;
}
it("渡口辞行、阵前退回和误期分开，独自取丹不托付寻亲", () => {
  const s = waiting(36);
  s.pending = { id: "1:36:departure", kind: "departure" };
  const stay = choose(s, "stay");
  const left = send(s, stay);
  expect(actionReceipt(s, left, stay)?.title).toContain("渡口辞行");
  const atGate = send(s, choose(s, "go"));
  const withdraw = choose(atGate, "withdraw");
  const retreat = send(atGate, withdraw);
  expect(actionReceipt(atGate, retreat, withdraw)?.title).toContain("阵前分别");
  expect(retreat.log[0].text).toContain("退出石阵");
  expect(retreat.log[0].text).not.toContain("渡口");
  const back = send(retreat, {type:"revisitRelic"});
  const atCase = send(back, choose(back, "sense"));
  const solo = send(atCase, choose(atCase, "self"));
  expect(solo.story.luchi).toBe("distant");
  expect(luchiView(solo).history).toContain("独自取回");
  expect(luchiView(solo).history).not.toContain("托你");
});
it.each([0, 1, 4] as const)("信任 %i 过阵后预告赠丹所达信任，与分丹结果一致", trust => {
  const s = crossing();
  s.story.trust = trust;
  const gate = send(s, choose(s, "sense"));
  const after = send(gate, choose(gate, "gift"));
  const hint = eventView(gate)!.options.find(o => o.id === "gift")!.hint;
  expect(hint).toContain("赠丹后信任 " + after.story.trust);
  expect(hint).toContain(trust === 0 ? "+10%" : "+15%");
});
it("赴约前显示实际修为门槛和退出后果，筑基不套用炼气门槛", () => {
  const s = waiting(36);
  s.qi = 166;
  s.pending = { id: "1:36:departure", kind: "departure" };
  const hint = eventView(s)!.options.find(o => o.id === "go")!.hint;
  expect(hint).toContain("修为 180（当前 166）");
  expect(hint).toContain("退出会失去护法机会");
  s.realm = 1;
  expect(eventView(s)!.options.find(o => o.id === "go")!.hint).not.toContain("修为 180");
});
describe("passage scenes preserve actual preparation and companion presence", () => {
  it.each([
    "sense",
    "decipher",
    "medicine",
    "blade",
    "endure",
    "memory",
    "protect",
  ])("%s is a single settled passage, followed by allocation", (option) => {
    const s = crossing();
    if (option === "endure") {
      s.aptitude = "sturdy";
      s.root = 8;
    }
    if (option === "decipher") {
      s.aptitude = "insightful";
      s.wisdom = 8;
    }
    s.study = 2;
    s.herbs = 4;
    s.mastery = 4;
    if (option === "memory") {
      s.inherited = "bond";
      s.unlocked = ["bond"];
    }
    if (option === "protect") s.realm = 1;
    const intent = choose(s, option),
      cmd = { ...intent, id: "pass-once" };
    const n = dispatch(s, cmd),
      saved = structuredClone(n);
    const receipt = actionReceipt(s, n, intent)!;
    expect(receipt.process?.beats).toHaveLength(3);
    expect(receipt.next).toContain("丹匣已开");
    const sealed = structuredClone(n);
    sealed.qiJourney.cultivation.relic = false;
    expect(actionReceipt(s, sealed, intent)?.next).toContain("丹匣还封着");
    expect(n.pending?.kind).toBe("relic");
    expect(n.pills).toBe(0);
    expect(n.herbs).toBe(option === "medicine" ? 0 : 4);
    expect(n.injury).toBe(["blade", "endure"].includes(option) ? 1 : 0);
    expect(dispatch(n, cmd)).toBe(n);
    expect(dispatch(s, cmd)).toEqual(n);
    expect(n).toEqual(saved);
    expect(validState(n)).toBe(true);
  });
  it("never invents the absent friend in solo passage, reward or withdrawal receipts", () => {
    const s = crossing(true);
    for (const option of ["sense", "withdraw"]) {
      const intent = choose(s, option),
        n = send(s, intent);
      expect(actionReceipt(s, n, intent)?.person).toBeUndefined();
      if (option === "sense") {
        const take = choose(n, "self"),
          won = send(n, take);
        expect(actionReceipt(n, won, take)?.person).toBeUndefined();
        expect(won.story.luchi).toBe("distant");
      }
    }
  });
});
it.each([0, 1])("赠丹回执只说一次护法承诺，按随身余丹 %i 决定是否提示补炼", pills => {
  const s = crossing();
  s.pills = pills;
  const atCase = send(s, choose(s, "sense"));
  const gift = choose(atCase, "gift");
  const receipt = actionReceipt(atCase, send(atCase, gift), gift)!;
  expect(receipt.person?.response).toContain("洞口");
  expect(receipt.notes.join("")).not.toContain("陆迟接过丹药");
  expect(receipt.next.includes("补炼")).toBe(!pills);
  if (pills) expect(receipt.notes.join("")).toContain("原有的 1 枚");
});

it("successful gift breakthrough acknowledges mutual growth, without inventing a reunion for other branches", () => {
  let s = crossing();
  s.qi = 360;
  s.qiJourney.gates = 2;
  s = send(s, choose(s, "sense"));
  s = send(s, choose(s, "gift"));
  s.herbs = 6;
  s.stones = 50;s.study=4;s.sense=8;s.foundation=12;s.qiJourney.cultivation.roots=1;
  s = send(s, { type: "prepare", kind: "refine" });
  for(let i=0;s.qiJourney.cultivation.work&&i<20;i++)s=send(s,qiCultivationStep(s)!);
  s.seed = 1;
  const intent = { type: "break", pill: true } as const,
    n = send(s, intent);
  expect(n.realm).toBe(1);
  expect(actionReceipt(s, n, intent)?.person?.response).toContain("当年那枚丹");
  expect(luchiView(n).whereabouts).not.toContain("洞府外");
  expect(
    foundationReunion({ ...n, story: { ...n.story, choice: "self" } }),
  ).toBeNull();
  expect(foundationReunion({ ...n, realm: 0 })).toBeNull();
  n.journey.maps.sea = 3;
  expect(luchiView(n).quote).toContain("这封信");
});

it.each([
  ["herbs", "medicine", "一包旧药"],
  ["heal", "endure", "背后那只手"],
  ["lesson", "decipher", "炉边的半句"],
] as const)("雪夜选 %s 后赴约合力，破阵报价、演出、结算和独行各守各的成本", (support, route, title) => {
  const s = crossing();
  s.memories.support = support;
  s.herbs = 3;
  s.root = s.wisdom = 8;
  s.study = 1;
  const option = choose(s, route);
  const path = (state: State) => eventView(state)!.options.find(o => o.id === route)!;
  expect(path(s).disabled).toBeFalsy();
  expect(path(s).label).toContain("陆迟");
  const n = send(s, option);
  expect(n.pending?.kind).toBe("relic");
  expect(n.injury).toBe(s.injury);
  expect(n.herbs).toBe(route === "medicine" ? 0 : 3);
  expect(n.seed).toBe(s.seed);
  expect(n.month).toBe(s.month);
  expect(n).toEqual(send(s, option));
  expect(actionReceipt(s, n, option)?.process?.title).toBe(title);
  expect(send(n, option)).toBe(n);
  const alone = structuredClone(s);
  alone.story.choice = "missed";
  alone.story.luchi = "distant";
  expect(path(alone).label).not.toContain("陆迟");
  if (route === "endure") expect(send(alone, option).injury).toBe(1);
  else expect(send(alone, option)).toBe(alone);
  s.qi = 179;
  expect(send(s, option)).toBe(s);
});
