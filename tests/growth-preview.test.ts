import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import {
  dispatch,
  breakthroughDetails,
  breakthroughSuccess,
  type State,
} from "../src/core";
import { growthPreview } from "../src/growth-preview";
import { growthComparison, growthPower } from "../src/growth-feedback";
import { actionReceipt } from "../src/action-feedback";
function ready() {
  const s = createGame("对照", "wood", 42);
  s.stones = 100;
  s.herbs = 20;
  s.study = 4;
  s.journey.known = ["spring", "blade", "herb", "guard"];
  s.journey.main = "spring";
  s.journey.support = "herb";
  s.journey.relics.sword = 1;
  s.journey.relics.vial = 1;
  s.journey.equipped = "vial";
  return s;
}
it("通达前后对照一致，追风连剑能截退势才提示，已带剑不重复领功", () => {
  const s = ready();
  s.realm = 1;
  s.journey.main = "blade";
  s.growth.training.blade = 1;
  const intent = { type:"trainTechnique", technique:"blade" } as const;
  const n = dispatch(s,{ ...intent, id:"master" });
  const sample = growthPreview(s,{kind:"training", id:"blade"}).sample;
  expect(sample?.tactic).toContain("追风连剑");
  expect(sample?.gained).toEqual([]);
  expect(sample).toEqual(actionReceipt(s,n,intent)?.combatGrowth);
  s.journey.equipped = "sword";
  expect(growthPreview(s,{kind:"training", id:"blade"}).sample?.tactic).toBeUndefined();
});
it("研修与精炼耗尽灵草后，按剩余库存试招，术前术后沿用相同条件", () => {
  const s = ready();
  s.realm = 1;
  s.stones = 1000;
  s.herbs = 2;
  const training = {type:"trainTechnique", technique:"spring"} as const;
  const n = dispatch(s,{...training,id:"train"});
  expect(n.herbs).toBe(0);
  const sample = growthPreview(s,{kind:"training", id:"spring"}).sample;
  expect(sample?.move).toBe("守势化劲");
  expect(sample?.tactic).toContain("无草");
  expect(sample).toEqual(actionReceipt(s,n,training)?.combatGrowth);
  s.herbs = 4;
  const refine = {type:"workshop", order:{product:"vial",method:"craft"}} as const;
  const forged = dispatch(s,{...refine,id:"refine"});
  expect(forged.herbs).toBe(0);
  const trial = growthPreview(s,{kind:"refine",id:"vial"}).sample;
  expect(trial?.move).toBe("守势化劲");
  expect(trial?.tactic).toContain("无草");
  expect(trial).toEqual(actionReceipt(s,forged,refine)?.combatGrowth);
});
it("equipment preview equals public settlement and preserves every input including RNG", () => {
  for (const realm of [0, 1] as const) {
    const s = ready();
    s.realm = realm;
    s.foundationJourney.cultivation = realm ? 400 : 0;
    const saved = structuredClone(s);
    const preview = growthPreview(s, { kind: "relic", id: "sword" });
    expect(s).toEqual(saved);
    const after = dispatch(s, {
      id: "equip",
      type: "equipRelic",
      relic: "sword",
    });
    expect(after).not.toBe(s);
    expect(preview.lines).toEqual(growthComparison(s, after));
    expect(preview.lines.join()).toContain("+2");
    expect(preview.lines.join()).toContain("−1".replace("−", "-"));
    expect(after.seed).toBe(s.seed);
  }
});
it("training an inactive technique explicitly previews training then equipping", () => {
  const s = ready();
  const saved = structuredClone(s);
  const preview = growthPreview(s, { kind: "training", id: "blade" });
  expect(preview.note).toContain("尚未装配");
  const trained = dispatch(s, {
    id: "train",
    type: "trainTechnique",
    technique: "blade",
  });
  expect(growthPower(trained)).toEqual(growthPower(s));
  const equipped = dispatch(trained, {
    id: "equip",
    type: "equip",
    technique: "blade",
  });
  expect(preview.lines).toEqual(growthComparison(s, equipped));
  expect(preview.lines.join()).toContain("承伤 +2");
  expect(s).toEqual(saved);
});
it("healing honors the HP floor, chance cap and actual medicine settlement", () => {
  for (const injury of [1, 2, 6]) {
    const s = ready();
    s.injury = injury;
    s.growth.medicines.healing = 1;
    const preview = growthPreview(s, { kind: "healing" });
    const after = dispatch(s, {
      id: "heal",
      type: "consume",
      medicine: "healing",
    });
    expect(preview.lines).toEqual(growthComparison(s, after));
    expect(after.injury).toBe(Math.max(0, injury - 2));
    expect(
      actionReceipt(s, after, { type: "consume", medicine: "healing" })?.notes,
    ).toEqual(expect.arrayContaining(preview.lines));
  }
  const s = ready();
  s.foundation = 24;
  s.mastery = 12;
  s.story.luchi = "foundation";
  s.story.trust = 4;
  s.injury = 1;
  expect(breakthroughDetails(s, true).chance).toBe(95);
  expect(growthPreview(s, { kind: "healing" }).lines.join()).not.toContain(
    "突破把握",
  );
});
it("foundation power includes cultivation tiers; injury does not invent damage penalties", () => {
  const s = ready();
  s.realm = 1;
  s.foundationJourney.cultivation = 400;
  const hurt = { ...s, injury: 2 };
  expect(growthPower(hurt).hp).toBe(growthPower(s).hp - 100);
  const lines = growthComparison(s, hurt).join();
  expect(lines).toContain("初始气势");
  expect(lines).not.toContain("伤害");
  expect(lines).not.toContain("突破把握");
});
it("breakthrough projection shares success values without restoring lost lifespan", () => {
  const s = ready();
  s.limit -= 12;
  const next: State = { ...s, ...breakthroughSuccess(s) };
  expect(next.limit).toBe(s.limit + 1200);
  expect(growthPreview(s, { kind: "break" }).lines).toEqual(
    growthComparison(s, next),
  );
  expect(growthPreview(s, { kind: "break" }).note).toContain("199 年");
  expect(growthComparison(s, next).join()).not.toContain("吐纳");
});
it("acquired equipment and techniques do not masquerade as already equipped", () => {
  const s = ready();
  s.journey.known = [];
  s.journey.main = null;
  const learned = dispatch(s, {
    id: "learn",
    type: "learn",
    technique: "blade",
  });
  expect(
    actionReceipt(s, learned, {
      type: "learn",
      technique: "blade",
    })?.notes.join(),
  ).toContain("尚未装配");
  expect(learned.journey.main).toBeNull();
});
it("workshop previews include refinement and conditional engraving tradeoffs", () => {
  const s = ready();
  s.realm = 1;
  s.workshop.iron = 3;
  s.stones=1000; s.materials={foundation:30,golden:0,nascent:0};
  const saved = structuredClone(s);
  const preview = growthPreview(s, { kind: "refine", id: "vial" });
  const after = dispatch(s, {
    type: "workshop",
    id: "refine",
    order: { product: "vial", method: "craft" },
  });
  expect(after.journey.relics.vial).toBe(2);
  // Isolate the equipment effect from the month spent crafting.
  expect(preview.lines).toEqual(
    growthComparison(s, {
      ...after,
      age: s.age,
      month: s.month,
      cultivationRemainder: s.cultivationRemainder,
    }),
  );
  const temper = growthPreview(s, {
    kind: "temper",
    id: "vial",
    temper: "shell",
  });
  expect(temper.lines.join()).toContain("守势减轻承伤，伤害也略降；其他招式不变");
  expect(s).toEqual(saved);
});
it("fractional foundation training gains remain visible before a full point accrues", () => {
  const s = ready();
  s.realm = 1;
  s.growth.training.spring = 1;
  const preview = growthPreview(s, { kind: "training", id: "spring" });
  expect(preview.lines.join()).toContain("零头累计");
  expect(preview.lines.join()).toContain("+0.1");
});

it('golden receipts and previews match the power used by golden battles', async () => {
  const { foundationPower } = await import('../src/foundation-journey/combat');
  const before = ready();before.realm=2;before.foundationJourney.cultivation=600;
  const after = structuredClone(before);after.conclave.stage=1;
  expect(growthPower(before)).toEqual(foundationPower(before));
  expect(growthPower(after)).toEqual(foundationPower(after));
  const result=actionReceipt(before,after,{type:'conclave',action:{kind:'mid'}})!;
  const hp=result.advancement!.stats.find(stat=>stat.label==='交锋初始气势')!;
  expect(result.notes).toContain(`下场交锋初始气势：${hp.before} → ${hp.after}（+${hp.after-hp.before}）`);
});

it('金丹成长面板保留筑基历练加成，与会谷实际开战基础一致', async () => {
  const { outerSeaCheckpoint } = await import('../tools/outer-sea-checkpoint');
  const { foundationPower } = await import('../src/foundation-journey/combat');
  const s = outerSeaCheckpoint();
  expect(s.foundationJourney.cultivation).toBeGreaterThan(0);
  expect(growthPower(s)).toEqual(foundationPower(s));
  const promoted = structuredClone(s);
  promoted.conclave.stage = 1;
  expect(growthPower(promoted)).toEqual(foundationPower(promoted));
});
