import { beforeAll, expect, it } from "vitest";
import { caveBattleCheckpoint } from "../tools/early-combat-checkpoint";
import { dispatch, type State } from "../src/core";
import { actionSound } from "../src/action-sound";

let cave: State;
beforeAll(() => { cave = caveBattleCheckpoint(); });
it.each(["guard", "strike", "discern"] as const)("药窟 %s 播放对应招式音效", move => {
  const intent = { type: "qiJourney", action: `narrative:${move}` } as const;
  const next = dispatch(cave, { ...intent, id: `sound-${move}` });
  expect(next.qiJourney.narrative.duel).not.toBeNull();
  expect(actionSound(cave, next, intent)).toBe(move);
});
it.each(["cave", "branch"] as const)("%s 的获胜、败退和主动撤回有对应声音", location => {
  const start = structuredClone(cave);
  start.qiJourney.narrative.location = location;
  if (location === "branch") start.qiJourney.narrative.pursuit = "fighting";
  const intent = { type: "qiJourney", action: "narrative:strike" } as const;
  start.qiJourney.narrative.duel!.enemy = 1;
  const won = dispatch(start, { ...intent, id: `sound-win-${location}` });
  expect(won.qiJourney.narrative.duel).toBeNull();
  expect(actionSound(start, won, intent)).toBe("victory");
  const weak = structuredClone(start);
  weak.qiJourney.narrative.duel!.enemy = 9999;
  weak.qiJourney.narrative.duel!.hp = 1;
  const lost = dispatch(weak, { ...intent, id: `sound-loss-${location}` });
  expect(lost.qiJourney.narrative.duel).toBeNull();
  expect(actionSound(weak, lost, intent)).toBe("failure");
  const withdraw = { type: "qiJourney", action: location === "cave" ? "cave:return" : "ambush:return" } as const;
  const left = dispatch(start, { ...withdraw, id: `sound-withdraw-${location}` });
  expect(left.qiJourney.narrative.duel).toBeNull();
  expect(actionSound(start, left, withdraw)).toBe("rest");
});
