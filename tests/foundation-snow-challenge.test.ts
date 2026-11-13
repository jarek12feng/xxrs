import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { estateSnowDepartureCheckpoint } from "../tools/estate-snow-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import {
  fixedCombatRoute,
  findCombatRoute,
} from "../tools/foundation-tactics-audit";
import { foundationExchange } from "../src/foundation-journey/combat";
import { foundationBattleCue } from "../src/foundation-journey/battle-cues";
import {
  snowFieldNotes,
  snowAdjustment,
} from "../src/foundation-journey/snow-encounter";
let battle: State;
beforeAll(() => {
  const p = journeyPlayer(estateSnowDepartureCheckpoint());
  p.act({ kind: "travel", destination: "snow" });
  p.act({ kind: "routePrepare", route: "snow", method: "training" });
  p.act({ kind: "routeChoose", route: "snow", choice: "careful" });
  p.act({ kind: "battle", battle: "deer" });
  battle = p.state;
}, 30000);
it("来势随玩家选择改变，同一回合的守稳与辨迹形成不同窗口；读档重放一致", () => {
  const act = (move: "guard" | "discern") =>
    dispatch(battle, {
      type: "foundationJourney",
      action: { kind: "move", move },
      id: `react-${move}`,
    });
  const guard = act("guard"),
    discern = act("discern");
  expect(guard.foundationJourney.duel?.turn).toBe(
    discern.foundationJourney.duel?.turn,
  );
  expect(foundationBattleCue(guard)).toContain("站稳");
  expect(foundationBattleCue(discern)).toContain("实地");
  expect(foundationExchange(guard, "strike")!.note).toContain("冲势空隙");
  expect(snowAdjustment(discern, "strike").damage).toBe(8);
  const saved = migrateSave(JSON.parse(JSON.stringify(guard)));
  expect(saved).toEqual(guard);
  const command = {
    type: "foundationJourney",
    action: { kind: "move", move: "strike" },
    id: "saved-response",
  } as const;
  expect(dispatch(saved, command)).toEqual(dispatch(guard, command));
  expect(validState(dispatch(saved, command))).toBe(true);
});
it("同预算连续追击失败，观察换招可完成；无需旧门私事或结契", () => {
  expect(battle.foundationJourney.aftermath.snow).toBe(false);
  expect(battle.social.bonded).toBe(false);
  expect(fixedCombatRoute(battle, "strike").won).toBe(false);
  const plan = findCombatRoute(battle);
  expect(plan).not.toBeNull();
  const p = journeyPlayer(battle);
  for (const move of plan!.moves) p.act({ kind: "move", move });
  expect(p.state.foundationJourney.won).toContain("deer");
  expect(p.state.foundationJourney.growth.routes.snow.processed).toBe(false);
});
it.each(["guard", "discern"] as const)(
  "不靠唯一正确招式：%s与反击交替均可取材",
  (setup) => {
    const p = journeyPlayer(battle);
    for (let turn = 0; turn < 12 && p.state.foundationJourney.duel; turn++)
      p.act({ kind: "move", move: turn % 2 === 0 ? setup : "strike" });
    expect(p.state.foundationJourney.won).toContain("deer");
  },
);
it("旧门决定本身不发能力，亲习后按不同打法兑现，不叠加成必做清单", () => {
  const s = structuredClone(battle);
  s.foundationJourney.sides.snow.outcome = "public";
  expect(snowAdjustment(s, "discern").note).not.toContain("旧门辨痕");
  s.foundationJourney.aftermath.snow = true;
  expect(snowAdjustment(s, "discern").note).toContain("旧门辨痕");
  expect(snowFieldNotes(s).connection).toContain("亲习");
  s.foundationJourney.sides.snow.outcome = "protect";
  expect(snowAdjustment(s, "guard").note).toContain("温蘅");
  s.foundationJourney.sides.snow.outcome = "repair";
  s.foundationJourney.duel!.effect = "guard";
  expect(snowAdjustment(s, "strike").damage).toBe(10);
  expect(snowAdjustment(s, "strike").note).not.toContain("辨痕");
});
it("撤退保留准备和路线，无法靠买准备直接得到主材；旧战斗规则不接新来势", () => {
  const next = dispatch(battle, {
    type: "foundationJourney",
    action: { kind: "withdraw" },
    id: "retreat",
  });
  expect(next.foundationJourney.duel).toBeNull();
  expect(next.foundationJourney.growth.routes.snow).toEqual(
    battle.foundationJourney.growth.routes.snow,
  );
  expect(next.foundationJourney.won).not.toContain("deer");
  const old = structuredClone(battle);
  old.foundationJourney.duel!.ruleset = 1;
  expect(foundationExchange(old, "strike")!.note).not.toContain("寒壳");
});
