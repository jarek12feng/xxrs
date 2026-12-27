import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import type { Move } from "../src/combat";
import { hanEscapeWindow, lizhaoRound, lizhaoTell } from "../src/lizhao/combat";
import { hanArtContext, hanCurrent } from "../src/lizhao/han-current";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { lizhaoRevisitCheckpoint } from "../tools/world-revisits-checkpoint";

let bay: State;
beforeAll(() => {
  const p = goldenCompletionPlayer(lizhaoRevisitCheckpoint("seize"));
  p.lizhao({ kind: "rumor" });
  p.lizhao({ kind: "respond", response: "company" });
  p.lizhao({ kind: "fight" });
  bay = p.state;
});

function lastCut(effect: Move, turn = 6) {
  const s = structuredClone(bay);
  const d = s.lizhao.duel!;
  Object.assign(d, { turn, effect, enemy: d.maxEnemy! * 7 / 20 });
  if (d.rival) d.rival.history = "d" + effect[0];
  return s;
}

function play(s: State, move: Move) {
  return dispatch(s, { type: "lizhao", action: { kind: "move", move }, id: "last-cut-" + s.lizhao.duel!.turn });
}

it("伏潮湾新局记招蓄力，旧局不补，灵力不可伪造", () => {
  const d = bay.lizhao.duel!;
  expect(d.rival).toBeDefined();
  expect(hanArtContext(bay)?.dueling).toEqual(d.rival!.pools);
  const next = play(bay, "guard");
  expect(next.lizhao.duel?.rival).toMatchObject({ history: "g", pools: { focus: 1, mana: d.rival!.pools.mana - 1 } });
  expect(next.lizhao.last).toContain("横刀压浪");
  const old = structuredClone(next);
  delete old.lizhao.duel!.rival;
  expect(play(migrateSave(old), "discern").lizhao.duel?.rival).toBeUndefined();
  const bad = structuredClone(next);
  bad.lizhao.duel!.rival!.pools.mana = 99;
  expect(validState(bad)).toBe(false);
});

it.each([
  ["strike", "guard", "双手", "双臂震开"],
  ["guard", "discern", "碎贝", "截在了半途"],
  ["discern", "strike", "肋下", "抢入他肋下"],
] as const)("韩砺舟剩三成半时记住上一合 %s，起势、术法和结算同步改变", (previous, move, cue, result) => {
  const s = lastCut(previous);
  const d = s.lizhao.duel!;
  d.enemy++;
  expect(hanCurrent(s)).toMatchObject({ desperate: false, tell: "guard" });
  d.enemy--;
  expect(hanCurrent(s)).toMatchObject({ desperate: true, tell: move });
  expect(hanArtContext(s)?.tell).toBe(move);
  expect(lizhaoTell(s)).toContain(cue);
  const quote = lizhaoRound(s, move)!;
  expect(quote.exchange.correct).toBe(true);
  expect(quote.exchange.contact).toContain(result);
  const reloaded = migrateSave(JSON.parse(JSON.stringify(s)));
  expect(lizhaoTell(reloaded)).toBe(lizhaoTell(s));
  const next = play(reloaded, move);
  expect(next).toEqual(play(s, move));
  expect(next.lizhao.duel).toMatchObject({ ...quote.battle, effect: move });
  expect(next.lizhao.last).toContain(result);
  expect(next.month).toBe(s.month);
  expect(next.seed).toBe(s.seed);
  expect(validState(next)).toBe(true);
});

it("打断回刀比只让过刀口更能削势，辨出贴水虚招不会凭空出现退路", () => {
  const s = lastCut("guard");
  const broken = lizhaoRound(s, "discern")!;
  const partial = lizhaoRound(s, "strike")!;
  const miss = lizhaoRound(s, "guard")!;
  expect(partial.exchange.correct).toBe(true);
  expect(partial.exchange.contact).toContain("刀势还没断");
  expect(miss.exchange.correct).toBe(false);
  expect(broken.damage).toBeGreaterThan(partial.damage);
  expect(broken.incoming).toBeLessThan(miss.incoming);
  expect(hanEscapeWindow(play(s, "discern"))).toBe(false);
});

it("残势仍能辨礁离湾，追刀仍会引出旧回浪，两者优先于普通变招", () => {
  const s = lastCut("guard", 7);
  expect(lizhaoTell(s)).toContain("踏上外礁");
  const read = play(s, "discern");
  expect(hanEscapeWindow(read)).toBe(true);
  expect(hanCurrent(read)).toMatchObject({ desperate: false, opening: true, tell: "strike" });
  expect(lizhaoTell(read)).toContain("带药离湾");
  const chase = play(s, "strike");
  expect(hanCurrent(chase)).toMatchObject({ desperate: false, turns: true, tell: "discern" });
  expect(hanArtContext(chase)?.swordPursuit).toBe("bait");
  expect(lizhaoTell(chase)).toContain("白线倒行");
});

it("由满势踏入残势，继续架刀逼出贴水虚招，再截回刀取契", () => {
  let s = bay;
  for (const move of ["guard", "discern", "strike", "guard", "guard"] as const) {
    expect(hanCurrent(s)?.desperate).toBe(false);
    s = play(s, move);
  }
  expect(hanCurrent(s)).toMatchObject({ desperate: true, tell: "guard" });
  const parry = play(s, "guard");
  expect(parry.lizhao.last).toContain("双臂震开");
  expect(hanCurrent(parry)).toMatchObject({ desperate: true, tell: "discern" });
  const won = play(parry, "discern");
  expect(won.lizhao).toMatchObject({ pursuit: "defeated", duel: null });
  expect(validState(won)).toBe(true);
});
