import { conclaveRound } from "../src/conclave/rules";
import { nextExchange } from "../src/conclave/next-exchange";
import { conclavePhase } from "../src/conclave/phases";

import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  conclaveCheckpoint,
} from "../tools/conclave-checkpoint";
import { conclaveCalendar, conclaveEdition } from "../src/conclave/calendar";
import { conclaveQuote, type ConclaveAction } from "../src/conclave/rules";

const baseline = conclaveCheckpoint();
function fixture(edition = 1, start = baseline) {
  const s = structuredClone(start),
    month = conclaveEdition(s, edition)!.openAt;
  s.age += month - s.month;
  s.month = month;
  s.outerSea.reminded = true;
  s.conclave.location = "court";
  s.conclave.introduced = true;
  s.stones = 500;
  s.herbs = 80;
  expect(validState(s)).toBe(true);
  return s;
}

let serial = 0;
function act(s: State, action: ConclaveAction) {
  const n = dispatch(s, {
    type: "conclave",
    action,
    id: `tourney-${++serial}`,
  });
  expect(n).not.toBe(s);
  expect(validState(n), JSON.stringify(n.conclave)).toBe(true);
  return n;
}

it('本届退赛后可直接候至下一届，实扣年月且不补发奖品', () => {
  let s = act(fixture(), {kind: 'tournament'});
  expect(conclaveCalendar(s).waitMeeting).toBeNull();
  expect(conclaveQuote(s, {kind:'wait', until:'meeting'}).error).toBeTruthy();
  s = act(s, {kind:'withdraw'});
  const next = conclaveCalendar(s).next!;
  expect(conclaveCalendar(s).waitMeeting?.openAt).toBe(next.openAt);
  const months = next.openAt - s.month;
  expect(conclaveQuote(s, {kind:'wait', until:'meeting'}).months).toBe(months);
  const n = act(s, {kind:'wait', until:'meeting'});
  expect(n.month).toBe(next.openAt);
  expect(n.age - s.age).toBe(months);
  expect(n.stones).toBe(s.stones);
  expect(n.herbs).toBe(s.herbs);
  expect(n.conclave.tournament.championEdition).toBeNull();
  expect(conclaveCalendar(n).registrationError).toBe('');
  expect(conclaveCalendar(n).waitMeeting).toBeNull();
});

it("试招能看见暗潮，开局先守再辨才可借潮，重载与结算一致", () => {
  for (const [main, response, title, feedback] of [
    ["spring", "guard", "引潮回春", "拢起青气"],
    ["blade", "strike", "借暗潮破印", "托起"],
    ["breath", "discern", "循潮照印", "逆行"],
  ] as const) {
    let s = act(fixture(1, conclaveCheckpoint(main)), { kind: "tournament" });
    for (const move of ["guard", "discern"] as const) {
      const copy = structuredClone(s);
      const result = conclaveRound(s, move)!;
      const next = nextExchange(s, move, result);
      expect(s).toEqual(copy);
      expect(next).toBe(move === "guard" ? "暗潮" : title);
      s = migrateSave(act(s, { kind: "move", move }));
      expect(conclavePhase(s)?.title).toBe(next);
    }
    const hit = conclaveRound(s, response)!;
    expect(hit.exchange.note).toContain(feedback);
    const after = act(s, { kind: "move", move: response });
    expect(after.conclave.duel?.enemy).toBe(hit.battle.enemy);
    expect(conclavePhase(after)?.window).toBeUndefined();
  }
  let other = act(fixture(), { kind: "tournament" });
  for (const move of ["strike", "discern"] as const) other = act(other, { kind: "move", move });
  expect(conclavePhase(other)?.window).toBeUndefined();
});

it("霜影与潮掌按时机反制，换势和终局不留旧提示", () => {
  for (const edition of [2, 3]) {
    const s = act(fixture(edition), { kind: "tournament" });
    const d = s.conclave.duel!;
    d.enemy = 12000;
    d.turn = 3;
    d.effect = "discern";
    d.effort!.moves.discern = 3;
    const title = edition === 2 ? "分水截掌" : "踏影截剑";
    expect(conclavePhase(s)?.title).toBe(title);
    expect(conclaveRound(s, "strike")!.exchange.note).toContain(edition === 2 ? "干纹" : "手腕");
    d.effect = "guard";
    expect(conclavePhase(s)?.window).toBeUndefined();
    d.enemy = 100;
    expect(nextExchange(s, "strike", conclaveRound(s, "strike")!)).toBeUndefined();
  }
});
