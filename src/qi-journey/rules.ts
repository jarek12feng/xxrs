import { exposedFeint, fieldLessons, lessonUse } from "./second-beat";
import {recordRhythm} from "../combat";
import { orbitAmbush, openingGuard } from "./orbit-path";
import { settleFieldPrize } from "../field-signs/field-prize";
import { isQiChoice, offerAt, commitChoice, interruption, secureFind } from "../turning-point/encounter";
import { isSealUse, sealError, sealPrice, openSeal } from "../turning-point/borrow";
import { rememberWin } from "../field-signs/shadow-record";
import { fulfillRoad, isRoadAction, roadClue, roadQuote } from "../origin-road/rules";
import { rememberVault, ledgeVigor, learnedSign, familiarGuard } from "./vault-trail";
import { isStoneAction, stoneError, stoneLessons } from "./breath-stone";
import { floodError, isFloodAction, mendRoad } from "./high-water";
import { isValleyAction, valleyActionError, valleyExchange, applyValleyAction, springStrikeAdjustment, springReturn, valleyObservation, type ValleyAction } from "./valley-trial";
import {openRival} from "../combat/rivals";
import {rivalExchange} from "../combat/rival-exchange";
import { combatArts, startRealmBattle } from "../combat";
import {isCultivationAction,cultivationQuote,runCultivation} from '../qi-cultivation/rules';
import { terraceHerbs } from "./traces";
import { caravanHandover } from "./caravan-letters";
import { isInitiationAction, initiationError, runInitiation } from '../initiation/rules';
import { isQiNarrativeAction, runQiNarrative, qiNarrativeQuote, qiNarrativeActive, qiCaveComplete, qiNarrativeGoal, qiNotesPower } from "./narrative";
import { quoteSettlement, settleResources, type ResourceSettlement } from "../economy";
import { inspectInteraction } from "../story-interactions";
import type { CombatArt, CombatAdjustment } from "../combat";
import { grantMarginReward } from "../battle-margin";
import { executeBattleAction } from "../combat";
import {
  passageIds,
  passagePlan,
  settlePassage,
  type Passage,
} from "./passage";
import { medicineOpening, qiExpectedMove, qiTacticalCue, qiBeat, springOpening, springIntercept } from "./tactics";
import { qiOriginTactic } from "./origin-tactics";
import { runWorkshop, workshopQuote } from "../workshop/rules";
import { springSurvey } from "./spring-survey";
import { trainedWithSmith } from "./lesson-source";
import { isPersonAction, personError, personQuote, settlePerson } from "./people";
import {
  isPreparationAction,
  preparationError,
  preparationQuote,
  settlePreparation,
  preparationReady,
  firstPreparationMinimum,
  familiarPractice,
  preparationEnemy,
  qiTrialTarget,
  completePreparation,
  preparationRoutes,
  qiRoutePower,
} from "./preparation";
import type { State } from "../world";
import { hasFoundationRecipe } from "../foundation";
import { chainWindow, gameArtContext, gameArtError, gameArts, readiness } from "../combat/game";
import type { Move } from "../expedition/content";
import { qiSites, commissions, surveyStones, firstSpringWithdrawal, qiEntryMaxInjury, type QiAction } from "./content";
import { springBankArrival, entryRoute, knowsSpringBank, qiEntryMedicineHerbs, qiEntryRouteError } from './entry';
import { herbMartenResponse } from './herb-marten';
import { vaultPreparation } from './vault-preparation';
import { isRefinement, refinementCost, refinementShortfall } from './refinement';
import type { QiRoute } from "./state";
export { freshQiJourney, validQiJourney, qiCap } from "./state";
export type { QiJourney } from "./state";
export type { QiAction } from "./content";

export function inFirstSpringExpedition({ qiJourney: q }: State) {
  return q.gates === 0 && q.node > 0 && !q.trial;
}

export function qiGoal(s: State) {
  const q = s.qiJourney;
  if (s.realm || !q) return null;
  if(!q.cultivation.middle)return s.qi<119 ? "积累灵息、研习主修功法，为贯通小周天作准备。" : "灵息已满，经脉尚窄。回洞府行功，尝试贯通小周天。";
  if (qiNarrativeActive(s)) return qiNarrativeGoal(s);
  if (q.trial)
    return `${preparationRoutes[q.trial].name}：闯过此关，再往秘境取材。`;
  if (q.node)
    return `${qiSites[q.gates]!.name}：${q.node === 2 ? "穿过险地，保留气势迎战守关者。" : "留意敌人的动作，检验你的准备。"}`;
  if (q.essence)
    return `${qiSites[q.gates]!.material}已取得：自行炼化、请师门护脉或付费请匠师协助。`;
  if (q.gates === 2)
    return "经脉与凝元已稳，当前目标是筹备筑基。须修至圆满、备好筑基丹，固本至根基12并养好伤势，再择时叩关。";
  if (q.gates === 1) {
    const practice = familiarPractice(s);
    if (practice && s.story.stage === "waiting" && s.month < s.story.deadline)
      return `可先走${preparationRoutes[practice].name}，备好凝元内府的行装。`;
    const vault = vaultPreparation(s);
    if (q.vaultTrail && vault.ready) return "凝元晶髓仍在台上。可循旧痕回去，或重闯巡廊。";
    if (vault.trained && !vault.hasMap && s.story.stage === 'waiting')
      return vault.qiMissing
        ? `凝元历练已成。先回洞府修行，赴约取图后再进凝元内府（还差 ${vault.qiMissing} 修为）。`
        : '凝元历练已成。到约期与陆迟取图，再入凝元内府。';
    const next = vault.qiMissing
      ? `距炼气后期还差 ${vault.qiMissing} 修为。回洞府吐纳，修至后期再看内府路标。`
      : !vault.hasMap ? vault.mapHint
      : !vault.trained ? '去山道择一条凝元历练。走通后可入内府取凝元晶髓。'
      : '凝元历练和内府图已齐。去内府路标选入府办法，取凝元晶髓。';
    return vault.caveApplied ? next : next + ' 石涧药窟可选，试成护脉法可为内府交锋添一层护甲。';
  }
  if (s.qi < qiSites[0].qi)
    return `先修炼到 ${qiSites[0].qi} 修为，准备${qiSites[0].name}。`;
  return preparationReady(s)
    ? '突破后期瓶颈：准备功法、法器与补给，进入药谷淬脉泉取得凝露草。'
    : '淬脉泉有温养经脉的凝露草。到泉口或山道看三条历练，走通一条便有资格入谷。';
}
function qiRequirementError(s: State, a: QiAction): string {
  const q = s.qiJourney;
  if (
    s.status !== "alive" ||
    (s.realm && !isPersonAction(a)) ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel ||
    s.expedition.duel ||
    s.foundationJourney.duel
  )
    return "先处理眼前之事或结束交锋";
  if(qiNarrativeActive(s)) return "先结束药窟或青嶂支路行程";
  if (a === "withdraw") return q.node ? "" : "当前没有外出历练";
  if (a === "pluckByRoot")
    return q.node === 2 && !q.duel ? passagePlan(s, "drawRoots", qiPower(s).hp).error : "须在淬脉泉的回水边牵根";
  if (isQiChoice(a)) return offerAt(s, a)?.error ?? "时机已过";
  if (isValleyAction(a)) return valleyActionError(s, a);
  if (q.duel)
    return ["guard", "strike", "discern"].includes(a) ? "" : "先结束交锋或撤回";
  if (["guard", "strike", "discern"].includes(a)) return "当前没有交锋";
  if (q.node === 2) {
    if (!passageIds.includes(a as Passage)) return "先通过险地或撤回";
    return passagePlan(s, a as Passage, qiPower(s).hp).error;
  }
  if (a === "markSpring") return springSurvey(s) ? "" : "泉口无待勘的药径";
  if (isStoneAction(a)) return stoneError(s, a);
  if (isFloodAction(a)) return floodError(s);
  if (isPersonAction(a)) return personError(s, a);
  if (isPreparationAction(a)) return preparationError(s, a);
  if (isSealUse(a)) return sealError(s, a);
  if (isRoadAction(a)) return roadQuote(s, a).error;
  if (a.startsWith("buy:")) {
    const product = a.slice(4);
    if (product !== "healing" && product !== "sword" && product !== "vial")
      return "未知货物";
    return workshopQuote(s, { product, method: "buy" }).error;
  }
  if (a.startsWith("commission:")) {
    const k = a.slice(11) as keyof typeof commissions;
    if (!Object.hasOwn(commissions, k)) return "未知委托";
    if (s.adventure.step !== "done") return "先救回药工，认识山下众人";
    if (q.commissions.includes(k)) return "这份委托已经结清";
    if (k === "herbs" && s.herbs < 4) return `还差灵草 ${4 - s.herbs} 株，可采药或坊市购入`;
    if (k === "healing" && s.qi < 120) return "到炼气中期可交药";
    if (k === "healing" && s.growth.medicines.healing < 2)
      return `还差回春散 ${2 - s.growth.medicines.healing} 份，可购入或自炼`;
    if (k === "survey") {
      const needs = [!q.gates && "淬脉", s.study < 2 && "心得 2", s.sense < 8 && "神识 8"].filter(Boolean);
      if (needs.length) return "尚需" + needs.join("、");
    }
    return "";
  }
  if (q.gates >= 2) return "已完成凝元，准备筑基";
  if (a.startsWith("enter:")) {
    if (a.startsWith("enter:brook:") && !knowsSpringBank(s)) return "尚未走过岩獾身后的石径";
    const r = entryRoute(s, a);
    if (a === "enter:ledge" && (!r || q.gates !== 1)) return "尚未摸到台下的侧道";
    if (!r) return "未知入谷准备";
    if (q.essence) return "材料已经取到，先炼化";
    if (!preparationReady(s))
      return "先择药谷、宗门或散修一路，备妥行装并亲自闯关";
    if (s.adventure.step !== "done") return "先救回药工，取得泉谷线索";
    if (s.qi < qiSites[q.gates]!.qi) return `需要修为 ${qiSites[q.gates]!.qi}`;
    if (q.gates === 1 && !hasFoundationRecipe(s))
      return s.story.choice === "missed" ? "旧约已过，可从洞府丹炉独自重返遗府取图" : "先赴青石遗府取得丹方与内府图";
    if (s.injury > qiEntryMaxInjury) return `先养伤至 ${qiEntryMaxInjury} 或更低`;
    if (!s.journey.main) return "先装配一门主修功法";
    if (s.stones < qiSites[q.gates]!.fee)
      return `行前补给需要灵石 ${qiSites[q.gates]!.fee}`;
    return qiEntryRouteError(s, r);
  }
  if (isRefinement(a)) {
    if (!q.essence)
      return `先从${qiSites[q.gates]!.name}带回${qiSites[q.gates]!.material}`;
    return refinementShortfall(s, a);
  }
  return "未知行动";
}
export function qiQuote(s: State, a: QiAction): { error: string; months: number; settlement: ResourceSettlement } {
  if(isCultivationAction(a)){const q=cultivationQuote(s,a);return {...q,settlement:{cost:q.cost,reward:{}}};}
  if (isInitiationAction(a)) return {
    error: initiationError(s, a), months: 0,
    settlement: { cost: {}, reward: a === "entry:gather" ? terraceHerbs : {} },
  };
  if(isQiNarrativeAction(a))return qiNarrativeQuote(s,a);
  const error = qiRequirementError(s, a);
  const settlement: ResourceSettlement = { cost: {}, reward: {} };
  if (isPersonAction(a)) return { ...personQuote(s, a), error };
  if (isPreparationAction(a)) return { ...preparationQuote(s, a), error };
  if (isRoadAction(a)) return { ...roadQuote(s, a), error };
  if (s.qiJourney.node === 2 && (a === "pluckByRoot" || passageIds.includes(a as Passage))) {
    const p = passagePlan(s, a === "pluckByRoot" ? "drawRoots" : a as Passage, qiPower(s).hp);
    return { error, months: 0, settlement: { cost: { herbs: p.herbs, ward: p.ward }, reward: {} } };
  }
  if (a === "buy:healing" || a === "buy:sword" || a === "buy:vial") {
    const p = workshopQuote(s, { product: a.slice(4) as "healing" | "sword" | "vial", method: "buy" });
    return { error, months: p.months, settlement: { cost: { stones: p.stones, herbs: p.herbs, iron: p.iron }, reward: a === "buy:healing" ? { healing: 1 } : {} } };
  }
  if (a.startsWith("enter:")) {
    settlement.cost.stones = qiSites[s.qiJourney.gates]?.fee ?? 0;
    if (entryRoute(s, a) === "medicine") settlement.cost.herbs = qiEntryMedicineHerbs;
  }
  if (a === "seal:stones") settlement.cost = { stones: sealPrice };
  if (isRefinement(a)) settlement.cost = refinementCost(a);
  if (a === "commission:herbs") { settlement.cost.herbs = 4; settlement.reward.stones = 16; }
  if (a === "commission:healing") {
    settlement.cost.healing = 2;
    settlement.reward.stones = 24;
    if (s.journey.branch !== "none") settlement.reward.contribution = 2;
  }
  if (a === "markSpring" || a === "commission:survey") settlement.reward.stones = surveyStones;
  if (a === "markSpring" && springSurvey(s)?.herbs) settlement.cost.herbs = 1;
  return {
    error: error || quoteSettlement(s, settlement.cost, settlement.reward).error,
    months: s.qiJourney.node || a === "markSpring" || isStoneAction(a) || a === "withdraw" || a.startsWith("buy:") ? 0 : 1,
    settlement,
  };
}
export const qiError = (s: State, a: QiAction) => qiQuote(s, a).error;
export function qiEnemy(s: State) {
  const q = s.qiJourney;
  if (q.trial) return preparationEnemy(s);
  const e = qiSites[q.gates]?.enemies[q.node === 3 ? 1 : 0];
  return e ? { ...e, realm: 0 as const, stage: qiSites[q.gates]!.stage } : null;
}
export function qiPower(s: State, approach = s.qiJourney.route) {
  const p = readiness(s),
    q = s.qiJourney,
    route = qiRoutePower(s);
  return {
    ...p,
    hp: p.hp + (approach === "medicine" ? 12 : 0) + route.hp,
    damage: p.damage + q.gates * 2 + (approach === "sword" ? 3 : 0) + qiNotesPower(s) + route.damage,
    armor: p.armor + q.gates + (q.gates===1 && qiCaveComplete(s) ? 1 : 0) + route.armor,
  };
}
export function qiArtContext(s: State) {
  const e = qiEnemy(s), d = s.qiJourney.duel;
  return e && d ? gameArtContext(s, {
    dueling:d.rival?.pools,
    previous: d.effect,
    chain: chainWindow(d, d.maxHp ?? qiPower(s).hp),
    opponent: e.kind === "妖兽" ? "beast" : e.kind === "傀儡" ? "array" : "human",
    tell: qiExpectedMove(s, e.identity, e.pattern),
  }) : null;
}
export const qiArts = (s: State) => gameArts(qiArtContext(s));
export function innerDuel(s: State, vigor: number) {
  const foe = qiSites[s.qiJourney.gates]!.enemies[1];
  return { ...openRival(s.version,foe.name),...startRealmBattle(s, vigor, foe.hp, 0), maxHp: qiPower(s).hp, effect: "none" };
}
export function passageDuel(s: State, plan: Pick<ReturnType<typeof passagePlan>, "vigor" | "lead" | "braced" | "discerned" | "struck">) {
  const duel = innerDuel(s, plan.vigor);
  duel.enemy = Math.max(1, duel.enemy - plan.lead);
  if (plan.braced) duel.effect = "guard";
  if (plan.discerned) duel.effect = "discern";
  if (plan.struck) duel.effect = "strike";
  return duel;
}
export function qiPreview(s: State, move: Move, art?: CombatArt) {
  const q = s.qiJourney,
    e = qiEnemy(s);
  if (!q.duel || !e) return null;
  const expected = qiExpectedMove(s, e.identity, e.pattern);
  const adjustments: CombatAdjustment[] = [];
  if (!q.gates && !q.trial && q.node === 1 && !q.duel.turn && move === "guard" && q.traces?.includes("mortar")) {
    adjustments.push({ phase: "power", damage: 5, armor: 3, note: "山祠伏肩劲借扑势反震，伤害 +5，承伤 −3。" });
  }
  const beat = qiBeat(s, e.identity, e.pattern);
  const setup = q.trial && !q.duel.turn && orbitAmbush(s, q.trial);
  if (setup) adjustments.push({ phase: "power", armor: openingGuard, note: setup.name + " · 首合护甲 +" + openingGuard });
  const response = beat?.adjustments?.[move];
  if (response) adjustments.push(response);
  if (move === "guard" && learnedSign(s))
    adjustments.push(familiarGuard);
  // Against beasts, guarding is a real defensive choice even outside the ideal tell.
  // Constructs already apply their own guard tradeoff in the combat engine.
  if (e.kind === "妖兽" && move === "guard") {
    adjustments.push({ phase: "power", damage: -3, armor: 4 });
  }
  if (q.route === "sword") adjustments.push({ phase: "power", armor: -1 });
  if (q.route === "array" && move === "discern" && expected === move) {
    adjustments.push({ phase: "power", damage: 3, armor: 2 });
  }
  const spring = springStrikeAdjustment(s, move);
  if (spring) adjustments.push(spring);
  const responses: readonly [Move, ...Move[]] = !q.duel.turn && medicineOpening(s, e.identity)
    ? ["strike", "discern"] : beat?.responses ?? [expected];
  const correct = responses.includes(move);
  if (q.node === 3 && !q.trial && q.duel.rival) {
    // Openings created by a route, a field action or a successful read are
    // worth more than forcing the same attack through scales or stone.
    if (e.identity === "spring-python" && !(correct && move === "strike")) {
      adjustments.push({
        phase: "exchange", damage: -3, incoming: correct ? 0 : 3,
        note: correct ? "青鳞卸劲，伤害−3。" : "蛇尾卷住脚踝，伤害−3、承伤+3。",
      });
    }
    if (e.identity === "platform-guardian" && !(correct && (move === "strike" || beat?.coreOpen))) {
      adjustments.push({
        phase: "exchange", damage: -5, incoming: correct ? 0 : 5,
        note: correct ? "石甲卸劲，伤害−5。" : "误触阵纹，伤害−5、承伤+5。",
      });
    }
  }
  if (
    e.identity === "redback-badger" &&
    move === "strike" &&
    expected !== "strike"
  )
    adjustments.push({ phase: "power", damage: -4, note: "反击擦过背甲，伤害 −4。" });
  if (
    e.identity === "spring-python" &&
    expected === "discern" &&
    move !== "discern"
  )
    adjustments.push({ phase: "power", armor: -3, note: "未辨清倒影，受袭时多承伤 3。" });
  if (e.identity === "corridor-guardian" && move === "discern" && correct)
    adjustments.push({ phase: "power", damage: 3 });
  const lesson = e.kind === "妖兽" && q.people.beastLesson ? "beast" : e.kind === "傀儡" && q.people.constructLesson ? "construct" : null;
  if (lesson) {
    const applied = correct && move === (lesson === "beast" ? "guard" : "discern");
    adjustments.push({ phase: "power", armor: applied ? 2 : 0, note: lesson === "beast"
      ? applied ? "许照岚教的识兽护身顺着起手卸开冲势：本合承伤 −2。" : "识兽护身未触发：这一合没有顺着妖兽起手守势。"
      : applied ? (trainedWithSmith(q) ? "裴铸教的" : "") + "辨枢手法认出真阵眼：本合承伤 −2。" : "辨枢手法未触发：这一合未正确辨清阵影。" });
  }
  if (medicineOpening(s, e.identity))
    adjustments.push({ phase: "power", armor: 4, note: "药气诱开蛇首，本合承伤 −4。" });
  if (e.kind === "妖兽" && move === "guard")
    adjustments.push({ phase: "power", note: "收势护身：伤害 −3、承伤 −4。" });
  const counter = response?.phase === "exchange" ? Math.max(0, response.incoming) : 0;
  const tactic = qiOriginTactic(s, move, responses, e.attack, counter);
  if (tactic) adjustments.push(tactic.adjustment);
  const context=art ? qiArtContext(s) : null;
  const stopped = interruption(q.duel);
  const appliedLesson = art ? undefined : lessonUse(s, move);
  const intercepted = appliedLesson?.text || springIntercept(s, move, art);
  const preview = rivalExchange(s,e.name, {
    interrupted: stopped || intercepted,
    move: move,
    useHerbs: !art && (intercepted || tactic?.reserveHerbs) ? false : undefined,
    art: art && context ? {id:art,context} : undefined,
    encounter: { ...e, responses, coreOpen: beat?.coreOpen },
    counterplay: { feint: exposedFeint(s, e.identity), exposedArray: !art && !q.trial && q.node === 3, foe: e.kind === "妖兽" ? "beast" : e.kind === "傀儡" ? "array" : "human", realm: s.realm },
    battle: q.duel,
    effect: q.duel.effect,
    arrayCore: e.kind === "傀儡",
    power: qiPower(s),
    adjustments,
  });
  if (!preview) return null;
  if (stopped) return { ...preview, counterRisk: false, tactic: "截流手" };
  return { ...preview, ...(appliedLesson ? { opportunity: appliedLesson.name } : {}), counterRisk: counter > 0 && !tactic?.interrupted, tactic: tactic?.name };
}
export function qiEnemyTell(s: State) {
  const e = qiEnemy(s),
    d = s.qiJourney.duel;
  if (!e || !d) return "";
  const stopped = interruption(d);
  if (stopped) return stopped;
  if (s.qiJourney.valleyTrial?.lured) return valleyObservation(s);
  if (springOpening(s) === "holdBreath")
    return medicineOpening(s, e.identity)
      ? "药气引得青蟒偏头，颈下鳞缝已露。你在回水里蓄的气刃也已成形。"
      : "回水里蓄的气刃已经成形。蛇影一分为二，水下只有一道白线直通真身。";
  const held = d.choice && {
    traceEcho: "已记住银纹", liftRoot: "活根在怀", stoneKey: "石钥在手",
    readSeal: "阵图在手", cutPin: "已看清卸力之法",
  }[d.choice];
  const cue = medicineOpening(s, e.identity)
    ? qiTacticalCue(s, e.identity)
    : qiBeat(s, e.identity, e.pattern)?.tell ?? e.tells[d.turn % e.pattern.length];
  const feint = exposedFeint(s, e.identity);
  return (held ? held + "，须取胜带回。" : "") + cue + (feint ? "失手提防" + feint + "。" : "");
}
export function qiRound(s: State, action: Move | ValleyAction, art?: CombatArt) {
  const duel = s.qiJourney.duel;
  return duel ? executeBattleAction(duel, s.herbs, { turnLimit: 16, resolution: "journey" },
    () => {
      if (!isValleyAction(action)) return qiPreview(s, action, art);
      const field = valleyExchange(s, action);
      // Observing or setting bait breaks attack and guard streaks without spending enemy energy.
      if (!duel.rival) return field;
      return { ...field, rival: { pools: duel.rival.pools, history: (duel.rival.history + "n").slice(-2) } };
    }) : null;
}
export function runQiJourney(
  input: State,
  a: QiAction,
  id: string,
  tick: (s: State) => State,
  art?: CombatArt,
): State {
  if (art !== undefined && (typeof art !== "string" || !art)) return input;
  if (art && !isQiNarrativeAction(a) && (!["guard", "strike", "discern"].includes(a) ||
      gameArtError(qiArtContext(input), a as Move, art))) return input;
  if(isCultivationAction(a))return runCultivation(input,a,id,tick);
  if(isInitiationAction(a))return runInitiation(input,a,id);
  if(isQiNarrativeAction(a))return runQiNarrative(input,a,id,tick,art);
  const { quote } = inspectInteraction(input, a, qiQuote);
  if (quote.error) return input;
  if (a === "buy:healing" || a === "buy:sword" || a === "buy:vial")
    return runWorkshop(
      input,
      { product: a.slice(4) as "healing" | "sword" | "vial", method: "buy" },
      id,
      tick,
    );
  let s = structuredClone(input);
  // Local encounters stay within this month. Travel and work may be interrupted.
  if (quote.months) {
    s = tick(s);
    if (s.status !== "alive" || s.pending) {
      s.qiJourney.last =
        s.status === "alive"
          ? "行前来信，原行动暂缓：已过一月，物资未动、已备之物也未再增。处理来信后需重新安排。"
          : "寿元已尽，此行未成。";
      s.seen = [...input.seen, id].slice(-512);
      return s;
    }
  }
  const q = s.qiJourney;
  if (!isPersonAction(a) && !isPreparationAction(a) && q.node !== 2 && settleResources(s, quote.settlement.cost, quote.settlement.reward).error) return input;
  if (a === "withdraw") {
    rememberVault(input, s, false);
    q.node = 0;
    q.duel = null;
    q.valleyTrial = null;
    q.trial = null;
    q.last = input.qiJourney.valleyTrial ? springReturn.withdraw :
      inFirstSpringExpedition(input) ? firstSpringWithdrawal :
        "撤回山下。已用补给不返还，已炼化的成果保留；准备后可再来。";
  } else if (isQiChoice(a)) {
    if (!commitChoice(s, a)) return input;
  } else if (isSealUse(a)) {
    q.last = openSeal(s, a);
  } else if (isRoadAction(a)) {
    q.last = fulfillRoad(input, s, a);
  } else if (isStoneAction(a)) {
    q.breathStone = { action: a, month: s.month };
    q.last = stoneLessons[a].result;
  } else if (isFloodAction(a)) {
    q.last = mendRoad(s, a);
  } else if (isPersonAction(a)) {
    if (!settlePerson(s, a, input)) return input;
  } else if (isPreparationAction(a)) {
    if (!settlePreparation(s, a)) return input;
    if (s.qiJourney.trial)
      s.qiJourney.duel = {
        ...openRival(s.version,qiEnemy(s)!.name),
      ...startRealmBattle(s, qiPower(s).hp, qiEnemy(s)!.hp, 0),
        ...(!q.gates || q.trial !== "medicine" ? {readStep: true as const} : {}),
        effect: "none",
      };
  } else if (a === "markSpring") {
    q.commissions.push("survey");
    q.last = springSurvey(input)!.response + `郁青把白桩钉在你标的水线上。「我这篓药，头一回没洒出一片叶子。」行路图交清，收下图资 ${surveyStones} 灵石。`;
  } else if (a.startsWith("commission:")) {
    const k = a.slice(11) as keyof typeof commissions;
    q.commissions.push(k);
    q.last = k === "healing" ? commissions[k].text : caravanHandover(s, k);
  } else if (a.startsWith("enter:brook:")) {
    q.route = entryRoute(s, a)!;
    q.node = 2;
    q.vigor = Math.min(q.vigor, qiPower(s).hp);
    q.last = springBankArrival;
  } else if (a === "enter:ledge") {
    q.route = q.vaultTrail!.route;
    q.node = 2;
    q.vigor = ledgeVigor(s, qiPower(s).hp);
    q.last = "你摸着退路上的凿痕，贴壁绕过巡廊。石傀的脚步声渐远，眼前又是那口残钟。";
  } else if (a.startsWith("enter:")) {
    q.route = a.slice(6) as QiRoute;
    q.node = 1;
    q.duel = {
      ...openRival(s.version,qiEnemy(s)!.name),
      ...startRealmBattle(s, qiPower(s).hp, qiEnemy(s)!.hp, 0),
      ...(!q.gates ? {readStep:true as const} : {}),
      effect: "none",
    };
    q.last = qiSites[q.gates]!.intro;
  } else if (q.duel) {
    const d = q.duel;
    const fieldAction = isValleyAction(a);
    const glancing = fieldAction ? undefined : springStrikeAdjustment(s, a as Move);
    const expected=qiExpectedMove(s,qiEnemy(s)!.identity,qiEnemy(s)!.pattern);
    const turn = qiRound(s, a as Move | ValleyAction, art);
    if (!turn) return input;
    const p = turn.exchange;
    const damage = turn.damage;
    const usedLesson = !fieldAction && !art && lessonUse(input,a as Move);
    if (fieldAction) applyValleyAction(s, a);
    Object.assign(d, turn.battle);
    if(s.version>=145 && (s.realm>0 || s.qi>=120)) recordRhythm(d,a,art);
    s.herbs = turn.remainingHerbs;
    q.last = fieldAction ? p.note ?? '' : `${art ? (qiArts(input).find(option => option.id === art)?.name ?? combatArts[art].name) + '，' : ''}${qiEnemy(s)!.name}气势 −${damage}。`;
    if (a === 'valley:harvest' && turn.outcome === 'loss') {
      q.last = '你伸手探进石缝，脚下却失了力，未能取到泉草。';
    }
    if (glancing?.note) q.last = glancing.note + q.last;
    if (!fieldAction && q.valleyTrial?.lured) q.valleyTrial.lured = false;
    const answered = d.readStep && "correct" in p ? p.correct : a === expected;
    if (q.trial && !q.valleyTrial && answered && (q.trial !== "wander" || a === "discern")) q.trialProgress++;
    const objective=q.valleyTrial ? a === "valley:harvest" : q.trial && q.trialProgress>=qiTrialTarget(s);
    const sabreTrial = q.trial === "sect" && d.rival;
    if (sabreTrial && answered) q.last += `铜铃第${q.trialProgress}响。`;
    const herbMarten = q.gates === 0 && q.trial === 'medicine' && !fieldAction;
    if (herbMarten) {
      const result = turn.outcome === 'loss' ? 'loss' : objective ? 'secured' : turn.outcome === 'win' ? 'repelled' : 'ongoing';
      q.last = herbMartenResponse(d.turn - 1, a, result, expected) + q.last;
    }
    if (turn.outcome === "win" || (turn.outcome!=="loss" && objective)) {
      // Read the starting vigor before any branch clears the route or the duel.
      if (!q.gates && !q.trial && turn.outcome === "win")
        rememberWin(s,q.node===1 ? "badger" : "python",d.turn);
      const marginMax = qiPower(s).hp;
      if (q.trial) {
        if (sabreTrial) {
          q.last += objective ? "刀客收刀，摘下试帖递给你。" : "刀客手中刀一松，侧身让出了试帖。";
          q.last += p.note ?? "";
        } else if (!herbMarten)
          q.last += q.valleyTrial ? (objective ? "" : "青蟒退入深潭，你趁泉口平静取下药草。") : objective ? "此行所护之物已安全，无须追击。" : "阻拦者已被击退。";
        const skill = d.readStep && !q.gates ? fieldLessons[q.trial] : "";
        completePreparation(s);
        q.last += skill;
        q.last += grantMarginReward(s, d, marginMax, 16);
      } else if (q.node === 1) {
        if (usedLesson) q.last += usedLesson.text;
        q.vigor = d.hp;
        q.node = 2;
        q.duel = null;
        q.last +=
          "路口已清。前方灵流逆涌，可用药调息，也可凭灵器或所学穿过；先看余下气势，再决定是否消耗补给。";
        q.last += grantMarginReward(s, d, marginMax, 16);
      } else {
        q.node = 0;
        q.duel = null;
        delete q.vaultTrail;
        q.essence = true;
        if (q.gates === 0) {
          if (q.people.scoutReward === "none") q.people.scales = true;
          const gain = Math.min(1, 24 - s.foundation);
          s.foundation += gain;
          q.last += "取得凝露草。叶尖一滴露落在腕上，一线清凉沿着臂弯游入肩井。";
          if (gain) q.last += `根基 +${gain}。`;
          if (q.people.scales) q.last += "石缝里还有一张完整蟒蜕，可交给许照岚换灵石或药材。";
        } else {
          if (q.people.smithReward === "none") q.people.core = true;
          q.last += "取得凝元晶髓，并带回失灵阵枢，可交给裴铸换灵石，也可留待筑基后研修。";
        }
        const stones = qiSites[q.gates]!.looseStones;
        s.stones += stones;
        q.last += `拾得散落灵石 ${stones} 枚。`;
        q.last += secureFind(s, d.choice);
        q.last = settleFieldPrize(input, s, "correct" in p && p.correct === true) + q.last;
        q.last += "可携材料回山炼化。";
        q.last += grantMarginReward(s, d, marginMax, 16);
      }
    } else {
      d.effect = fieldAction ? "none" : a;
      q.last += `自身气势 −${p.incoming}${p.healing ? `、回气 +${p.healing}` : ""}。${fieldAction ? "" : glancing?.note ? p.note?.replace(glancing.note, "") : p.note}`;
      if (turn.outcome === "loss") {
        rememberVault(input, s, true);
        q.duel = null;
        q.node = 0;
        q.valleyTrial = null;
        q.trial = null;
        s.injury = Math.min(6, s.injury + 1);
        q.last += input.qiJourney.valleyTrial ? springReturn.loss : "败退，伤势 +1。静养后可筹备重试；修为与已炼化成果保留。";
      }
    }
  } else if (a === "pluckByRoot") {
    if (settlePassage(s, "drawRoots", qiPower(s).hp).error) return input;
    q.node = 0;
    q.essence = true;
    q.last = "你把灵草按进岸泥，细根沿石缝勾回一株凝露草。青蟒仍盘在潭底，守着那两道水光。";
  } else if (q.node === 2) {
    const p = settlePassage(s, a as Passage, qiPower(s).hp);
    if (p.error) return input;
    q.node = 3;
    q.duel = passageDuel(s, p);
    if (a === "stoneBreath") q.duel.stoneEntry = true;
    q.last = `${p.label}：${p.cost}，以气势 ${p.vigor} 进入深处。`;
  } else {
    q.gates++;
    q.essence = false;
    q.route = null;
    const foundation = s.foundation;
    s.foundation = Math.min(24, s.foundation + 4);
    const rootGain = s.foundation > foundation ? `根基 +${s.foundation - foundation}。` : '';
    q.last =
      q.gates === 1
        ? `凝露草药力入脉，后期瓶颈已开。${rootGain}修至 ${firstPreparationMinimum(s)} 可着手凝元历练，入府须修为 240 和内府图。遇上内府逆流，可凭淬脉行气穿过。`
        : `凝元晶髓炼入气海，圆满瓶颈已开。${rootGain}积累到 360 修为后，可持筑基丹叩关。`;
    if (q.gates === 2 && s.social.gender === "male") {
      q.originRoad = { at: s.month };
      if (q.vaultFind === "readSeal") q.last += "借岁阵图已展开，可在洞府路引旁启阵。";
      q.last += `洞府案上多了一张${roadClue(s).subject}的路引，十八年内可赴约。此事不耽误叩关。`;
    }
  }
  s.log.unshift({ month: s.month, kind: "major", text: q.last });
  s.log = s.log.slice(0, 180);
  s.seen = [...input.seen, id].slice(-512);
  return s;
}
