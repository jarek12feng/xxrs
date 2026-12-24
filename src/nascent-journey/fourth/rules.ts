import type { State } from "../../world";
import { startBattle, type CombatArt } from "../../combat";
import { readiness } from "../../combat/game";
import { cost } from "./options";
import {
  bond,
  exchanges,
  isTurn,
  type FourthMove,
  type Fourth,
} from "./record";
import { challenger, heRound } from "./bout";
import { scene, terms } from "./story";

export function resolveFourth(s: State, k: FourthMove, art?: CombatArt) {
  const j = s.nascentJourney;
  const price = cost(s, k);
  s.stones -= price;
  if (k === "openLetter" || k === "signTogether" || k === "raceAlone") {
    j.fourth = {
      tie: bond(s),
      accepted: s.month,
      invitation:
        k === "openLetter" ? "word" : k === "signTogether" ? "oath" : "race",
    };
  } else {
    const f: Fourth = j.fourth!;
    if (k === "blessPair" || k === "confideLove")
      f.reply = k === "blessPair" ? "bless" : "regret";
    else if (k === "holdBoat" || k === "takeHeart" || k === "saveBoth")
      f.tide = k === "holdBoat" ? "hold" : k === "takeHeart" ? "seize" : "both";
    else if (k === "startContest") {
      f.duel = startBattle(readiness(s, 1).hp, challenger(s).hp);
      return "澄渊宗长老贺崇解下腰间铜牌，压在同探帖上。「六合分胜负。请。」";
    } else if (isTurn(k)) {
      const round = heRound(s, exchanges[k], art)!;
      s.herbs = round.remainingHerbs;
      const text = round.technique + "削去 " + round.damage + "，承受 " + round.incoming + "。";
      if (round.outcome === "ongoing") {
        f.duel = round.battle;
        return text;
      }
      delete f.duel;
      f.result = round.outcome === "win" ? "won" : "lost";
      return (
        text +
        (f.result === "won" ? "贺崇先收了手。原简归你。" : "贺崇取走原简。")
      );
    } else if (k === "giveWay" || k === "heStop") {
      delete f.duel;
      f.result = "yielded";
    } else {
      f.end =
        k === "copyTogether"
          ? "share"
          : k === "takeOriginal"
            ? "keep"
            : "apart";
      f.decided = s.month;
    }
  }
  const page = scene(s);
  return (
    (price ? "灵石 −" + price + "。" : "") +
    page.action +
    " " +
    (j.fourth?.end ? terms(s, k) : page.he)
  );
}
