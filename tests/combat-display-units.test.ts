import { expect, it } from "vitest";
import foundationSave from "../docs/playtest-20261113/normal-save-month199.json";
import goldenSave from "../docs/tideblade-continuation-20261113/normal-save-month2976.json";
import { migrateSave } from "../src/core";
import { combatText } from "../src/combat/format";
import { combatStyle } from "../src/combat/style";
import { combatUnit } from "../src/combat/scale";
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
