import { describe, it, expect } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { actionSound } from "../src/action-sound";
import { gameAudioScene } from "../src/audio-scene";
import start from "../docs/wenlan-cloud-forge-20261120/before-forge.json";
import {
  type StarAction,
  litEye,
  needsEye,
  starTell,
} from "../src/nascent-journey/star-recovery";
import {
  freshSpirit,
  spiritExchange,
  orderReason,
  type Move,
} from "../src/combat";
import { nascentJourneyQuote } from "../src/nascent-journey/rules";

let serial = 0;
function act(s: State, action: StarAction) {
  const id = "star-" + ++serial;
  const n = dispatch(s, { type: "nascentJourney", id, action });
  expect(n, action.kind).not.toBe(s);
  expect(validState(n), action.kind).toBe(true);
  expect(dispatch(n, { type: "nascentJourney", id, action })).toBe(n);
  return migrateSave(n);
}
function progress(s: State) {
  const f = s.nascentJourney.starRecovery!.fight!;
  const move = (["discern", "strike", "guard"] as Move[])[f.step % 3]!;
  return act(s, {
    kind: "starTurn",
    move,
    ...(needsEye(f) ? { target: litEye(f) } : {}),
  });
}
describe("回星墟元婴出神", () => {
  it("进桥换曲，辨流失手和正确出招各自给出回声，收绳后恢复炉台环境", () => {
    const game = migrateSave(start);
    const fight = act(game, { kind: "enterStar" });
    const music = (s: State) => gameAudioScene(s, "world", "", "nascentJourney").music;
    expect(music(game)).toBe("grand-ruins");
    expect(music(fight)).toBe("sealed-depths");
    const miss = { kind: "starTurn", move: "guard" } as const;
    const retry = act(fight, miss);
    expect(retry.nascentJourney.note).toContain('桥下逆水的那一道却已绕到归索背后');
    expect(actionSound(fight, retry, { type: "nascentJourney", action: miss })).toBe("failure");
    const read = { kind: "starTurn", move: "discern" } as const;
    const next = act(retry, read);
    expect(actionSound(retry, next, { type: "nascentJourney", action: read })).toBe("discern");
    expect(music(act(next, { kind: "leaveStar" }))).toBe("grand-ruins");
  });
  it("每战四点、回合回一点；映隙须辨对，仅下合反击生效；定域占两合", () => {
    const p = freshSpirit();
    expect(spiritExchange(p, "shelter", "guard", true)).toMatchObject({
      body: 0.7,
      pool: { points: 3 },
    });
    expect(spiritExchange(p, "anchor", "guard", false)).toMatchObject({
      anchor: 0.7,
      body: 1,
    });
    expect(orderReason(p, "echo", 599, true)).toBeTruthy();
    expect(orderReason(p, "field", 1199, true)).toBeTruthy();
    expect(orderReason(p, "field", 1200, false)).toBeTruthy();
    const echo = spiritExchange(p, "echo", "discern", true);
    expect(spiritExchange(echo.pool, "rest", "strike", false).counter).toBe(
      1.2,
    );
    expect(spiritExchange(p, "echo", "discern", false).pool.echo).toBe(false);
    const field = spiritExchange(p, "field", "guard", true);
    expect(field.pool.points).toBe(2);
    expect(orderReason(field.pool, "field", 1200, true)).toBeTruthy();
    const second = spiritExchange(field.pool, "rest", "strike", false);
    expect([
      field.held,
      second.held,
      spiritExchange(second.pool, "rest", "guard", false).held,
    ]).toEqual([true, true, false]);
    expect(
      spiritExchange({ ...p, points: 6 }, "rest", "guard", true).pool.points,
    ).toBe(6);
  });
  it("未测与已测侧点各可交回主盘，错误受冲；急撤保主盘付伤势，重载保留剩余神念", () => {
    const base = act(migrateSave(start), { kind: "enterStar" });
    expect(nascentJourneyQuote(base, "returnFerry").error).toBeTruthy();
    const forbidden = dispatch(base, {
      id: "forbidden",
      type: "nascentJourney",
      action: { kind: "starTurn", move: "guard", order: "field" },
    });
    expect(forbidden).toBe(base);
    let s = act(base, { kind: "starTurn", move: "guard", order: "shelter" });
    expect(s.nascentJourney.starRecovery!.fight).toMatchObject({
      step: 0,
      turn: 1,
      stability: 84,
      spirit: { points: 3 },
    });
    for (let i = 0; i < 3; i++) s = progress(s);
    const f = s.nascentJourney.starRecovery!.fight!;
    s = act(s, {
      kind: "starTurn",
      move: "discern",
      target: litEye(f) === "near" ? "far" : "near",
    });
    expect(s.nascentJourney.starRecovery!.fight!.step).toBe(3);
    expect(s.nascentJourney.note).toContain('盘面只有天光');
    s = progress(s);
    const switching = s.nascentJourney.starRecovery!.fight!;
    expect(starTell(switching)).toContain(litEye(switching) === 'near' ? '脚边近盘刚送来接手' : '隔云远盘刚送来接手');
    for (let i = 0; i < 2; i++) s = progress(s);
    const emergency = act(s, { kind: "leaveStar" });
    expect(emergency.nascentJourney.starRecovery).toEqual({
      core: true,
      side: false,
    });
    expect(emergency.injury).toBe(s.injury + 1);
    let extra = act(s, { kind: "starSide" });
    expect(extra.nascentJourney.starRecovery!.fight!.stability).toBe(
      s.nascentJourney.starRecovery!.fight!.stability - 32,
    );
    for (let i = 0; i < 3; i++) extra = progress(extra);
    expect(extra.nascentJourney.starRecovery).toEqual({
      core: true,
      side: true,
    });
    expect(extra.month).toBe(base.month);
    expect(() => migrateSave({ ...extra, version: 82 })).toThrow();
    const invalid = structuredClone(s);
    invalid.nascentJourney.starRecovery!.fight!.spirit.points = 7;
    expect(validState(invalid)).toBe(false);
  });
  it("带熔纹下墟以同一道收回完成首次实证，再访不重复领悟", () => {
    let s = migrateSave(start);
    for (const kind of ["readVein", "turnSea", "traceRune"] as const)
      s = dispatch(s, {
        id: "炉-" + kind,
        type: "nascentJourney",
        action: { kind },
      });
    expect(s.nascentJourney.furnace.recalled).toBe(false);
    for (let run = 0; run < 2; run++) {
      s = act(s, { kind: "enterStar" });
      for (let i = 0; i < 9; i++) s = progress(s);
      expect(s.nascentJourney.growth.cultivation).toBe(180);
    }
    expect(s.nascentJourney.furnace.recalled).toBe(true);
  });
});

it("元婴回筑基试剑台，副令随本体行动一次结算，可从战中重载", async () => {
  const { readFileSync } = await import("node:fs");
  const s = migrateSave(
    JSON.parse(
      readFileSync("docs/nascent-voyage-20261120/normal-late.json", "utf8"),
    ),
  );
  const home = dispatch(s, {
    type: "outerSea",
    id: "循海路归山",
    action: { kind: "home" },
  });
  expect(home.outerSea.location).toBe("home");
  const combat = dispatch(home, {
    type: "foundationJourney",
    id: "元婴登台",
    action: { kind: "battle", battle: "rank1" },
  });
  expect(combat.foundationJourney.duel?.spirit?.points).toBe(4);
  expect(validState(combat)).toBe(true);
  const next = dispatch(combat, {
    type: "foundationJourney",
    id: "副令同合",
    action: { kind: "move", move: "guard", order: "shelter" },
  });
  expect(next).not.toBe(combat);
  expect(validState(next)).toBe(true);
  expect(next.foundationJourney.last).toContain("神念余3");
});
