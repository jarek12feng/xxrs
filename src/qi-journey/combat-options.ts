import { lessonUse } from "./second-beat";
import { learnedSign, familiarGuard } from "./vault-trail";
import { combatArts, isChainArt, moves, type CombatArt, type Move } from "../combat";
import { movePurpose } from "../player-guidance";
import type { State } from "../world";
import { artOptions, exchangeForecast } from "../scene2d/combat/art-options";
import type { CombatOption } from "../scene2d/combat/CombatBar.vue";
import { qiBattleForecast, springActionRisk, springReserve } from "./battle-forecast";
import { inFirstSpringExpedition, qiArts, qiError, qiPower } from "./rules";
import { heardAfterGuard } from "./origin-tactics";
import { ledToShallows, trappedTail, springOpening } from "./tactics";

// A committed discern or recognized attack reveals one exchange. Otherwise
// the automatic player can only check the safety of its chosen response.
const springArtPurpose: Partial<Record<CombatArt, string>> = {
  swordRush: "连剑抢入，护势稍弱",
  springBind: "引藤牵制，不回气",
  qiWave: "借蓄息放出气刃",
  vialStream: "引药气回流，不能连用",
};
function exchangeTrade(game: State, move: Move) {
  const q = game.qiJourney;
  if (move === "discern") return "看清虚实，下合能细算气势消长";
  if (q.gates === 1) {
    if (move === "guard") return "稳住身形，留劲给下合反击";
    if (q.duel?.effect === "guard") return "借守势蓄的力抢攻，退路会露空";
    return "趁甲缝张开抢入，撞上合甲会受反震";
  }
  if (q.node === 1) {
    if (move === "strike") return "撞上背甲少伤 4，击中翻露的软腹多伤 4";
    return "收力护身。岩獾正面扑来时，厚背反会坠得它翻身";
  }
  if (move === "strike" && trappedTail(game)) return "蛇尾陷在石缝，借势反击伤害 +4、护甲 +5";
  if (move === "strike") return "近身可够到颈鳞，脚一被缠住便难收势";
  return q.route === "medicine" ? "药气会趁势散开，青蟒闻到时总要偏头" : "能卸开扫尾，水下的暗袭却难挡";
}

function observedChoice(game: State, move: Move, forecast: NonNullable<ReturnType<typeof qiBattleForecast>>, purpose: string, familiar: boolean) {
  const risk = springActionRisk(forecast);
  const { duel } = game.qiJourney;
  const reserve = springReserve(forecast.battle.hp, duel?.maxHp ?? qiPower(game).hp);
  const opening = springOpening(game);
  const revealed = duel?.effect === "discern" || familiar || heardAfterGuard(game) || opening === "holdBreath";
  const cost = forecast.herbs ? `耗草 ${forecast.herbs}` : "不耗草";
  return {
    concealed: !revealed,
    brief: purpose + (forecast.herbs ? ` · 耗草 ${forecast.herbs}` : ""),
    warning: risk.warning,
    preview: revealed ? `${exchangeForecast(forecast)} · ${risk.result}`
      : risk.warning ? `承伤 ${forecast.incoming} · ${cost} · ${risk.result} · 败退`
      : opening && !forecast.incoming ? `${purpose} · ${cost} · ${reserve}`
      : `${exchangeTrade(game, move)} · ${cost} · ${reserve}`,
  };
}

export function qiCombatOptions(game: State, busy = false): CombatOption[] {
  const firstSpring = inFirstSpringExpedition(game);
  const observe = firstSpring || (game.qiJourney.gates === 1 && game.qiJourney.node === 3);
  const opening = springOpening(game);
  const shallows = ledToShallows(game);
  const familiar = !!learnedSign(game);
  const basic = Object.entries(moves).map(([id, label]) => {
    const forecast = qiBattleForecast(game, id as Move);
    const lesson = lessonUse(game,id as Move);
    const purpose = lesson ? lesson.name + " · 免伤不耗草" : id === "strike" && opening === "cutWater" ? "横剑拦扑 · 本合免伤"
      : id === "guard" && opening === "drawRoots" ? "牵根挡袭 · 免伤不耗草"
      : id === "guard" && familiar ? `借旧痕卸力 · 护甲 +${familiarGuard.armor}`
      : trappedTail(game) && id === "strike" ? "借回劲近身 · 伤害 +4、护甲 +5"
      : shallows && id === "guard" ? "沉身卸尾，借石挡水"
      : shallows && id === "strike" ? "抢攻白鳞，身侧露空"
      : id === "guard" ? "收力卸劲，护住身前"
      : observe && id === "discern" ? "探清虚实，下合可细算气势" : movePurpose[id]!;
    return {
      id, label, disabled: busy || !!qiError(game, id as Move), forecast: forecast ?? undefined,
      practicedResponse: !!lesson,
      detail: `${id === 'guard' ? '护住身前，迎住来势时能减少承伤。' : movePurpose[id]}${forecast?.herbs ? ` 耗草 ${forecast.herbs}` : ""}`,
      ...(observe && forecast ? observedChoice(game, id as Move, forecast, purpose, familiar) : { preview: forecast ? exchangeForecast(forecast) : "" }),
    };
  });
  const choices = new Map<string, ReturnType<typeof observedChoice>>();
  const arts = artOptions(qiArts(game), id => {
    const forecast = qiBattleForecast(game, combatArts[id].move, id);
    if (observe && forecast) choices.set(id, observedChoice(game, combatArts[id].move, forecast, forecast.opportunity || springArtPurpose[id] || movePurpose[combatArts[id].move]!, familiar));
    return forecast;
  });
  return [...basic, ...arts.map(option => {
    const choice = choices.get(option.id);
    if (option.disabled || !choice) return option;
    if (isChainArt(option.id)) {
      const trade = exchangeTrade(game, combatArts[option.id].move);
      return { ...option, ...choice, detail: option.detail + (option.id === "drawEdge" ? "下合可细算气势。" : trade + "。") };
    }
    if (opening === "holdBreath" && option.id === "qiWave")
      return { ...option, ...choice, category: undefined, brief: "截断暗袭 · 本合免伤" };
    if (opening === "cutWater" && option.id === "swordRush")
      return { ...option, ...choice, category: undefined, brief: "追斩蛇首 · 须接扫尾" };
    return { ...option, ...choice };
  })];
}
