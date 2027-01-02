import { beforeAtlas } from "./before-atlas";
import { beforeAll, describe, it, expect } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  createGame,
  type State,
} from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { waterBoard } from "../src/puzzles/shallows";
import { highView } from "../src/high-realms/rules";
import { advanceLives } from "../src/high-realms/life-month";
import { validLives } from "../src/high-realms/lives";
import { letters, pupilEnding } from "../src/high-realms/letters";
function act(base: State, ...ids: string[]) {
  let s = base;
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      step,
      id: "fate-" + step,
      action,
    });
    if (next === s || !validState(next))
      throw Error(
        action + " " + s.month + " " + JSON.stringify(next.high?.lives),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}
const at: Record<string, State> = {};
const make = (seed: number) => createGame("渡劫者", "wood", seed);
function elapse(base: State, months: number) {
  const s = structuredClone(base);
  for (let i = 0; i < months; i++) {
    s.month++;
    s.age++;
    advanceLives(s, make);
    if (!validLives(s, s.version))
      throw Error(s.month + JSON.stringify(s.high!.lives));
  }
  return s;
}
describe("灯下故人和古渡传承", () => {
  beforeAll(() => {
    play("blade", 56231, "fair", (s) => {
      if (s.qiJourney.volume!.scene === "sluice") at.sluice ??= s;
    });
    journey("blade", 56231, "fair", (s) => {
      if (s.second!.scene === "well" && !s.second!.duel) at.well ??= s;
    });
    run(
      "blade",
      56231,
      "friend",
      (s) => {
        if (!s.high!.duel) at[s.high!.scene] ??= s;
      },
      { ford: ["sail"] },
    );
    run(
      "blade",
      56231,
      "friend",
      (s) => {
        if (s.high!.scene === "sea") at.escape ??= s;
      },
      { lamp: ["fire"], answer: ["stay"] },
    );
  }, 30000);
  it("故人年表从亲历的关口开始，不给旧存档造经历", () => {
    const s = structuredClone(at.trade!);
    delete s.estate;
    expect(() => migrateSave({ ...beforeAtlas(s), version: 173 })).toThrow();
    delete s.high!.lives;
    const old = migrateSave({ ...beforeAtlas(s), version: 173 })!;
    expect(old.high!.lives).toBeUndefined();
    expect(act(old, "refuse").high!.lives!.frost!.attempts).toBe(0);
  });
  it("当夜封灯后可押、废、诛，不能再取主药", () => {
    for (const [action, stage] of [
      ["surrenderLamp", "exiled"],
      ["disableLamp", "disabled"],
      ["executeLamp", "executed"],
    ] as const) {
      const s = act(at.ash!, action, "trace");
      const l = s.high!.lives!.lamp!;
      expect(l.stage).toBe(stage);
      expect(l.evidence).toBe(action === "surrenderLamp");
      expect(highView(s).list.map((x) => x.id)).not.toContain("giveBack");
      expect(elapse(s, 500).high!.lives!.lamp!.attempts).toBe(0);
    }
  });
  it("主药在入炉前才能截回，截药后另筹药资，叩关不借玩家资源", () => {
    const b = at.escape!,
      a = act(b, "giveBack");
    expect(a.high!.lives!.lamp!.medicine).toBe("returned");
    const trade = act(b, "auctionDrug");
    expect(trade.stones - b.stones).toBe(1200);
    expect(highView(trade).list.map((x) => x.id)).not.toContain("giveBack");
    const late = act(b, ...Array(6).fill("work4"));
    expect(late.high!.lives!.lamp!.attempts).toBe(1);
    expect(highView(late).list.map((x) => x.id)).not.toContain("auctionDrug");
    const saved = elapse(a, 200);
    expect(saved.high!.lives!.lamp!.spent).toBeGreaterThanOrEqual(1200);
    expect(saved.stones).toBe(a.stones);
    expect(saved.high!.lives).toEqual(elapse(a, 200).high!.lives);
  });
  it("死者只能留下阵痕，不能追人误杀温蘅", () => {
    const s = structuredClone(at.answer!);
    s.month = 1320;
    expect(highView(s).list.map((x) => x.id)).not.toContain("chase");
    expect(highView(s).frame.story).toContain("灯");
  });
  it("骆清商无收针法不能渡劫，有法无钱也要另筹，寿尽不再出现", () => {
    const base = at.trade!,
      refused = act(base, "refuse");
    expect(
      elapse(refused, 3960 - refused.month).high!.lives!.frost,
    ).toMatchObject({ stage: "dead", attempts: 0 });
    const traded = act(base, "sellPrint");
    traded.high!.lives!.frost!.cash = 0;
    expect(elapse(traded, 66).high!.lives!.frost!.attempts).toBe(0);
    const s = elapse(traded, 1200);
    const r = s.high!.lives!.frost!;
    expect(r.attempts).toBeGreaterThanOrEqual(1);
    expect(r.spent).toBeGreaterThanOrEqual(13200 * r.attempts);
    expect(r.end).toBe(r.made ? 9960 : 3960);
    expect(s.seed).toBe(base.seed);
    expect(elapse(s, r.end - s.month).high!.lives!.frost!.stage).toBe("dead");
  });
  it("失手后停炉养伤，再开炉另付药钱，旧火不能重领", () => {
    const previous = structuredClone(at.escape!);
    // 罗敬川的独立掷点也取决于开炉月份，固定在本路线会失手的种子。
    previous.birthSeed = 943927;
    const first = elapse(previous, 24);
    expect(first.high!.lives!.lamp).toMatchObject({
      stage: "recovery",
      attempts: 1,
    });
    const again = elapse(first, 276);
    expect(again.high!.lives!.lamp!.spent).toBeGreaterThanOrEqual(1200);
    const f = act(at.trade!, "sellPrint");
    f.birthSeed = 943927;
    const old = elapse(f, 66);
    expect(old.high!.lives!.frost).toMatchObject({
      stage: "recovery",
      attempts: 1,
    });
    const next = elapse(old, 234);
    expect(next.high!.lives!.frost!.spent - old.high!.lives!.frost!.spent).toBe(
      13200,
    );
    expect(next.high!.lives!.frost!.attempts).toBe(2);
  });
  it("师门只传一招不收徒。真收徒后资质、钱袋与授法写入本人年表", () => {
    const b = act(at.emerge!, "work36");
    expect(act(b, "teachOne").high!.lives?.student).toBeUndefined();
    const s = act(b, "apprentice", "lesson", "sponsor");
    expect(s.stones).toBe(b.stones - 18400);
    const r = elapse(s, 1800);
    const c = r.high!.lives!.student!;
    expect(c.art).toBe("blade");
    expect(c.golden).toBeGreaterThan(c.foundation);
    expect(c.legacy).toBeGreaterThan(c.golden);
    expect(c.attempts).toBeGreaterThanOrEqual(1);
    expect(letters(r).join("")).toContain("沈砚舟");
    // 若其间结婴，寿限也会推后。
    let dead = elapse(r, c.end - r.month);
    const limit = dead.high!.lives!.student!.end;
    if (limit > dead.month) dead = elapse(dead, limit - dead.month);
    expect(pupilEnding(dead.high!.lives!.student!)).toContain("墓前");
    expect(elapse(dead, 15).high!.lives).toEqual(dead.high!.lives);
  });
  it("同一弟子在三峰废功后拒绝领旗，保留所学则能出资争渡", () => {
    const s = act(at.emerge!, "work36", "apprentice", "lesson", "sponsor");
    function atFord(seed: number) {
      const g = structuredClone(at.gate!);
      g.high!.marks.push("teacher");
      const pupil = elapse({ ...s, birthSeed: seed }, g.month - s.month);
      g.high!.lives!.student = pupil.high!.lives!.student;
      return g;
    }
    const short = atFord(3);
    const missing = 600 - short.high!.lives!.student!.cash;
    expect(missing).toBeGreaterThan(0);
    expect(highView(short).list.find(a => a.id === "requestFord")?.blocked)
      .toContain("还缺 " + missing + " 石");
    const g = Array.from({ length: 32 }, (_, i) => i + 1).map(atFord).find(x => x.high!.lives!.student!.cash >= 600)!;
    expect(g.high!.lives!.student!.cash).toBeGreaterThanOrEqual(600);
    const enemy = structuredClone(g);
    enemy.high!.marks.push("scar");
    expect(act(enemy, "requestFord").high!.lives!.student!.mission).toBe(
      "refused",
    );
    const away = act(g, "requestFord");
    expect(away.high!.lives!.student!.mission).toBe("away");
    expect(act(away, "work4", "work4").high!.lives!.student!.mission).toBe(
      "returned",
    );
    expect(away.high!.lives!.student!.cash).toBe(
      g.high!.lives!.student!.cash - 600,
    );
    const bad = structuredClone(g);
    bad.high!.lives!.student!.foundation = 0;
    expect(validState(bad)).toBe(false);
  });
  for (const [key, old] of [
    ["sluice", "flow"],
    ["well", "sink"],
    ["shell", "crab"],
    ["stele", "trace"],
  ] as const) {
    it(key + " 中途读回、收手与两种落印结局都保留原入口", () => {
      const base = at[key]!,
        v = act(base, "sluiceTrial");
      expect(() => migrateSave({ ...beforeAtlas(v), version: 173 })).toThrow();
      const a = waterBoard(v.qiJourney.volume!, key)!.actions[0]!.id;
      expect(
        act(v, "set" + a, "undo", "closeSluice").qiJourney.volume!.shallows,
      ).toBeUndefined();
      const solved: Record<string, number[]> = {},
        seen = new Set<string>();
      const board = structuredClone(v.qiJourney.volume!);
      function visit(moves: number[]) {
        board.shallows![key]!.moves = moves;
        const b = waterBoard(board, key)!;
        if (b.verdict !== undefined) {
          solved[b.verdict ? "lost" : "won"] ??= moves;
          return;
        }
        const id = b.tokens.join("/") + "-" + moves.length;
        if (key === "well" || key === "shell") {
          if (seen.has(id)) return;
          seen.add(id);
        }
        for (const x of b.actions) {
          visit([...moves, x.id]);
          if (solved.won && solved.lost) return;
        }
      }
      visit([]);
      for (const result of ["won", "lost"]) {
        const s = act(v, ...solved[result]!.map((x) => "set" + x), "verify");
        expect(s.qiJourney.volume!.shallows![key]!.result).toBe(result);
        expect(s.stones).toBe(base.stones);
        expect(s.month - base.month).toBe(
          key === "stele" ? (result === "won" ? 1 : 4) : 0,
        );
        const next = act(s, old);
        if (key === "sluice")
          expect(next.qiJourney.volume!.scene).toBe("knife");
        if (key === "well") expect(next.second!.duel?.foe).toBe("well");
        if (key === "shell") expect(next.high!.duel?.name).toBe("镇潮铜蟹");
        if (key === "stele") expect(next.high!.scene).toBe("lands");
      }
    });
  }
});
