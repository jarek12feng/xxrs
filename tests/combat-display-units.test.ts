import { techniqueHint } from "../src/techniques/catalog";
import { turnPreview } from "../src/social";
import { dispatch } from "../src/core";
import { readiness } from "../src/combat/game";
import { expect, it } from "vitest";
import foundationSave from "../docs/playtest-20261113/normal-save-month199.json";
import goldenSave from "../docs/tideblade-continuation-20261113/normal-save-month2976.json";
import { migrateSave } from "../src/core";
import { combatText } from "../src/combat/format";
import { combatStyle } from "../src/combat/style";
import { combatUnit } from "../src/combat/scale";
import { practiceComparison } from "../src/scene2d/practice-comparison";
import { moveHint } from "../src/expedition/combat";
import { snowFieldNotes } from "../src/foundation-journey/snow-encounter";
import {
  aftermathScene,
  aftermathScenes,
} from "../src/foundation-journey/aftermath";
import { advancePlot } from "../src/foundation-journey/plot";
import { applyGrowth } from "../src/foundation-journey/growth";
import { artifactUsageText } from "../src/artifact-growth/rules";
import { reforgeEffect } from "../src/item-growth/rules";
import { inheritedFieldcraft } from "../src/foundation-journey/fieldcraft";
import { snowPayoffView } from "../src/estate-life/snow-payoff";
import ThunderPreparation from "../src/nascent-soul/ThunderPreparation.vue";
import { renderToString } from "vue/server-renderer";
import { createSSRApp } from "vue";

const foundation = () => migrateSave(structuredClone(foundationSave));
const golden = () => migrateSave(structuredClone(goldenSave));

it("combatText keeps base-unit copy untouched and scales signed bonuses only", () => {
  const text = "反击伤害 +8、承伤 −2；阵核额外伤害改为 +7。";
  expect(combatText(text, 1)).toBe(text);
  expect(combatText(text, 10)).toBe(
    "反击伤害 +80、承伤 −20；阵核额外伤害改为 +70。",
  );
  // Percentages and unsigned costs are not settlement units.
  expect(combatText("把握 +8%，灵石 12", 100)).toBe("把握 +8%，灵石 12");
  expect(combatText("守势承受 -2", 10)).toBe("守势承受 -20");
  expect(() => combatText("伤害 +1", 0)).toThrow(RangeError);
});

it("equipped style copy quotes the settled damage in every realm", () => {
  const base = foundation();
  expect(base.journey.main).toBe("blade");
  expect(combatStyle(base).description).toContain("伤害 +80");
  expect(combatStyle(base).description).toContain("承伤 +20");
  const late = golden();
  expect(late.realm).toBe(2);
  expect(combatStyle(late).description).toContain("伤害 +800");
  expect(combatStyle(late).description).toContain("承伤 +200");
  // A legacy battle keeps unit 1 so its already-settled battle terms stay honest.
  const legacy = foundation();
  legacy.expedition.duel = {
    hp: 40,
    enemy: 30,
    turn: 0,
    combatScale: 1,
    enemyScale: 1,
    maxHp: 40,
    maxEnemy: 30,
  };
  expect(combatStyle(legacy).description).toBe(
    "反击额外伤害 +8；若敌人未倒，本回合承伤 +2。可冒险抢攻，但无法替代所有防御。",
  );
});

it("expedition move hints match the scaled exchange preview behind them", () => {
  const s = foundation();
  expect(s.expedition.duel).toBeFalsy();
  expect(moveHint(s, "strike")).toBe("抢攻：伤害 +80；未击倒时承伤 +20");
  expect(moveHint(golden(), "strike")).toBe("抢攻：伤害 +800；未击倒时承伤 +200");
});

it("foundation teaching, snow practice and aftermath receipts use realm units", () => {
  const s = foundation();
  advancePlot(s, { kind: "inherit", technique: "blade" });
  expect(s.foundationJourney.last).toContain("额外伤害 +40");
  expect(s.foundationJourney.last).toContain("承伤 −20");

  const snow = foundation();
  snow.foundationJourney.aftermath.snow = true;
  snow.foundationJourney.sides.snow.outcome = "public";
  expect(snowFieldNotes(snow).connection).toBe(
    "已亲习旧门辨痕：换入辨影时分清新旧蹄印，伤害+30、承伤−20。",
  );
  expect(aftermathScene(snow, "snow").result).toContain("伤害+30、承伤−20");

  const estate = foundation();
  estate.foundationJourney.sides.estate.outcome = "heir";
  expect(estate.foundationJourney.aftermath.snow).toBe(false);
  // Resource receipts are not combat units and must stay at their original value.
  expect(aftermathScene(estate, "estate")).toEqual(
    aftermathScenes.estate.heir,
  );
});

it("route choices, reforge effects and artifact usage quotes scale together", () => {
  const s = foundation();
  const q = s.foundationJourney;
  q.location = "snow";
  q.ferry = 4;
  q.cultivation = 200;
  q.growth.routes.snow.prepared = true;
  expect(
    applyGrowth(s, { kind: "routeChoose", route: "snow", choice: "careful" }),
  ).toBe(true);
  expect(q.last).toContain("交锋承伤 −20");

  expect(combatUnit(1)).toBe(10);
  expect(combatText(reforgeEffect.sword, 100)).toBe(
    "反击伤害+300，正确辨影伤害+100；装配后生效，保留原器纹。",
  );
  const usage = artifactUsageText(100);
  expect(usage).toContain("基础伤害+300");
  expect(usage).toContain("反击伤害+1000、承伤+200");
  expect(usage).toContain("守势承伤−300");
  expect(usage).toContain("辨影承伤−300");
  expect(artifactUsageText(1)).toContain("基础伤害+3");
});

it("inherited qi routes and snow payoff project realm units", () => {
  const s = foundation();
  s.qiJourney.preparations = [
    { medicine: 3, sect: 3, wander: 3 },
    { medicine: 0, sect: 0, wander: 0 },
    { medicine: 0, sect: 0, wander: 0 },
  ];
  const lines = inheritedFieldcraft(s);
  expect(lines[0]).toContain("气势上限 +60");
  expect(lines[1]).toContain("基础护甲 +10");
  expect(lines[2]).toContain("基础伤害 +10");

  s.foundationJourney.growth.routes.snow.processed = true;
  expect(snowPayoffView(s).milestone!.text).toContain("承伤−30");
});

it("thunder preparation quotes the equipment terms shown in the tribulation", async () => {
  const html = await renderToString(
    createSSRApp(ThunderPreparation, { game: golden(), busy: false }),
  );
  expect(html).toContain("额外伤害1000、承伤增加200");
  expect(html).toContain("削雷再增3000");
  expect(html).toContain("额外减伤300");
});

it.each([[foundation, 70], [golden, 700]] as const)("quotes the equipped spring healing cap and herb cost", (save, cap) => {
  const s = save();
  s.journey.main = "spring";
  s.herbs = 2;
  expect(practiceComparison(s, "guard").actual).toMatchObject({ healing: cap, herbs: 1 });
  for (const hint of [combatStyle(s).description, moveHint(s, "guard")]) {
    expect(hint).toContain(`恢复最多 ${cap} 气势`);
    expect(hint).toContain("灵草 1");
  }
});

it("quotes only combat terms in the technique catalog and uses actual ward armor", () => {
  const s = golden();
  expect(techniqueHint(s, "spring")).toContain("灵草 1 恢复最多 700 气势");
  expect(techniqueHint(s, "blade")).toContain("额外 +4 修为；回合交锋反击伤害 +800");
  expect(techniqueHint(s, "guard")).toContain("护体 +200，每阶研修再 +100");
  expect(techniqueHint(s, "lantern")).toContain("雾海识阵把握 +8，每阶研修再 +2");
  expect(techniqueHint(s, "lantern")).toContain("辨影伤害 +300");
  s.outerSea.method = "none";
  s.conclave.method = "none";
  const armor = readiness(s).armor;
  s.outerSea.method = "clear";
  expect(readiness(s).armor - armor).toBe(400);
  expect(combatStyle(s).description).toContain("护体 +400");
  s.conclave.method = "still";
  expect(readiness(s).armor - armor).toBe(600);
  expect(combatStyle(s).description).toContain("护体 +600");
});

it("settles the trial board's fixed spring cap and free herb-support recovery in Golden Core", () => {
  const s = golden();
  s.journey.main = "spring";
  s.journey.support = null;
  s.herbs = 3;
  s.social.arena.duel = { opponent: 1, turn: 0, hp: 20, maxHp: 40, enemyHp: 30, log: [] };
  const guard = {type: "arenaTurn", stance: "endure", id: "fixed-unit-guard"} as const;
  expect(turnPreview(s, "endure")).toMatchObject({ heal: 6, herbs: 1 });
  const after = dispatch(s, guard);
  expect(after.social.arena.duel?.log.at(-1)).toContain("调息 +6、灵草 −1");
  expect(after.herbs).toBe(2);
  s.journey.support = "herb";
  expect(turnPreview(s, "endure")).toMatchObject({ heal: 7, herbs: 1 });
  s.herbs = 0;
  expect(turnPreview(s, "endure")).toMatchObject({ heal: 1, herbs: 0 });
});
