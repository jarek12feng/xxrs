import type { State } from "../../world";
import { startBattle, type CombatArt } from "../../combat";
import { readiness } from "../../combat/game";
import { opponent, waxCost, turns, isExchange, type RuanMove } from "./record";
import { ruanRound } from "./bout";
import { finalLine, traceLine, terms } from "./story";

export function resolveRuan(s: State, k: RuanMove, art?: CombatArt): string {
  const j = s.nascentJourney,
    r = (j.ruan ??= { opened: s.month });
  if (k === "ruanTrace") {
    s.herbs -= waxCost(s);
    r.trace = "wax";
    return traceLine(s);
  }
  if (k === "ruanBout") {
    r.duel = startBattle(readiness(s, 1).hp, opponent(s).hp);
    return "阮芷把灯放在两人中间。「六合。请。」";
  }
  if (k === "ruanStop") {
    delete r.duel;
    r.bout = "left";
    return "你横剑示停。阮芷收回剑帖，灯还在石阶上。";
  }
  if (isExchange(k)) {
    const turn = ruanRound(s, turns[k], art)!;
    s.herbs = turn.remainingHerbs;
    const found = !r.trace && r.duel!.turn === 1 && k === "ruanDiscern";
    if (found) r.trace = "sword";
    const line = turn.technique +
      "削去 " +
      turn.damage +
      "，承受 " +
      turn.incoming +
      "。" +
      (found ? "已照见旧痕。" : "");
    if (turn.outcome === "ongoing") {
      r.duel = turn.battle;
      return line;
    }
    delete r.duel;
    r.bout = turn.outcome === "win" ? "won" : "lost";
    return (
      line +
      (r.bout === "won"
        ? "阮芷垂下剑尖，朝你行了一礼。"
        : "阮芷把灯扶正，退开两步。「还可再试。」")
    );
  }
  r.end =
    k === "ruanAlly"
      ? "ally"
      : k === "ruanSolo"
        ? "solo"
        : k === "ruanAdmit"
          ? "admit"
          : "part";
  r.decided = s.month;
  return finalLine(s) + " " + terms(s, k);
}
