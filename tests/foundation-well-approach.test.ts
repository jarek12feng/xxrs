import { withoutShadows } from "./legacy-world";
import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { foundationBattleCue } from "../src/foundation-journey/battle-cues";
import { foundationExchange } from "../src/foundation-journey/combat";
import { combatFeedback } from "../src/foundation-journey/feedback";
import { expectedMove } from "../src/foundation-journey/tactics";
import type { JourneyAction } from "../src/foundation-journey/state";
import { journeyOptions } from "../src/foundation-journey/view";
import type { WellApproach } from "../src/foundation-journey/well-entry";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";

function act(s: State, action: JourneyAction, id = `well-choice-${s.seen.length}`) {
  return dispatch(s, { id, type: "foundationJourney", action });
}

const atShore = act(journeyCheckpoint(), { kind: "travel", destination: "ferry" });

function descend(s = atShore, wellApproach?: WellApproach) {
  return act(s, { kind: "battle", battle: "well", ...(wellApproach ? { wellApproach } : {}) });
}

describe("无名渡井口分工", () => {
  it("未谈来意仍可选分工或独自入井，无额外费用", () => {
    expect(atShore.foundationJourney.heroine.purpose).toBe("none");
    const offers = journeyOptions(atShore, "journey").filter(
      ({ action }) => action.kind === "battle" && action.battle === "well",
    );
    expect(offers.map(row => [row.label, row.error, row.cost])).toEqual([
      ["请苏婉宁守归绳", "", "一月 · 灵石 40"],
      ["请苏婉宁量水", "", "一月 · 灵石 40"],
      ["独自下井", "", "一月 · 灵石 40"],
    ]);
    for (const approach of ["rope", "measure", undefined] as const) {
      const entered = descend(atShore, approach);
      expect(validState(entered)).toBe(true);
      expect(entered.month - atShore.month).toBe(1);
      expect(atShore.stones - entered.stones).toBe(40);
      expect(entered.foundationJourney.duel?.wellApproach).toBe(approach);
      expect(entered.foundationJourney.heroine.purpose).toBe("none");
      expect(entered.social.affection).toBe(atShore.social.affection);
    }
  });

  it("量水使首合可抢攻，读档保持窗口，下合恢复正常来招", () => {
    const solo = descend();
    const measured = migrateSave(JSON.parse(JSON.stringify(descend(atShore, "measure"))));
    expect(validState(measured)).toBe(true);
    expect(migrateSave({ ...withoutShadows(solo), version: 90 })).toEqual(withoutShadows(solo));
    expect(() => migrateSave({ ...withoutShadows(measured), version: 90 })).toThrow(/旧存档损坏/);
    expect(expectedMove(solo)).toBe("discern");
    expect(expectedMove(measured)).toBe("strike");
    expect(foundationBattleCue(measured)).toContain("第三道刻缝");
    const normal = foundationExchange(solo, "strike")!;
    const first = foundationExchange(measured, "strike")!;
    expect(first.correct).toBe(true);
    expect(first.damage).toBeGreaterThan(normal.damage);
    expect(first.incoming).toBeLessThan(normal.incoming);
    const missed = act(measured, { kind: "move", move: "guard" });
    expect(migrateSave(JSON.parse(JSON.stringify(missed))).foundationJourney.last).toContain("第三道刻缝已经被水遮住");
    const next = act(measured, { kind: "move", move: "strike" });
    expect(next.foundationJourney.duel?.enemy).toBe(measured.foundationJourney.duel!.enemy - first.damage);
    expect(next.foundationJourney.last).toContain("截住了石偶抬臂");
    expect(combatFeedback(measured, next, { type: "foundationJourney", action: { kind: "move", move: "strike" } })?.effects)
      .toContain("击中臂轴，截住了石偶抬臂。");
    expect(expectedMove(next)).toBe("guard");
    expect(foundationBattleCue(next)).not.toContain("第三道刻缝");
  });

  it("同样败退时归绳实际少添一层伤势，主动撤退两路都安全", () => {
    const solo = descend();
    const roped = descend(atShore, "rope");
    const attempt = (s: State) => {
      while (s.foundationJourney.duel) {
        const next = act(s, { kind: "move", move: "guard" });
        if (next === s) throw new Error("井底出招被拒绝");
        s = next;
      }
      return s;
    };
    const alone = attempt(solo);
    const caught = attempt(roped);
    expect(alone.foundationJourney.won).not.toContain("well");
    expect(caught.foundationJourney.won).not.toContain("well");
    expect(alone.injury - solo.injury).toBe(2);
    expect(caught.injury - roped.injury).toBe(1);
    expect(caught.foundationJourney.last).toContain("收紧归绳");
    expect(caught.stones).toBe(alone.stones);
    expect(caught.month).toBe(alone.month);
    expect(validState(caught)).toBe(true);
    expect(act(solo, { kind: "withdraw" }).injury).toBe(solo.injury);
    const returned = act(roped, { kind: "withdraw" });
    expect(returned.injury).toBe(roped.injury);
    expect(returned.foundationJourney.last).toContain("借力跃回井沿");
    expect(descend(returned).foundationJourney.duel?.wellApproach).toBeUndefined();
  });

  it.each(["rope", "measure", undefined] as const)("%s 可正常取到同一沉井传承", approach => {
    let s = descend(atShore, approach);
    while (s.foundationJourney.duel) {
      const next = act(s, { kind: "move", move: expectedMove(s) });
      if (next === s) throw new Error("井底出招被拒绝");
      s = next;
    }
    expect(s.foundationJourney.won).toContain("well");
    expect(s.foundationJourney.ferry).toBe(2);
    s = act(s, { kind: "inherit", technique: "spring" });
    expect(s.foundationJourney.inheritance).toBe("spring");
    expect(s.foundationJourney.heroine.purpose).toBe("none");
    expect(validState(s)).toBe(true);
  });

  it("跳过来意与井口合作后仍可共同取材和交接路图", () => {
    let entered = descend();
    while (entered.foundationJourney.duel) {
      const next = act(entered, { kind: "move", move: expectedMove(entered) });
      if (next === entered) throw new Error("井底出招被拒绝");
      entered = next;
    }
    const p = journeyPlayer(entered);
    p.act({ kind: "inherit", technique: "spring" });
    p.fight("exit");
    p.act({ kind: "ferryOutcome", outcome: "escort" });
    p.cultivate(280);
    p.act({ kind: "travel", destination: "snow" });
    p.act({ kind: "routePrepare", route: "snow", method: "service" });
    p.act({ kind: "routeChoose", route: "snow", choice: "careful" });
    p.fight("deer");
    while (p.state.herbs < 6) p.send({ type: "supplies" });
    p.act({ kind: "routeProcess", route: "snow", method: "self" });
    p.act({ kind: "travel", destination: "home" });
    p.act({ kind: "mapPlan", plan: "public" });
    expect(p.state.foundationJourney.heroine).toMatchObject({ purpose: "none", route: "snow", map: "public" });
    expect(validState(p.state)).toBe(true);
  });

  it("没有在场搭档或身处别的关卡时不能借用这两种分工", () => {
    const womanAtShore = act(journeyCheckpoint("female"), { kind: "travel", destination: "ferry" });
    expect(descend(womanAtShore, "rope")).toBe(womanAtShore);
    expect(descend(womanAtShore).foundationJourney.duel?.id).toBe("well");
    expect(act(atShore, { kind: "battle", battle: "rank1", wellApproach: "measure" })).toBe(atShore);
    const forged = descend(atShore, "measure");
    forged.foundationJourney.duel!.ruleset = 1;
    expect(validState(forged)).toBe(false);
  });
});
