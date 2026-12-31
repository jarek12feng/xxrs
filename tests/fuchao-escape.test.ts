import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { hanEscapeWindow, lizhaoTell } from "../src/lizhao/combat";
import { pursuitAftermath } from "../src/lizhao/dialogue";
import { lizhaoQuote, type LizhaoAction } from "../src/lizhao/rules";
import { chooseLizhaoMove } from "../tools/lizhao-fixture";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { lizhaoRevisitCheckpoint } from "../tools/world-revisits-checkpoint";
import { withoutWorldDispatch } from "./legacy-world";

const escape = { kind: "withdraw", route: "shoal" } as const satisfies LizhaoAction;

it("辨清韩砺舟换位后可终结追索护药，继续交锋则须击败他才能取契", () => {
  const p = goldenCompletionPlayer(lizhaoRevisitCheckpoint("seize"));
  p.lizhao({ kind: "rumor" });
  p.lizhao({ kind: "respond", response: "ambush" });
  p.lizhao({ kind: "fight" });
  expect(lizhaoQuote(p.state, escape).error).toContain("辨清脚步");
  expect(dispatch(p.state, { type: "lizhao", action: escape, id: "early-shoal" })).toBe(p.state);
  const wrongBeat = goldenCompletionPlayer(p.state);
  wrongBeat.lizhao({ kind: "move", move: "discern" });
  expect(hanEscapeWindow(wrongBeat.state)).toBe(false);

  p.lizhao({ kind: "move", move: "guard" });
  expect(lizhaoTell(p.state)).toContain("右脚却已踏上外礁");
  p.lizhao({ kind: "move", move: "discern" });
  const legacy = withoutWorldDispatch(p.state);
  expect(() => migrateSave({ ...legacy, version: 91 })).toThrow("原档未修改");
  const beforeFork = migrateSave(p.state);
  expect(beforeFork).toEqual(p.state);
  expect(hanEscapeWindow(beforeFork)).toBe(true);
  expect(lizhaoTell(beforeFork)).toContain("此合可以带药离湾");
  expect(lizhaoQuote(beforeFork, { kind: "expose" }).error).toBeTruthy();

  const ordinary = goldenCompletionPlayer(beforeFork);
  ordinary.lizhao({ kind: "withdraw" });
  expect(ordinary.state.lizhao.pursuit).toBe("warned");
  expect(lizhaoQuote(ordinary.state, { kind: "respond", response: "ambush" }).error).toBe("");

  const leaving = goldenCompletionPlayer(beforeFork);
  leaving.lizhao(escape);
  expect(leaving.state.lizhao).toMatchObject({
    location: "harbor", response: "none", pursuit: "evaded", duel: null, reagent: beforeFork.lizhao.reagent,
  });
  expect(leaving.state.nascentSoul.marrow).toBe(beforeFork.nascentSoul.marrow);
  for (const key of ["month", "age", "injury", "herbs", "stones", "seed"] as const)
    expect(leaving.state[key]).toBe(beforeFork[key]);
  expect(pursuitAftermath(leaving.state.lizhao)?.marker).toContain("外礁");
  expect(lizhaoQuote(leaving.state, escape).error).toBeTruthy();
  expect(lizhaoQuote(leaving.state, { kind: "respond", response: "ambush" }).error).toBeTruthy();
  expect(lizhaoQuote(leaving.state, { kind: "expose" }).error).toBeTruthy();
  expect(() => migrateSave({ ...withoutWorldDispatch(leaving.state), version: 91 })).toThrow();

  const chasing = goldenCompletionPlayer(beforeFork);
  chasing.lizhao({ kind: "move", move: "strike" });
  expect(hanEscapeWindow(chasing.state)).toBe(false);
  chasing.until(
    () => !chasing.state.lizhao.duel,
    () => chasing.lizhao({ kind: "move", move: chooseLizhaoMove(chasing.state) }),
    "韩砺舟雇契",
    15,
  );
  expect(chasing.state.lizhao.pursuit).toBe("defeated");
  chasing.lizhao({ kind: "expose" });
  expect(chasing.state.lizhao.pursuit).toBe("exposed");
  expect(pursuitAftermath(chasing.state.lizhao)?.marker).toContain("雇契");
  expect(lizhaoQuote(leaving.state, { kind: "resupply" }).stones - lizhaoQuote(chasing.state, { kind: "resupply" }).stones).toBe(800);

  const failing = structuredClone(beforeFork);
  failing.lizhao.duel!.hp = 1;
  expect(validState(failing)).toBe(true);
  const dead = dispatch(failing, { id: "press-under-mortal-risk", type: "lizhao", action: { kind: "move", move: "discern" } });
  expect(dead.status).toBe("dead");
  expect(dead.lizhao.pursuit).toBe("confront");
  expect(dispatch(dead, { id: "shoal-after-death", type: "lizhao", action: escape })).toBe(dead);
});
