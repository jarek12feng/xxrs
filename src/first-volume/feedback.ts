import { foundationLesson, orbitLesson } from "./breakthrough";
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
  if (v.scene === "land" && before.wayfaring.swordFlight !== "learned" &&
      after.wayfaring.swordFlight === "learned") lines.push("学会御剑");
  if ((old.scene === "notes" || old.scene === "cave") && v.scene === "sluice") {
    if (v.book === "lu") lines.push("卢雁回带走原札");
    if (v.book === "me") lines.push("原札入囊");
    if (v.book === "bed") lines.push("原札留在药床");
    if (v.book === "burn") lines.push("原札已焚");
    if (v.flags.learn && !old.flags.learn) lines.push("习得护脉法");
    if (v.flags.shortcut && !old.flags.shortcut) lines.push("记下晴川水路");
  }
  if (old.scene === "rope" && v.scene === "notes") {
    if (v.flags.cut) lines.push("卢雁回负伤");
    else if (v.flags.lied) lines.push("失了守绳的约");
    else if (v.flags.tunnel) lines.push("发现暗槽");
  }
  if (old.scene === "sluice" && v.scene === "knife")
    lines.push(v.flags.tunnel ? "石闸已开，暗槽可用" : "石闸已开");
  if ((old.scene === "duel" && old.foe === "duan" && v.scene !== "duel") ||
      (old.scene === "knife" && v.scene === "door")) {
    if (v.book === "duan") lines.push(action === "give" ? "交出原札" : "段厉夺走原札");
    else if (v.book === "me") lines.push("保住原札");
    else if (v.book === "lu") lines.push("卢雁回保住原札");
  }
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
  if (!old.flags.trial && v.flags.trial && !after.qiJourney.cultivation.middle && orbitLesson(after))
    lines.push("悟得通脉之法 · 回洞府行小周天");
  if (!after.realm && foundationLesson(after) && !foundationLesson(before))
    lines.push("悟得分劲 · 筑基时可稳住两股灵力");
  if (main && !old.flags.trained && v.flags.trained) {
    const from = readiness(before).damage, to = readiness(after).damage;
    lines.push(techniques[main].name + "初成");
    if (from !== to) lines.push("破敌 " + from + "→" + to);
    lines.push("修至一百一十九，出山历练");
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
