import { dutyEnvoy } from "./guest-name";
import { heartAt, type HeartMove } from "./heart";
import { lotusWard } from "../lizhao/lotus";
import { sealPlan } from "./seal-art";
import { bereaved, formalSuExchange } from "../ties/record";
import {rivalFate} from "../conclave/old-debt/fate";
import { nascentTrialPreview } from "./seal-trial";
export { nascentTrialPreview } from "./seal-trial";
import { realmPrice, materialError, spendMaterials } from "../economy/realm";
import { isCrossingAction, crossingQuote, crossingView, type CrossingMove } from "./crossing";
import type { PassageLine } from "./array-passage";
import { nascentPromises, unsettledNascentPromises } from './promises';
export { nascentPromises } from './promises';
import { channelingMonths, channelingPreview, channelingSituation } from './channeling';
import { covenantReady, covenantChoiceText, covenantCeremonyText, covenantReturnText, type CovenantChoice, type CovenantRenewal } from './covenant';
import { preparationRates } from "../preparation-rates";
import { spiritReadiness, injureSpirit } from "../spirit";
import { gameArtError } from "../combat/game";
import { thunderRisk, thunderArtContext, thunderArtName, applyThunderTurn, startThunder, thunderMethodNames, thunderWaves } from "./thunder";
import { combatUnit, type CombatArt, type Move } from "../combat";
import { companionContact } from "./contact";
import type { State } from "../world";
import { nascentRiteMonths, nascentState } from "./state";
import { lifeWardCost } from "./thunder-state";
import { nascentRetryTiming } from "./recovery-guidance";
import { nascentPreparation } from "./preparation";
import { advanceMonths } from "../timeline";
import { quoteSettlement, settleResources, formatStones } from "../economy";
import { breakthroughBrew, breakthroughSite } from "../workshop/breakthrough";
type Voyage =
  | { kind: "crossing"; move: CrossingMove; line?: PassageLine }
  | { kind: "shelter" | "cross" };
export type NascentAction =
  | Voyage
  | CovenantChoice
  | CovenantRenewal
  | { kind: "discoverMethod" | "practiceThunder" }
  | { kind: "lifeWard"; confirm: true }
  | { kind: "studyMethod"; method: "continuity" | "stillness" }
  | { kind: "thunderMove"; move: Move; art?: CombatArt; useHerbs?: boolean }
  | {
      kind:
        | "contact"
        | "trial"
        | "bindSeal"
        | "complete"
        | "withdraw"
        | "claimMarrow"
        | "renewMarrow"
        | "review"
        | "recover"
        | "begin"
        | "emerge"
        | "survey";
    }
  | { kind: "trialMove"; move: "body" | "mind" | "break" }
  | {
      kind: "commit";
      topic: "duty" | "home" | "promise" | "companion";
      choice: string;
    }
  | {
      kind: "ceremony";
      choice: "discuss" | "witness" | "meal" | "defer" | "solitary";
    }
  | { kind: "brew"; method: "self" | "commission"; fire: "steady" | "rush" }
  | { kind: "land"; choice: "shared" | "independent" }
  | { kind: "protection"; choice: "array" | "friends" }
  | { kind: "strategy"; choice: "balanced" | "flow" | "spirit" }
  | {
      kind: "step";
      move:
        "release" | "channel" | "anchor" | "observe" | "unite" | "circulate" | HeartMove;
    }
  | {
      kind: "celebrate";
      choice: "simple" | "formal" | "deferred";
      office: "accepted" | "declined";
    };
// C consumes its own ledger; B owns cumulative acquisition and never loses completion.
export const nascentAuxiliaryUsed = (s: State) =>
  nascentState(s)?.auxiliaryUsed ?? 0;
const lizhao = (s: State) =>
  (
    s as State & {
      lizhao?: {
        cleared: boolean;
        recipeVerified: boolean;
        reagent: number;
        duel: unknown;
        location: string;
      };
    }
  ).lizhao;
export const nascentCap = (s: State) =>
  Number(s.conclave.stage) >= 3 ? 1200 : 899;
export const nascentActive = (s: State) =>
  !!(
    nascentState(s)?.trial ||
    nascentState(s)?.attempt ||
    nascentState(s)?.thunder?.battle
  );
const occupied = (s: State) =>
  s.status !== "alive" ||
  !!(
    s.pending ||
    s.spirit?.trial ||
    s.social.scene ||
    s.social.arena.duel ||
    s.expedition.duel ||
    s.foundationJourney.duel ||
    s.sectContest.duel ||
    s.conclave.duel ||
    s.outerSea.duel ||
    s.qiJourney.node ||
    lizhao(s)?.duel ||
    (lizhao(s)?.location ?? "away") !== "away" ||
    s.ascension ||
    s.wayfaring.trip ||
    s.wayfaring.passage ||
    s.goldenCore.expedition !== "idle" ||
    s.outerSea.location === "ruins" ||
    s.conclave.location === "vault" ||
    (s.treasures.auction?.entered && !s.treasures.auction.closed)
  );
function quoteVoyage(s: State, action: Voyage) {
  return action.kind === "crossing"
    ? crossingQuote(s, action.move, action.line)
    : crossingQuote(s, action.kind === "shelter" ? "main" : "advance");
}
export function nascentQuote(s: State, a: NascentAction) {
  const n = nascentState(s);
  let error = "",
    months = 0,
    benefit = "",
    stones = 0,
    herbs = 0;
  if (!n)
    return {
      error: "凝婴记录尚未建立",
      materialCount: 0,
      benefit,
      months,
      stones,
      herbs,
      settlement: { cost: {}, reward: {} },
    };
  if (s.pending && isCrossingAction(a.kind)) error = "先处理眼前的约定，再回来定界。";
  else if (occupied(s)) error = "先结束眼前之事、旅行或其他险境；离照行程请先回古渡";
  if (s.outerSea.location !== "ferry" || s.conclave.location !== "away")
    error ||= "先回外海古渡，在已开静室安排此事";
  if (Number(s.realm) < 2) error ||= "结成金丹后再问此道";
  if ("art" in a && a.kind !== "thunderMove") error ||= "只有应雷时才能运招";
  if (n.trial && !["trialMove", "bindSeal", "withdraw"].includes(a.kind))
    error ||= "先完成禁室考验或撤出";
  if (n.attempt && !["step", "withdraw"].includes(a.kind))
    error ||= "凝婴尚在行功，只能应对当前变化或中止";
  if (n.thunder.battle && !["thunderMove", "withdraw"].includes(a.kind))
    error ||= "劫雷未散，先应雷或主动散功撤回";
  const post = ["emerge", "celebrate", "survey", "shelter", "cross", "crossing"];
  if (Number(s.realm) === 3 && !post.includes(a.kind) && !["contact", "covenant", "ceremony"].includes(a.kind))
    error ||= "元婴已成，先出关并兑现新能力";
  if (Number(s.realm) === 3 && !n.emerged && ["contact", "covenant", "ceremony"].includes(a.kind))
    error ||= "先稳固境界，出关后再赴约";
  if (Number(s.realm) !== 3 && post.includes(a.kind))
    error ||= "凝婴成功后才能出关";
  if (s.ties?.choice==="apart"&&(a.kind==="covenant"||a.kind==="ceremony"))error||="已相许各修其道";
  if (bereaved(s)&&a.kind==="contact")error||="她已不再赴私约";
  const need = (bad: unknown, msg: string) => {
    if (bad) error ||= msg;
  };
  switch (a.kind) {
    case "discoverMethod":
      months = 1;
      need(
        s.conclave.depth !== 2 ||
          !s.lizhao.recipeVerified ||
          n.thunder.discovered,
        "携归潮凝神录和离照丹室实录，到古渡核对元婴续篇",
      );
      break;
    case "studyMethod":
      months = 12;
      need(
        !n.thunder.discovered ||
          !["continuity", "stillness"].includes(a.method) ||
          n.thunder.method === a.method,
        "先核对元婴续篇，再选择尚未研修的行功法",
      );
      break;
    case "practiceThunder":
      months = 1;
      need(
        n.thunder.method === "none" ||
          n.thunder.practiced ||
          Number(s.conclave.stage) < 3,
        "圆满后携已研修的元婴续篇，在近岸试雷台验法",
      );
      need(s.injury > 0, "先养好伤势，再试雷验法");
      break;
    case "thunderMove":
      need(
        !n.thunder.battle ||
          !["guard", "strike", "discern"].includes(a.move) ||
          (a.useHerbs !== undefined && typeof a.useHerbs !== "boolean"),
        "当前没有可应对的雷势",
      );
      if (a.art !== undefined)
        error ||= typeof a.art === "string" && a.art
          ? gameArtError(thunderArtContext(s, a.useHerbs), a.move, a.art)
          : "未知应雷招式";
      break;
    case "contact":
      need(!companionContact(s).availableForMeeting, "她另有行程，待她回来再约见。");
      months = 6;
      stones = 6;
      need(
        !companionContact(s).reliable ||
          companionContact(s).age + 6 >= companionContact(s).lifespan,
        "尚无近期回音，先循旧信路问讯。",
      );
      need(
        companionContact(s).invitationCurrent && s.month - n.contactedAt! < 120,
        "近十年已约定过相见地点",
      );
      break;
    case "trial":
      months = 3;
      stones = 12;
      need(
        !lizhao(s)?.cleared ||
          !lizhao(s)?.recipeVerified ||
          Number(s.conclave.stage) !== 2 ||
          s.outerSea.cultivation < 899 ||
          n.trialWon,
        "离照取药后修至899，再入试丹禁室",
      );
      need(s.injury > 0, "先养好伤势");
      break;
    case "bindSeal":
      need(!sealPlan(s)?.ready, "禁印未能与主修相合");
      break;
    case "trialMove":
      need(
        !n.trial || !["body", "mind", "break"].includes(a.move),
        "当前没有可应对的禁室阵势",
      );
      break;
    case "withdraw":
      need(!nascentActive(s), "当前无须撤出");
      break;
    case "complete":
      months = 12;
      need(
        !n.trialWon ||
          !lizhao(s)?.recipeVerified ||
          Number(s.conclave.stage) !== 2 ||
          s.outerSea.cultivation < 899,
        "通过禁室考验、修满899后再融汇圆满",
      );
      need(s.injury > 0, "先养好伤势");
      break;
    case "commit": {
      need(!nascentPromises(s)[a.topic], "此事没有尚待交接的承诺");
      need(Number(s.conclave.stage) < 3, "圆满后再作长关前交接");
      const options = {
        duty: ["handover", "decline"],
        home: ["letter", "remember"],
        promise: ["entrust", "carry"],
        companion: ["explain", "solitary"],
      };
      need(
        !Object.hasOwn(options, a.topic) ||
          !options[a.topic]?.includes(a.choice),
        "请选择明确的交接办法",
      );
      need(n.commitments[a.topic] === a.choice, "此项已记下");
      need(
        a.topic === "companion" && a.choice === "explain" && !s.social.met,
        "尚无相识同道，可独自立愿",
      );
      break;
    }
    case "covenant": {
      need(!companionContact(s).availableForMeeting, "她尚在勘潮与休养，等此行结束再约仪式");
      const values = {meeting:['remember','listen'],form:['quiet','friends'],token:['map','cord'],promise:['return','letters']} as const;
      need(Number(s.conclave.stage)<3 || !(s.social.bonded || s.foundationJourney.bond==='promised' || s.foundationJourney.bond==='covenant'), '先相知定情，再来商议此约');
      need(!companionContact(s).reliable || !(companionContact(s).present || (companionContact(s).invitationCurrent)), '先约好相见，再当面商议');
      need(!Object.hasOwn(values,a.topic) || !(values[a.topic] as readonly string[]).includes(a.choice), '这份约定尚未说清');
      need(a.topic==='meeting' ? !['none','deferred','solitary'].includes(n.ceremony) : n.ceremony!=='discussed', '先完成眼前的相谈');
      need(n.covenant[a.topic]===a.choice, '这句话已经记下');
      break;
    }
    case "ceremony": {
      if (["discuss","witness","meal","renew"].includes(a.choice)) need(!companionContact(s).availableForMeeting, "她尚在勘潮与休养，等此行结束再约仪式");
      need(Number(s.conclave.stage) < 3, "圆满后再商议行前仪式");
      const bonded = s.foundationJourney.bond === "covenant";
      const lover = s.social.bonded || s.foundationJourney.bond === "promised";
      if (["discuss", "witness", "meal", "renew"].includes(a.choice))
        need(
          !companionContact(s).reliable ||
            !(
              companionContact(s).present ||
              (companionContact(s).invitationCurrent)
            ),
          "这场礼得先约好见面再办。也可暂缓，先闭关凝婴。",
        );
      if (a.choice === "discuss")
        need(
          bonded || !lover || !["none", "deferred", "solitary"].includes(n.ceremony) || n.covenant.meeting === "none",
          "已定情且尚未结契者可商议",
        );
      else if (a.choice === "witness")
        need(n.ceremony !== "discussed" || !covenantReady(n.covenant), "先商定行礼、信物与往后的约定");
      else if (a.choice === "meal")
        need(n.ceremony !== "witnessed", "先完成见证");
      else if (a.choice === "renew") {
        need(
          !bonded || !["none", "deferred", "solitary"].includes(n.ceremony),
          "已有契约才可重温，且不重复行礼",
        );
        need(a.reply !== undefined && a.reply !== "listen", "先说清从哪件事谈起");
      } else if (a.choice === "defer")
        need((!lover && !bonded) || !["none", "discussed"].includes(n.ceremony), "已相知定情才有待议仪式，行过的礼不再撤回");
      else if (a.choice === "solitary")
        need(lover || bonded || n.ceremony !== "none", "单身者可独自立愿");
      else need(true, "未知仪式");
      break;
    }
    case "claimMarrow":
      need(
        s.conclave.depth !== 2 || n.marrowClaimed,
        "须归潮取得灵髓，首次转录只可一次",
      );
      break;
    case "renewMarrow":
      months = 6;
      stones = 24;
      need(
        !n.marrowClaimed || !lizhao(s)?.cleared || n.marrow >= 3,
        "归潮药床已开，可有偿续取；主药最多备三份",
      );
      break;
    case "review":
      months = 6;
      need(!lizhao(s)?.cleared || n.reviewed, "离照验证丹方后可复核一次药理");
      break;
    case "brew":
      ({ months, stones, benefit } = breakthroughBrew(s, 2, a.method));
      herbs = n.reviewed ? 4 : 6;
      need(
        !["self", "commission"].includes(a.method) ||
          !["steady", "rush"].includes(a.fire),
        "未知炼丹方法",
      );
      need(
        !lizhao(s)?.cleared ||
          !lizhao(s)?.recipeVerified ||
          n.marrow < 1 ||
          (lizhao(s)?.reagent ?? 0) < 1,
        "需归潮主药1份与离照辅药1份；缺药可循已开渠道续取",
      );
      need(a.method === "self" && s.study < 4, "自炼需心得4；也可委托炼丹");
      need(n.pills >= 3, "最多备三枚化婴丹");
      break;
    case "land":
      ({ months, stones, benefit } = breakthroughSite(s, 2, a.choice === "shared"));
      need(
        !lizhao(s)?.cleared ||
          !["shared", "independent"].includes(a.choice) ||
          n.land === a.choice,
        "离照完成后选择未备妥的灵地",
      );
      break;
    case "protection":
      months = 6;
      stones = a.choice === "array" ? 24 : 18;
      need(
        !lizhao(s)?.cleared ||
          !["array", "friends"].includes(a.choice) ||
          n.protection === a.choice,
        "离照完成后安排护持；阵法与合作道友均可",
      );
      break;
    case "strategy":
      need(
        !["balanced", "flow", "spirit"].includes(a.choice) ||
          n.strategy === a.choice,
        "选择不同的行功准备",
      );
      break;
    case "recover":
      months = 1;
      need(s.injury === 0, "当前无伤可养");
      break;
    case "lifeWard":
    case "begin":
      if (a.kind === "lifeWard") {
        need(a.confirm !== true, "立契前须亲自确认舍去六十年寿元");
        need(n.thunder.lifeWard, "一生只能立一次保命契");
        need(s.limit - s.age <= lifeWardCost + nascentRiteMonths,
          "舍去六十年寿元后，须至少余寿31个月才能立契");
      } else months = 12;
      need(
        s.limit - s.age <= nascentRiteMonths,
        "凝婴行功共需30月，劫雷交锋不另扣年月；须至少余寿31月，避免服丹后无法完成行功",
      );
      need(
        !n.thunder.practiced || n.thunder.method === "none",
        "先研成能修至元婴的续篇，并以当前功法法宝通过试雷验法",
      );
      need(
        Number(s.conclave.stage) !== 3 ||
          s.outerSea.cultivation < 1200 ||
          !n.trialWon ||
          !lizhao(s)?.cleared,
        "修至金丹圆满1200并完成离照及禁室考验",
      );
      need(
        !s.conclave.attuned || s.conclave.method === "none",
        "先温养定神珠并掌握凝婴法门",
      );
      need(
        unsettledNascentPromises(s).length > 0,
        "先安排尚未了结的托付与约定",
      );
      need(
        n.land === "none" || n.protection === "none" || n.pills < 1,
        "需灵地、护持与一枚化婴丹",
      );
      need(s.injury > 0, "先养好伤势再正式叩关");
      break;
    case "step":
      months = channelingMonths;
      need(!n.attempt, "尚未开始凝婴");
      need(
        ![
          "release",
          "channel",
          "anchor",
          "observe",
          "unite",
          "circulate",
        ].includes(a.move) && (!a.move || heartAt(s)?.move !== a.move),
        "未知行功方法",
      );
      break;
    case "emerge":
      months = 6;
      need(n.emerged, "已经出关");
      break;
    case "celebrate":
      need(
        !n.emerged ||
          !["none", "deferred"].includes(n.celebration) ||
          (n.celebration === "deferred" && a.choice === "deferred") ||
          !["simple", "formal", "deferred"].includes(a.choice) ||
          !["accepted", "declined"].includes(a.office),
        "出关后可筹办庆贺；暂缓后可再议，已行礼不重复办理",
      );
      months = a.choice === "formal" ? 2 : 0;
      stones = a.choice === "formal" ? 24 : a.choice === "simple" ? 6 : 0;
      break;
    case "survey":
      months = 1;
      need(
        !n.emerged || n.celebration === "none" || n.ability !== "none",
        "先出关并决定大典，再赴古渡潮隙勘察",
      );
      break;
    case "shelter":
    case "cross":
    case "crossing": {
      const q = quoteVoyage(s, a);
      months=q.months; error ||= q.error;
      break;
    }
    default:
      need(true, "未知凝婴操作");
  }
  stones = realmPrice(stones, a.kind === "celebrate" ? 3 : 2);
  const materialCount = a.kind === "brew" ? herbs : 0;
  if (materialCount) { error ||= materialError(s, 2, materialCount); herbs = 0; }
  error ||= quoteSettlement(s, { stones, herbs }).error;
  need(s.limit - s.age <= months, "余寿不足以完成此行动");
  return {
    error,
    months,
    stones,
    herbs,
    materialCount,
    ...(benefit ? { benefit } : {}),
    settlement: { cost: { stones, herbs }, reward: {} },
  };
}
export const nascentStepPreview = channelingPreview;
export function nascentGuests(s: State) {
  const guests: string[] = [];
  const contact = companionContact(s);
  if (
    !bereaved(s) && contact.reliable && contact.availableForMeeting &&
    (contact.present || contact.invitationCurrent)
  )
    guests.push(s.social.gender === "male" ? "苏婉宁" : "尹照川");
  if (s.conclave.introduced) guests.push("衡璇院轮值使者", "澄渊宗轮值使者");
  if (s.journey.branch !== "none") guests.push(dutyEnvoy);
  return guests;
}
export function nascentGoal(s: State) {
  const n = nascentState(s);
  if (!n) return "待问凝婴之道";
  if (n.thunder.battle)
    return n.thunder.battle.kind === "practice"
      ? "试雷验法：以当前功法、法宝和护体拆开引雷阵，确认自身能够接雷。"
      : "三重天劫已至，护体承雷、破开雷脉与辨势导流均由你自己应对；渡过末劫才真正结婴。";
  if (n.trial)
    return "禁室六轮：护体、守神、破禁共用有限丹元，破开六道封印才能通过。";
  if (n.attempt) return nascentStepPreview(s, "")!.hint;
  if (Number(s.realm) === 3)
    return n.ability === "done"
      ? "界锚已定，两岸贯通。测杆之上浮起一道天光。"
      : !n.emerged
        ? "稳固境界，出关报平安。"
        : n.celebration === "none"
          ? "选定出关礼仪，答复古渡诸宗的镇界之邀。"
          : n.ability !== "none" ? crossingView(s).hint : "古渡潮隙吞没了彼岸。探明主潮，以元婴神识重定两岸。";
  if (!n.trialWon)
    return "到试丹禁室破开六印，融汇金丹所学。入室前须在离照取药、验明药理，修行积至899。";
  if (Number(s.conclave.stage) < 3) return "禁室已通，融汇丹元抵达金丹圆满。";
  if (n.failures && s.outerSea.cultivation >= 1200 && n.thunder.practiced) {
    const { error } = nascentRetryTiming(s);
    if (error) return `圆满修为与试雷所得仍在。${error}`;
    const injury = s.injury ? `先在静室调息，养好这${s.injury}层伤。` : "伤势已平。";
    const medicine = n.pills ? `药匣里还有${n.pills}枚化婴丹。` : "化婴丹已耗，可到丹炉查看重新配药所需的材料。";
    return `圆满修为与试雷所得仍在。${injury}${medicine}`;
  }
  const preparation = nascentPreparation(s)[0];
  if (s.outerSea.cultivation < 1200)
    return `丹元 ${s.outerSea.cultivation} / 1200。${preparation?.guidance ?? "备劫所需已齐，可在静室闭关积累丹元。"}`;
  if (preparation) return preparation.guidance;
  if (s.injury) return "叩关准备已齐，先在静室调息养伤。";
  if (s.limit - s.age <= nascentRiteMonths) return "凝婴行功共需30个月，须至少余寿31个月才可服丹。";
  return "凝婴所需已齐备。可到灵地与护持入关服丹，开始凝婴。";
}
export function runNascent(
  input: State,
  a: NascentAction,
  id: string,
  tick: (s: State) => State,
): State {
  const q = nascentQuote(input, a);
  if (q.error || input.seen.includes(id)) return input;
  let s = structuredClone(input);
  const elapsed = advanceMonths(s, q.months, {
    tick,
    interrupt: (x) => (occupied(x) ? "interrupted" : ""),
  });
  s = elapsed.state;
  const record = (text: string) => {
    nascentState(s).last = text;
    s.log.unshift({ month: s.month, kind: "major", text });
    s.log = s.log.slice(0, 180);
  };
  const finish = () => {
    s.seen = [...input.seen, id].slice(-512);
    return s;
  };
  if (elapsed.stopped) {
    if (s.status !== "alive") {
      nascentState(s).trial = null;
      nascentState(s).attempt = null;
      nascentState(s).thunder.battle = null;
    }
    record(
      isCrossingAction(a.kind) && s.status === "alive"
        ? `定界暂歇，已过${elapsed.elapsed}月。${crossingView(s).boat}，还未贯通两岸。料理眼前之事后，可回原处续阵。`
        : s.status === "alive"
          ? `已过${elapsed.elapsed}月。事情还没办完，钱物都没动。先处理眼前的事，再回来继续。`
          : "此事未竟，钱物尚未动用。",
    );
    return finish();
  }
  if (settleResources(s, q.settlement.cost).error) return input;
  spendMaterials(s, 2, q.materialCount ?? 0);
  const n = nascentState(s);
  switch (a.kind) {
    case "discoverMethod":
      n.thunder.discovered = true;
      record(
        "古渡传讲人将你带回的归潮凝神录与离照丹室实录并排展开：原录只讲抱元凝神，续篇才记载元婴的长养与渡劫。你认出丹室残纹补齐了行功缺口，得以自行研习抱元归一或太素守神两条续法。化婴丹护住化丹关，功法维持婴形；天劫仍须自己的护体与法宝承受，谁也不能代渡。",
      );
      break;
    case "studyMethod":
      n.thunder.method = a.method;
      n.thunder.practiced = false;
      record(
        `一年推演与试运后，你研成${thunderMethodNames[a.method]}。${a.method === "continuity" ? `把旧有主修接续到元婴行功，渡劫破雷伤害增加${8 * combatUnit(s.realm)}。` : `以清静守神调和身神，渡劫护体增加${6 * combatUnit(s.realm)}。`}此法有元婴长养的完整行功依据，须到近岸石台引雷验法，不能只持有玉简便叩关。`,
      );
      break;
    case "practiceThunder":
      startThunder(s, "practice");
      record(
        "你沿古渡静室外的石阶登上近岸无人试雷台，将已研功法接入旧引雷阵。试雷不耗化婴丹；失败伤势2，养好后可重试。每合的雷势与预估承伤都可先看清，再决定怎样接招。",
      );
      break;
    case "thunderMove": {
      const wave = n.thunder.battle!.wave;
      const r = applyThunderTurn(s, a.move, a.useHerbs, a.art);
      const response = r.seal || r.shell ? r.note : "";
      record(
        `你${a.art ? "使出" + thunderArtName(input, a.art) : a.move === "guard" ? "展开护体" : a.move === "strike" ? "迎雷出手" : "凝神辨势"}：${response || r.cue}削去雷势${r.damage}，承伤${r.incoming}${r.herbs ? `，耗灵草${r.herbs}` : ""}${r.healing ? `，回气${r.healing}` : ""}。${response ? "" : r.note}`,
      );
      if (s.status === 'dead') { n.last = s.result; break; }
      if (r.outcome === "loss")
        record(
          r.kind === "practice"
            ? `${r.cue}试雷余势压破护体，你沿退路离台。伤势2；功法仍在，养伤、调整法宝或补给后可重新验法。`
            : r.lifeWard
              ? `寿契燃尽，缠在心脉上的最后一线雷光也灭了。你在静室醒来，仍是金丹。化婴丹已耗，当前伤势${s.injury}。养伤重备后可再渡劫，不能再立契。`
              : response + `第${wave + 1}重「${thunderWaves[wave]!.name}」十二合未能化去，你趁气势尚存散功退回静室。化婴丹已耗，当前伤势${s.injury}；修为、续篇与试雷所得仍在。`,
        );
      if (r.outcome === "wave")
        record(
          n.last +
            " 这一重劫雷已散，下一层雷云正在收拢；气势与药物消耗延续，不能中途换装或凭空回满。",
        );
      if (r.outcome === "win")
        record(
          r.kind === "practice"
            ? `引雷阵的雷脉被你亲手拆开。你已用当前功法和器物完成试雷验法。${s.outerSea.cultivation >= 1200 ? "丹元已积满，可回静室核对药物、旧约与护持准备，再叩元婴关。" : "接下来须备好化婴丹并把修为积至1200。"}`
            : response + `三重劫雷尽散，丹破婴生，寿限再增五百年。你如今${Math.floor(s.age / 12)}岁${s.age % 12}月，寿限${Math.floor(s.limit / 12)}岁${s.limit % 12}月，余寿${Math.floor((s.limit - s.age) / 12)}年${(s.limit - s.age) % 12}月。静室门外，已有报平安的灯火等候。` + (rivalFate(s)?.line ?? ""),
        );
      break;
    }
    case "contact":
      n.contactedAt = s.month;
      record(
        s.social.gender === "male"
          ? formalSuExchange(s)
            ? "半年后，古渡渡房捎来苏婉宁落过印的回帖。“道友若要核图，往后十年，拿这张帖子来渡房便是。”"
            : "半年后，你循回信上的记号推开古渡小院的门。苏婉宁已在灯下铺开水图。往后十年，你们约好在此碰面。"
          : "你循近期来信约定古渡见面，支付往返信使与落脚费用。对方安排好自己的行程，答应在近十年内前来商议；约见不改变其修为。",
      );
      break;
    case "trial":
      n.trial = {
        turn: 0,
        body: 18,
        mind: spiritReadiness(s).trialMind,
        power: 12,
        seals: 0,
        ...(s.version>=152 ? {anchors:0} : {}),
      };
      record(
        "禁室合门。六枚石印围在身前，阵火将在第六轮后熄灭。",
      );
      break;
    case "bindSeal": {
      const art = sealPlan(s)!;
      n.sealArt = art.form;
      n.trialWon = true;
      n.trial = null;
      record(art.bind + "六印尽开。" + art.tell);
      break;
    }
    case "trialMove": {
      const t = n.trial!,
        p = nascentTrialPreview(s, a.move)!;
      t.turn++;
      t.body = Math.max(0, t.body - p.bodyLoss);
      t.mind = Math.max(0, t.mind - p.mindLoss);
      const enough = t.power >= p.powerCost;
      if (enough) {
        if(t.anchors!==undefined)t.anchors |= a.move==="body"?1:a.move==="mind"?2:0;
        t.power = Math.min(12, t.power - p.powerCost + p.recover);
        t.seals = Math.min(6, t.seals + p.seals);
      } else {
        t.body = Math.max(0, t.body - 5);
        t.mind = Math.max(0, t.mind - 5);
      }
      record(
        `${enough ? p.result : "丹元已不足以催动这一手，反震伤及身神。"}护体余${t.body}，心神余${t.mind}，丹元余${t.power}，已破封印${t.seals}/6。`,
      );
      if (t.body === 0 || t.mind === 0 || t.turn >= 6 || t.seals === 6) {
        n.trialWon = t.body > 0 && t.mind > 0 && t.seals >= 6;
        n.trial = null;
        if (n.trialWon)
          record(
            `${p.result}第${t.turn}轮，六印尽开。护体余${t.body}，心神余${t.mind}，丹元余${t.power}。金丹圆满的综合考验已过。`,
          );
        else {
          if (t.mind === 0) injureSpirit(s);
          s.injury = Math.min(6, s.injury + 2);
          record(
            `${enough ? p.result : '丹元没能推到印前，倒卷的气流反冲身神。'}${t.body === 0 ? '护体已经散去。' : ''}${t.mind === 0 ? '印上回声压散了心神。' : ''}禁室熄火，你退回石阶。六印仅开${t.seals}，护体余${t.body}，心神余${t.mind}，丹元余${t.power}。伤势增加2，养伤后可重新挑战，离照药物与法门保留。`,
          );
        }
      }
      break;
    }
    case "withdraw": {
      const fromThunder = n.thunder.battle?.kind;
      const fromChanneling = !!n.attempt;
      if (n.attempt || n.thunder.battle?.kind === "tribulation") {
        s.injury = Math.min(6, s.injury + 2);
        n.failures++;
      }
      n.trial = null;
      n.attempt = null;
      n.thunder.battle = null;
      if (fromThunder === 'tribulation' || fromChanneling) {
        const retreat = fromThunder ? '你散去雷台上的护体真元，沿石阶退回静室' : '你缓缓收功，停下凝婴行功';
        record(`${retreat}。化婴丹已耗，仍是金丹圆满。当前伤势 ${s.injury}，可先静养再备丹。`);
      } else record(fromThunder ? '你收起引雷阵，走下试雷台。可在静室调整功法与法宝，再来验法。' : '你收回丹元，沿原路退出禁室。');
      break;
    }
    case "complete":
      (s.conclave as { stage: number }).stage = 3;
      s.outerSea.cultivation = 900;
      s.cultivationRemainder = 0;
      record(
        "丹火、神识与护体归于一息，金丹圆满。丹元仍可积蓄至1200；长关之前，须将药物、功法与护持一一备妥。",
      );
      break;
    case "commit": {
      (n.commitments as Record<string, string>)[a.topic] = a.choice;
      const lines: Record<string, string> = {
        handover: s.journey.rank
          ? "你将已领职务的账册交给轮值执事，并写明长关期间的接手人。"
          : "你把合作账册交还同道，说明不代领新的差事。",
        decline: "你明确暂不担任新的职务，已受托事项交还原联络人安排。",
        letter:
          "你写下一封家书，托现有药路转交。来不及相见的人，名字仍留在信末。",
        remember:
          "你抚平旧信的折角，把来不及说的话记在页后，随后将它收回行囊。",
        entrust: "你将尚未接续的寻人线索封好，托渡口联络人留意新消息：‘这件事我记着，待出关再续。’",
        carry: "你在随身簿中记下尚未完成的寻人之约，将旧线索夹在页间。出关后，仍从这里接着找。",
        explain: "你在信中写明闭关的去处，又在末尾添了几句：“有急事照旧捎话。我若回得迟，你先忙你的事。等我出关，再好好回一封。”",
        solitary: "你留下闭关处与急讯的送法，收好行囊，独自向静室走去。",
      };
      record(lines[a.choice]!);
      break;
    }
    case "covenant": {
      Object.assign(n.covenant, {[a.topic]:a.choice});
      record(covenantChoiceText(s,a));
      break;
    }
    case "ceremony": {
      const next = {
        discuss: "discussed",
        witness: "witnessed",
        meal: "married",
        renew: "renewed",
        defer: "deferred",
        solitary: "solitary",
      } as const;
      n.ceremony = next[a.choice];
      if (a.choice === "meal") {
        s.foundationJourney.bond = "covenant";
        if (s.foundationJourney.contact === "none")
          s.foundationJourney.contact = "letters";
      }
      if (a.choice==='witness') n.covenant.witnesses = n.covenant.form==='friends' ? nascentGuests(s).filter(name=>!['苏婉宁','尹照川'].includes(name)) : [];
      record(covenantCeremonyText(s, a.choice, a.choice === "renew" ? a.reply : undefined));
      break;
    }
    case "claimMarrow":
      n.marrowClaimed = true;
      n.marrow++;
      record(
        "你将归潮带出的凝婴灵髓封入丹匣。药床位置与轮采时节已记在路图上，日后缺药，可依约再往。",
      );
      break;
    case "renewMarrow":
      n.marrow++;
      record(`你按已探明的药床轮采约定取得一份灵髓，支付灵石${formatStones(q.stones)}，耗时${q.months}个月。`);
      break;
    case "review":
      n.reviewed = true;
      record(
        `你把离照的炉录迎着灯一照，才看清末行的小字：“潮沫尽去，省草二株。”往后每炉只需4株凝露灵草，稳火必成丹。凝婴时起手的稳定从${6 + lotusWard(s)}升至${7 + lotusWard(s)}。`,
      );
      break;
    case "brew":
      n.marrow--;
      lizhao(s)!.reagent--;
      n.auxiliaryUsed++;
      n.brews++;
      if (a.fire === "rush" && a.method === "self") {
        s.injury = Math.min(6, s.injury + 1);
        record(
          "急火损坏本炉药性，主药和辅药各耗一份，伤势1。已开补药渠道保留；改用稳火或委托可确定成丹。",
        );
      } else {
        n.pills++;
        record(
          `主药与离照辅药相合，化婴丹成一枚。${a.method === "self" ? "自炼" : "委托"}耗时${q.months}个月，花费${formatStones(q.stones, "speech")}、凝露灵草${q.materialCount}株。每次正式叩关消耗一枚，失败可重新备药炼制。`,
        );
      }
      break;
    case "land":
      n.land = a.choice;
      record(
        (a.choice === "independent"
          ? "你依离照学到的阵理修复古渡旧静室，亲自校验灵流与退路。"
          : "你把勘查手记交给守地人，付清修缮钱。他在轮值簿上写下你的名字：“这间归你用，宗籍照旧。”") +
        `耗时${q.months}个月，花费${formatStones(q.stones, "speech")}。`,
      );
      break;
    case "protection":
      n.protection = a.choice;
      record(
        a.choice === "array"
          ? `你将阵脚接入旧泄流道。阵旗一立，余雷便有了去处。即便独自迎雷，护体增加${3 * combatUnit(s.realm)}点。`
          : `几位道友分守阵门。领头的朝你拱了拱手：“外头交给我们。雷落下来的时候，你只管守住自己的心神。”迎雷时气势 +${18 * combatUnit(s.realm)}。`,
      );
      break;
    case "strategy":
      n.strategy = a.choice;
      record("丹元与心神已按所选法门调匀。服丹之前，还能改。");
      break;
    case "recover":
      s.injury = Math.max(0, s.injury - preparationRates.healing);
      record(
        `静养一月，伤势减${preparationRates.healing}，与普通静养相同，无须另购药物。`,
      );
      break;
    case "lifeWard":
      n.thunder.lifeWard = { at: s.month, limitBefore: s.limit };
      s.limit -= lifeWardCost;
      record("鬓发白了一绺，心脉间多了一道朱痕。舍去六十年寿元，保命契已立。" + thunderRisk(s) + "。");
      break;
    case "begin":
      n.pills--;
      n.attempt = {
        phase: 0,
        flow: n.strategy === "flow" ? 9 : n.strategy === "spirit" ? 5 : 7,
        spirit: Math.min(
          12,
          (n.strategy === "spirit" ? 9 : n.strategy === "flow" ? 5 : 7) +
            spiritReadiness(s).breakthroughBonus,
        ),
        stability: (n.reviewed ? 7 : 6) + lotusWard(s),
      };
      record(
        `化婴丹已服下。${lotusWard(s) ? "离照莲露护住丹核，稳定 +" + lotusWard(s) + "。" : ""}${channelingSituation(s)}往后两段都要动用丹元和心神，记得留些余力。若气息失稳，丹药就白费了，还得养伤。`,
      );
      break;
    case "step": {
      const d = n.attempt!,
        p = nascentStepPreview(s, a.move)!;
      d.flow = Math.max(0, Math.min(12, d.flow - p.flow));
      d.spirit = Math.max(0, Math.min(12, d.spirit - p.spirit));
      d.stability = Math.max(0, d.stability - p.loss);
      d.phase++;
      record(
        `${p.phase}：丹元余${d.flow}，心神余${d.spirit}，稳定余${d.stability}。${p.cue}`,
      );
      if (d.stability === 0) {
        if (d.spirit === 0) injureSpirit(s);
        n.attempt = null;
        n.failures++;
        s.injury = Math.min(6, s.injury + 3);
        record(
          "身神未能相合，本次凝婴中止。丹药已耗、伤势3；修为、法门、关系与补药渠道保留。",
        );
      } else if (d.phase === 3) {
        n.attempt = null;
        startThunder(s, "tribulation", d.flow + d.spirit);
        record(
          `${p.cue}身神相合，未稳的婴形引动天地雷机。你从静室踏上相连的近岸渡劫台，护持者守住外围退路。三重天劫必须亲自承受。此刻仍是金丹，${thunderRisk(s)}（同归于尽亦然）。每合出招前可主动散功退劫。渡过最后一重且保住自身气势才会真正结婴。行功留存的丹元与心神已化为额外气势。`,
        );
      }
      break;
    }
    case "emerge":
      n.emerged = true;
      record(
        s.foundationJourney.bond === "covenant"
          ? "你推开静室门。" + covenantReturnText(s)
          : "你推开静室门，将平安消息交给轮值道友。灯火照见来路，你已能亲自护持更远的险境。",
      );
      break;
    case "celebrate": {
      const seals = s.nascentJourney.war && n.celebration === "none" ? "三张贺帖送到案头，每张都压着一道封山令。" : "";
      const office = {
        none: {
          accepted: "你接过镇界符。古渡诸宗约定，唯有界锚动摇，才燃符请你镇界。",
          declined: "你婉谢古渡诸宗的镇界之邀。",
        },
        accepted: {
          accepted: "两岸使者在旧约上续了一印，仍由你镇界。",
          declined: "你交还镇界符。两岸使者当席收回符契，另请真君镇界。",
        },
        declined: {
          accepted: "这回你接过镇界符，与两岸诸宗约定，界锚动摇时分神镇界。",
          declined: "两岸使者再呈镇界符，你仍不受聘。",
        },
      }[n.office][a.office];
      n.celebration = a.choice;
      n.office = a.office;
      n.guests = a.choice === "deferred" ? [] : nascentGuests(s);
      if (a.choice === "deferred") {
        record(`你将庆贺留待日后，先托信驿送出平安信。${office}古渡那边已有回音，想办时再来商议。${seals}`);
      } else {
        const rite = a.choice === "formal" ? "你安排正式观礼。" : "你备下清茶，行了简礼。";
        const attendance = n.guests.length ? `到场：${n.guests.join("、")}。` : "";
        const news = n.ability === "none" ? "席散时，古渡传来一幅潮图。图上百岸重叠，唯有元婴神识能辨出真岸。"
          : n.ability === "done" ? "席间谈起古渡，界锚仍定在真岸。" : "席散后，界锚还在原处。";
        const petition = s.social.gender!=="male" ? "" :
          (a.choice==="formal" && s.journey.branch!=="none"
            ? "青岳执事托着太上长老印，恭请你归山议事。" : "") +
          (a.choice==="formal" && s.conclave.introduced ? "外海使者也奉上了盟书。" : "") +
          "门外有个求师的少年，举着一柄木剑。“真君，我学了三年，救人时一分神，剑还是要掉。您能教我么？”";
        record(rite + attendance + petition + office + news + seals);
      }
      break;
    }
    case "survey":
      n.ability = "surveyed";
      record(
        (n.office === "accepted" ? "镇界符骤然发烫，两岸阵师齐撤禁制，交由你执掌界锚。" : "你自请入阵试法，两岸阵师为你撤开禁制。") +
        "你以元婴神识探入潮隙。主潮下竟叠着百十道岸影，回水湾里只有一道。你将界锚从阵舟上拔起，侧岸的回流立刻倒卷而来。" +
        (s.social.gender==="male" ? "重影尽处，一线星光自天外照了进来。岸边一声鸦啼，鸦面铁判抬起巨掌。分念同镇，或可看清它的来路。" : ""),
      );
      break;
    case "shelter":
    case "cross":
    case "crossing": {
      const result = quoteVoyage(s, a);
      n.crossing=result.next;
      n.ability=result.done ? "done" : "sheltered";
      record(result.note);
      break;
    }
  }
  return finish();
}
