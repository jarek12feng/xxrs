import { withoutOriginRoad } from "./legacy-world";
import { it, expect } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { resume, type RiftAction } from "../src/retreat-rift/rules";
import { stroke, tell } from "../src/retreat-rift/encounter";
import { closerWin, recall } from "../src/retreat-rift/close-call";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { mistCheckpoint } from "../tools/mist-checkpoint";
function send(s: State, step: Exclude<RiftAction["step"], "burn">) {
  const index = s.rift?.phase === "active" ? s.rift.path.length : 0;
  return dispatch(s, {
    id: "tactics-" + index,
    type: "rift",
    action: { step, index },
  });
}
function play(s: State, step: Exclude<RiftAction["step"], "burn">) {
  const n = send(s, step);
  expect(n).not.toBe(s);
  expect(validState(n)).toBe(true);
  expect(n.month).toBe(s.month);
  return n;
}
function read(s: State) {
  for (let i = 0; i < 6; i++) {
    const r = resume(s)!.run;
    if (r.outcome === "win") return s;
    s = play(s, tell(r));
  }
  return s;
}
function third() {
  return play(
    read(play(read({ ...outerSeaCheckpoint("blade"), seed: 1 }), "undertow")),
    "deeper",
  );
}
it("仅金丹与元婴异象二三重起手可引锋，蓄满后继续守会被绕背", () => {
  const early = play(read(mistCheckpoint()), "deeper");
  expect(send(early, "whet")).toBe(early);
  const start = outerSeaCheckpoint("blade");
  expect(send(start, "provoke")).toBe(start);
  const s = third();
  const next = play(s, "whet");
  expect(migrateSave({ ...withoutOriginRoad(s), version: 120 })).toEqual(withoutOriginRoad(s));
  expect(() => migrateSave({ ...withoutOriginRoad(next), version: 120 })).toThrow();
  expect(send(next, "provoke")).toBe(next);
  expect(next.seed).toBe(s.seed);
  const after = play(next, "guard");
  expect(play(migrateSave(JSON.parse(JSON.stringify(next))), "guard")).toEqual(
    after,
  );
  const r = resume(after)!.run;
  expect(r.plan).toBe("charged");
  const cut = stroke(after, r, "strike")!;
  const miss = stroke(after, r, "guard")!;
  expect(cut.line).toContain("截势断流");
  expect(miss.line).toContain("绕背破防");
  expect(miss.parried).toBe(false);
  expect(cut.battle.hp).toBeGreaterThan(miss.battle.hp);
  expect(cut.battle.enemy).toBeLessThan(miss.battle.enemy);
  const fast = play(next, "strike");
  expect(resume(fast)!.run.line).toContain("抢攻");
  expect(resume(fast)!.run.battle.hp).toBeLessThan(r.battle.hp);
});
it("以伤换势看上合余势，临界三成可反扑，卸力和强攻有不同后果", () => {
  const s = third();
  const r = resume(play(s, "provoke"))!.run;
  expect(r.plan).toBe("exposed");
  const low = { ...r, battle: { ...r.battle, hp: r.battle.maxHp! * 0.3 } };
  const over = { ...r, battle: { ...low.battle, hp: low.battle.hp + 1 } };
  expect(stroke(s, over, "strike")!.burst).toBe(false);
  const cut = stroke(s, low, "strike")!;
  const guard = stroke(s, low, "guard")!;
  expect(cut.burst).toBe(true);
  expect(cut.battle.enemy).toBeLessThan(guard.battle.enemy);
  expect(guard.line).toContain("卸去追劲");
  expect(guard.plan).toBeUndefined();
});
it("收功才记录险胜，拒绝伪造战果，不以高气势胜利覆盖险胜", () => {
  const s = third();
  const win = read(s);
  expect(win.rift?.closest).toBeUndefined();
  const n = play(win, "take");
  const c = n.rift!.closest!;
  expect(c).toBeDefined();
  expect(n.log[0].text).toContain(recall(c).line);
  expect(closerWin(c, resume(win)!.run, s.month, 2, s.seed)).toBeUndefined();
  expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
  expect(() => migrateSave({ ...withoutOriginRoad(n), version: 120 })).toThrow();
  for (const change of [
    { month: n.month + 1 },
    { hp: 0 },
    { hp: c.maxHp },
    { last: "__proto__" },
    { layer: 3 },
    { realm: 3 },
  ]) {
    expect(
      validState({ ...n, rift: { ...n.rift, closest: { ...c, ...change } } }),
    ).toBe(false);
  }
});
