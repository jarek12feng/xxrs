import { beforeChart } from "./before-atlas";
import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { solutions } from "../docs/verification/paths-1229/solve";
import { tidalClock } from "../src/puzzles/tides";
import { puzzleBoard, validPosition } from "../src/puzzles";
import { board, validDraft, type Draft } from "../src/high-realms/puzzles";
import { trace, intervene } from "../src/puzzles/insight";
import { highView } from "../src/high-realms/rules";
import { view } from "../src/second-volume/rules";
import { firstStep } from "../src/puzzles/grid";
import { stone, weighing } from "../src/puzzles/scales";
import { traceLine } from "../src/puzzles/order";

const at: Record<string, State> = {};
function move(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { id: "puzzle" + step, step, type: "volume", action });
}
function play(s: State, ...actions: string[]) {
  for (const id of actions) {
    const n = move(s, id);
    if (n === s || !validState(n)) throw Error(id + " blocked or invalid");
    s = migrateSave(JSON.parse(JSON.stringify(n)))!;
  }
  return s;
}
beforeAll(() => {
  run("spring", 58481, "early", (s) => {
    if (!s.high!.duel && s.high!.scene === "stele") at.suStele ??= s;
    if (!s.high!.duel && s.high!.scene === "shell") at.shellSpring ??= s;
  });
  run("blade", 92741, "friend", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
  });
  journey("blade", 92741, "fair", (s) => {
    if (s.second!.scene === "pool" && !s.second!.duel) at.poolMoon ??= s;
  });
}, 30000);
it("三灯六十题每个位置各十二次，四个假时刻分别对上两灯", () => {
  for (const band of [0, 1, 2033]) {
    const hits = [0, 0, 0, 0, 0];
    for (let i = 0; i < 60; i++) {
      const t = tidalClock(band * 60 + i);
      expect(new Set(t.choices).size).toBe(5);
      const k = t.choices.indexOf(i + 1);
      hits[k]!++;
      for (const n of t.choices)
        expect(t.hand(n).filter((x, i) => x === t.target[i]).length).toBe(
          n === i + 1 ? 3 : 2,
        );
    }
    expect(hits).toEqual([12, 12, 12, 12, 12]);
  }
});
function draft(key: Draft["key"], seed: number): Draft {
  return { key, seed, hint: false, moves: [], failures: 0 };
}
it("三轮跨过零刻仍向前走，镇轮只停住邻轮，倒水刻线恰是各瓶目标", () => {
  for (let seed = 0; seed < 27; seed++) {
    const rings = (moves: number[]) =>
      board({...draft("starRuins",seed), moves}).diagram!.cells;
    const initial = rings([]);
    for(const move of [0,1,2,20,21,22]) {
      const after = rings([move]);
      after.forEach((c,i)=>{
        expect(c.value).toBe(c.ticks! % 5);
        expect(c.ticks! - initial[i]!.ticks!).toBe(i===move%10 ? 2 : move<20 && i===(move+1)%3 ? 1 : 0);
      });
    }
    if(seed>=8) continue;
    const d=draft("headwater",seed);
    const start=board(d).diagram!.cells;
    const end=board({...d,moves:solutions(d)[0]!}).diagram!.cells;
    expect(start.map(c=>c.target)).toEqual(end.map(c=>c.value));
  }
});
it("星宿位置固定，八对异石每对都有不同起步和唯一走法", () => {
  for (let i = 0; i < 8; i++) {
    const a = draft("maze", i),
      b = draft("maze", i + 8);
    expect(board(a).diagram).toEqual(board(b).diagram);
    expect(firstStep(i)).not.toEqual(firstStep(i + 8));
    for (const d of [a, b]) {
      const paths = solutions(d, true);
      expect(paths.length).toBe(1);
      expect(paths[0]![0]).toBe(firstStep(d.seed));
      expect(board({ ...d, moves: paths[0]! }).verdict).toBe("");
      expect(
        board({ ...d, seed: d.seed ^ 8, moves: paths[0]! }).verdict,
      ).toBeTruthy();
    }
  }
});
it("五念提示对应实际证言，误选能定位到矛盾的那句话", () => {
  for (let i = 0; i < 10; i++) {
    const d = draft("voices", i),
      v = board(d);
    if (v.hint.includes("皆真"))
      expect(v.lines.some((x) => x.includes("皆真"))).toBe(true);
    for (const m of [
      [0, 1],
      [2, 3],
      [3, 4],
    ]) {
      const error = board({ ...d, moves: m }).verdict;
      if (error) expect(error).toMatch(/第[1-5]句/);
    }
  }
});
it("定神珠照出的刻痕与五象唯一解相符", () => {
  for (let seed = 0; seed < 100; seed++) {
    const d = draft("starSea", seed),
      sol = solutions(d)[0]!;
    const v = board(d);
    const picked = seed % 7;
    const names = board({ ...d, moves: sol }).tokens;
    const indices = v.lines[picked]!.split("")
      .filter((x) => names.includes(x))
      .map((x) => names.indexOf(x));
    const delta = indices[1]! - indices[0]!,
      line = v.lines[picked]!;
    const actual = line.includes("早于")
      ? delta > 0
      : line.includes("之前")
        ? delta === 1
        : line.includes("相邻")
          ? Math.abs(delta) === 1
          : line.includes("相隔一位")
            ? Math.abs(delta) === 2
            : Math.abs(delta) >= 3;
    expect(traceLine(seed).includes("为真")).toBe(actual);
  }
});
it("听松可断一闸，退手恢复，未御镇潮印不能借用，归元预演不写手序", () => {
  const s = play(at.poolMoon!, "sluiceTrial");
  const before = view(s).frame.puzzle!.diagram!.cells.map((c) => c.lit);
  const n = play(s, "alter10");
  expect(view(n).frame.puzzle!.diagram!.cells.map((c) => c.lit)).toEqual([
    !before[0],
    ...before.slice(1),
  ]);
  expect(n.month).toBe(s.month);
  expect(move(n, "alter11")).toBe(n);
  expect(move(s, "alter20")).toBe(s);
  const u = play(n, "undo");
  expect(view(u).frame.puzzle!.diagram).toEqual(view(s).frame.puzzle!.diagram);
  expect(
    validPosition({ kind: "valves", depth: 6 }, { seed: 0, moves: [11, 20] }),
  ).toBe(false);
  expect(
    validPosition({ kind: "valves", depth: 6 }, { seed: 0, moves: [10] }, 186),
  ).toBe(false);
  const p = { seed: 3, moves: [] };
  const spec = { kind: "valves", depth: 6 } as const;
  const v = puzzleBoard(spec, p);
  const t = structuredClone(s);
  t.journey.main = "breath";
  trace(t, spec, p, v);
  expect(v.preview).toHaveLength(6);
  expect(p.moves).toEqual([]);
});
it("亲手布秤不能空称，三次用尽后仍可回看。旧档的半途星图保持原解", () => {
  const s = play(
    at.gate!,
    "work36",
    "work36",
    "work36",
    "exchangeUpper",
    "paths",
    "visit-heavenScale",
    "study",
    "holdScale",
  );
  expect(move(s, "weigh")).toBe(s);
  let n = s;
  for (let i = 0; i < 3; i++) n = play(n, "tray0", "tray1", "tray1", "weigh");
  expect(move(n, "tray0")).toBe(n);
  const d = n.high!.drafts![0]!;
  expect(d.weights).toHaveLength(3);
  const target = stone(d.seed);
  const direction = target.id === 0 ? 1 : target.id === 1 ? -1 : 0;
  expect(weighing(d.seed, d.weights![0]!).value).toBe(direction ? (target.heavy ? direction : -direction) : 0);
  expect(
    validDraft({ ...d, weights: [[1, 0, 0, 0, 0, 0, 0, 0]] }, d.seed),
  ).toBe(false);
  const next = play(
    n,
    "oldScale",
    ...solutions(d)[0]!.map((i) => "set" + i),
    "verify",
    "study",
  );
  const m = next.high!.drafts![0]!;
  const old = solutions({ ...m, oldMap: true })[0]!;
  m.moves = old.slice(0, 4);
  const loaded = migrateSave({ ...beforeChart(next), version: 186 })!;
  expect(loaded.high!.drafts![0]!.oldMap).toBe(true);
  expect(
    play(loaded, ...old.slice(4).map((i) => "set" + i), "verify").high!.marks,
  ).toContain("unsealed-maze");
});
it("失败复盘不补钱不退月，强破扣两份阵资且只开印", () => {
  const s = play(
    at.assembly!,
    "work36",
    "work36",
    "paths",
    "visit-inkstone",
    "study",
  );
  expect(move(s, "forceSeal")).toBe(s);
  const wrong = [0, 1, 0, 0, 1, 0, 0, 1, 0];
  if (!board({ ...s.high!.drafts![0]!, moves: wrong }).verdict) wrong[8] = 2;
  const n = play(s, ...wrong.map((i) => "set" + i), "verify");
  const r = play(n, "reviewSeal");
  expect(r.stones).toBe(n.stones);
  expect(r.month).toBe(n.month);
  expect(r.high!.drafts![0]!.moves).toEqual(wrong);
  const f = play(n, "forceSeal");
  expect(f.injury).toBe(n.injury + 1);
  expect(f.stones).toBe(n.stones - 2400);
  expect(f.month).toBe(n.month + 1);
  expect(f.high!.marks).toContain("unsealed-inkstone");
  expect(f.treasures.ascendant).toBeUndefined();
  expect(move(f, "forceSeal")).toBe(f);
});
it("长春续阵须有灵草，只耗一次，退手和读档不返还", () => {
  const s = play(at.shellSpring!, "sluiceTrial", "set6");
  s.herbs = 0;
  expect(move(s, "reviveSeal")).toBe(s);
  s.herbs = 2;
  const u = play(s, "reviveSeal", "undo", "set6");
  expect(u.herbs).toBe(1);
  expect(u.month).toBe(s.month);
  expect(move(u, "reviveSeal")).toBe(u);
  expect(play(u, "closeSluice").herbs).toBe(1);
});
it("渡灯最后一程差五息，可续火补救并保留未续火时的盘面", () => {
  const s = structuredClone(at.shellSpring!);
  s.herbs = 1;
  const d = draft("bridge", 0);
  d.moves = [2, 12, 7, 6, 8, 6, 9];
  d.failures = 1;
  d.review = { moves: [...d.moves] };
  expect(board(d).verdict).toContain("5 息");
  expect(board(d).diagram!.extinguished).toBe(true);
  expect(board(d).tokens).toContain("还差 5 息");
  intervene(s, { kind: "bridge" }, d, board(d), (id, _, __, fn) => {
    if (id === "reviveSeal") fn();
  });
  expect(board(d).verdict).toBe("");
  expect(s.herbs).toBe(0);
  expect(board(d).diagram!.extinguished).toBe(false);
  expect(board(d).tokens).toContain("余 1 息");
  expect(validDraft(d, 0)).toBe(true);
  d.review.bloom = true;
  expect(validDraft(d, 0)).toBe(false);
});
it("镇潮印和定神珠只在御使时生效", () => {
  const p = { seed: 0, moves: [] };
  for (const [scene, spec] of [
    ["assembly", { kind: "rings", labels: ["星", "潮", "水"] }],
    ["gate", { kind: "voices" }],
  ] as const) {
    const s = structuredClone(at[scene]!);
    for (const equipped of [true, false]) {
      if (!equipped) s.treasures.artifacts = [];
      const v = puzzleBoard(spec, p);
      trace(s, spec, p, v);
      if (spec.kind === "voices")
        expect(!!v.effect?.includes("定神珠")).toBe(equipped);
      else expect(v.extra).toHaveLength(equipped ? 3 : 0);
    }
  }
});
it("婉宁持原图时，步罡前后说的八千石与两次同拓的实际价差一致", () => {
  const s = structuredClone(at.suStele!);
  s.stones = 50000;
  expect(highView(s).list.find((a) => a.id === "sluiceTrial")!.hint).toContain(
    "省八千石",
  );
  const direct = play(s, "readWithSu");
  const n = play(s, "sluiceTrial");
  const d = draft("maze", n.qiJourney.volume!.shallows!.stele!.seed);
  const won = play(n, ...solutions(d)[0]!.map((i) => "set" + i), "verify");
  expect(won.qiJourney.volume!.last).toContain("省八千石");
  expect(highView(won).frame.story).toContain("夫君");
  const paid = play(won, "readWithSu");
  expect(paid.stones - direct.stones).toBe(8000);
  // Solving takes a month. Her income during that month is separate from the rubbing.
  expect(direct.high!.funds.su - s.high!.funds.su).toBe(12000);
  expect(paid.high!.funds.su - won.high!.funds.su).toBe(4000);
});
