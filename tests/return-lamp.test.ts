import { withoutShadows } from "./legacy-world";
import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { goldenCompletionPlayer, goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { chooseLizhaoMove } from "../tools/lizhao-fixture";
import { mooring, type LampAction } from "../src/outer-sea/beacon/case";
import { firstLampLetter, reliefReady } from "../src/outer-sea/beacon/record";
import { lampLetters, lampReply } from "../src/outer-sea/beacon/letters";
import { revisitQuote } from "../src/world-revisits/rules";

import { lizhaoExchange, lizhaoTell } from "../src/lizhao/combat";

let base: State;
beforeAll(() => {
  base = goldenLateCheckpoint();
}, 30000);
function play(s: State, ...actions: LampAction[]) {
  const p = goldenCompletionPlayer(s);
  for (const action of actions) p.send({ type: "lamp", action });
  return p.state;
}
function enter(s: State) {
  return play(s, mooring(s), "hear", "rope", "seal");
}
function finish(s: State) {
  return play(enter(s), "haul", "develop", "question", "family", "learn", "fleet");
}
it("岛上未重逢也可自己悟招，月后夜航交货，供词与渡册各有下文", () => {
  const s = finish(base);
  expect(s.outerSea.lamp).toMatchObject({ partner: "wen", rescue: "haul", learned: true });
  expect([s.month, s.herbs, s.stones, s.seed, s.social]).toEqual([
    base.month,
    base.herbs,
    base.stones,
    base.seed,
    base.social,
  ]);
  expect(lampReply(s, "gu")?.join("")).toContain("肯听");
  expect(lampReply(s, "gu")?.join("")).not.toContain("六家都去过了");
  const herbs = (state: State) => revisitQuote(state, { site: "ferry", offer: "herbs" });
  expect(herbs(s)).toEqual(herbs(base));
  const p = goldenCompletionPlayer(s);
  p.send({ type: "advance", activity: "work", months: 1 });
  expect(lampReply(p.state, "gu")?.join("")).toContain("六家都去过了");
  expect(herbs(p.state)?.reward.herbs).toBe(5);
  expect(herbs(p.state)?.cost).toEqual(herbs(base)?.cost);
  expect(
    p.state.correspondence.letters.filter((l) => ["return-lamp:home", "return-lamp:fleet"].includes(l.id)),
  ).toHaveLength(2);
  expect(lampLetters(p.state).some((l) => l.body.includes("两个字还在"))).toBe(true);
});
it("顾沧遥按第一封信的月份动工，迟到也能查案", () => {
  const first = base.correspondence.letters.find((l) => l.id === firstLampLetter)!;
  expect(first).toBeTruthy();
  const when = (n: number) => ({ ...base, month: first.received + n });
  expect(reliefReady(when(2))).toBe(false);
  expect(reliefReady(when(3))).toBe(true);
  expect(lampLetters(when(3)).at(-1)?.id).toBe("return-lamp:posts");
});
it("拒绝旧档、伪造、跳步、重取、异地和锁定命令", () => {
  const done = finish(base);
  const invalid = (s: State, action: LampAction) =>
    expect(dispatch(s, { type: "lamp", id: "invalid-lamp", action })).toBe(s);
  for (const a of ["learn", "slack", "develop", "public", "fleet", "seal"] as const) {
    invalid(base, a);
    invalid(done, a);
  }
  invalid({ ...base, outerSea: { ...base.outerSea, location: "home" } }, mooring(base));
  invalid({ ...base, status: "dead" }, mooring(base));
  invalid(base, mooring(base) === "east" ? "west" : "east");
  expect(() => migrateSave({ ...withoutShadows(base), version: 94 })).toThrow("原档未修改");
  expect(() => migrateSave({ ...withoutShadows(done), version: 94 })).toThrow();
  for (const lamp of [
    { foundAt: 0, learned: true },
    { ...done.outerSea.lamp, partner: "x" },
    { ...done.outerSea.lamp, mountedAt: done.month + 1 },
    { ...done.outerSea.lamp, rescue: undefined },
  ])
    expect(validState({ ...base, outerSea: { ...base.outerSea, lamp } })).toBe(false);
});
it.each(["spring", "blade", "breath"] as const)(
  "%s 两战仅第一股黑沫守势增加600，无额外排毒、续航和重复加成",
  (main) => {
    const p = goldenCompletionPlayer(finish(goldenLateCheckpoint(main)));
    p.rest();
    p.work(180);
    p.herbs(32);
    p.lizhao({ kind: "visit" });
    p.lizhao({ kind: "route", route: "cooperate" });
    p.lizhao({ kind: "prepare", preparation: "purify" });
    p.lizhao({ kind: "enter" });
    for (const kind of ["outer", "inner"] as const) {
      if (kind === "inner") p.lizhao({ kind: "deeper" });
      p.lizhao({ kind: "fight" });
      const turn = kind === "outer" ? 1 : 0;
      if (turn) p.lizhao({ kind: "move", move: "discern" });
      const s = p.state;
      const plain = structuredClone(s);
      delete plain.outerSea.lamp!.learned;
      expect(lizhaoTell(s)).toContain("三下");
      const extra = lizhaoExchange(s, "guard")!,
        old = lizhaoExchange(plain, "guard")!;
      expect(extra.damage - old.damage).toBe(600);
      expect(extra.note).toContain("回澜劲");
      expect([extra.toxin, extra.incoming, extra.healing, extra.herbs]).toEqual([
        old.toxin,
        old.incoming,
        old.healing,
        old.herbs,
      ]);
      for (const move of ["discern", "strike"] as const)
        expect(lizhaoExchange(s, move)).toEqual(lizhaoExchange(plain, move));
      const repeated = structuredClone(s);
      repeated.lizhao.duel!.turn += 3;
      expect(lizhaoExchange(repeated, "guard")?.note).not.toContain("回澜劲");
      const compare = (start: State) => {
        const branch = goldenCompletionPlayer(start);
        branch.lizhao({ kind: "move", move: "guard" });
        expect(branch.state.lizhao.duel!.enemy).toBe(
          start.lizhao.duel!.enemy - lizhaoExchange(start, "guard")!.damage,
        );
        let count = turn + 1;
        while (branch.state.lizhao.duel && count++ < 18)
          branch.lizhao({ kind: "move", move: chooseLizhaoMove(branch.state) });
        expect(branch.state.status).toBe("alive");
        return count;
      };
      const before = compare(plain),
        after = compare(s);
      if (main === "blade" && kind === "inner") expect([before, after]).toEqual([9, 8]);
      expect(after).toBeLessThanOrEqual(before);
      p.lizhao({ kind: "move", move: "guard" });
      p.until(
        () => !p.state.lizhao.duel,
        () => p.lizhao({ kind: "move", move: chooseLizhaoMove(p.state) }),
        "战后",
        18,
      );
    }
    expect(p.state.lizhao.cleared).toBe(true);
  },
  30000,
);
