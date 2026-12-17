import { withoutShadows } from "./legacy-world";
import { messageStatus } from "../src/correspondence/rules";
import { beforeAll, expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { duelIntent } from "../src/social";
import { foundationStep } from "../tools/foundation-playthrough";
import { peerRace, raceMemories, validRaces } from "../src/arena/peer-race";
import { peiPath } from "../src/arena/pei-path";
import { raceMail } from "../src/arena/race-mail";

let base: State;
let serial = 0;
function send(s: State, intent: Intent) {
  const next = dispatch(s, { ...intent, id: "peer-test-" + ++serial });
  if (next === s || serial > 1200 || !validState(next))
    throw Error(JSON.stringify([s.month, intent]));
  return next;
}
function wait(s: State, months: number) {
  const end = s.month + months;
  while (s.month < end || s.pending)
    s = send(
      s,
      s.pending
        ? foundationStep(s)
        : { type: "advance", activity: "work", months: 1 },
    );
  return s;
}
beforeAll(() => {
  let s = createGame("试涧", "wood", 42, "insightful", "male");
  while (foundationStep(s).type !== "break") s = send(s, foundationStep(s));
  for (let i = 0; i < 2; i++) {
    s = send(s, { type: "arenaScout" });
    s = send(s, { type: "arenaStart" });
    while (s.social.arena.duel)
      s = send(s, { type: "arenaTurn", stance: duelIntent(s)! });
  }
  base = s;
});

it("两场按各自胜月开场，答对改变裴的走法，旧操作与新编号都不能再领", () => {
  const s = wait(base, 5);
  expect(peerRace(s)).toMatchObject({ id: "spring", remaining: 12 });
  expect(
    s.correspondence.letters.find((l) => l.id === "race:spring:open")?.received,
  ).toBe(s.month);
  const cmd = {
    type: "arenaRace",
    race: "spring",
    move: "cross",
    id: "once",
  } as const;
  const got = dispatch(s, cmd);
  expect(got.herbs).toBe(s.herbs + 4);
  const invite = s.correspondence.letters.find(
    (l) => l.id === "race:spring:open",
  )!;
  expect(messageStatus(s, invite)).toContain("余12月");
  expect(messageStatus(got, invite)).toContain("你已得手");
  expect(got.month).toBe(s.month);
  expect(got.seed).toBe(s.seed);
  expect(dispatch(s, cmd)).toEqual(got);
  expect(dispatch(got, cmd)).toBe(got);
  expect(dispatch(got, { ...cmd, id: "retry" })).toBe(got);
  expect(dispatch(s, { ...cmd, move: "late" } as unknown as typeof cmd)).toBe(
    s,
  );
  const s2 = wait(got, 12);
  expect(peerRace(s2)?.clue).toContain("干白");
  const fail = send(s2, { type: "arenaRace", race: "bridge", move: "wait" });
  expect(fail.stones).toBe(s2.stones);
  expect(raceMemories(fail).map((m) => m.owner)).toEqual(["player", "peer"]);
  expect(peiPath(fail)?.foundationAt).toBe(fail.month + 60);
  const capped = { ...s, herbs: 1e9 };
  for (const move of ["cross", "hold", "wait"] as const)
    expect(dispatch(capped, { ...cmd, move })).toBe(capped);
  expect(dispatch({ ...s, status: "dead" }, cmd).herbs).toBe(s.herbs);
});
it("长时间不回擂台，先到者拿走剑拓，旧档不补记错过", () => {
  const late = wait(base, 35);
  expect(raceMemories(late).map((m) => m.owner)).toEqual(["peer", "peer"]);
  expect(late.social.arena.races?.bridge).toEqual({
    month: late.month,
    move: "late",
  });
  expect(
    late.correspondence.letters.filter((l) => l.id === "race:bridge:closed"),
  ).toHaveLength(1);
  expect(peerRace(late)).toBeUndefined();
  expect(() => migrateSave({ ...withoutShadows(late), version: 109 })).toThrow();
  const old = structuredClone(late);
  delete old.social.arena.races;
  old.correspondence.letters = old.correspondence.letters.filter(
    (l) => !l.id.startsWith("race:"),
  );
  const legacy = wait(migrateSave({ ...withoutShadows(old), version: 109 }), 1);
  expect(peiPath(legacy)).toBeUndefined();
  expect(raceMemories(legacy)).toEqual([]);
  for (const r of [
    { bridge: { month: late.month + 1, move: "late" } },
    { bridge: { month: late.month, move: "wait" } },
    { bridge: { month: base.month, move: "wait" } },
    { spring: { month: base.month + 8, move: "invented" } },
    {},
  ]) {
    const broken = structuredClone(late);
    Object.assign(broken.social.arena, { races: r });
    expect(validState(broken)).toBe(false);
  }
});
it("从炼气同一人生跨筑基，裴失拓八年独自筑基，再争古渡，金丹日期不追改旧会面", () => {
  let s = base;
  while (!s.realm) s = send(s, foundationStep(s));
  s = wait(s, base.month + 17 - s.month);
  expect(peerRace(s)?.id).toBe("bridge");
  const won = send(s, { type: "arenaRace", race: "bridge", move: "wait" });
  expect(won.stones).toBe(s.stones + 16);
  const ford = wait(won, 96);
  expect(peiPath(ford)?.stage).toBe("foundation");
  expect(
    ford.correspondence.letters.find((l) => l.id === "race:pei:foundation")
      ?.received,
  ).toBe(ford.month);
  expect(peerRace(ford)).toMatchObject({ id: "ford", remaining: 60 });
  const prize = send(ford, { type: "arenaRace", race: "ford", move: "hold" });
  expect(prize.growth.medicines.clarity).toBe(
    ford.growth.medicines.clarity + 1,
  );
  const at = peiPath(prize)!.goldenAt;
  const golden = { ...prize, month: at };
  expect(peiPath(golden)?.stage).toBe("golden");
  expect(peiPath(golden, at - 1)?.stage).toBe("foundation");
  expect(raceMail(golden, prize).map((m) => m.id)).toEqual(["race:pei:golden"]);
  expect(validRaces({ ...golden, month: 6000 })).toBe(true);
  expect(peiPath({ ...golden, month: 6000 })).toBeUndefined();
  expect(migrateSave(structuredClone(prize))).toEqual(prize);
});
