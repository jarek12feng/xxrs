import { expect, it } from "vitest";
import type { Move } from "../src/combat";
import type { State } from "../src/world";
import { lizhaoFixture, lizhaoTick } from "../tools/lizhao-fixture";
import { lizhaoRound } from "../src/lizhao/combat";
import { validPoolTactic, type PoolTactic } from "../src/lizhao/pool-tactic";
import { lizhaoQuote, runLizhao, type LizhaoAction } from "../src/lizhao/rules";
import { lizhaoOptions } from "../src/lizhao/view";

function pool(main: PoolTactic) {
  const s = lizhaoFixture(main);
  Object.assign(s.lizhao, { location: "inner", route: "cooperate", preparation: "purify", outerCleared: true });
  return s;
}
function act(s: State, a: LizhaoAction) {
  return runLizhao(s, a, "pool-" + s.seen.length, lizhaoTick);
}
const move = (s: State, move: Move) => act(s, { kind: "move", move });
const start = (tactic: PoolTactic) => act(pool(tactic), { kind: "fight", tactic });

it("主修专法只在入池前报价，不能冒用、欠费或中途改法，旧档不能夹带", () => {
  const s = pool("blade");
  const action = { kind: "fight", tactic: "blade" } as const;
  expect(lizhaoOptions(s).filter(r => r.action.kind === "fight").map(r => r.action))
    .toEqual([{ kind: "fight" }, action]);
  expect(act(s, { kind: "fight", tactic: "spring" })).toBe(s);
  const cost = lizhaoQuote(s, action).stones;
  expect(cost).toBe(1600);
  s.stones = cost - 1;
  expect(act(s, action)).toBe(s);
  s.stones++;
  const d = act(s, action);
  expect(d.stones).toBe(0);
  expect(validPoolTactic(d, 124)).toBe(true);
  expect(validPoolTactic(d, 123)).toBe(false);
  expect(act(d, action)).toBe(d);
  expect(act(d, { kind: "withdraw" }).stones).toBe(0);
  d.lizhao.duel!.tactic = "breath";
  expect(validPoolTactic(d, 124)).toBe(false);
  s.lizhao.location = "outer";
  s.lizhao.outerCleared = false;
  expect(act(s, action)).toBe(s);
});

it("长春护根可接住潮毒，护不住气势耗尽", () => {
  const s = move(start("spring"), "strike");
  const guard = move(s, "guard").lizhao.duel!;
  expect(guard.toxin).toBe(0);
  expect(guard.hp).toBe(guard.maxHp);
  const d = s.lizhao.duel!;
  d.toxin = 99;
  const poison = move(s, "strike");
  expect(poison.status).toBe("alive");
  expect(poison.lizhao).toMatchObject({ location: "harbor", recovery: true, reagent: 0 });
  d.hp = 1;
  s.herbs = 0;
  expect(move(s, "strike").status).not.toBe("alive");
  delete d.tactic;
  d.hp = d.maxHp!;
  expect(move(s, "strike").status).not.toBe("alive");
});

it("剑经须守住开口再斩链，错窗仍要交战", () => {
  const s = start("blade");
  expect(move(s, "strike").lizhao.cleared).toBe(false);
  const ready = move(s, "guard");
  const strike = lizhaoRound(ready, "strike")!;
  expect(strike.battle.enemy).toBe(0);
  expect(strike.incoming).toBe(0);
  expect(move(ready, "strike").lizhao).toMatchObject({ cleared: true, reagent: 2, duel: null });
});

it("归元须守住浓毒、等到抽潮，承受反震后方能留傀取药，免试炉直达分药", () => {
  const s = start("breath");
  expect(move(move(s, "discern"), "discern").lizhao.cleared).toBe(false);
  expect(move(move(move(s, "guard"), "discern"), "discern").lizhao.cleared).toBe(false);
  const ready = move(move(move(move(s, "strike"), "strike"), "strike"), "guard");
  const r = lizhaoRound(ready, "discern")!;
  expect(r.outcome).toBe("win");
  expect(r.battle.enemy).toBe(ready.lizhao.duel!.enemy);
  const success = move(ready, "discern");
  expect(success.lizhao).toMatchObject({ cleared: true, reagent: 2, duel: null, recipeVerified: true, assay: { phase: "stable" } });
  const chamber = act(success, { kind: "chamber" });
  expect(act(chamber, { kind: "verify" })).toBe(chamber);
  expect(act(chamber, { kind: "allocate", allocation: "share" }).lizhao.allocation).toBe("share");
  ready.lizhao.duel!.hp = 1;
  ready.lizhao.duel!.toxin = 90;
  const dead = move(ready, "discern");
  expect(dead.status).not.toBe("alive");
  expect(dead.lizhao.reagent).toBe(0);
});
