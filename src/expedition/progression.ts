import { foundationGoal } from "../foundation";
import { firstRosterEnds } from "../timeline/first-roster";
import { yuArchive } from "../timeline/cultivators";
import type { Place, State } from "../world";

// One read-only objective for the cave, route and expedition. Existing checkpoints
// encode the intermission; no additional persisted flag or fabricated elapsed time.
export function expeditionGoal(s: State): string | null {
  const q = s.expedition;
  if (!q.accepted || q.cleared >= 3) return null;
  if (q.duel) return "留意来招，选择守势、反击或辨影；也可主动撤回准备。";
  if (q.cleared === 0 && q.effect === "loss" && s.injury)
    return `伤势 ${s.injury}。到药队与行装处先静养一月，再检查补给，决定何时继续护送药车。`;
  if (q.cleared === 0) return "护送药车通过山道；准备好补给后开始交锋。";
  if (q.cleared === 1 && !s.journey.learning.relic)
    return "药车已经抵达。可在药队与行装处收下谢礼，再沿药签查探旧阵。";
  if (q.cleared === 1) return "沿药签查探古阵。留意石阶上的主涌和草根下的回流，决定怎样取出旧物。";
  if (s.realm === 1)
    return "筑基已成：重返青嶂关，与药队会合，挑战蚀阵傀儡并取出转运册。功法通达与灵器精炼已开放，可按交锋需要准备，不是入阵条件。";
  if (!s.qiJourney.cultivation.middle && s.qi < 120) {
    const echo = q.arrayApproach ? "拓纸上写着无名渡。" : "";
    const next = s.qi < 119 ? "先在蒲团上蓄气，贯通小周天便能上山历练。" : "灵息已满。到蒲团前试着贯通小周天。";
    return next + echo + "青嶂已封住旧阵，筑基后再去取转运册。";
  }
  const preparation = s.qi >= 360
    ? "炼气已圆满，可查看突破把握。"
    : s.pills ? "" : `距炼气圆满还差 ${360 - s.qi} 修为。`;
  return preparation + foundationGoal(s) + "筑基后再回青嶂关取转运册。";
}
export function expeditionIntermission(s: State): string | null {
  if (!s.expedition.accepted || s.expedition.cleared !== 2 || s.expedition.duel)
    return null;
  if (s.expedition.effect === "loss")
    return "你和药队已撤到阵外。阵核尚未打破，备好补给后还可再入阵。";
  if (yuArchive(s))
    return "渡尺传人把郁家旧信和药签放在一处。青嶂已守住退路，待你备齐行装，便可取出阵里的转运册。";
  return s.realm === 0
    ? "药车和伤者已经送回坊市。青嶂封住阵口，暂止灵息外泄；郁青带药签下山核对旧账。你们约定：待你筑基能承受阵核反噬，再以药队传信重返此地。这段休整里，各自修行、查证，救援线索不会遗失。"
    : "你筑基后的消息已由药队送到坊市。郁青携药签与你重新会合，青嶂准备解开封阵；这一次，可以一起取出旧阵里的转运册。";
}

/** Reopen the first unfinished site, or the delivered letter once all three are complete. */
export function familyQuestPlace(s: State): Place {
  if (s.journey.maps.valley < 3) return "valley";
  return s.journey.maps.peak < 3 ? "peak" : "sea";
}

export function familyQuestGoal(s: State): string {
  if (s.journey.maps.sea === 3)
    return "道友寻亲已完成。陆父的亲笔信已送回家中，可在陆迟的人物档案里回看经过。";
  if (s.journey.maps.sea === 2)
    return "道友寻亲 · 灯塔的信已取到。把亲笔信送回陆家。";
  if (s.journey.maps.peak < 3)
    return s.journey.maps.valley < 3
      ? "道友寻亲：在回春谷查旧营地与刻痕，找父亲近况的线索。"
      : "道友寻亲 · 去雾岭找航图。筑基后，凭内门或外门身份通行，也可凭神识 8、心得 2 自行识路。";
  return s.month >= firstRosterEnds ? "道友寻亲 · 去雾海孤灯，翻查陆父当年的值簿。"
    : "道友寻亲 · 去雾海孤灯，向守灯人打听陆父的下落。";
}
