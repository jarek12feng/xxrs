import {qiCultivationStep} from '../tools/qi-cultivation-policy';
import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { describe, expect, it } from "vitest";
import {
  dispatch,
  eventView,
  validState,
  migrateSave,
  type State,
  type Intent,
} from "../src/core";
import { foundationPassages } from "../src/foundation";
import { foundationPreparation } from "../src/foundation-preparation";
import { actionReceipt } from "../src/action-feedback";
import { luchiView } from "../src/characters";
import { exchangePreview, moveHint } from "../src/expedition/combat";
import { readiness } from "../src/combat/game";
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
it.each([36, 120])("渡口再逢与闭关期限都按本档第 %i 月显示", deadline => {
  const s = waiting(25);
  s.story.deadline = deadline;
  expect(foundationPreparation(s).timing).toContain(`第 ${deadline} 月或更晚出关会失约`);
  s.adventure.step = "done";
  s.pending = { id: "1:25:meeting", kind: "meeting" };
  const event = eventView(s)!;
  expect(event.body).toContain(`第 ${deadline} 月`);
  expect(event.options.every(o => o.hint.includes(`第 ${deadline} 月赴约`))).toBe(true);
  expect(luchiView(s).scene).toBe("/art/initiation/herb-ferry-arrival.webp");
});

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
it("uses the same choices in preparation and passage, with qi and resource gates intact", () => {
  for (const qi of [179, 180])
    for (const sense of [7, 8]) {
      const s = crossing();
      s.qi = qi;
      s.sense = sense;
      const snapshot = structuredClone(s);
      expect(eventView(s)!.options.filter((o) => o.id !== "withdraw")).toEqual(
        foundationPassages(s),
      );
      const cmd = choose(s, "sense");
      const n = send(s, cmd);
      if (qi < 180 || sense < 8) expect(n).toBe(s);
      else expect(n.pending?.kind).toBe("relic");
      foundationPreparation(s);
      expect(s).toEqual(snapshot);
    }
});
it("batch preparation stops at letters instead of consuming all requested months", () => {
  const s = waiting(10);
  s.memories.letter = false;
  s.memories.visit = false;
  const next = foundationPreparation(s).next!;
  expect(next.intent).toMatchObject({
    type: "advance",
    activity: "work",
    months: 12,
  });
  const n = send(s, next.intent);
  expect(n.month).toBe(12);
  expect(n.pending?.kind).toBe("letter");
  expect(n.stones - s.stones).toBe(10);
  expect(n.seed).toBe(s.seed);
  expect(validState(n)).toBe(true);
});
it("waiting advances only to the appointment and never chooses or misses it", () => {
  const s = waiting(34);
  const next = foundationPreparation(s).next!;
  const n = send(s, next.intent);
  expect(n.month).toBe(36);
  expect(n.pending?.kind).toBe("departure");
  expect(n.story.choice).toBe("none");
  expect(n.story.trust).toBe(s.story.trust);
  expect(send(s, next.intent)).toEqual(n);
  expect(migrateSave(n)).toEqual(n);
});
it("does not offer idle waiting until one route is ready, or invent a way to raise aptitude", () => {
  const s = waiting();
  s.sense = 3;
  s.root = 4;
  s.wisdom = 4;
  s.herbs = 0;
  s.mastery = 0;
  const p = foundationPreparation(s);
  expect(p.ready).toBe(false);
  expect(p.next).toBeNull();
  expect(p.routes.find((r) => r.id === "endure")?.preparation).toBeNull();
  expect(p.routes.find((r) => r.id === "decipher")?.preparation).toBeNull();
  const command = p.routes.find((r) => r.id === "sense")!.preparation!;
  expect(send(s, command.intent).sense).toBe(4);
});
it("qi preparation is bounded, and offers no actions during pending or ended lives", () => {
  const s = waiting();
  s.qi = 0;
  expect(foundationPreparation(s).next!.intent).toMatchObject({
    type: "advance",
    activity: "cultivate",
  });
  for (const n of [
    crossing(),
    { ...s, status: "dead" as const },
    { ...s, status: "complete" as const },
  ]) {
    const p = foundationPreparation(n);
    expect(p.next).toBeNull();
    expect(
      p.routes
        .filter((r) => r.preparation)
        .every((r) => r.preparation!.disabled),
    ).toBe(true);
  }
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
it("first battle hints are actual per-move results with no additional rolls", () => {
  const s = waiting();
  s.expedition.accepted = true;
  s.expedition.duel = { hp: readiness(s).hp, enemy: 34, turn: 0 };
  for (const main of ["spring", "blade", "breath"] as const) {
    s.journey.main = main;
    s.herbs = 4;
    const snapshot = structuredClone(s);
    for (const move of ["guard", "strike", "discern"] as const) {
      const p = exchangePreview(s, move)!;
      expect(moveHint(s, move)).toContain(
        `伤敌 ${p.damage} / 承伤 ${p.incoming}`,
      );
    }
    expect(s).toEqual(snapshot);
  }
});

it("preparation shortcuts stop at the two remaining retreat windows without auto-spending", () => {
  for (const [month, stop] of [
    [20, 23],
    [24, 29],
    [30, 36],
  ]) {
    const s = waiting(month);
    const p = foundationPreparation(s);
    const n = send(s, p.next!.intent);
    expect(n.month).toBe(stop);
    expect(n.foundation).toBe(s.foundation);
    expect(n.mastery).toBe(s.mastery);
    expect(n.stones - s.stones).toBe((stop! - month!) * 5);
    expect(p.optional.some((x) => x.intent.type === "prepare")).toBe(true);
    // Generic batch retains its existing behavior; only the shortcut is bounded.
    const generic = send(s, { type: "advance", activity: "work", months: 12 });
    expect(generic.month).toBe(Math.min(month! + 12, 36));
  }
});
it("optional cultivation preserves the preparation window and projection never mutates state", () => {
  const s = waiting(20),
    before = structuredClone(s);
  const p = foundationPreparation(s);
  const cultivate = p.optional.find(
    (x) => x.intent.type === "advance" && x.intent.activity === "cultivate",
  )!;
  expect(send(s, cultivate.intent).month).toBe(23);
  expect(s).toEqual(before);
  expect(p.timing).toContain("第 36 月或更晚出关会失约");
});

it("timing and capped preparation gains reflect the actual stage and inventory", async () => {
  const { preparationValues } = await import("../src/cultivation-feedback");
  for (const qi of [350, 360]) {
    const s = waiting(30);
    s.qi = qi;
    s.foundation = 22;
    expect(foundationPreparation(s).timing).toContain(
      `根基 +2、修为 +${360 - qi}`,
    );
    expect(
      preparationValues(s, true).find((x) => x.key === "retreat")!.cost,
    ).toContain(`根基 +2、修为 +${360 - qi}`);
  }
  const s = waiting();
  s.story.choice = "missed";
  s.story.stage = "resolved";
  expect(foundationPreparation(s).timing).toContain("探府前");
  s.story.choice = "self";
  expect(foundationPreparation(s).timing).toContain("取丹后");
  const fresh = createGame("未相识", "wood");
  expect(foundationPreparation(fresh).timing).toContain("探府前");
});
it("training projection includes injury penalty and equipped guard protection", () => {
  const s = waiting();
  s.mastery = 3;
  s.journey.known = ["blade"];
  expect(foundationPreparation(s).trainingHint).toContain(
    "伤势 +1；当前把握净变化 -4",
  );
  const n = send(s, { type: "advance", activity: "train", months: 1 });
  expect(n.injury).toBe(1);
  s.journey.support = "guard";
  expect(foundationPreparation(s).trainingHint).toContain(
    "伤势 +0；当前把握净变化 1",
  );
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
