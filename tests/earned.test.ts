import { varyRecordedMoves } from "../tools/foundation-route-update";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { startRealmBattle, type Move } from "../src/combat";
import { tacticalPreview, readiness } from "../src/combat/game";
import { challengeInk, type BloodAction } from "../src/outer-sea/false-letter";
import { earnedTurn, earnedArts, earnedName } from "../src/techniques/earned";
import rawBlade from "../docs/verification/lifetime-1222/blade127.json";
const tape=varyRecordedMoves(rawBlade as Intent[]);
// Against 纪闻霜 use 追风连剑 to turn the third exchange, then test
// the very same guard-to-strike finish with and without 折锋诀.
tape.splice(431,5,...(["discern","strike","strike","guard","strike"] as const)
  .map((move,i):Intent=>({type:"conclave",action:{kind:"move",move,...(i===2?{art:"swordRush" as const}:{})}})));
import { readSpring } from "./read-thunder-routes";

function ferry(s: State, actions: Intent[]) {
  return actions
    .slice(0, 360)
    .reduce((g, a, i) => dispatch(g, { ...a, id: "run" + i }), s);
}
const moves: Move[] = [
  "discern",
  "guard",
  "strike",
  "discern",
  "guard",
  "strike",
];
const g = ferry(
  createGame("沈青禾", "sword", 127, "perceptive", "male"),
  tape as Intent[],
);
const finish = (
  s: State,
  choice: BloodAction["choice"],
  path = moves.slice(0, 5),
) =>
  dispatch(s, {
    type: "proofChronicle",
    action: { kind: "blood", choice, moves: path },
    id: "ferry-" + choice,
  });
it("伪帖须当场破刀，落败、撤回、超出胜局和复领奖均不结算", () => {
  expect(challengeInk(g, moves.slice(0, 5))?.outcome).toBe("win");
  expect(challengeInk(g, moves)).toBeUndefined();
  expect(finish(g, "bloodEdge", moves)).toBe(g);
  expect(finish(g, "bloodEdge", ["strike"])).toBe(g);
  expect(
    finish(
      { ...g, outerSea: { ...g.outerSea, location: "ruins" } },
      "bloodEdge",
    ).proofChronicle,
  ).toEqual(g.proofChronicle);
  for (const choice of ["bloodEdge", "bloodInk"] as const) {
    const n = finish(g, choice);
    expect(n).not.toBe(g);
    expect(validState(n)).toBe(true);
    expect(migrateSave(n)).toEqual(n);
    expect(() => migrateSave({ ...n, version: 131 })).toThrow();
    expect(n.seed).toBe(g.seed);
    expect(n.herbs).toBe(g.herbs);
    expect(n.month).toBe(g.month);
    expect(finish(n, choice === "bloodEdge" ? "bloodInk" : "bloodEdge")).toBe(
      n,
    );
  }
});
it("早期长春诀可按线索在第六合取胜，错招仍有代价", () => {
  const s = ferry(
    createGame("林知远", "wood", 277, "sturdy", "male"),
    readSpring as Intent[],
  );
  expect(challengeInk(s, moves)?.outcome).toBe("win");
  const wrong = moves.map(() => "strike" as const);
  expect(
    wrong.some(
      (_, i) => challengeInk(s, wrong.slice(0, i + 1))?.outcome === "loss",
    ),
  ).toBe(true);
  expect(finish(s, "bloodInk", moves)).not.toBe(s);
});
it("五篇功诀分别改变真实战斗的第三合、第四合攻防，错招或时机不对无增益", () => {
  for (const id of Object.keys(earnedArts) as Array<keyof typeof earnedArts>) {
    const art = earnedArts[id],
      turn = id.startsWith("crown") ? 2 : 3;
    const move = art.move,
      effect = move === "strike" ? "guard" : "strike";
    const s = structuredClone(g);
    s.proofChronicle!.entries.push({ fact: id, month: s.month, realm: 2 });
    const battle = { ...startRealmBattle(s, readiness(s).hp, 400), turn };
    const go = (state: State) =>
      tacticalPreview(state, {
        encounter: { attack: 50, hp: 400, pattern: [move] },
        battle,
        move,
        effect,
        useHerbs: false,
      });
    const plain = go(g)!,
      boosted = go(s)!;
    expect(earnedName(boosted.note)).toBe(art.name);
    expect(boosted.damage - plain.damage).toBe(100 * art.damage);
    expect(plain.incoming - boosted.incoming).toBe(100 * art.block);
    expect(earnedTurn(s, turn - 1, effect, move, true)).toBeUndefined();
    expect(earnedTurn(s, turn, move, move, true)).toBeUndefined();
    expect(earnedTurn(s, turn, effect, move, false)).toBeUndefined();
  }
});
it("古渡的选择带到会谷和归潮深殿，同样出招改变胜负时点或承伤", () => {
  function through(s: State, end: number) {
    return (tape as Intent[]).slice(360, end).reduce((n, a, i) => {
      const next = dispatch(n, { ...a, id: "run" + (i + 360) });
      expect(next).not.toBe(n);
      return next;
    }, s);
  }
  const base = through(g, 436);
  const edge = through(migrateSave(finish(g, "bloodEdge")), 436);
  expect(base.conclave.duel?.enemy).toBe(200);
  expect(edge.conclave.duel).toBeNull();
  expect(edge.conclave.last).toContain("纪闻霜");
  expect(edge.conclave.last).toContain("5 合取胜");
  const bare = through(g, 475),
    ink = through(migrateSave(finish(g, "bloodInk")), 475);
  expect(ink.conclave.last).toContain("照墨诀");
  expect(ink.conclave.duel!.hp - bare.conclave.duel!.hp).toBe(500);
  expect(bare.conclave.duel!.enemy - ink.conclave.duel!.enemy).toBe(300);
  expect(validState(edge)).toBe(true);
  expect(validState(ink)).toBe(true);
}, 30000);
