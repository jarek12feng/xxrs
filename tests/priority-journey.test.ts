import { toDecision } from "./walk-old-places";
import { beforeChart } from "./before-atlas";
import { it, beforeAll, expect } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { heartMemory } from "../src/high-realms/heart-mirror";
import { run } from "../docs/verification/high-1229/play";
import { combatTools } from "../src/equipment/effects";
import { opening } from "../src/puzzles/intervention";
import { puzzleBoard, validPosition, type Puzzle } from "../src/puzzles";
import { waterBoard } from "../src/puzzles/shallows";
import { transfer } from "../src/economy/holdings";
import { get, change, type Peer } from "../src/economy/peers/house";

const at: Record<string, State> = {};
const step = (s: State, action: string) =>
  dispatch(s, {
    id: "priority-" + s.qiJourney.volume!.step,
    type: "volume",
    step: s.qiJourney.volume!.step,
    action,
  });
function play(s: State, ...actions: string[]) {
  for (const action of actions) {
    const next = step(s, action);
    if (next === s || !validState(next))
      throw Error(
        action + " / " + s.high!.scene + (next === s ? " blocked" : " invalid"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
function funded(scene: string) {
  const s = structuredClone(at[scene]!);
  transfer(s, 90000);
  return s;
}
beforeAll(() => {
  const result = run("blade", 7553, "friend", (s, action) => {
    if (action === "test") at.prepared ??= s;
    const v = s.high!;
    at[v.scene] ??= s;
    if (
      !v.duel &&
      v.tries &&
      s.injury &&
      ["split", "protect", "mark"].includes(v.scene)
    )
      at.failure ??= s;
  });
  expect(result.end).toBe("ascend");
}, 30000);
it("新心魔认旧事，旧档不添心境，不能拿自造的往事换开局", () => {
  const heart = at.heart!,
    old = play(heart, "break");
  expect(old.high!.heart).toEqual({
    memory: heartMemory(heart).id,
    choice: "carry",
  });
  const cut = play(heart, "severHeart");
  expect(cut.high!.heart!.choice).toBe("cut");
  expect(cut.nascentSoul.pills).toBe(heart.nascentSoul.pills - 1);
  expect(cut.seed).toBe(old.seed);
  const a = play(old, "storm1", "guard"),
    b = play(cut, "storm1", "guard");
  expect(a.qiJourney.volume!.last).toContain("旧事护心");
  expect(b.qiJourney.volume!.last).toContain("斩影反震");
  expect(a.high!.duel!.hp).toBeGreaterThan(b.high!.duel!.hp);
  expect(b.high!.duel!.enemy).toBeLessThan(a.high!.duel!.enemy);
  const prior = beforeChart(a);
  // v182 尚未记录 v193 才有的识招。这里只检验心境字段。
  delete prior.high!.duel!.reads;
  expect(() => migrateSave({ ...prior, version: 182 })).toThrow();
  delete prior.high!.heart;
  const back = migrateSave({ ...prior, version: 182 });
  expect(back.high!.heart).toBeUndefined();
  expect(back.age).toBe(prior.age);
  expect(back.high!.duel).toEqual(prior.high!.duel);
  a.high!.heart!.memory = "pill";
  expect(validState(a)).toBe(false);
});
it("先取卷、先接绳与赠丹各有出处，后来还债不抹旧事", () => {
  const s = structuredClone(at.heart!);
  const cliff = s.foundationJourney.cliff!;
  cliff.word = "wait";
  cliff.turns = ["scroll", "rope"];
  expect(heartMemory(s).id).toBe("rope");
  cliff.turns = ["rope", "scroll"];
  s.second!.flags.snatch = undefined;
  s.high!.marks = ["drugStolen", "drugRestored"];
  expect(heartMemory(s).id).toBe("drug");
  s.high!.marks = ["lostWen"];
  expect(heartMemory(s).id).toBe("wen");
  s.high!.marks = [];
  s.second!.flags.snatch = true;
  const brokenPromise = heartMemory(s);
  expect(brokenPromise.id).toBe("ore");
  expect(brokenPromise.story).toContain("器髓");
  expect(brokenPromise.story).toContain("照水盘");
  expect(brokenPromise.story).not.toContain("一起去看");
  s.second!.flags.snatch = undefined;
  s.qiJourney.volume!.flags.gift = true;
  expect(heartMemory(s).id).toBe("pill");
});
it("府门的刻痕归此生，一百年内不能重刻，开手前收招不消耗", () => {
  const s = play(funded("prepared"), "build-array", "engrave-pear");
  expect(step(s, "engrave-pear")).toBe(s);
  const n = play(s, "test", "withdraw");
  expect(n.high!.inscriptions![0]!.spent).toBe(false);
  const next = play(n, "test", "guard");
  expect(next.qiJourney.volume!.last).toContain("梨花照影");
  const retired = play(next, "withdraw");
  expect(retired.high!.inscriptions![0]!.spent).toBe(true);
  expect(step(retired, "engrave-pear")).toBe(retired);
  const copy = structuredClone(retired);
  copy.high!.inscriptions!.push({ ...copy.high!.inscriptions![0]! });
  expect(validState(copy)).toBe(false);
});
it("寄给道侣和弟子的阵资从自己扣，沿用他们求道的本钱", () => {
  const a = play(funded("keys"), "build-array");
  const b = play(a, "engrave-qin");
  expect(a.stones - b.stones).toBe(1200);
  expect(b.high!.funds.qin - a.high!.funds.qin).toBe(1200);
  const p = play(funded("emerge"), "build-array", "apprentice");
  const q = play(p, "engrave-student");
  expect(q.high!.lives!.student!.cash - p.high!.lives!.student!.cash).toBe(
    1200,
  );
  expect(step(q, "engrave-pear")).toBe(q);
  const home = play(funded("windLetter"), "openLetter", "build-array", "engrave-qin", "visitHome");
  expect(step(home, "build-array")).toBe(home);
  expect(step(home, "traceDoor")).toBe(home);
  const r = play(toDecision(home), "traceDoor");
  expect(r.high!.marks).toContain("tracedDoor");
  expect(r.qiJourney.volume!.last).toContain("刀背");
});
it("参演出让破绽，每阶一次，按对方实有的中品和上品结算", () => {
  for (const scene of ["assembly", "keys"]) {
    const s = at[scene]!,
      id = highView(s).list.find((x) => x.id.startsWith("teachMove-"))!.id;
    const k = id.slice(10) as Peer;
    const n = play(s, id);
    expect(n.stones - s.stones).toBe(change(s, k) - change(n, k));
    expect(n.estate!.upper - s.estate!.upper).toBe(
      get(s, k)!.upper - get(n, k)!.upper,
    );
    expect(n.month).toBe(s.month);
    expect(n.seed).toBe(s.seed);
    expect(highView(n).list.some((x) => x.id.startsWith("teachMove-"))).toBe(
      false,
    );
    expect(step(n, id)).toBe(n);
    n.high!.disclosures![0]!.stage = 9;
    expect(validState(n)).toBe(false);
  }
});
it("天门失手不再外出谋生，疗伤与推演合做不免年月", () => {
  const s = at.failure!;
  expect(highView(s).list.some((a) => a.id.startsWith("work"))).toBe(false);
  const a = play(s, "recoverArt"),
    b = play(s, "rest", "focus");
  expect(a.high!.focus).toBe(1);
  expect(a.injury).toBe(0);
  expect(a.stones).toBe(s.stones);
  expect(a.month).toBe(b.month);
  expect(a.high!.focus).toBe(b.high!.focus);
  expect(a.month - s.month).toBe(3 * s.injury + 2);
});
function finish(
  spec: Puzzle,
  seed: number,
  moves: number[],
): number[] | undefined {
  const board = puzzleBoard(spec, { seed, moves });
  if (board.verdict !== undefined) return board.verdict ? undefined : moves;
  for (const a of board.actions) {
    const result = finish(spec, seed, [...moves, a.id]);
    if (result) return result;
  }
}
it("引路真走棋，不送答案，五类机关每组模板都能接着手动完成", () => {
  const a = structuredClone(at.heart!);
  a.treasures.artifacts = [];
  a.treasures.equipped = [];
  a.journey.equipped = null;
  const labels = ["甲", "乙", "丙"] as const;
  for (const [spec, count, main] of [
    [{ kind: "valves", depth: 4 }, 8, "blade"],
    [{ kind: "valves", depth: 6 }, 8, "blade"],
    [{ kind: "maze" }, 16, "breath"],
    [{ kind: "rings", labels }, 27, "breath"],
    [{ kind: "jars", labels }, 8, "spring"],
    [{ kind: "numbers" }, 14, "spring"],
  ] as const) {
    for (let seed = 0; seed < count; seed++) {
      a.journey.main = main;
      const n = opening(a, spec, seed)!;
      expect(n).toBeTruthy();
      expect(validPosition(spec, { seed, moves: n.moves })).toBe(true);
      expect(
        puzzleBoard(spec, { seed, moves: n.moves }).verdict,
      ).toBeUndefined();
      expect(finish(spec, seed, n.moves)).toBeTruthy();
    }
  }
}, 15000);
it("碑林落印提示相同，真正落印才按对错扣一月或四月", () => {
  const s = play(at.stele!, "sluiceTrial"),
    spec = { kind: "maze" } as const;
  const seed = s.qiJourney.volume!.shallows!.stele!.seed;
  const good = finish(spec, seed, [])!;
  const bad: number[] = [];
  while (puzzleBoard(spec, { seed, moves: bad }).verdict === undefined) {
    const list = puzzleBoard(spec, { seed, moves: bad }).actions;
    bad.push((list.find((a) => a.id !== good[bad.length]) ?? list[0])!.id);
  }
  const can = (moves: number[]) => play(s, ...moves.map((i) => "set" + i));
  const yes = can(good),
    no = can(bad);
  expect(waterBoard(no.qiJourney.volume!, "stele")!.verdict).toBeTruthy();
  const hint = (n: State) =>
    highView(n).list.find((x) => x.id === "verify")!.hint;
  expect(hint(yes)).toBe(hint(no));
  expect(play(yes, "verify").month - s.month).toBe(1);
  expect(play(no, "verify").month - s.month).toBe(4);
});

it("收回镇潮印就不能借它开闸，未御使的炼成品不能隔空解题", () => {
  const s = structuredClone(at.heart!);
  s.treasures.equipped = [];
  s.journey.equipped = null;
  s.treasures.artifacts = ["tideSeal"];
  expect(combatTools(s)).toContain("tideSeal");
  const spec = { kind: "jars", labels: ["甲", "乙", "丙"] } as const;
  for (let seed = 0; seed < 8; seed++) {
    const n = opening(s, spec, seed)!;
    expect(n.by).toBe("镇潮印");
    expect(n.moves).toHaveLength(2);
    expect(finish(spec, seed, n.moves)).toBeTruthy();
  }
  s.treasures.artifacts = [];
  expect(opening(s, spec, 0)).toBeUndefined();
});
