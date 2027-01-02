import { beforeAtlas } from "./before-atlas";
import { it, expect, describe, beforeAll } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { solutions } from "../docs/verification/paths-1229/solve";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { waterBoard } from "../src/puzzles/shallows";
import { highView } from "../src/high-realms/rules";
import { offers } from "../src/first-volume/rules";
import { tideMonth } from "../src/high-realms/companion";
import { halls } from "../src/high-realms/lineage";
function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      action,
      step,
      id: "seal-" + step,
    });
    if (next === s || !validState(next))
      throw Error(
        [s.high?.scene, s.second?.scene, action, next === s, s.stones].join(
          "/",
        ),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}
describe("从泉底到天衡", () => {
  const at: Record<string, State> = {};
  beforeAll(() => {
    play("blade", 92741, "fair", (s) => {
      if (s.qiJourney.volume!.scene === "spring") at.spring ??= s;
    });
    journey("blade", 92741, "fair", (s) => {
      if (s.second!.scene === "pool") at.moon ??= s;
    });
    run("blade", 92741, "friend", (s) => {
      if (!s.high!.duel) at[s.high!.scene] ??= s;
    });
  }, 30000);
  for (const [scene, place, n] of [
    ["spring", "spring", 4],
    ["moon", "pool", 6],
  ] as const)
    it(scene + " 可略过，解闸保留原争夺，错解不能反复重开", () => {
      const base = at[scene]!;
      const s = act(base, "sluiceTrial");
      expect(validState({ ...beforeAtlas(s), version: 172 })).toBe(false);
      expect(act(s, "closeSluice").qiJourney.volume!.shallows).toBeUndefined();
      function find(moves: number[], win: boolean): number[] | undefined {
        const v = structuredClone(s.qiJourney.volume!);
        v.shallows![place]!.moves = moves;
        const b = waterBoard(v, place)!;
        if (b.verdict !== undefined)
          return (b.verdict === "") === win ? moves : undefined;
        for (const a of b.actions) {
          const path = find([...moves, a.id], win);
          if (path) return path;
        }
      }
      expect(waterBoard(s.qiJourney.volume!, place)!.actions).toHaveLength(n);
      for (const win of [true, false]) {
        const path = find([], win)!;
        const done = act(s, ...path.map((x) => "set" + x), "verify");
        expect(done.qiJourney.volume!.shallows![place]!.result).toBe(
          win ? "won" : "lost",
        );
        expect(done.month - base.month).toBe(n === 4 ? 0 : 1);
        expect(done.stones).toBe(base.stones);
        expect(
          dispatch(done, {
            type: "volume",
            action: "sluiceTrial",
            step: done.qiJourney.volume!.step,
            id: "again",
          }),
        ).toBe(done);
        if (n === 4) {
          expect(offers(done).map(a=>a.id)).toEqual(
            offers(base).filter((a) => a.id !== "sluiceTrial").map(a=>a.id),
          );
          const ready = win ? done : act(done, "observe-bladeChip");
          expect(act(ready, "deal").qiJourney.volume!.foe).toBe("snake");
        }
        const battle = act(n === 4 && !win ? act(done, "observe-bladeChip") : done, n === 4 ? "fight" : "dive");
        expect(
          n === 4 ? battle.qiJourney.volume!.foe : battle.second!.duel?.foe,
        ).toBe(n === 4 ? "yan" : "moon");
      }
    });
  it("旧版未解机关的存档原地继续", () => {
    const s = structuredClone(at.assembly!);
    delete s.estate;
    delete s.high!.lives; // v172 predates the independent lives.
    const legacy = migrateSave({ ...beforeAtlas(s), version: 172 })!;
    expect(legacy.high!.scene).toBe("assembly");
    expect(legacy.high!.tide).toBeUndefined();
    expect(legacy.qiJourney.volume!.shallows).toBeUndefined();
  });
  for (const place of ["twinRiver", "heavenScale"] as const)
    it(place + " 记住每一道印，妖兽未退没有传承，撤退后对手取走", () => {
      const base = place === "twinRiver" ? at.seals! : at.gate!;
      let s = act(
        base,
        "work36",
        "work36",
        ...(base.realm === 3 ? ["work36", "exchangeUpper"] : []),
        "paths",
        "visit-" + place,
      );
      for (const key of halls[place]) {
        s = act(s, "study");
        const d = s.high!.drafts!.at(-1)!;
        expect(d.key).toBe(key);
        const ids = solutions(d)[0]!.map((n) => "set" + n);
        s = act(s, ids[0]!, "back", "paths", "visit-" + place);
        expect(s.high!.drafts!.at(-1)!.moves.length).toBe(1);
        s = act(s, ...ids.slice(1), "verify");
      }
      const key = place === "twinRiver" ? "river" : "scale";
      expect(s.high!.marks).not.toContain(key + "Shared");
      const lost = act(s, "soloGuard", "withdraw");
      expect(lost.high!.marks).toContain(key + "Lost");
      expect(highView(act(lost, "paths")).list.map((a) => a.id)).not.toContain(
        "visit-" + place,
      );
      const bad = structuredClone(lost);
      bad.high!.marks = bad.high!.marks.filter(
        (k) => k !== "unsealed-" + halls[place][0],
      );
      expect(validState(bad)).toBe(false);
      let joint = act(s, "focus", "focus", "focus", "focus", "joinGuard");
      while (joint.high!.duel) joint = act(joint, "auto");
      expect(joint.high!.marks).toContain(key + "Shared");
    });
  it("错过水下之约时苏婉宁自行脱身，不能补救或重发灵髓", () => {
    const late = act(at.mirror!, ...Array(5).fill("work4"), "dive");
    expect(late.high!.scene).toBe("bell");
    expect(late.high!.marks).toContain("suMissed");
    expect(late.nascentSoul.marrow).toBe(0);
  });
  it("苏婉宁凭自己的药材、炉期与三雷结婴，玩家闭关不重置", () => {
    const start = at.assay!.high!.tide!;
    const end = at.gate!.high!.tide!;
    expect(start.formed).toBe(0);
    expect(end.paid).toBeGreaterThan(0);
    expect(end.formed).toBeGreaterThan(start.start);
    expect(end.formed).not.toBe(at.gate!.high!.formed);
    expect(end.cleared).toBe(3);
    const bad = structuredClone(at.gate!);
    bad.high!.tide!.paid = 0;
    expect(validState(bad)).toBe(false);
  });
  it("婉宁再开炉时不能重复拿同一株莲抵药钱", () => {
    for (const attempts of [0, 1]) {
      const s = structuredClone(at.assay!);
      const v = s.high!;
      const t = v.tide!;
      v.marks.push("pearlPact");
      Object.assign(t, { step: "root", due: s.month, attempts });
      v.funds.su = 4000;
      tideMonth(s, () => {
        throw Error("尚未渡雷");
      });
      expect(t.step).toBe("brew");
      expect(v.funds.su).toBe(attempts ? 400 : 4000);
    }
  });
  it("交出借页不能再还原页，受过回护才有旧债", () => {
    const owed = act(at.trade!, "borrow");
    expect(owed.high!.marks).toContain("borrowPage");
    const r = run("spring", 92741, "late", undefined, {
      trade: ["borrow"],
      root: ["sellPage", "save", "keep", "cut"],
      valley: ["admitDebt"],
      promise: ["releasePledge"],
    });
    expect(r.marks).toEqual(
      expect.arrayContaining(["betrayedPage", "settledPage", "separateSu"]),
    );
    expect(r.bond).toBe("none");
  });
  it("压尽法宝灵力后须撤下，在三雷里不能再御", () => {
    const s = act(at.heart!, "burnGear");
    expect(s.treasures.artifacts).not.toContain(s.high!.spentTool);
    expect(s.nascentSoul.pills).toBe(0);
    const bad = structuredClone(s);
    bad.treasures.artifacts.push(bad.high!.spentTool!);
    expect(validState(bad)).toBe(false);
  });
});
