import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { dispatch, type Intent, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { itemGrowthCheckpoint } from "../tools/item-growth-checkpoint";
const send = (s: State, c: Intent) =>
  dispatch(s, { ...c, id: `feedback-${s.seen.length}` });

it("石匣铭文在当地读，明确封装器髓才显示收取回执", () => {
  const start = itemGrowthCheckpoint();
  const inspect = { type: "itemGrowth", action: { kind: "inspect" } } as const;
  const pack = { type: "itemGrowth", action: { kind: "collect", method: "pack" } } as const;
  const read = send(start, inspect);
  const packed = send(read, pack);
  expect(actionReceipt(start, read, inspect)?.sceneLocal).toBe(true);
  expect(packed.itemGrowth.packedOre).toBe(1);
  expect(actionReceipt(read, packed, pack)?.sceneLocal).toBe(false);
});
function met() {
  const initial = createGame("验丹", "wood", 42);
  initial.journey.known = ["herb"]; // Alchemy fixture has learned gathering.
  let s = send(initial, {
    type: "advance",
    activity: "gather",
    months: 3,
  });
  s.crafted = 1;s.qiJourney.cultivation.roots=1;s.study=4;s.sense=8;s.foundation=12; // Existing recipe retained from an earlier save.
  return send(s, {
    type: "choose",
    instanceId: s.pending!.id,
    option: "promise",
  });
}
it("reports actual alchemy gain, gross inputs and net stones without passive income", () => {
  const s = met(),
    c = { type: "prepare", kind: "refine" } as const;
  const n = send(s, c),
    r = actionReceipt(s, n, c)!;
  expect(r.title).toContain("主辅药已入炉");
  expect(r.cost).toContain("灵石 −8");
  expect(r.months).toBe(6);
  expect(r.changes).toContainEqual({
    label: "灵石",
    before: 12,
    after: 4,
    good: false,
  });
  expect(n.pills).toBe(0);
  expect(n.qiJourney.cultivation.work?.kind).toBe("alchemy");
  expect(r.notes.join()).not.toContain("约定同行");
});
it("does not announce a pill when lifespan ends during refining", () => {
  const s = met();
  s.age = s.limit - 1;
  const c = { type: "prepare", kind: "refine" } as const;
  const r = actionReceipt(s, send(s, c), c)!;
  expect(r.tone).toBe("warning");
  expect(r.title).toContain("寿元已尽");
  expect(r.changes.some((c) => c.label === "筑基丹")).toBe(false);
  expect(r.next).not.toContain("丹药已收入");
});
it("reports preparation caps instead of promising the nominal reward", () => {
  const s = met();
  s.foundation = 23;
  s.qi = 359;
  s.qiJourney.gates = 2;
  const c = { type: "prepare", kind: "retreat" } as const;
  const r = actionReceipt(s, send(s, c), c)!;
  expect(r.changes.find((c) => c.label === "根基")?.after).toBe(24);
  expect(r.changes.find((c) => c.label === "修为")?.after).toBe(360);
});
it("preserves pending story after alchemy and points to its continuation", () => {
  const s = met();
  s.month = 10;
  s.age = 202;
  const c = { type: "prepare", kind: "refine" } as const,
    n = send(s, c);
  expect(n.pending?.kind).toBe("letter");
  expect(actionReceipt(s, n, c)?.next).toContain("剧情");
});
it("displays true seeded breakthrough successes and failures without changing states", () => {
  const outcomes = new Set<string>();
  for (const seed of [1, 42, 15872, 123456, 987654321]) {
    const s = met();
    s.seed = seed;
    s.qi = 360;
  s.qiJourney.gates = 2;
    s.pills = 1;
    const c = { type: "break", pill: true } as const,
      n = send(s, c),
      copy = structuredClone(n);
    const r = actionReceipt(s, n, c)!;
    expect(r.title).toContain(n.realm ? "筑基已成" : "突破未成");
    expect(r.changes).toContainEqual({
      label: "筑基丹",
      before: 1,
      after: 0,
      good: false,
    });
    if (!n.realm) {
      expect(r.next).toContain("养伤");
      expect(r.notes.join()).not.toMatch(/下月吐纳修为|备齐筑基丹后的突破把握/);
    }
    outcomes.add(r.tone);
    expect(n).toEqual(copy);
    expect(actionReceipt(s, n, c)).toEqual(r);
  }
  expect(outcomes).toEqual(new Set(["success", "warning"]));
});
it("does not invent receipts for rejected commands", () => {
  const s = createGame("修士", "wood"),
    c = { type: "break", pill: false } as const;
  expect(actionReceipt(s, send(s, c), c)).toBeNull();
});
it("identifies failed first-chapter rescue even though its log kind is story", () => {
  let s = createGame("旅人", "wood");
  for (const action of ["inspect", "depart", "depart", "trail"] as const)
    s = send(s, { type: "adventure", action });
  const c = { type: "adventure", action: "challenge" } as const,
    n = send(s, c);
  expect(n.adventure.attempts).toBe(1);
  expect(actionReceipt(s, n, c)?.tone).toBe("warning");
});
it("labels queued alchemy correctly", () => {
  const s = send(met(), { type: "enqueue", action: "refine", repeat: 1 });
  const c = { type: "queueTick" } as const;
  expect(actionReceipt(s, send(s, c), c)?.title).toContain("主辅药已入炉");
});
it("handles a full log ring without recycling old entries", () => {
  const s = met();
  s.log = Array.from({ length: 180 }, (_, i) => ({
    month: 0,
    text: `旧事${i}`,
    kind: "story",
  }));
  const c = { type: "advance", activity: "gather", months: 3 } as const;
  const r = actionReceipt(s, send(s, c), c)!;
  expect(r.notes).toHaveLength(4);
  expect(r.notes.join()).not.toContain("旧事");
});

it('同一季节内的一月劳作不声称一年季节轮回', () => {
  const s = createGame('季节校验', 'wood', 42);
  s.month = 9;
  const intent = {type:'advance', activity:'work', months:1} as const;
  const after = {...s, month:10, age:s.age+1, stones:s.stones+5};
  const text = actionReceipt(s, after, intent)!.notes.join('');
  expect(text).toContain('仍是冬日');
  expect(text).toContain('实际过去1个月');
  expect(text).not.toContain('冬去冬来');
});

it("distinguishes a sword in the bag from its equipped damage and armor tradeoff", () => {
  const start = createGame("开炉", "wood", 42);
  start.stones = 80;
  start.journey.relics.vial = 1;
  start.journey.equipped = "vial";
  const buy = { type: "workshop", order: { product: "sword", method: "buy" } } as const;
  const bought = send(start, buy);
  expect(actionReceipt(start, bought, buy)?.notes[0]).toContain("仍由归元灵瓶出战");
  const equip = { type: "equipRelic", relic: "sword" } as const;
  const receipt = actionReceipt(bought, send(bought, equip), equip);
  expect(receipt?.title).toContain("听松灵剑");
  expect(receipt?.notes[0]).toMatch(/基础伤害 .+ → .+，基础减伤 .+ → /);
});

it("石角交涉放行时现场保留回应，不播交锋；闯阵仍按判定显示结果", async () => {
  const { explorationReviewCheckpoint } = await import('../docs/feedback-exploration-review-20261118/checkpoint');
  const valley = explorationReviewCheckpoint('valley');
  const route = send(valley, { type:'explore', place:'valley' });
  const peak = send(route, { type:'explore', place:'peak' });
  peak.journey.encounters.peak!.kind = 'guardian';
  peak.adventure.mist.garden = true;
  const parley = { type:'challenge', place:'peak', mode:'parley' } as const;
  const after = send(peak,parley);
  const receipt = actionReceipt(peak,after,parley)!;
  expect(receipt.ritual).toBeNull();
  expect(receipt.title).toBe('石角撤去瘴阵');
  expect(receipt.scene?.body).toContain('救过这片药圃');
  expect(after.month).toBe(peak.month+1);
  expect(after.herbs).toBe(peak.herbs);
  const fight = { ...parley,mode:'fight' } as const;
  expect(actionReceipt(peak,send(peak,fight),fight)?.ritual).toBe('challenge');
});
