// @vitest-environment happy-dom
// Isolate the mocked pact route from cached checkpoints for the peaceful route.
import "./rival-policy";
import { beforeAll, expect, it } from "vitest";
import { migrateSave, validState, type State } from "../src/core";
import { conclavePlayer } from "../tools/conclave-checkpoint";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { conclaveRound, conclaveArtTell } from "../src/conclave/rules";
import { returnCord } from "../src/conclave/old-debt/return-cord";
import { fightWarning } from "../src/conclave/old-debt/combat";
import { trueBank, release } from "../src/conclave/old-debt/record";

let first: State;
beforeAll(() => {
  const p = conclavePlayer();
  p.arrive();
  p.herbs(24);
  p.work(20);
  p.act({ kind: "training", style: "ward" });
  p.battle("contest");
  p.battle("contest");
  p.act({ kind: "route", route: "current" });
  p.act({ kind: "prepare" });
  p.act({ kind: "enter" });
  first = p.state;
}, 30000);

function disputed() {
  const p = goldenCompletionPlayer(first);
  p.send({ type: "rivalDebt", action: trueBank(first) });
  p.send({ type: "rivalDebt", action: release(first) });
  return p.state;
}
const letter = (s: State) =>
  s.correspondence.letters.find((l) => l.id === "he-chong:practice:cord")!;

it("按练成信到初抵归潮的年月换招，途中撤回、分拓、无凭据都不能换招", () => {
  const s = disputed();
  expect(returnCord(s)?.art).toBe("cord");
  expect(fightWarning(s)).toContain("第四合");
  const practice = letter(s);
  practice.received = first.month - 240;
  expect(returnCord(s)?.say).toContain("20年前");
  expect(returnCord({...s,month:s.month+120})?.say).toContain("30年前");
  expect(returnCord({...s,month:s.month+120})?.art).toBe("cord");
  practice.received++;
  s.month += 120;
  expect(returnCord(s)?.art).toBeUndefined();
  practice.received--;
  s.conclave.rival!.claim = "split";
  expect(returnCord(s)).toBeUndefined();
  s.conclave.rival!.claim = "pass";
  expect(returnCord(s)).toBeUndefined();
  s.conclave.rival!.claim = release(first);
  s.correspondence.letters.splice(
    s.correspondence.letters.indexOf(practice),
    1,
  );
  expect(returnCord(s)?.art).toBeUndefined();
  expect(fightWarning(s)).not.toContain("第四合");
});

it.each([
  ["cord", "悬鞘式", "discern", "strike", 600, 0],
  ["wind", "回风扣", "discern", "discern", 600, 0],
  ["cord", "悬鞘式", "strike", "guard", 0, -400],
  ["wind", "回风扣", "strike", "guard", 0, -400],
] as const)(
  "贺崇 %s %s 遇到 %s 会变招，第四合单次结算，读档推演一致",
  (art, name, third, answer, damage, incoming) => {
    const s = disputed();
    s.secretPact.preparation = "light";
    letter(s).id = "he-chong:practice:" + art;
    expect(validState(s)).toBe(true);
    const p = goldenCompletionPlayer(s);
    p.act({ kind: "fight" });
    for (const move of ["discern", "strike", third] as const)
      p.act({ kind: "move", move, useHerbs: false });
    const restored = migrateSave(JSON.parse(JSON.stringify(p.state)))!;
    expect(conclaveArtTell(restored)).toContain(name);
    const archived = structuredClone(restored);
    archived.conclave.duel!.effort = null;
    expect(validState(archived)).toBe(true);
    expect(conclaveArtTell(archived)).not.toContain(name);
    for (const move of ["guard", "strike", "discern"] as const) {
      const q = conclaveRound(restored, move, false)!;
      const b = conclaveRound(archived, move, false)!;
      expect(q.damage - b.damage).toBe(move === answer ? damage : 0);
      expect(q.incoming - b.incoming).toBe(
        move === answer ? incoming : move === "guard" ? 0 : 400,
      );
      const fork = p.fork();
      fork.act({ kind: "move", move, useHerbs: false });
      if (q.battle.hp === 0) {
        expect(fork.state.conclave.duel).toBeNull();
        expect(fork.state.injury).toBeGreaterThan(s.injury);
      } else {
        expect(fork.state.conclave.duel).toMatchObject({
          turn: 4,
          hp: q.battle.hp,
          enemy: q.battle.enemy,
        });
      }
      expect(fork.state).toMatchObject({
        month: s.month,
        seed: s.seed,
        herbs: s.herbs,
      });
      expect(conclaveArtTell(fork.state)).not.toContain(name);
    }
  },
);

it("失符后仍有贺崇换招，阵钉先挡再抢，分拓不触发第四合变招", () => {
  const lost = goldenCompletionPlayer(first);
  lost.send({
    type: "rivalDebt",
    action: trueBank(first) === "wake" ? "lamp" : "wake",
  });
  const s = lost.state;
  s.secretPact.preparation = "anchor";
  const p = goldenCompletionPlayer(s);
  p.act({ kind: "fight" });
  for (const move of ["discern", "strike", "guard"] as const)
    p.act({ kind: "move", move, useHerbs: false });
  expect(conclaveArtTell(p.state)).toContain("鞘口");
  expect(conclaveRound(p.state, "strike", false)?.exchange.note).toContain(
    "击断绳头",
  );
  const split = structuredClone(p.state);
  split.conclave.rival!.bank = trueBank(first);
  split.conclave.rival!.claim = "split";
  expect(conclaveArtTell(split)).toBe("");
  expect(conclaveRound(split, "strike", false)?.exchange.note).not.toContain(
    "击断绳头",
  );
});
