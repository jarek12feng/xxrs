import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { moves, warRound, warPosition } from "../src/nascent-journey/war/bout";
import {
  invitationChoices,
  keeperCast,
  qualifies,
  standing,
} from "../src/nascent-journey/war/invitations";
import { gateBonus } from "../src/nascent-journey/ending-state";
import { endingTrialPreview } from "../src/nascent-journey/ending-trials";
import { nascentJourneySound } from "../src/nascent-journey/action-sound";
import { warReview } from "../src/nascent-journey/war/news";
import { northernVoices } from "../src/nascent-journey/war/dialogue";
import { type NascentJourneyMove } from "../src/nascent-journey/rules";
import {
  finishGoldenCompletion,
  goldenLateCheckpoint,
} from "../tools/golden-completion-checkpoint";
import prior from "../docs/old-sites-20261120/ordinary-before-gate.json";

let serial = 0;
function send(s: State, kind: NascentJourneyMove) {
  return dispatch(s, {
    type: "nascentJourney",
    action: { kind },
    id: "duel-" + kind + "-" + ++serial,
  });
}
function play(s: State, ...actions: NascentJourneyMove[]) {
  for (const kind of actions) {
    const after = send(s, kind);
    expect(after, kind).not.toBe(s);
    expect(validState(after), kind).toBe(true);
    s = after;
  }
  return s;
}
function win(s: State) {
  for (let i = 0; i < 8; i++) {
    const tell = warPosition(s)?.enemy.pressure;
    if (!tell) break;
    const move = moves[tell.response];
    s = play(s, move);
  }
  return s;
}
describe("古渡问剑与半门问道", () => {
  it("旧档回古渡，按当世真身约战，不领印也能夺魁。招式传到下一场", () => {
    const ferry = play(migrateSave(prior), "returnFerry");
    expect(invitationChoices(ferry)).toEqual([
      "inviteJi",
      "inviteGu",
      "inviteQue",
      "inviteRiser",
    ]);
    const first = play(ferry, "inviteJi");
    expect(migrateSave(first)).toEqual(first);
    expect(send(first, "inviteGu")).toBe(first);
    expect(send(first, "visitGate")).toBe(first);
    expect(() => migrateSave({ ...first, version: 156 })).toThrow();
    const left = play(first, "warRetreat");
    expect(left.nascentJourney.war?.invitations?.inviteJi?.answer).toBe("left");
    let s = left;
    for (const k of [
      "inviteJi",
      "inviteGu",
      "inviteQue",
      "inviteRiser",
    ] as const) {
      s = win(play(s, k));
      expect(s.nascentJourney.war?.invitations?.[k]?.answer, k).toBe("won");
      expect(send(s, k)).toBe(s);
    }
    expect(s.month).toBe(ferry.month);
    expect(s.nascentJourney.war?.side).toBeUndefined();
    expect(standing(s)).toContain("天下第一");
    expect(warReview(s).join("")).toContain("阙行舟");
    const trial = play(s, "visitGate", "halfOpen", "brakeGate", "inviteShen");
    const solo = play(
      migrateSave(prior),
      "halfOpen",
      "brakeGate",
      "inviteShen",
    );
    expect(warRound(trial, "strike")!.damage).toBeGreaterThan(
      warRound(solo, "strike")!.damage,
    );
    expect(warRound(trial, "guard")!.incoming).toBeLessThanOrEqual(
      warRound(solo, "guard")!.incoming,
    );
    expect(win(trial).nascentJourney.gate.solved).toBe(true);
  });
  it.each([
    ["proveShen", [0, 0, 3]],
    ["learnShen", [0, 3, 0]],
    ["inviteShen", [3, 0, 0]],
  ] as const)("独行者可直接选择 %s，不补造两岸见闻", (k, bonus) => {
    const before = play(migrateSave(prior), "halfOpen", "haulGateBoat");
    const after = win(play(before, k));
    expect(after.nascentJourney.gate).toMatchObject({
      solved: true,
      nearRead: false,
      farRead: false,
      veinRead: false,
      backup: false,
    });
    expect(after.month).toBe(before.month);
    expect(gateBonus(after.nascentJourney.war)).toEqual(bonus);
    expect(endingTrialPreview(after).snapshot).toMatchObject({
      pressure: true,
      frontBonus: bonus,
    });
    expect(migrateSave(after)).toEqual(after);
    if (k !== "inviteShen")
      expect(nascentJourneySound(before, after, { kind: k })).toBe("discovery");
    for (const move of ["proveShen", "learnShen", "inviteShen"] as const)
      expect(send(after, move)).toBe(after);
    expect(() => migrateSave({ ...after, version: 156 })).toThrow();
    const corrupt = structuredClone(after);
    corrupt.nascentJourney.war!.invitations!.inviteShen!.at++;
    expect(validState(corrupt)).toBe(false);
  });
  it("年表区分尚未结婴、尚未试门、已试、寿尽", () => {
    const s = migrateSave(prior);
    expect(qualifies(s, "inviteGu", 231 * 12 - 1)).toBe(false);
    expect(qualifies(s, "inviteGu", 231 * 12)).toBe(true);
    expect(qualifies(s, "inviteJi", 259 * 12 - 1)).toBe(false);
    expect(qualifies(s, "inviteQue", 380 * 12)).toBe(false);
    expect(keeperCast(s).voice).toContain("没敢试");
    s.month = 407 * 12;
    expect(keeperCast(s).voice).toContain("叩过");
    s.month = 640 * 12;
    expect(keeperCast(s).name).toBe("界闸印灵");
    expect(qualifies(s, "inviteJi", 968 * 12)).toBe(false);
  });
  it("北台先问照玄旧剑，可撤帖或借阵，战后不得再约", () => {
    const s = play(
      finishGoldenCompletion(
        goldenLateCheckpoint("spring", "array"),
        "commission",
        "defer",
        "array",
      ).state,
      "visitFerry",
    );
    const copy = structuredClone(s);
    copy.secretPact.aggressor = "rival";
    expect(northernVoices(copy).voice).toContain("记了多少年");
    copy.secretPact.aggressor = "player";
    expect(northernVoices(copy).voice).toContain("连剑都没拔");
    copy.secretPact.aggressor = "none";
    copy.secretPact.outcome = "yield";
    expect(northernVoices(copy).voice).toContain("可不许再让");
    const truce = play(s, "reconcileHe");
    expect(truce.nascentJourney.war?.feud).toBe("truce");
    expect(send(truce, "challengeHe")).toBe(truce);
    expect(migrateSave(truce)).toEqual(truce);
    const battle = play(s, "borrowHe");
    expect(warRound(battle, "guard")!.damage).toBeGreaterThan(
      warRound(play(s, "challengeHe"), "guard")!.damage,
    );
    const death = win(battle);
    expect(death.nascentJourney.war?.feud).toBe("slain");
    expect(send(death, "reconcileHe")).toBe(death);
    expect(
      death.correspondence.letters.find((l) => l.id === "ruan:invite")?.body,
    ).toContain("阵钉");
    const trace = play(
      death,
      "ruanBout",
      "ruanGuard",
      "ruanDiscern",
      "ruanStop",
    );
    expect(send(trace, "ruanAlly")).toBe(trace);
    const signed = play(trace, "ruanAdmit");
    expect(send(signed, "callRuan")).toBe(signed);
    expect(migrateSave(signed)).toEqual(signed);
    const fair = win(play(s, "challengeHe"));
    expect(
      fair.correspondence.letters.find((l) => l.id === "ruan:invite")?.body,
    ).toContain("最后那一息");
    expect(
      play(fair, "ruanBout", "ruanGuard", "ruanDiscern", "ruanStop", "ruanAlly")
        .nascentJourney.ruan?.end,
    ).toBe("ally");
  }, 60000);
});
