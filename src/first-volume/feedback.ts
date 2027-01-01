import { readiness } from "../combat/game";
import { tacticalEffects } from "../combat/technique-effects";
import { techniques } from "../techniques/catalog";
import type { State } from "../world";

// The next scene may already be a visit. Compare the two committed states
// rather than guessing what was learned from the destination or button id.
export function firstVolumeGains(before: State, after: State, action: string) {
  const old = before.qiJourney.volume!;
  const v = after.qiJourney.volume!;
  const { main, support } = after.journey;
  const lines: string[] = [];
  if (main && old.scene === "opening" && v.scene === "lamp") {
    lines.push("主修" + techniques[main].name);
    if (main === "blade") lines.push("破绽反击劲道更重，未能制敌时也更易受伤");
    if (main === "spring") lines.push(after.herbs
      ? "化药回春要耗灵草，先扛住来招才能回气"
      : "备好灵草，方可用化药回春");
    if (main === "breath") lines.push("凝神辨影可卸劲，见虚招时再还手");
  }
  if (old.scene === "duel" && v.scene !== "duel" && action !== "run") {
    const outcome = v.loss > old.loss ? "落败" : "胜";
    lines.push(v.turn + " 合" + outcome + " · 破招 " + v.edge + " 次");
  }
  if (main && !old.flags.trained && v.flags.trained) {
    const from = readiness(before).damage, to = readiness(after).damage;
    lines.push(techniques[main].name + "初成");
    if (from !== to) lines.push("破敌 " + from + "→" + to);
    lines.push("可在洞府打坐通脉");
  }
  if (support && before.journey.support !== support) {
    const previous = before.journey.support;
    const change = previous ? techniques[previous].name + "→" : "";
    lines.push("辅修 " + change + techniques[support].name);
    if (support === "lantern") lines.push("辨影伤敌 +" + tacticalEffects.support.lantern);
    const from = readiness(before).armor, to = readiness(after).armor;
    if (from !== to) lines.push("护体 " + from + "→" + to);
    if (previous && !before.journey.known.includes(support)) lines.push("坊市可换回");
  }
  return lines;
}
