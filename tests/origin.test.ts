import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State, type Intent } from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { origins, originPractice } from "../src/origin";
import { openingScene, rescuePreviewText } from "../src/scene2d/opening";
import { qiQuote } from "../src/qi-journey/rules";
import { growthQuote, applyGrowth } from "../src/foundation-journey/growth";
import { originFieldcraft } from "../src/foundation-journey/fieldcraft";
import { journeyOptions } from "../src/foundation-journey/view";

function play(game: State, intent: Intent) {
  return dispatch(game, { ...intent, id: "origin-" + game.seen.length });
}

function forest(path: State["path"], prepared: boolean) {
  let s = createGame("山行", path, 42, "perceptive", "male");
  for (let i = 0; i < 14 && s.adventure.step !== "forest"; i++) {
    if (s.adventure.step !== "apothecary") s = play(s, foundationStep(s));
    else {
      if (prepared) {
        s = play(s, { type: "adventure", action: "guide" });
        s = play(s, { type: "adventure", action: "prepare" });
      }
      s = play(s, { type: "adventure", action: "depart" });
    }
  }
  expect(s.adventure.step).toBe("forest");
  return s;
}

it.each(["wood", "sword"] as const)("%s 识路救人不扣月，保留已备归绳，允许另选首册", path => {
  const passage = { type: "adventure", action: "findPass" } as const;
  const guide = play(forest(path, true), passage);
  expect(guide.adventure).toMatchObject({ ready: true, method: "guide" });
  const s = forest(path, false);
  const prints = openingScene(s.adventure, s.path).objects.find(o => o.id === "prints");
  expect(prints?.options[0]?.shortLabel).toBe(origins[path].trail);
  expect(rescuePreviewText(s, "findPass")).toContain(path === "wood" ? "心得 +1" : "根基 +2");
  let next = play(s, passage);
  expect(next.adventure).toMatchObject({ step: "shrine", method: origins[path].method, ready: true });
  expect(next.month).toBe(s.month);
  expect(next.seed).toBe(s.seed);
  expect(play(next, passage)).toBe(next);
  expect(migrateSave(next)).toEqual(next);
  next = play(play(next, { type: "adventure", action: "challenge" }), { type: "adventure", action: "return" });
  expect([next.study, next.foundation]).toEqual(path === "wood" ? [1, 0] : [0, 2]);
  const choice = path === "wood" ? "blade" : "spring";
  for (let i = 0; i < 12 && !next.journey.learning.book; i++) {
    const intent = foundationStep(next);
    next = play(next, intent.type === "learning" ? { ...intent, choice } : intent);
  }
  expect(next.journey.known).toContain(choice);
  expect(validState(next)).toBe(true);
});

it.each(["wood", "sword"] as const)("%s 两关的专长与资质按报价结算，每段一次，仍须实战", path => {
  const route = origins[path].route;
  for (const aptitude of ["sturdy", "insightful", "perceptive"] as const) {
    let s = createGame("故技", path, 43, aptitude, "male");
    const intent = { type: "qiJourney", action: `prep:${route}:origin` } as const;
    const used: string[] = [];
    for (let i = 0; i < 400 && !s.realm; i++) {
      if (qiQuote(s, intent.action).error) {
        s = play(s, foundationStep(s, true, route));
        continue;
      }
      const gate = s.qiJourney.gates, skill = originPractice(s)!;
      const other = path === "wood" ? "prep:wander:origin" : "prep:medicine:origin";
      expect(play(s, { type: "qiJourney", action: other })).toBe(s);
      const next = play(s, intent);
      if (next.pending) { s = next; continue; }
      used.push(skill.name);
      expect(next.month - s.month).toBe(aptitude === "sturdy" ? 0 : 1);
      expect(next.stones - s.stones).toBe(aptitude === "insightful" ? 4 : 0);
      expect(next.herbs - s.herbs).toBe(aptitude === "perceptive" ? 1 : 0);
      expect(next.qiJourney.preparations[gate]![route]).toBe(2);
      expect(play(next, intent)).toBe(next);
      expect(play(migrateSave(s), intent)).toEqual(next);
      expect(validState(next)).toBe(true);
      s = next;
    }
    expect(used).toEqual(origins[path].practice.map(step => origins[path].name + " · " + step.name));
    expect(s.realm).toBe(1);
    expect(originFieldcraft(s).count).toBe(2);
  }
});

it.each(["wood", "sword"] as const)("%s 筑基行旅按实战次数承接，不能跨地或反复整备", path => {
  const s = createGame("旧艺", path, 42);
  const q = s.foundationJourney, craft = originFieldcraft(s);
  s.realm = 1;
  q.location = craft.route;
  q.ferry = 4;
  q.cultivation = 200;
  s.journey.main = "spring";
  s.growth.training.spring = 2;
  const action = { kind: "routePrepare", method: "origin", route: craft.route } as const;
  expect(growthQuote(s, action).error).toBeTruthy();
  s.qiJourney.preparations[0]![craft.practice] = 3;
  expect(growthQuote(s, action)).toMatchObject({ months: 2, error: "", stones: 0, herbs: 0, ward: 0 });
  s.qiJourney.preparations[1]![craft.practice] = 3;
  expect(growthQuote(s, action)).toMatchObject({ months: 1, error: "" });
  expect(journeyOptions(s, "journey").some(o => o.label.includes(craft.name))).toBe(true);
  expect(applyGrowth(s, { ...action, route: "snow" })).toBe(false);
  expect(applyGrowth(s, action)).toBe(true);
  expect(q.growth.routes[craft.route].prepared).toBe(true);
  expect(applyGrowth(s, action)).toBe(false);
});
