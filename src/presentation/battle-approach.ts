import type { State } from "../world";
import { inOreMine } from "../combat/guardians";
import { volumeFight } from "./volume-result";

// Only stage a newly accepted challenge. Mid-fight loads, retries within a
// continuous exchange and skill changes keep the current field.
export function approachingBattle(old: State, next: State) {
  const before = old.qiJourney.volume,
    after = next.qiJourney.volume;
  if (
    !before ||
    !after ||
    before.step + 1 !== after.step ||
    old.life !== next.life ||
    volumeFight(old) ||
    !volumeFight(next) ||
    next.pending ||
    next.status !== "alive"
  )
    return;
  if (next.high?.duel) {
    switch (next.high.duel.source) {
      case "seals":
        return "六处灵眼一齐暗下。丹田里，第一道印记亮了起来。";
      case "domain":
        return "脚下的山河缩成一线，界壁另一头传来沉沉的撞击声。";
      case "split":
        return "前方现出一道细缝。你才抬手，裂痕便朝元婴蔓延。";
    }
    return;
  }
  if (next.second?.duel) {
    const d = next.second.duel;
    if (d.source === "seekShard" || d.source === "seekRoot") {
      const leave = old.second?.scene === "outer" ? "你记下开阵的潮期，" : "你收功下山，";
      return leave + (d.source === "seekShard"
        ? "循剑鸣飞入雪岭。背阴坡上，鹿蹄印消失在一道冰缝前。"
        : "沿水脉寻到药谷。参叶微颤，根下的黑泥翻起一串水泡。");
    }
    if (inOreMine(d.source))
      return "沿矿道往下，水声愈近。沉纹矿脉旁，一圈湿鳞正缓缓收紧。";
    if (d.foe === "pulse")
      return "灵息逆着经脉回涌。程砚画下的三道水纹，在眼前交错。";
    return;
  }
  if (after.foe === "snake" && after.flags.retry)
    return "你沿溪摸到冷泉下游。草叶忽然一沉，水面浮起一线青鳞。";
  if (after.foe === "hunter")
    return "循着猎帖上的爪印绕过赤岩，洞口传来一声低吼。";
  if (after.foe === "lord")
    return "石台深处响起铁轴转动的声音。晶髓前，石掌缓缓合拢。";
}
