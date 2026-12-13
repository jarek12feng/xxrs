import type { CombatArt, Move } from "../combat";
import { hasEquippedRelic } from "../equipment";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import { challenges } from "./content";

// Both encounters keep their original turn pattern, including duels resumed from older saves.
export function retreatWindow(s: State) {
  const duel = s.foundationJourney.duel;
  if (duel?.ruleset !== 2 || (duel.id !== "rank2" && duel.id !== "salamander")) return;
  const pattern = challenges[duel.id].pattern;
  const response = pattern[duel.turn % pattern.length];
  if (response === "strike") return "retreat";
  if (response === "guard") return "feint";
}

export function canInterceptRetreat(s: State) {
  const style = techniqueCombatProfile(s);
  const trained = style.mainActive && style.main === "blade" && s.growth.training.blade >= 2;
  return trained || hasEquippedRelic(s, 1, "sword");
}

export function swordPursuit(s: State) {
  const window = retreatWindow(s);
  if (!window) return;
  if (window === "feint") return "bait";
  return canInterceptRetreat(s) ? "intercept" : "short";
}

export function pursuitReading(s: State, move: Move, art?: CombatArt, finished = false): string {
  const opening = swordPursuit(s);
  if (!opening || (art && art !== "swordRush")) return "";
  const human = s.foundationJourney.duel?.id === "rank2";
  if (finished && !(opening === "intercept" && art === "swordRush"))
    return human ? "周雁回收剑认下这一场，两人的脚印还错在半步之间。" : "玄鳞螈沿石隙退走，药心前的水渐渐平了。";
  if (opening === "bait") {
    if (move === "strike") return human ? "你追进半步，她钉住的后脚一拧，回锋正对你的空门。" : "你刚踏进浅水，压在泥里的尾根便绷直，鳞尾横扫过来。";
    if (move === "guard") return human ? "你收腕护住空门。她的回锋压在护手上，两剑相抵。" : "你守在岸边，鳞尾掀起的水浪撞上护身的灵光。";
    return "";
  }
  if (move !== "strike") return human ? "她收稳后脚，两人重新隔开一剑远。" : "它滑进石隙，重新攀稳了后足。";
  if (art === "swordRush" && opening === "intercept")
    return human ? "第二剑赶在后脚落地前抵住她的护腕，她的回锋没能起势。" : "第二剑封在石隙口，玄鳞螈只得滑开，后足没能蹬出那一下。";
  return human ? "第一剑够到了衣袖，她已落脚换腕；剑尖离护腕还差半寸。" : "剑尖擦过侧鳞，它已借石换足，滑出了第二剑的距离。";
}
