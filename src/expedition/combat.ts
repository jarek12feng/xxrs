import { cargoBeat, cargoResponse, escortOpening } from "./cargo";
import type { CombatArt } from "../combat";
import { activeCombatScale, combatText, executeBattleAction, tacticalEffects as effects } from "../combat";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import { encounters, type Move } from "./content";
import { gameArts, gameArtContext, tacticalPreview } from "../combat/game";
import { hasEquippedRelic } from "../equipment";
import { arrayApproaches, arrayOpening } from "./array-current";
export function expeditionArtContext(s:State) {
  const q=s.expedition,e=encounters[q.cleared];
  if (!q.duel || !e) return null;
  const context = gameArtContext(s,{previous:q.effect,opponent:q.cleared===2?'array':'human',tell:e.pattern[q.duel.turn%e.pattern.length]!});
  if (arrayOpening(s) === "sever" && hasEquippedRelic(s, 1, "sword"))
    context.swordPursuit = "intercept";
  return context;
}
export const expeditionArts=(s:State)=>gameArts(expeditionArtContext(s));
export function expeditionTell(s: State) {
  const opening = arrayOpening(s);
  if (opening) return arrayApproaches[opening].tell;
  const pursuit = escortOpening(s.expedition);
  if (pursuit) return pursuit.tell;
  const { cleared, duel } = s.expedition;
  const encounter = encounters[cleared];
  return duel && encounter ? encounter.tells[duel.turn % encounter.tells.length]! : "";
}
export function exchangePreview(s: State, move: Move, art?:CombatArt) {
  const q = s.expedition;
  if (!q.duel) return null;
  const context=art ? expeditionArtContext(s) : null;
  const encounter = encounters[q.cleared]!;
  const intercept = art === "swordRush" && context?.swordPursuit === "intercept";
  const backflow = art === "vialStream" && arrayOpening(s) === "return";
  const opening = escortOpening(q);
  const follow = opening?.move === move ? opening : undefined;
  const escortStart = q.cleared === 0 && q.cargo === "tied" && q.duel.turn === 0;
  const responses: Move[] | undefined = escortStart ? ["guard", "discern"]
    : intercept || opening?.move === "guard" ? ["guard", "strike"] : undefined;
  const quote = tacticalPreview(s, {
    move: move,
    art: art && context ? {id:art,context} : undefined,
    adjustments: follow ? [{ phase: "exchange", damage: follow.damage, incoming: follow.incoming, note: follow.note }] : [],
    encounter: responses ? { ...encounter, responses } : encounter,
    battle: q.duel,
    effect: q.effect,
    arrayCore: q.cleared === 2,
  });
  if (!quote) return null;
  const cargo = cargoResponse(s, move, art, quote.damage);
  if (cargo === "pursued") {
    return { ...quote, correct: true, incoming: 0, note: cargoBeat.pursued, cargo: "pursued" as const };
  }
  if (intercept)
    return { ...quote, incoming: 0, note: arrayApproaches.sever.opening, cargo, arrayResponse: "sever" as const };
  if (backflow)
    return {
      ...quote,
      damage: quote.damage + 8 * (q.duel.combatScale ?? 1),
      note: quote.note + arrayApproaches.return.opening,
      cargo,
      arrayResponse: "return" as const,
    };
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
