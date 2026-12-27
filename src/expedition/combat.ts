import { mainCombatArt, type CombatArt, activeCombatScale, combatText, executeBattleAction, recordRhythm, startRealmBattle, tacticalEffects as effects } from "../combat";
import { openRival } from "../combat/rivals";
import { rivalExchange } from "../combat/rival-exchange";
import { cargoBeat, cargoResponse, escortTellMove, escortOpening, escortResponsesAt } from "./cargo";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import { encounters, type Move } from "./content";
import { chainWindow, gameArts, gameArtContext, readiness } from "../combat/game";
import { hasEquippedRelic } from "../equipment";
import { arrayApproaches, arrayOpening, canCrossShadows, swordOverArray } from "./array-current";

// Rehearsals borrow supplies, but the opponent and opening are the real encounter.
export function expeditionBattle(s: State, encounter: typeof encounters[number]) {
  return {
    ...startRealmBattle(s, readiness(s).hp, encounter.hp, encounter.realm),
    ...openRival(s.version, encounter.foe),
  };
}

export function expeditionArtContext(s:State) {
  const q=s.expedition,e=encounters[q.cleared];
  if (!q.duel || !e) return null;
  const d = q.duel;
  const context = gameArtContext(s, {
    dueling:d.rival?.pools,
    previous: q.effect,
    chain: chainWindow(d, d.maxHp ?? readiness(s).hp),
    opponent: q.cleared === 2 ? "array" : "human",
    tell: escortTellMove(q),
  });
  if (arrayOpening(s) === "sever" && hasEquippedRelic(s, 1, "sword"))
    context.swordPursuit = "intercept";
  return context;
}
export const expeditionArts=(s:State)=>gameArts(expeditionArtContext(s));
const cartCounters = {
  blade: { art: mainCombatArt.blade, tell: "他的刀还挂在篓绳上，胸前露空，退路也被车轴挡住了。", note: "后剑借着车轴封住退路，两剑一齐赶到。", damage: 3 },
  breath: { art: mainCombatArt.breath, tell: "他踉跄半步，胸前露空。刚才挡下的一股劲还在你袖里回旋。", note: "气刃裹着方才的刀劲折返，撞开了他的架势。", damage: 8 },
  spring: { art: mainCombatArt.spring, tell: "他一刀落空，脚踝陷进湿泥。泥里几条草根还连着车轮。", note: "草根缚住脚踝，他连人带刀跌进了泥里。", damage: 9 },
};

export function cartCounter(s: State) {
  const q = s.expedition;
  if (q.cleared || q.cargo !== "guarded" || q.duel?.turn !== 1 || q.effect !== "guard") return;
  const { main, mainActive } = techniqueCombatProfile(s);
  if (mainActive && (main === "blade" || main === "breath" || main === "spring")) return cartCounters[main];
}

export function expeditionTell(s: State) {
  if (canCrossShadows(s) && swordOverArray(s))
    return "木影一左一右封住药队。你提剑升空，左影透出石纹，右影却将第三道刻痕踩得粉碎。";
  if (canCrossShadows(s) && s.qiJourney.shadows?.raider?.best)
    return "两具木影同时挥镰。和劫药客踏上车辕那一回一样，只一双脚下的石板陷了下去。你提气离地。";
  if (canCrossShadows(s)) return "两具木影一起抬头。右边草根下，那滴水正沿雾林的旧纹逆行。你提气一试，脚已离地。";
  const counter = cartCounter(s);
  if (counter) return counter.tell;
  const opening = arrayOpening(s);
  if (opening) return arrayApproaches[opening].tell;
  const pursuit = escortOpening(s.expedition);
  if (pursuit) return pursuit.tell;
  const { cleared, duel } = s.expedition;
  const encounter = encounters[cleared];
  if(!duel||!encounter)return "";
  const slot=cleared===0?encounter.pattern.indexOf(escortTellMove(s.expedition)):duel.turn%encounter.tells.length;
  return encounter.tells[slot]!;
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
  const counter = cartCounter(s);
  const countering = counter && art === counter.art;
  const crossing = !art && move === "strike" && canCrossShadows(s);
  const responses: Move[] | undefined = countering || crossing ? [move]
    : intercept ? ["guard", "strike"] : escortResponsesAt(q);
  const quote = rivalExchange(s,encounter.foe, {
    move: move,
    art: art && context ? {id:art,context} : undefined,
    adjustments: follow ? [{ phase: "exchange", damage: follow.damage, incoming: follow.incoming, note: follow.note }] : [],
    encounter: responses ? { ...encounter, responses } : encounter,
    counterplay: { foe: q.cleared === 2 ? "array" : "human", realm: s.realm },
    battle: q.duel,
    effect: q.effect,
    arrayCore: q.cleared === 2,
  });
  if (!quote) return null;
  const cargo = cargoResponse(s, move, art, quote.damage);
  if (crossing && swordOverArray(s)) return {
    ...quote, cargo, damage: quote.damage + 6 * (q.duel.combatScale ?? 1), incoming: 0,
    note: "你从刻痕正上方俯冲，一剑钉住木魈的右镰。药担从剑下安然穿过。", crossed: true,
  };
  if (crossing) return {
    ...quote, cargo, damage: quote.damage + 4 * (q.duel.combatScale ?? 1),
    note: s.qiJourney.shadows?.raider?.best
      ? "你藏住掌锋，掠过虚影。石板刚响，真身已被你一掌拍进石缝。"
      : "灵息托起脚底。你踏着逆水纹越过左影，一掌击在真身背后。", crossed: true,
  };
  if (countering) {
    return { ...quote, damage: quote.damage + counter.damage * (q.duel.combatScale ?? 1),
      incoming: 0, note: counter.note, cargo, cartCounter: true };
  }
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
  const turn = duel ? executeBattleAction(duel, s.herbs, { turnLimit: 12, resolution: "journey" },
    () => exchangePreview(s, move, art)) : null;
  if (turn && s.version >= 145 && (s.realm > 0 || s.qi >= 120)) recordRhythm(turn.battle, move, art);
  return turn;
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
