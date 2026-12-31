import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { contestPressure } from "../src/sect-contest/last-stand";
import { contestRound, contestError, type ContestAction } from "../src/sect-contest/rules";

function play(s: State, action: ContestAction) {
  return dispatch(s, {
    id: "two-" + s.sectContest.results.length + "-" + action.kind + "-" + s.sectContest.duel?.turn,
    type: "sectContest",
    action,
  });
}
const starts: State[] = [];
beforeAll(() => {
  let s = play(contestCheckpoint(true), { kind: "enter" });
  for (let i = 0; i < 3; i++) {
    const start = play(s, { kind: "fight" });
    starts.push(start);
    s = play(start, { kind: "withdraw" });
  }
});
const move = (s: State, choice = contestPressure(s.sectContest)!.response) =>
  play(s, { kind: "move", move: choice });
it.each([0, 1, 2])("出招前已定来招，试算不消耗，重载只结算一次 %i", (i) => {
  const s = starts[i]!,
    before = structuredClone(s),
    d = s.sectContest.duel!;
  expect(d.dueling).toBeDefined();
  const plan = contestPressure(s.sectContest)!.plan!;
  for (const m of ["guard", "strike", "discern"] as const)
    expect(contestRound(s, m)?.exchange.intent).toBe(plan.skill.name);
  expect(s).toEqual(before);
  const n = move(s);
  expect(n.sectContest.duel!.dueling!.mana).toBe(d.dueling!.mana - plan.skill.cost);
  expect(n.month).toBe(s.month);
  expect(n).toEqual(move(migrateSave(JSON.parse(JSON.stringify(s)))));
  expect(
    dispatch(n, { id: n.seen.at(-1)!, type: "sectContest", action: { kind: "move", move: "strike" } }),
  ).toBe(n);
});
it("许砚舟迎抢攻换掌，护器只用一次", () => {
  const press = move(starts[0]!, "strike"),
    safe = move(starts[0]!);
  expect(press.sectContest.duel?.dueling?.uses).toBe(0);
  expect(safe.sectContest.duel?.dueling?.uses).toBe(1);
  expect(contestPressure(press.sectContest)?.plan?.skill.name).not.toBe(
    contestPressure(safe.sectContest)?.plan?.skill.name,
  );
  expect(move(press, "strike").sectContest.duel?.dueling?.uses).toBe(0);
});
it("招式耗灵、基本功回灵，耗尽后双方都还有合法的下一手", () => {
  const s = starts[0]!;
  const spell = { kind: "move", move: "guard", art: "springBind" } as const;
  const next = play(s, spell);
  expect(next.sectContest.duel!.dueling!.playerMana).toBe(4);
  expect(move(next).sectContest.duel!.dueling!.playerMana).toBe(5);
  expect(s.herbs - next.herbs).toBe(1);
  for (const start of starts) {
    const b = structuredClone(start);
    b.sectContest.duel!.dueling!.mana = 0;
    const plan = contestPressure(b.sectContest)!.plan!;
    expect(plan.skill.cost).toBe(0);
    expect(plan.skill.name).toBe("收势吐纳");
    expect(move(b).sectContest.duel!.dueling!.mana).toBe(3);
  }
});
it("同一手错招，守关钟用过后少挡六十气势", () => {
  const ready = starts[0]!,
    spent = structuredClone(ready);
  spent.sectContest.duel!.dueling!.uses = 0;
  expect(contestRound(spent, "strike")!.damage - contestRound(ready, "strike")!.damage).toBe(60);
});
it("温序以丹瓶续气，抢断使他失去这次恢复", () => {
  const s = move(starts[1]!);
  expect(contestPressure(s.sectContest)?.plan?.skill.name).toBe("续炉息");
  const stopped = move(s, "strike"),
    allowed = move(s, "guard");
  expect(allowed.sectContest.duel!.dueling!.mana).toBeGreaterThan(stopped.sectContest.duel!.dueling!.mana);
  expect(allowed.sectContest.last).toContain("回气");
  expect(stopped.sectContest.last).toContain("打断");
});
it("沈砺蓄满剑势，抢入空门可断剑，正面硬接仍须付代价", () => {
  const s = move(move(starts[2]!));
  expect(s.sectContest.duel?.dueling?.focus).toBe(2);
  expect(contestPressure(s.sectContest)?.plan?.skill.name).toBe("剑气归一");
  const cut = contestRound(s, "strike")!,
    hit = contestRound(s, "guard")!;
  expect(cut.incoming).toBeLessThan(hit.incoming);
  expect(cut.exchange.note).toContain("打断");
  expect(move(s).sectContest.duel?.dueling?.focus).toBe(0);
});
it("双方灵力不足时只能换招，错误指令不花资源", () => {
  const s = structuredClone(starts[0]!);
  expect(s.sectContest.duel?.dueling).toBeDefined();
  const pool = s.sectContest.duel!.dueling!;
  pool.playerMana = pool.mana = 0;
  const a = { kind: "move", move: "guard", art: "springBind" } as const;
  expect(contestError(s, a)).toContain("灵力");
  expect(contestRound(s, a.move, a.art)).toBeNull();
  expect(play(s, a)).toBe(s);
  expect(contestPressure(s.sectContest)?.plan?.skill.cost).toBe(0);
  const n = move(s, "guard").sectContest.duel!.dueling!;
  expect(n.playerMana).toBeGreaterThan(0);
  expect(n.mana).toBeGreaterThan(0);
});
it("当前档继续原局，拒绝旧版、越界与跨代伪造", () => {
  const s = starts[0]!;
  expect(s.sectContest.duel?.dueling).toBeDefined();
  const old = { ...beforeCrossing(s), version: 158 };
  expect(() => migrateSave(old)).toThrow();
  delete old.sectContest.duel!.dueling;
  expect(() => migrateSave(old)).toThrow("原档未修改");
  const resumed = migrateSave(s);
  expect(move(resumed)).toEqual(move(s));
  expect(
    play(play(resumed, { kind: "withdraw" }), { kind: "fight" }).sectContest.duel?.dueling,
  ).toBeDefined();
  for (const patch of [
    { mana: -1 },
    { playerMana: 1.5 },
    { focus: 5 },
    { uses: 2 },
    { mana: 999 },
    { unexpected: true },
  ]) {
    const bad = structuredClone(s);
    Object.assign(bad.sectContest.duel!.dueling!, patch);
    expect(validState(bad)).toBe(false);
    expect(() => migrateSave(bad)).toThrow();
  }
});
