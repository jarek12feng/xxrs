import { beforeAll, it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type State,
  type Intent,
} from "../src/core";
import { duelIntent } from "../src/social";
import { bridgeEddy, bridgeResult } from "../src/arena/bridge-eddy";
import { raceOwner, peiPath } from "../src/arena/pei-path";
import { peerRace } from "../src/arena/peer-race";
import { foundationStep } from "../tools/foundation-playthrough";
import { gameAudioScene } from "../src/audio-scene";

let id = 0,
  missed: State,
  lost: State;
function act(s: State, c: Intent) {
  const next = dispatch(s, { ...c, id: "eddy" + ++id });
  if (next === s || id > 1600 || !validState(next))
    throw Error(JSON.stringify([s.month, c]));
  return next;
}
function wait(s: State, months: number) {
  const end = s.month + months;
  while (s.month < end || s.pending)
    s = act(
      s,
      s.pending
        ? foundationStep(s)
        : { type: "advance", activity: "work", months: 1 },
    );
  return s;
}
beforeAll(() => {
  let s = createGame("周映溪", "wood", 42, "insightful", "female");
  while (s.qi < 120) s = act(s, foundationStep(s));
  for (let i = 0; i < 2; i++) {
    s = act(s, i ? { type: "arenaScout" } : { type: "arenaScout", flag: true });
    s = act(s, { type: "arenaStart" });
    while (s.social.arena.duel)
      s = act(s, { type: "arenaTurn", stance: duelIntent(s)! });
  }
  missed = wait(s, 35);
  lost = act(wait(s, 17), { type: "arenaRace", race: "bridge", move: "hold" });
});
it("失手与失约都能见到空船，水纹不同。来年旧环露出，不能照搬上次的走法", () => {
  expect(bridgeEddy(lost)).toMatchObject({
    side: "right",
    old: false,
    lift: false,
  });
  expect(bridgeEddy(missed)).toMatchObject({
    side: "left",
    old: false,
    lift: false,
  });
  const later = wait(missed, 12);
  expect(bridgeEddy(later)).toMatchObject({ side: "right", old: true });
  const cmd = { type: "bridgeHaul", haul: "left", id: "throw" } as const;
  expect(dispatch(later, cmd)).toBe(later);
  expect(dispatch(missed, { ...cmd, haul: "lift" })).toBe(missed);
  const n = dispatch(missed, cmd);
  expect(n.month).toBe(missed.month);
  expect(n.stones).toBe(missed.stones);
  expect(n.seed).toBe(missed.seed);
  expect(bridgeResult(n)).toContain("空船");
  expect(dispatch(missed, cmd)).toEqual(n);
  expect(dispatch(n, { ...cmd, id: "again" })).toBe(n);
  expect(bridgeResult(wait(n, 13))).toContain("空船");
  expect(
    bridgeResult(act(later, { type: "bridgeHaul", haul: "right" })),
  ).toContain("铜环");
});
it("错失全拓后炼气领悟，筑基可回缆赢图。没有旧事时仍可亲自分水", () => {
  let s = missed;
  while (!s.realm) s = act(s, foundationStep(s));
  expect(peerRace(s)?.id).toBe("ford");
  const c = {
    type: "arenaRace",
    race: "ford",
    move: "loop",
    id: "loop",
  } as const;
  expect(dispatch(s, c)).toBe(s);
  expect(bridgeEddy(s)?.lift).toBe(true);
  let early = act(missed, { type: "bridgeHaul", haul: "left" });
  while (!early.realm) early = act(early, foundationStep(early));
  const now = act(s, { type: "bridgeHaul", haul: "lift" });
  for (const from of [now, early]) {
    const got = dispatch(from, c);
    expect(validState(got)).toBe(true);
    expect(raceOwner(got, "bridge")).toBe("peer");
    expect(raceOwner(got, "ford")).toBe("player");
    expect(peiPath(got)).toEqual(peiPath(s));
    expect(got.growth.medicines.clarity).toBe(
      from.growth.medicines.clarity + 1,
    );
    expect(dispatch(got, { ...c, id: "replay" })).toBe(got);
    expect(migrateSave(got)).toEqual(got);
    const fake = structuredClone(got);
    delete fake.social.arena.bridgeLesson;
    expect(validState(fake)).toBe(false);
    expect(() => migrateSave({ ...got, version: 112 })).toThrow();
  }
  const sealed = wait(s, 61);
  expect(bridgeEddy(sealed)).toBeUndefined();
  expect(raceOwner(sealed, "ford")).toBe("peer");
});
it("旧档不补写回缆，拒绝虚假年月、升境、走向和旧版夹带", () => {
  expect(migrateSave({ ...missed, version: 112 })).toEqual(missed);
  const n = act(missed, { type: "bridgeHaul", haul: "left" });
  expect(() => migrateSave({ ...n, version: 112 })).toThrow();
  for (const data of [
    { month: n.month - 1 },
    { month: n.month + 1 },
    { haul: "right" },
    { haul: "lift" },
    { other: true },
  ]) {
    const bad = structuredClone(n);
    Object.assign(bad.social.arena.bridgeLesson!, data);
    expect(validState(bad)).toBe(false);
  }
  expect(gameAudioScene(n, "arena", "", undefined, false, "one-brush")).toEqual(
    { music: "one-brush", ambient: "waterside" },
  );
  expect(gameAudioScene(n, "arena", "").music).toBe("terrace-call");
});
