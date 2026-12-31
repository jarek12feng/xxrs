import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, type State } from "../src/core";
import { type CombatArt, type Move } from "../src/combat";

import { lizhaoRound } from "../src/lizhao/combat";
import { type LizhaoAction } from "../src/lizhao/rules";
import { condensationCheckpoint } from "../tools/golden-core-checkpoint";
import { lizhaoCheckpoint } from "../tools/lizhao-checkpoint";
import { chooseLizhaoMove } from "../tools/lizhao-fixture";
import { seaPlayer } from "../tools/outer-sea-checkpoint";

const sites = ["garden", "outer", "inner"] as const;
type Site = (typeof sites)[number];
const starts = {} as Record<Site, State>;
beforeAll(() => {
  const g = seaPlayer(condensationCheckpoint());
  g.work(300);
  g.herbs(12);
  for (const action of [{ kind: "prepare" }, { kind: "route", route: "alone" }, { kind: "fight" }] as const)
    g.send({ type: "goldenCore", action });
  starts.garden = g.state;
  const p = seaPlayer(lizhaoCheckpoint());
  const act = (action: LizhaoAction) => p.send({ type: "lizhao", action });
  act({ kind: "visit" });
  act({ kind: "route", route: "independent" });
  act({ kind: "prepare", preparation: "purify" });
  act({ kind: "enter" });
  act({ kind: "fight" });
  starts.outer = p.state;
  while (p.state.lizhao.duel) act({ kind: "move", move: chooseLizhaoMove(p.state) });
  act({ kind: "deeper" });
  act({ kind: "fight" });
  starts.inner = p.state;
});

function command(s: State, move: Move, art?: CombatArt) {
  const action = { kind: "move", move, art } as const;
  const id = "garden-" + (s.goldenCore.duel ?? s.lizhao.duel)!.turn;
  return s.goldenCore.duel ? { type: "goldenCore", action, id } as const : { type: "lizhao", action, id } as const;
}
function prepare(s: State, setup: readonly Move[]) {
  for (const move of setup) {
    s = dispatch(s, command(s, move));
    expect(validState(s)).toBe(true);
  }
  return s;
}

it("离照内层卸尽石臂时保留长春守势免耗，主动运瓶耗一草且回气止于上限", () => {
  const s = prepare(structuredClone(starts.inner), ["strike"]);
  const d = s.lizhao.duel!;
  d.toxin = 44;
  d.hp = d.maxHp! - 100;
  expect(lizhaoRound(s, "guard")).toMatchObject({ incoming: 0, healing: 0, herbs: 0 });
  const forecast = lizhaoRound(s, "guard", "vialStream")!;
  expect(forecast).toMatchObject({ incoming: 0, herbs: 1, healing: 100 });
  const next = dispatch(s, command(s, "guard", "vialStream"));
  expect(validState(next)).toBe(true);
  expect(next.lizhao.duel?.hp).toBe(d.maxHp);
  expect(next.herbs).toBe(s.herbs - 1);
});
