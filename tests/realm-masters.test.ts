import { withoutOriginRoad } from "./legacy-world";
import { expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { type Master } from "../src/field-signs/masters";
import { openShadow, shadowBeat, shadowStroke, type Stroke } from "../src/field-signs/shadow-duel";
import { foundationExchange } from "../src/foundation-journey/combat";
import { foundationBattleCue } from "../src/foundation-journey/battle-cues";
import { conclaveExchange } from "../src/conclave/rules";
import { conclavePhase } from "../src/conclave/phases";
import { warRound, warTell } from "../src/nascent-journey/war/bout";
import { type NascentJourneyMove } from "../src/nascent-journey/rules";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { conclavePlayer } from "../tools/conclave-checkpoint";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";

function rehearse(s: State, foe: Master) {
  let bout = openShadow(s, foe, true);
  const strokes: Stroke[] = [];
  while (bout.outcome === "ongoing") {
    const move = shadowBeat(bout).move;
    strokes.push(move);
    bout = shadowStroke(s, bout, move)!;
  }
  expect(bout.outcome).toBe("win");
  const cmd = { type: "shadowDuel", action: { foe, strokes }, id: "master-" + foe } as const;
  const won = dispatch(s, cmd);
  expect(won.qiJourney.shadows?.[foe]?.best).toBe(strokes.length);
  expect(dispatch(s, { ...cmd, action: { foe, strokes: strokes.slice(0, -1) } })).toBe(s);
  expect(dispatch(won, { ...cmd, id: "again" })).toBe(won);
  expect([won.herbs, won.stones, won.month, won.seed, won.injury]).toEqual([
    s.herbs,
    s.stones,
    s.month,
    s.seed,
    s.injury,
  ]);
  expect(validState(won)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(won)))).toEqual(dispatch(migrateSave(structuredClone(s)), cmd));
  return won;
}
it("筑基旧档不补新成绩，踏罡限本人赢得，星罗后阵会封上手", () => {
  const p = journeyPlayer(journeyCheckpoint("male", true, "wood", "blade"));
  p.fight("culmination");
  for (const rank of ["rank1", "rank2", "rank3", "rank4"] as const) p.fight(rank);
  p.cultivate(600);
  const old = migrateSave({ ...withoutOriginRoad(p.state), version: 116 });
  expect(old).toEqual(withoutOriginRoad(p.state));
  const earned = rehearse(old, "qiu");
  expect(() => migrateSave({ ...withoutOriginRoad(earned), version: 116 })).toThrow();
  const q = journeyPlayer(earned);
  for (const runner of [p, q]) {
    runner.act({ kind: "battle", battle: "rank5" });
    runner.act({ kind: "move", move: "discern" });
  }
  const base = foundationExchange(p.state, "strike")!;
  const boosted = foundationExchange(q.state, "strike")!;
  expect(boosted.damage - base.damage).toBe(80);
  expect(boosted.note).toContain("踏罡");
  expect(foundationExchange(p.state, "guard")).toEqual(foundationExchange(q.state, "guard"));
  for (const [effect, title] of [
    ["discern", "空枢"],
    ["strike", "坠星"],
    ["guard", "移宫"],
  ] as const) {
    const x = structuredClone(q.state);
    Object.assign(x.foundationJourney.duel!, { effect, enemy: 1040 });
    expect(foundationBattleCue(x)).toContain(title);
  }
  for (const shadows of [{ gu: { best: 2 } }, { qiu: { first: 1 } }, { qiu: { best: 0 } }, { seal: { best: 1 } }])
    expect(validState({ ...old, qiJourney: { ...old.qiJourney, shadows } })).toBe(false);
  expect(dispatch(old, { type: "shadowDuel", id: "bad", action: { foe: "gu", strokes: ["strike"] } })).toBe(old);
});
it("守后暗潮逼玩家换手，还潮能反送，旧敌依然只需一招", () => {
  const p = conclavePlayer();
  p.arrive();
  p.work(40);
  p.herbs(20);
  const s = rehearse(p.state, "gu");
  expect(shadowStroke(s, openShadow(s, "qiu", true), "discern")!.outcome).toBe("win");
  const start = dispatch(s, { type: "conclave", action: { kind: "contest" }, id: "arena" });
  const champion = structuredClone(start);
  champion.foundationJourney.board.wins.push("rank5");
  expect(conclavePhase(champion)?.next).toContain("筑基榜首");
  expect(conclavePhase(start)?.next).not.toContain("筑基榜首");
  expect(conclaveExchange(champion, "discern")!.damage - conclaveExchange(start, "discern")!.damage).toBe(900);
  expect(conclaveExchange(champion, "guard")).toEqual(conclaveExchange(start, "guard"));
  const now = dispatch(start, { type: "conclave", action: { kind: "move", move: "guard" }, id: "guard" });
  expect(conclavePhase(now)?.title).toBe("暗潮");
  expect(conclaveExchange(now, "guard")!.correct).toBe(false);
  const hit = conclaveExchange(now, "strike")!;
  expect(hit.correct).toBe(true);
  expect(hit.note).toContain("还潮");
  const moved = dispatch(now, { type: "conclave", action: { kind: "move", move: "strike" }, id: "counter" });
  expect(moved.conclave.duel?.enemy).toBe(now.conclave.duel!.enemy - hit.damage);
  expect(moved.conclave.duel?.hp).toBe(now.conclave.duel!.hp - hit.incoming);
});
it("封门前演练不提前泄露对手，第三合可辨真印或护婴，分念截印只在读对时生效", () => {
  let n = 0;
  function walk(s: State, ...actions: NascentJourneyMove[]) {
    for (const kind of actions) {
      const next = dispatch(s, { type: "nascentJourney", action: { kind }, id: "master-scene-" + ++n });
      expect(next, kind).not.toBe(s);
      s = next;
    }
    return s;
  }
  const home = walk(migrateSave(lamp), "returnHome");
  const reunion = walk(home, "visitFerry", "hearCouncil", "league", "flyFurnace", "raidSite");
  const unrecorded = structuredClone(reunion);
  unrecorded.conclave.victories = [];
  expect(warTell(reunion)).toContain("会谷那回");
  expect(warTell(unrecorded)).not.toContain("会谷那回");
  expect(warRound(reunion, "guard")!.damage - warRound(unrecorded, "guard")!.damage).toBe(12);
  expect(warRound(reunion, "strike")).toEqual(warRound(unrecorded, "strike"));
  expect(warTell(walk(reunion, "warGuard"))).not.toContain("会谷那回");
  const trained = rehearse(home, "seal");
  expect(trained.log[0]!.text).not.toContain("沈渡虚");
  expect(openShadow(home, "seal", true).battle.hp).toBe(107);
  function atGate(s: State) {
    for (let i = 0; i < 8 && s.herbs < 10; i++) {
      if (s.stones < 8) s = dispatch(s, { type: "advance", activity: "work", months: 6, id: "stock-" + i });
      s = dispatch(s, { type: "supplies", id: "grass-" + i });
    }
    return walk(
      s,
      "visitFerry",
      "hearCouncil",
      "league",
      "flyFurnace",
      "takeSite",
      "returnFerry",
      "flyValley",
      "takeSite",
      "returnFerry",
      "visitGate",
      "takeSite",
      "fightSiege",
      "warStrike",
      "warGuard",
    );
  }
  const base = atGate(home),
    battle = atGate(trained);
  expect(warTell(battle)).toContain("灰痕");
  expect(warTell(battle)).toBe(warTell(migrateSave(JSON.parse(JSON.stringify(battle)))));
  const read = warRound(battle, "discern")!,
    brace = warRound(battle, "guard")!,
    greedy = warRound(battle, "strike")!;
  expect(read.damage - warRound(base, "discern")!.damage).toBe(20);
  expect(greedy).toEqual(warRound(base, "strike"));
  expect(read.damage).toBeGreaterThan(brace.damage);
  expect(brace.incoming).toBeLessThan(greedy.incoming);
  expect(walk(battle, "warRead").nascentJourney.war?.fight?.battle.hp).toBe(read.battle.hp);
});
