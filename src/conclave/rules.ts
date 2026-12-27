import { learnVictoryArt } from "../equipment/victory-arts";
import {openingFlow,prediction} from "../combat";
import { anticipated, readBack } from "../combat";
import { travelSeals } from "./road-omens";
import { applyStudy, fusion, vaultGains } from "./study-benefits";
import { cordWindow } from "./old-debt/return-cord";
import { bellLead, openBell } from "./old-debt/bell";
import { arrival, result as debtResult, yieldClaim } from "./old-debt/record";
import { assemblyArrival } from "./arrival";
import { presentTidePartner } from "./old-debt/paired-tide";
import {mirrorTurn,mirrorTell} from "./old-debt/mirror";
import { tideEffect } from "./old-debt/combat";
import { snowExchange } from "./shadow-trail/combat";
import { startRealmBattle, activeCombatScale, tideCutForm } from "../combat";
import { realmPrice } from "../economy/realm";
import { CONCLAVE_ROUND_MONTHS, conclaveCalendar, conclaveEdition } from './calendar';
import { currentConclaveFoe, tournamentFoe, tournamentReward } from './tournament';
import type { CombatArt } from "../combat";
import { chainWindow, gameArtContext, gameArtError, gameArts } from "../combat/game";
import { afterExchange } from "./next-exchange";
import { conclavePhase } from "./phases";
import { freshEffort, victoryMemory, conclaveLessons } from "./victories";
import { conclaveContact, defeatReview } from "./battle-feedback";
import { conclaveTactics } from "./tactics";
import { methodQuote } from "../techniques";
import { inspectInteraction } from "../story-interactions";
import { formatStones, settleResources } from "../economy";
import { advanceMonths } from "../timeline";
import {canCrossStep} from "../combat/game";
import { recordRhythm, executeBattleAction } from "../combat";
import {
  passageKey,
  passageError,
  passageMonths,
  passageTotal,
  advancePassage,
} from "../wayfaring/passage";
import type { State } from "../world";
import type { Move } from "../expedition/content";
import { foundationPower } from "../foundation-journey/power";
import { readiness } from "../combat/game";
import { goldenCap, goldenBlock } from "./state";
import { rivals, wardens } from "./content";
export type ConclaveAction =
  | {
      kind:
        | "mid"
        | "late"
        | "visit"
        | "meet"
        | "leave"
        | "contest"
        | "tournament"
        | "retire"
        | "enter"
        | "fight"
        | "withdraw"
        | "attune";
    }
  | { kind: "prepare"; seal?: number }
  | { kind: "wait"; until?: "meeting" }
  | { kind: "training"; style: "none" | "ward" | "insight" }
  | { kind: "route"; route: "shelter" | "current" }
  | { kind: "method"; method: "inherit" | "still" }
  | { kind: "move"; move: Move; useHerbs?: boolean; art?: CombatArt };

import {openRival} from "../combat/rivals";
import {rivalExchange} from "../combat/rival-exchange";
export function conclaveRound(s: State, move: Move, useHerbs?: boolean, art?: CombatArt) {
  const duel = s.conclave.duel;
  return duel && executeBattleAction(duel, s.herbs, { turnLimit: 18, resolution: "simultaneous" }, () => conclaveExchange(s, move, useHerbs, art), {move,art});
}

export const conclaveActive = (s: State) => s.conclave.location !== "away";
export const conclaveFoe = (s: State) =>
  s.conclave.duel?.kind === "contest"
    ? currentConclaveFoe(s)
    : wardens[s.conclave.duel?.index ?? s.conclave.depth]!;
export const conclaveSupplement = (s: State) =>
  conclaveCalendar(s).current !== null && s.month >= conclaveCalendar(s).current!.closeAt;
const occupied = (s: State) =>
  s.status !== "alive" ||
  s.pending ||
  s.social.scene ||
  s.social.arena.duel ||
  s.foundationJourney.duel ||
  s.expedition.duel ||
  s.sectContest.duel ||
  s.outerSea.location === "ruins" ||
  s.outerSea.duel ||
  s.qiJourney.node ||
  s.goldenCore.expedition !== "idle" ||
  (s.treasures.auction?.entered && !s.treasures.auction.closed);
export function conclaveQuote(s: State, a: ConclaveAction) {
  const c = s.conclave;
  let error = "",
    months = 0,
    stones = 0,
    herbs = 0;
  if (occupied(s)) error = "先处理眼前之事或结束其他行程";
  if (s.realm !== 2 || !s.goldenCore.farShore)
    error ||= s.realm !== 2 ? "诸宗会仅限金丹修士，元婴不得参赛" : "先踏上海外道途";
  if ("art" in a && a.art !== undefined && (a.kind !== "move" || typeof a.art !== "string" || !a.art))
    error ||= "只有交锋出手时才能接招";
  if (c.duel)
    return {
      months,
      stones,
      herbs,
      error:
        error ||
        (a.kind === "withdraw" ||
        (a.kind === "move" && ["guard", "strike", "discern"].includes(a.move) && (a.useHerbs === undefined || typeof a.useHerbs === "boolean"))
          ? a.kind === "move" ? conclaveArtError(s, a.move, a.art, a.useHerbs) : ""
          : "先结束交锋或撤回"),
    };
  if (a.kind === "wait") {
    months = Math.min(
      a.until === "meeting" ? 600 : 120,
      Math.max(
        0,
        s.outerSea.notice !== null && (a.until === "meeting" || s.month < s.outerSea.notice + 600)
          ? ((a.until === "meeting" ? conclaveCalendar(s).waitMeeting : conclaveCalendar(s).upcoming)?.openAt ?? s.month) - s.month
          : c.retryAt - s.month,
      ),
    );
    if (a.until !== undefined && a.until !== "meeting") error ||= "未知候约方式";
    if (a.until === "meeting" && (s.outerSea.notice === null || (conclaveCalendar(s).waitMeeting?.openAt ?? 0) <= s.month))
      error ||= "仅能按已经得知、尚未到来的诸宗会期候约";
    if (c.location === "vault" || months <= 0)
      error ||= "当前没有需要候待的会期或调息期限";
  } else if (a.kind === "mid" || a.kind === "late") {
    months = a.kind === "mid" ? 12 : fusion(s).months;
    stones = a.kind === "mid" ? 18 : 30;
    if (c.location === "vault" || s.injury)
      error ||= "先回安全处养好伤势，再闭关破境";
    if (
      a.kind === "mid"
        ? c.stage !== 0 ||
          s.outerSea.cultivation < 299 ||
          s.outerSea.cleared !== 2 ||
          !s.outerSea.attuned ||
          s.outerSea.method === "none"
        : c.stage !== 1 ||
          s.outerSea.cultivation < 599 ||
          c.depth !== 2 ||
          !c.attuned ||
          c.method === "none"
    )
      error ||= goldenBlock(s);
  } else if (a.kind === "visit") {
    months = passageTotal(s, "conclave:visit");
    const first = conclaveEdition(s, 1);
    if (
      c.location !== "away" ||
      s.outerSea.location !== "ferry" ||
      !first ||
      s.month + months < first.openAt
    )
      error ||= "先在古渡听闻会期，五十年后随道友赴会";
  } else if (a.kind === "meet") {
    if (c.location !== "court" || c.introduced)
      error ||= "先抵达诸宗会，与来客相识";
  } else if (a.kind === "leave") {
    months = 2;
    if (c.location !== "court") error ||= "先撤出秘境，再回古渡";
  } else if (a.kind === "training") {
    months = a.style === "none" ? 0 : 6;
    stones = a.style === "none" ? 0 : a.style === "ward" ? 12 : 6;
    if (
      c.location !== "court" ||
      !c.introduced ||
      !["none", "ward", "insight"].includes(a.style) ||
      c.preparation === a.style
    )
      error ||= "先与各宗道友相识，选择尚未使用的备战方法";
  } else if (a.kind === "tournament") {
    months = CONCLAVE_ROUND_MONTHS;
    error ||= conclaveCalendar(s).registrationError;
    if(c.location!=="court" || !c.introduced)error ||= "先赴会谷，与来客相识后报名";
    if(s.injury>1)error ||= "先养伤至 1 或以下";
  } else if(a.kind === "retire") {
    if(!conclaveCalendar(s).active)error ||= "当前没有正在参加的大比";
  } else if (a.kind === "contest") {
    months = 1;
    if(conclaveCalendar(s).active)error ||= "先完成本届大比或明确退赛，再参加入境考核";
    if (c.location !== "court" || !c.introduced || c.stage < 1 || c.wins >= 2)
      error ||= "需金丹中期且尚未取得两胜资格；争冠请报名正式大比";
    if (s.month < c.retryAt)
      error ||= `上场失利后需调息至修行第 ${Math.floor(c.retryAt / 12) + 1} 年 ${(c.retryAt % 12) + 1} 月；已得胜绩保留`;
    if (s.injury > 1) error ||= "先养伤至 1 或以下";
  } else if (a.kind === "route") {
    if (
      c.location !== "court" ||
      c.wins < 2 ||
      c.route !== "none" ||
      !["shelter", "current"].includes(a.route)
    )
      error ||= "取得两场胜绩后，与叶问苓商定入境路线";
  } else if (a.kind === "prepare") {
    if(a.seal !== undefined) {
      if(!s.tideStudy?.echoes?.includes(a.seal)) error ||= "没有这道云游印痕";
      months = 1;
    } else {
      months = 2;
      stones = c.route === "shelter" ? 10 : 6;
      herbs = (c.route === "shelter" ? 2 : 4) - conclaveLessons(s).herbsSaved;
    }
    if (
      c.location !== "court" ||
      c.route === "none" ||
      c.supplies ||
      c.depth === 2
    )
      error ||= "先约定路线，或行装已经备妥";
  } else if (a.kind === "enter") {
    months = c.route === "shelter" ? 6 : 2;
    if (c.location !== "court" || !c.supplies || c.depth === 2)
      error ||= "在会场备好入境行装再出发";
    if (c.depth === 1 && !c.attuned)
      error ||= "深处震荡识海，先温养外殿取得的定神珠";
  } else if (a.kind === "fight") {
    if (c.location !== "vault" || !c.supplies || c.depth === 2)
      error ||= "先进入归潮秘境";
    if (s.injury > 1) error ||= "先撤回养伤至 1 或以下";
  } else if (a.kind === "withdraw") {
    if (c.location !== "vault") error ||= "当前不在秘境或交锋中";
  } else if (a.kind === "attune") {
    months = 12;
    stones = 18;
    if (c.location === "vault" || c.depth < 1 || c.attuned)
      error ||= "取得定神珠后，在安全处温养";
  } else if (a.kind === "method") {
    const method = methodQuote(s, "conclave", c.method, a.method, c.depth === 2, c.location !== "vault");
    months = method.months;
    error ||= method.error;
  } else error ||= "未知诸宗会操作";
  const passage = passageKey("conclave", a.kind);
  error ||= passageError(s, passage);
  months = passageMonths(s, passage, months);
  stones = realmPrice(stones, 2);
  if (!error && (s.stones < stones || s.herbs < herbs)) {
    const missing = [];
    if (s.stones < stones) missing.push(`灵石 ${formatStones(stones - s.stones)}`);
    if (s.herbs < herbs) missing.push(`灵草 ${herbs - s.herbs}`);
    error = `还缺${missing.join("、")}`;
  }
  if (!error && s.limit - s.age <= months) error = "余寿不足以完成此行";
  return { error, months, stones, herbs };
}
export function conclaveResponse(s: State): Move | null {
  const d = s.conclave.duel, phase = conclavePhase(s);
  if (!d || !phase) return null;
  if (phase.responses.length === 1) return phase.responses[0]!;
  if (d.kind === "contest" && d.index === 0 && phase.responses.includes("strike") && d.effect === "discern") return "strike";
  // Use the visible phase, including half-health changes, never the old fixed pattern.
  return d.kind === "vault" && d.index === 1 && phase.mode === "gather" ? "discern"
    : ["surge", "palm", "release", "quick"].includes(phase.mode) ? "guard"
    : ["gather", "windup", "recover"].includes(phase.mode) ? "strike" : "discern";
}
function conclaveMaxHp(s: State, kind: "contest" | "vault") {
  const shelter = kind === "vault" && s.conclave.route === "shelter" ? 16 + conclaveLessons(s).shelterHp : 0;
  return foundationPower(s).hp + shelter * activeCombatScale(s);
}
export function conclaveArtContext(s: State, useHerbs = true) {
  const d = s.conclave.duel, tell = conclaveResponse(s);
  if (!d || !tell) return null;
  return gameArtContext(s, {
    dueling:d.rival?.pools,
    chain: chainWindow(d, d.maxHp ?? conclaveMaxHp(s, d.kind)),
    previous: d.effect,
    opponent: d.kind === "contest" ? "human" : "array",
    terrain: d.kind === "vault" ? "wet" : "plain",
    tell,
  }, useHerbs);
}
export function conclaveArtTell(s: State) {
  const d = s.conclave.duel;
  if (d?.kind === "vault" && d.index === 0) return mirrorTell(s);
  return d?.kind === "vault" && d.index === 1 && conclavePhase(s)?.mode === "gather"
    ? "阵纹映出重叠虚影，细碎灵流试探识海。" : "";
}
export function conclaveArtError(s: State, move: Move, art?: CombatArt, useHerbs = true) {
  const error = gameArtError(conclaveArtContext(s, useHerbs), move, art);
  return error === "需要灵草 1" && !useHerbs ? "本合已关闭用药，启用后才能施展耗草招式" : error;
}
export function conclaveArts(s: State, useHerbs = true) {
  return gameArts(conclaveArtContext(s, useHerbs)).map(art => ({...art, error:conclaveArtError(s, art.move, art.id, useHerbs)}));
}
export function conclaveExchange(s: State, move: Move, useHerbs = true, art?: CombatArt) {
  const c = s.conclave,
    d = c.duel;
  if (!d || conclaveArtError(s, move, art, useHerbs)) return null;
  const power = foundationPower(s);
  // Preparation is a choice, never a stackable repeat reward.
  const quote = rivalExchange(s, conclaveFoe(s).name, {
    move: move,
    art: art ? {id:art, context:conclaveArtContext(s, useHerbs)!} : undefined,
    counterplay: cordWindow(s) ? undefined : { foe:d.tournament ? "spar" : d.kind === "contest" ? "human" : "array", realm:s.realm },
    encounter: {...conclaveFoe(s), responses:conclavePhase(s)!.responses, coreOpen:conclavePhase(s)!.mode === "surge"},
    useHerbs,
    battle: d,
    responseField:d.kind==="contest"?"duel":"vault",
    protectedTarget: !art && anticipated(d)===move,
    effect: d.effect,
    arrayCore: d.kind === "vault",
    power,
    adjustments: [
      ...conclaveTactics(s, move).adjustments,
      ...tideEffect(s),
      ...mirrorTurn(s,move),
      {
        phase: "power",
        hp: d.kind === "vault" && c.route === "shelter" ? 16 + conclaveLessons(s).shelterHp : 0,
        armor: c.preparation === "ward" ? 3 : 0,
        damage:
          (d.kind === "vault" && c.route === "current" && move === "strike"
            ? 5 + conclaveLessons(s).currentDamage
            : 0) + (c.preparation === "insight" && move === "discern" ? 6 : 0),
      },
      {
        phase: "afterHealing",
        incoming: d.kind === "vault" && d.index === 1 && !c.attuned ? 12 : 0,
      },
    ],
  });
  if (!quote) return null;
  const base = d.kind === "contest" ? snowExchange(c.snowCase?.art,d,move,quote) : quote;
  // When the opponent is waiting for this move there is no second
  // opening for a study follow-up. The stance itself still resolves.
  if (prediction(d,d.kind==="contest"?"duel":"vault")===(art??move)) return {...base,study:undefined};
  return applyStudy(s,move,!!art,readBack(d,move,art,base));
}
export function conclaveGoal(s: State) {
  const c = s.conclave;
  if (c.duel)
    return `${conclaveFoe(s).name}正在换势；留意来招。${c.duel.tournament ? "主动撤离即退出本届大比，已有入境胜绩与资格进度保留。" : "也可撤出保留此前胜绩。"}`;
  if(conclaveCalendar(s).active && c.location==='court')return `第${c.tournament.edition}届大比已胜${c.tournament.wins}/3轮。散会前可继续登台，也可主动退赛。${c.wins >= 2 ? "归潮入境资格已记在会册上。" : "两胜即可入归潮秘境。"}`;
  if (c.location === "vault")
    return c.depth
      ? bellLead(s) || "以定神珠护住识海，争取抱元凝神录。"
      : c.rival && !debtResult(s) ? presentTidePartner(s)
        ? "贺崇按住分潮符，裴逐风踩住另一端。抱珠蜃母已醒。"
        : "贺崇先到了。分潮符还在他手边，抱珠蜃母已经醒了。"
      : "探明外殿，争取凝婴所需的定神珠。";
  if (!c.stage) return goldenBlock(s);
  if (
    c.location === "away" &&
    c.stage > 0 &&
    (c.wins < 2 || c.depth < 2 || c.method === "none")
  )
    return s.outerSea.notice === null
      ? s.outerSea.location === "ferry"
        ? "先找顾沧遥与叶问苓交接潮图，向两人问清诸宗会期。"
        : "先回外海古渡，找顾沧遥与叶问苓交接潮图，问清诸宗会期。"
      : s.month < s.outerSea.notice + 600
      ? "丹元已凝，已具备会谷登台所需境界，无须先修满599。可继续修炼增强实力，也可按会期候约；两胜便能争取归潮秘境资格。"
      : s.outerSea.location === "home"
        ? "回到外海古渡，循道友来信前往会谷；已有胜绩保留。"
        : "循道友来信前往会谷；旧胜绩与秘境所历仍在，可接续未完的道途。";
  if (!c.introduced) return "先与会谷来客相识，听清入境之约，再自行决定怎样备战。";
  if (c.wins < 2)
    return `诸宗会已有 ${c.wins}/2 场胜绩；取得入境资格不必争夺魁首。`;
  if (!c.depth) return c.route === "none"
    ? "与叶问苓商议入境路线，可选择背潮石道或循主流抢渡。"
    : c.supplies
      ? "路线与行装已备，从归潮秘境入口动身。"
      : "路线已定，到归潮秘境入口筹备行装，再循已知路线入境。";
  if (!c.attuned) return "温养定神珠，再借它抵御秘境深处的识海震荡。";
  if (c.depth < 2) return c.supplies
    ? "定神珠与行装已备，重返归潮秘境直接进入深处。"
    : "定神珠已能护持神识，补齐下一层行装，再重返归潮深处。";
  if (c.method === "none") return "参悟抱元凝神录，选择承接旧法或转修守神法。";
  if (c.stage > 1 && s.lizhao.recipeVerified) {
    const n = s.nascentSoul;
    if (!n.trialWon) return "离照药理已备，可到「圆满与凝婴」查看试丹禁室与入室条件。";
    if (c.stage === 2) return "试丹禁室已通过，可到「圆满与凝婴」融汇丹元。";
    if (s.outerSea.cultivation < 1200) return `金丹圆满 · 丹元 ${s.outerSea.cultivation} / 1200。到「圆满与凝婴」查看试雷、配药和闭关安排。`;
    return "丹元已满。到「圆满与凝婴」核对试雷与叩关所需。";
  }
  return c.stage === 1
    ? goldenBlock(s)
    : `宝物与凝婴法门已备；${c.location === "away" && s.outerSea.location === "ferry" ? "从古渡" : "返回古渡，"}循潮路赴离照取药、验证丹方，再筹备圆满与凝婴。`;
}
export function runConclave(
  input: State,
  a: ConclaveAction,
  id: string,
  tick: (s: State) => State,
) {
  const offer = inspectInteraction(input, a, conclaveQuote);
  if (!offer.available) return input;
  const q = offer.quote;
  let s = structuredClone(input);
  const passage = passageKey("conclave", a.kind);
  if (passage) {
    const result = advancePassage(
      input,
      passage,
      tick,
      (n) => occupied(n) || (n.outerSea.reminded && !input.outerSea.reminded),
    );
    s = result.state;
    if (result.stopped) {
      record(
        `船在岸边暂泊，余程 ${s.wayfaring.passage!.remaining} 月。待你看过消息，再从这里起程。行装仍在。`,
      );
      return finish();
    }
  } else {
    const elapsed = advanceMonths(s, q.months, { tick, interrupt: s => (occupied(s) || (s.outerSea.reminded && !input.outerSea.reminded)) ? "interrupted" : "" });
    s = elapsed.state;
    if (elapsed.stopped) {
        record(
          a.kind === "wait" && s.outerSea.reminded
            ? "古渡传来会谷来信，五十年之约已至。你结束候约，可自行决定何时赴会。"
            : "行程暂止，物资尚未扣除，成果尚未结算。",
        );
        return finish();

    }
  }
  if (settleResources(s, { stones: q.stones, herbs: q.herbs }).error) return input;
  const c = s.conclave;
  if(a.kind === "retire") {
    c.tournament.result='retired';
    record('你主动退出本届大比，不添伤势；下届可再报名，已有入境胜绩与资格进度保留。');
  }
  if (a.kind === "wait")
    record("你留居候约，年月与余寿照常流逝，修为没有增长；尚未报名或参加斗法。");
  if (a.kind === "mid" || a.kind === "late") {
    c.stage = a.kind === "mid" ? 1 : 2;
    s.outerSea.cultivation = c.stage * 300;
    s.cultivationRemainder = 0;
    const saved = a.kind === "late" ? fusion(input).saved : 0;
    const tide = saved ? `云游时纳入的潮力循周天散开，闭关 ${q.months} 个月，省去 ${saved} 个月。` : "";
    const oldPower = readiness(input), newPower = readiness(s);
    const gain = `气势 +${newPower.hp - oldPower.hp}、基础伤害 +${newPower.damage - oldPower.damage}、基础减伤 +${newPower.armor - oldPower.armor}`;
    record(
      a.kind === "mid"
        ? `镇潮印与澄息法在丹田中相应，丹元凝而不滞。金丹中期：${gain}，修行上限升至 599，能够应对诸宗会的中期修士。`
        : `${tide}定神珠守住识海，你将新法与丹元融成一体。金丹后期：${gain}，修行上限升至 899。凝婴所需化婴丹仍须另行筹备。`,
    );
  }
  if (a.kind === "visit") {
    c.location = "court";
    record(
      conclaveSupplement(s)
        ? "正会已散，各宗留下轮值修士主持入境补试。旧胜绩照录，仍以两场实战验明护身与破阵之能，无须再等五十年。"
        : assemblyArrival,
    );
  }
  if (a.kind === "meet") {
    c.introduced = true;
    record(
      "纪闻霜摊开照霜门的残卷，末页只剩「抱元」二字。程砚舟正拿尺量图上的潮道。叶问苓把两本名册推到你面前：“左边是入境考核，赢两场就放行。右边是大比，连赢三轮才算夺魁。输一场或半途退下，都得等下届。夺过魁的，往后就坐台下看吧。”她又指了指图心：“定神珠和《抱元凝神录》你留着，连同化婴丹，凝婴时一样也少不得。劳你拓一份阵图回来，衡璇院修潮道要用。”",
    );
  }
  if (a.kind === "leave") {
    c.location = "away";
    record("你回到古渡。诸宗胜绩、入境资格与已探明的道路保留。");
  }
  if (a.kind === "training") {
    c.preparation = a.style;
    record(
      a.style === "none" ? "你收了架势，仍用自己的招式。会谷演练的加成已撤去，花掉的灵石不退。" : a.style === "ward"
        ? `顾沧遥用脚尖点了点你的后跟：“脚下站稳。看清浪头往哪儿落，再沉肩接住。”诸宗会与归潮秘境只用守势演练，护体 +${3 * activeCombatScale(s)}，辨影后接守势额外承伤 −${5 * activeCombatScale(s)}。`
        : `叶问苓往阵盘上滴了滴水：“看这儿，两道水纹刚分开。再等一息，缝就合上了。”诸宗会与归潮秘境只用潮阵推演，辨影伤害 +${6 * activeCombatScale(s)}，辨影后接反击额外伤害 +${8 * activeCombatScale(s)}。`,
    );
  }
  if (a.kind === "route") {
    c.route = a.route;
    const { stones, herbs } = conclaveQuote(s, { kind: "prepare" });
    const suppliesCost = `行装灵石 ${formatStones(stones)}、灵草 ${herbs}`;
    const lessons = conclaveLessons(s);
    const benefit = [lessons.gu, lessons.ye].filter(Boolean).join(" ");
    record(
      (a.route === "shelter"
        ? `你与叶问苓约定绕行背潮石道：入境六个月，${suppliesCost}，秘境初始气势 +${(16 + lessons.shelterHp) * activeCombatScale(s)}。图中险流会公开标注，后来药船也能避开。`
        : `你选择循主流抢渡：入境两个月，${suppliesCost}，秘境反击伤害 +${(5 + lessons.currentDamage) * activeCombatScale(s)}。答应带回实测水位，供衡璇院修正潮阵。`) + (benefit ? ` ${benefit}` : ""),
    );
  }
  if (a.kind === "prepare") {
    c.supplies = true;
    if(a.seal !== undefined) {
      const seal=travelSeals(s).find(x=>x.id===a.seal);
      if(!seal || !s.tideStudy?.echoes) return input;
      const left=s.tideStudy.echoes.filter(x=>x!==seal.id);
      if(left.length)s.tideStudy.echoes=left;
      else delete s.tideStudy.echoes;
      record("你将「"+seal.name+"」印痕化入潮图，图上的水分向两侧。本层行装已备，未耗灵石和灵草。往后比试不再借此印应招。");
    } else record(
      "行装已备，走通一层才会用尽。中途退回，仍可带上这份行装沿旧路再去。" + (conclaveLessons(s).herbsSaved ? "叶问苓按你辨影拆招的记录修订潮图，本次少耗灵草 1。" : ""),
    );
  }
  if (a.kind === "enter") {
    c.location = "vault";
    record(
      c.depth
        ? "定神珠映出深处阵纹，你循已知石道直抵照神阵枢。" + openBell(s)
        : "三宗验过会谷胜绩，打开潮门。归潮外殿中，蜃母张开蚌壳，怀中一颗珠子照亮了满殿的水。" + arrival(s),
    );
  }
  if(a.kind === "tournament") {
    const cal=conclaveCalendar(input);
    if(!cal.active)c.tournament={edition:cal.current!.edition,wins:0,result:'active',championEdition:null};
    const foe=tournamentFoe(s,c.tournament.edition,c.tournament.wins);
    c.duel={...openRival(s.version,foe.name),kind:'contest',tournament:true,index:foe.index,...(s.version>=152?{cadence:'', ...openingFlow(s.version)}:{}),...startRealmBattle(s, foundationPower(s).hp,foe.hp,2),effect:'',effort:freshEffort()};
    record(`第${c.tournament.edition}届大比第${c.tournament.wins+1}轮，${foe.name}登台。败退或主动撤离即结束本届参赛；已有入境胜绩与资格进度不受影响。`);
  }
  if (a.kind === "contest" || a.kind === "fight") {
    const kind = a.kind === "contest" ? "contest" : "vault",
      index = kind === "contest" ? c.wins : c.depth;
    c.duel = {
      kind,
      index,
      ...(s.version>=152 ? {cadence:"", ...openingFlow(s.version)} : {}),
      ...startRealmBattle(s,
        conclaveMaxHp(s, kind),
        (kind === "contest" ? rivals : wardens)[index]!.hp, 2,
      ),
      effect: "",
      effort: freshEffort(),
    };
    Object.assign(c.duel,openRival(s.version,conclaveFoe(s).name));
    record(
      `${kind === "vault" ? yieldClaim(s) : ""}${conclaveFoe(s).name}与你交锋。最多十八合；败退伤势 +2，已获胜绩与秘境所历仍在。`,
    );
  }
  if (a.kind === "move") {
    const d = c.duel!;
    const turn = conclaveRound(s, a.move, a.useHerbs, a.art);
    if (!turn) return input;
    const p = turn.exchange;
    const contact = conclaveContact(s, a.move, p.incoming);
    const review = turn.outcome === "loss" ? defeatReview(s, a.move, p.damage, p.incoming, p.note, turn.battle.turn >= 18 && turn.battle.hp > 0) : "";
    const swordForm = a.art === "tideCut" ? tideCutForm(d.effect) : "";
    Object.assign(d, afterExchange(d, a.move, turn));
    if(canCrossStep(s))recordRhythm(d,a.move,a.art);
    s.herbs = turn.remainingHerbs;
    record(
      `${p.study ? p.study.result + "。" : ""}${contact}削去气势 ${p.damage}，承受 ${p.incoming}${p.herbs ? `，耗灵草 ${p.herbs}` : ""}${p.healing ? `，回气 ${p.healing}` : ""}${swordForm ? ` · 潮纹剑${swordForm}` : ""}。${p.study?.baseNote ?? p.note}`,
    );
    if (turn.outcome === "win") {
      learnVictoryArt(s,d,d.kind);
      if(d.effort && !d.tournament)c.victories.push({...structuredClone(d.effort),kind:d.kind,index:d.index,turns:d.turn});
      c.duel = null;
      if(d.tournament) {
        c.tournament.wins++;
        c.wins=Math.max(c.wins,Math.min(2,c.tournament.wins));
        if(c.tournament.wins===3){
          c.tournament.result='champion';
          c.tournament.championEdition=c.tournament.edition;
          const reward=tournamentReward(c.tournament.edition);
          s.stones+=reward.stones;
          s.herbs+=reward.herbs;
          s.growth.medicines.spirit+=reward.spirit;
          record(`三轮全胜，你夺得第${c.tournament.edition}届诸宗大比第一名！${reward.name}：灵石 ${reward.stones}、灵草 ${reward.herbs}、养神丹 ${reward.spirit} 瓶已入袋。各宗将你的名字留在魁首册，此后永久不再参赛。入境资格与凝婴机缘仍可继续。`);
        }else record(`${currentConclaveFoe(input).name}收势认负。第${c.tournament.edition}届已胜${c.tournament.wins}/3轮；${c.wins>=2?'归潮入境资格已记下。':'入境考核计入一胜。'}须在本届散会前继续登台，逾期不补冠。`);
      } else if (d.kind === "contest") {
        c.wins++;
        const reward = realmPrice(c.wins === 3 ? 32 : 18, 2);
        s.stones += reward;
        const examiner = currentConclaveFoe(input).name;
        record(
          c.wins === 1
            ? `${examiner}收印认负，将你的首场胜绩记入会册。获得灵石 ${formatStones(reward)}，再胜一场便可入境。`
            : c.wins === 2
              ? `${examiner}收剑。两场胜绩已录，归潮秘境的入境资格归你。获得灵石 ${formatStones(reward)}。可与叶问苓商议入境路线。`
              : "你拆开程砚舟的阵势，得到诸宗争优嘉许与灵石 3200。他将破阵记录带回衡璇院；这份荣誉不额外垄断凝婴机缘。",
        );
      } else {
        c.depth++;
        c.location = "court";
        c.supplies = false;
        const cultivationGain = Math.min(
          goldenCap(s) - s.outerSea.cultivation,
          vaultGains[c.depth - 1]!,
        );
        s.outerSea.cultivation += cultivationGain;
        const cultivationNote = cultivationGain > 0
          ? `修为 +${cultivationGain}。`
          : "丹元已到瓶颈。";
        record(
          c.depth === 1
            ? `你取得定神珠。${cultivationNote}此珠能护持凝婴时的神识，却须先温养一年；温养后可出战，容量 6、护体 +${5 * activeCombatScale(s)}；温养也可抵住秘境深处的识海阵压。`
            : `照神阵枢平息，你取得抱元凝神录与一份凝婴灵髓。${cultivationNote}灵髓是化婴丹主材，尚不是成丹。` +
                (c.route === "shelter"
                  ? "叶问苓将你标明的险流补入公开海图。"
                  : "衡璇院依你的实测水位修正潮阵，药船多了一段可行航道。"),
        );
      }
      const won=!d.tournament && c.victories.find(v=>v.kind===d.kind && v.index===d.index);
      if(won)record(c.last + " " + victoryMemory(won));
    } else if (turn.outcome === "loss") {
      c.duel = null;
      s.injury = Math.min(6, s.injury + 2);
      if(d.tournament)c.tournament.result="lost";
      if (d.kind === "contest") c.retryAt = s.month + 6;
      else c.location = "court";
      record(
        (d.tournament ? "本届大比败退，须等下届再报名。" : "") + "你败退离场，伤势 +2。此前入境胜绩、秘境所历与未用尽的行装仍在；" +
        (d.tournament ? "本届会册已记下这一场。" : d.kind === "contest" ? "调息半年后可再登考核台。" : "养伤后可重返秘境。") + review,
      );
    }
    if (p.study && !c.duel) c.last = p.study.result + "。" + c.last;
  }
  if (a.kind === "withdraw") {
    const tournament=!!c.duel?.tournament;
    if(tournament)c.tournament.result="retired";
    c.duel = null;
    c.location = "court";
    record((tournament?"你已退出本届大比，须等下届再报名。":"")+"你循来路撤回，不新增伤势；已有胜绩、秘境所历与行装仍在。");
  }
  if (a.kind === "attune") {
    c.attuned = true;
    record(
      `一年温养后，定神珠与识海相应：深处阵压被抵住；于宝物中出战后占用容量 6、护体 +${5 * activeCombatScale(s)}。此珠保留为日后凝婴所需宝物，不会因探索消失。`,
    );
  }
  if (a.kind === "method") {
    c.method = a.method;
    record(
      a.method === "inherit"
        ? `你将抱元凝神录接入旧法：伤害 +${5 * activeCombatScale(s)}，原有主修与澄息运功仍有效，金丹吐纳更快。旧功法与研修保留。`
        : `你转修抱元守神法：护体 +${6 * activeCombatScale(s)}，原主修招式与澄息攻守加成暂停，金丹吐纳更快。旧功法与研修保留，安全处可花半年改回。`,
    );
  }
  return finish();
  function record(text: string) {
    s.conclave.last = text;
    s.log.unshift({ month: s.month, kind: "major", text });
    s.log = s.log.slice(0, 180);
  }
  function finish() {
    s.seen = [...input.seen, id].slice(-512);
    return s;
  }
}
