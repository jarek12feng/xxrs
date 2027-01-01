import { expect, it } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, type State } from "../src/core";
import { dailyAction } from "../src/presentation/volume-practice";
import { volumeFight, volumeResult } from "../src/presentation/volume-result";
import { minorAdvancement } from "../src/presentation/advancement";
import { cultivationStageIndex } from "../src/progression/cultivation";

function checkChanges(before: State, after: State, action: string) {
  const v = after.qiJourney.volume!;
  if (before.month !== after.month || before.herbs !== after.herbs ||
      before.stones !== after.stones || before.pills !== after.pills ||
      before.injury !== after.injury || before.high?.power !== after.high?.power ||
      before.goldenCore.pills !== after.goldenCore.pills ||
      before.nascentSoul.pills !== after.nascentSoul.pills ||
      before.nascentSoul.marrow !== after.nascentSoul.marrow)
    expect(v.last || v.feedback, action).toBeTruthy();
}

it("炼气末招、连战换敌都能看到上场的战果，途中资源变化有反馈", () => {
  let chained = 0;
  play("blade", 7142, "give", undefined, (before, command, after) => {
    if (command.type !== "volume") return;
    const { action } = command;
    checkChanges(before, after, action);
    if (!volumeFight(before)) return;
    const old = before.qiJourney.volume!, v = after.qiJourney.volume!;
    const result = volumeResult({before, action, image:"石台", title:"交锋"}, after, "下一幕");
    if (volumeFight(after) && old.foe === v.foe) {
      expect(result).toBeUndefined();
      return;
    }
    if (volumeFight(after)) chained++;
    expect(result?.kind).toBe(v.loss > old.loss ? "loss" : "win");
    expect(result?.body).toBeTruthy();
    expect(result?.gain).toBe(v.feedback);
  });
  expect(chained).toBeGreaterThan(0);
});

it("筑基至元婴的行功和晋升取实际结算值，战斗、重读、同一步不重复演出", () => {
  const seen = new Set<string>();
  const rises: string[] = [];
  const results = new Set<string>();
  function inspect(old: State, action: string) {
    const step = old.qiJourney.volume!.step;
    const game = dispatch(old, { type: "volume", id: "projection-" + step, step, action });
    checkChanges(old, game, action);
    const daily = dailyAction(old, game, action);
    const chosen = {before:old,action,image:"现场",title:"前一幕"};
    const result = volumeResult(chosen, game, "下一幕");
    expect(volumeResult(chosen, old, "原地")).toBeUndefined();
    if (volumeFight(old) && !volumeFight(game)) {
      expect(result?.image).toBe("现场");
      expect(result?.body).toBeTruthy();
      expect(result?.gain).toBe(game.qiJourney.volume!.feedback);
      const lost = old.high ? game.high!.losses > old.high.losses : game.second!.losses > old.second!.losses;
      expect(result?.kind).toBe(lost ? "loss" : "win");
      results.add(String(old.realm));
    }
    expect(dailyAction(game, game, action)).toBeUndefined();
    const change = minorAdvancement(old, game);
    if (change) {
      expect(daily).toBeUndefined();
      const value = game.high?.power ?? game.foundationJourney.cultivation;
      expect(change.moment.value).toBe(value);
      expect(change.stats.some(stat => stat.label === change.moment.label && stat.after === value)).toBe(true);
      rises.push(game.realm + "-" + cultivationStageIndex(game));
    }
    if (daily) {
      expect(result, action).toBeUndefined();
      expect(daily.timeline.startMonth + daily.timeline.months).toBe(game.month);
      expect(daily.timeline.months).toBeGreaterThan(0);
      expect(game.high?.duel || game.second?.duel).toBeFalsy();
      seen.add(game.realm + "-" + daily.activity);
    }
  }
  journey("spring", 3571, "give", inspect);
  run("blade", 81305, "friend", inspect);
  expect([...results]).toEqual(["1","2","3"]);
  expect(rises).toEqual(["1-1", "1-2", "1-3", "2-1", "2-2", "2-3", "3-1", "3-2", "3-3"]);
  for (const realm of [1, 2, 3]) {
    for (const kind of ["work", "cultivate", "rest"]) expect(seen.has(realm + "-" + kind)).toBe(true);
  }
  expect(seen.has("1-gather")).toBe(true);
  expect(seen.has("1-study")).toBe(true);
}, 30000);
