import { cargoBeat, cargoResponse } from "./cargo";
import type { CombatArt } from "../combat";
import { activeCombatScale, combatText, executeBattleAction, tacticalEffects as effects } from "../combat";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import { encounters, type Move } from "./content";
import { gameArts, gameArtContext, tacticalPreview } from "../combat/game";
export function expeditionArtContext(s:State) {
  const q=s.expedition,e=encounters[q.cleared];
  return q.duel && e ? gameArtContext(s,{previous:q.effect,opponent:q.cleared===2?'array':'human',tell:e.pattern[q.duel.turn%e.pattern.length]!}) : null;
}
export const expeditionArts=(s:State)=>gameArts(expeditionArtContext(s));
export function exchangePreview(s: State, move: Move, art?:CombatArt) {
  const q = s.expedition;
  if (!q.duel) return null;
  const context=art ? expeditionArtContext(s) : null;
  const quote = tacticalPreview(s, {
    move: move,
    art: art && context ? {id:art,context} : undefined,
    encounter: encounters[q.cleared]!,
    battle: q.duel,
    effect: q.effect,
    arrayCore: q.cleared === 2,
  });
  if (!quote) return null;
  const cargo = cargoResponse(s, move, art, quote.damage);
  if (cargo === "pursued") {
    return { ...quote, correct: true, incoming: 0, note: cargoBeat.pursued, cargo: "pursued" as const };
  }
  return { ...quote, cargo };
}

export function expeditionRound(s: State, move: Move, art?: CombatArt) {
  const duel = s.expedition.duel;
  return duel ? executeBattleAction(duel, s.herbs, { turnLimit: 12, resolution: "journey" },
    () => exchangePreview(s, move, art)) : null;
}

export function moveHint(s: State, move: Move, p = exchangePreview(s, move)) {
  if (p) {
    return (
      `伤敌 ${p.damage} / 承伤 ${p.incoming}${p.healing ? ` / 耗草 ${p.herbs} 回 ${p.healing}` : ""}；` +
      (s.expedition.cleared === 2
        ? move === "guard"
          ? `蓄势，下合反击 +${effects.array.counter * (s.expedition.duel?.combatScale ?? 1)}`
          : move === "discern"
            ? "探阵，下合增伤减伤"
            : "立即抢攻"
        : p.note || (p.correct ? "看准来招，应对得当" : "未破来招，权衡攻守"))
    );
  }
  const unit = activeCombatScale(s);
  const { main, mainActive } = techniqueCombatProfile(s);
  if (!mainActive) return "";
  if (main === "blade" && move === "strike")
    return combatText(`抢攻：伤害 +${effects.blade.damage}；未击倒时承伤 +${effects.blade.incoming}`, unit);
  if (main === "spring" && move === "guard")
    return s.herbs >= effects.spring.herbs
      ? combatText(`回春：收势伤害 −${effects.spring.damagePenalty}；受击存活时耗灵草 ${effects.spring.herbs}、恢复最多 ${effects.spring.healing * unit} 气势`, unit)
      : "灵草不足，本次使用普通守势，不扣材料";
  if (main === "breath" && move === "discern")
    return combatText(
      s.expedition.cleared === 2
        ? `破核：伤害 +${effects.breath.arrayDamage}，承伤 −${effects.breath.protection}`
        : `辨影：伤害 +${effects.breath.damage}，承伤 −${effects.breath.protection}`,
      unit,
    );
  return "";
}
