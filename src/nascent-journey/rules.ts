import { atReflection } from "./old-sites";
import { applyFieldLesson, isLessonMove, lessonOptions, lessonSites, type LessonMove } from "./field-lessons";
import { heRound } from "./fourth/bout";
import { exchanges, isTurn } from "./fourth/record";
import { ruanRound } from "./ruan/bout";
import { turns, isExchange } from "./ruan/record";
import {arrivalSign} from "./war/omens";
import {newTrail} from "./war/discoveries";
import { gameArtError } from "../combat/game";
import type { CombatArt } from "../combat";
import { warArtContext } from "./war/bout";
import {warSites,isWar,isWarTurn,warTurns,type WarMove} from "./war/record";
import {resolveWar,warError} from "./war/rules";
import { skyTrial } from "./sky-trial";
import {skySaving,validWeave} from "./sky-weave";
import {isSkySite,resolveSky,secretAt,skyError,skyLocations,validTrace,type SkySite} from "./sky-road";
import {isStar,starSites,starCommandError,starError,resolveStar,type StarAction,type StarKind} from "./star-recovery";
import { hearingSites, isHearing, type HearingMove } from "./hearing/record";
import { hearingError, months as hearingMonths, resolveHearing } from "./hearing/rules";
import { fourthSites,isFourth,type FourthMove } from "./fourth/record";
import { fourthError } from "./fourth/options";
import { resolveFourth } from "./fourth/rules";
import {isRuan,ruanError,ruanSites,type RuanMove} from "./ruan/record";
import {resolveRuan} from "./ruan/rules";
import { youngSwordRound, youngSwordMoves, isPeopleMove, peopleError, peopleLock, peopleSites, queRemaining, resolvePeople, type PeopleMove } from "./old-acquaintances";
import { afterGateSurge, isOldMove, oldError, oldSitesAt, practicedNeedleWard, resolveOld, urgentOldMove, type OldMove } from "./old-site-uses";
import { isRidgeMove, resolveRidgeSurvey, ridgeError, ridgeMonths, ridgeSites, type RidgeMove } from "./ridge-survey";
import { isSuMove, suMonths } from "./su-return";
import { trialSites, isEndingTrialMove, endingTrialError, resolveEndingTrial, type EndingTrialMove } from "./ending-trials";
import { legacySites } from "./legacy-sites";
import { isLegacyMove, legacyError, resolveLegacy, type LegacyMove } from "./ending-legacy";
import { harvestBell } from "./sky-mooring";
import { rescueWharf, wharfMove, type WharfMove } from "./lock-convoy";
import { fullWorksSites, fullWorksError, fullWorksMonths, fullWorksMonth, isFullWorksMove, resolveFullWorks, type FullWorksMove } from "./fullworks";
import { pilgrimageView, pilgrimageSites, isPilgrimageMove, pilgrimageError, resolvePilgrimage, type PilgrimageMove } from "./pilgrimage";
import { valleyArt, isValleyArt, performValleyArt, type ValleyArt } from "./valley-mastery";
import { settlePassage, useValleyTool, valleyTool, type ValleyTool } from "./voyage-equipment";
import { bridgePatternError, isForgePattern, salvageBlade, temperOnBridge, type ForgePattern } from "./forge-tempering";
import { endowWatch, mayEndow, watchCost, witnessSites, isWitnessMove, witnessError, resolveWitness, type WitnessMove } from "./gate-witness";
import { gateError, gateSites, isGateMove, resolveGate, type GateMove } from "./gate";
import { prototypeTerms } from "./works-state";
import { worksError, worksSites, worksMonth, worksMonths, isWorksMove, resolveWorks, type WorksMove } from "./works-rules";
import { recallFurnace, furnaceReading, probeFurnace, turnFurnace, wedgeFurnace } from "./furnace";
import type { State } from "../world";
import { advanceMonths } from "../timeline";
import { activityInterruption } from "../scene-activity";
import { confirmNascentMiddle, nascentRoomLocation, nascentEvidenceCount } from "./growth";
import { foundFurnace, knownOrchard, journeyMonths, nascentJourneyConflict, type JourneyPlace, type NascentJourney } from "./state";

import { voyageError, voyageSites, type VoyageMove } from "./voyage-rules";
import { pilotageError, pilotageSites, resolvePilotage, type PilotageMove } from "./pilotage";

const isVoyage = (kind: NascentJourneyMove): kind is VoyageMove => Object.hasOwn(voyageSites, kind);
const isPilotage = (kind: NascentJourneyMove): kind is PilotageMove => Object.hasOwn(pilotageSites, kind);

export type NascentJourneyMove = SkySite | LessonMove | "endowWatch" | WitnessMove | WarMove | FourthMove | HearingMove | RuanMove | OldMove | PeopleMove | StarKind | RidgeMove | EndingTrialMove | LegacyMove | WharfMove | ValleyTool | ValleyArt | ForgePattern | GateMove | WorksMove | FullWorksMove | PilgrimageMove | VoyageMove | PilotageMove
  | "visitFerry" | "examineBlade" | "sheathBlade" | "rubNames" | "readLetter" | "visitOrchard" | "inspectTree"
  | "flyFurnace" | "fixFoot" | "readVein" | "turnSea" | "turnMountain" | "steadyMind"
  | "claimBlade" | "shareFlame" | "traceRune" | "recall" | "returnFerry" | "returnHome"
  | "advanceMiddle" | "visitPass" | "shelterCart" | "partWind" | "continueTravel";
export type NascentJourneyAction = {kind:NascentJourneyMove; trace?:number[]; weave?:true; trial?:true; contest?:number; art?:CombatArt} & Omit<StarAction,"kind">;
export const boatLetter = "封上写着药乡旧梨园。潮湿的纸只剩一句：「我走那年种下的梨树，今年还有人摘么？」";
const travelTargets: Partial<Record<NascentJourneyMove, JourneyPlace>> = {
  visitSwordyard:"swordyard", visitEstate:"estate", visitGate:"gate", flyValley:"valley", flySteles:"steles", followBoat:"trialBank",
  visitFerry: "ferry", visitOrchard: "orchard", flyFurnace: "furnace",
  returnFerry: "ferry", returnHome: "home", visitPass: "pass",
};

export function nascentTravelDestination(j: NascentJourney, kind: NascentJourneyMove) {
  return kind === "continueTravel" ? j.travel?.to : travelTargets[kind];
}

const at: Record<NascentJourneyMove, readonly JourneyPlace[]> = {
  ...lessonSites, endowWatch:["gate"], ...witnessSites, ...warSites, ...fourthSites, ...hearingSites, ...ruanSites, ...starSites, drainSteps:["trialBank"], freeTowline:["trialBank"], splitLedge:["valley"], graftSpring:["valley"], forkCall:["valley"], cutFruit:["valley"], divideSpring:["valley"], ...peopleSites, ...oldSitesAt, ...ridgeSites, ...voyageSites, ...pilotageSites, ...gateSites, ...worksSites, ...fullWorksSites, ...pilgrimageSites, ...trialSites, ...legacySites,
  visitFerry: ["home"], examineBlade: ["ferry"], sheathBlade: ["ferry"], rubNames: ["ferry"],
  readLetter: ["ferry"], visitOrchard: ["ferry"], inspectTree: ["orchard"], flyFurnace: ["ferry"],
  fixFoot: ["furnace"], readVein: ["furnace"], turnSea: ["furnace"], turnMountain: ["furnace"], steadyMind: ["furnace"],
  forgeKeen:["furnace"], forgeArray:["furnace"], forgeShell:["furnace"], forgeFlow:["furnace"],
  claimBlade: ["furnace"], shareFlame: ["furnace"], traceRune: ["furnace"], recall: ["furnace"],
  returnFerry: ["orchard", "furnace", "valley", "steles", "trialBank", "gate", "estate"], returnHome: ["ferry", "pass","swordyard"], advanceMiddle: ["home"],
  ...skyLocations, visitPass: ["home"], shelterCart: ["pass"], partWind: ["pass"], continueTravel: [],
};

function localError(s: State, kind: NascentJourneyMove): string {
  const j = s.nascentJourney;
  const b = j.boat, f = j.furnace;
  if (j.travel) return kind === "continueTravel" ? "" : "尚在途中，先走完余程。";
  if (kind === "continueTravel") return "当前没有未走完的行程。";
  if (!Object.hasOwn(at, kind) || !at[kind].includes(j.location)) return "此事要到现场才能做。";
  if (j.ending.snapshot && !isEndingTrialMove(kind) && !isLegacyMove(kind)) return "天门已合，只能走完此次叩门及身后交付。";
  if (j.oldSites?.bank==="dark" && !j.oldSites.darkLanding && j.gate.ridgeSkiff!=="drifting" && kind!=="landByVoice") return "灯已折，须在岸边以两岸篙声引回担架。";
  if (j.gate.ridgeSkiff === "drifting" && !["hookRidgeSkiff","liftRidgePilot","throwRidgeCrest","saveDial","saveHull"].includes(kind)) return "第二艘小舟正在落向闸石，先把眼前的人接回来。";
  if(j.war?.fight&&!isWar(kind))return "须先走完这一战或撤退。";
  if(j.fourth?.duel&&!isFourth(kind))return "先和贺崇分出胜负或收手。";
  if(j.ruan?.duel&&!isRuan(kind))return "先与阮芷收剑。";
  if (j.starRecovery?.fight && !isStar(kind)) return "先循回星绳收念再离开。";
  if (isSkySite(kind)) return skyError(j,kind);
  if (isStar(kind)) return starError(j,kind);
  if (isEndingTrialMove(kind) || isLegacyMove(kind)) return "";
  if (j.ending.legacy.chart && (!j.ending.legacy.chart.earlyMouth || j.ending.legacy.pilot!=="none") && ["pairForgeRoot","pairRootStele","pairSteleForge","chooseRidge","chooseOrchard"].includes(kind)) return "旧驿测记已照这趟实航的两岸与船具定向。";
  if (b.lifted && travelTargets[kind]) return "潮声还连在刃上，先按回残刃，让船工复航。";
  if (j.gate.opened && j.gate.response === "none" &&
      !urgentOldMove(kind) && !isWitnessMove(kind) && !["haulGateBoat", "brakeGate", "shieldGateBank"].includes(kind)) return "闸只抬到半齿。探舟、门轴与岸工都在逆潮里，先选一处出手。";
  const held=peopleLock(j,kind); if(held)return held;
  if (isOldMove(kind)) return oldError(j,kind);
  if (isPilgrimageMove(kind)) return pilgrimageError(j, kind);
  if (j.growth.cultivation === 2400 && (kind === "shelterCart" || kind === "partWind")) return "如今举手可开风雪，在山口用圆满神通即可。";
  if (isFullWorksMove(kind)) return "";
  if (isGateMove(kind)) return gateError(s, kind);
  if (isWorksMove(kind)) return ""; // Its funding quote also depends on the world's purse.
  if (isRidgeMove(kind)) return ridgeError(j,kind);
  if (isVoyage(kind)) return voyageError(j, kind);
  if (isPilotage(kind)) return pilotageError(j, kind);
  switch (kind) {
    case "examineBlade": return b.blade ? "已记下残刃的潮声与去向。" : "";
    case "sheathBlade": return b.lifted ? "" : "残刃已归鞘。";
    case "rubNames": return b.inscription ? "十二行签押的拓本已留存。" : "";
    case "readLetter": return b.letter ? "家书已读，梨园的地址还在封上。" : "";
    case "visitOrchard": return knownOrchard(j) ? "" : "要先知道家书寄往何处。";
    case "inspectTree": return !b.letter ? "要核对旧根的年轮，还缺古渡船舱那封家书上的年月。" : b.tree ? "断续的年轮已经拓下。" : "";
    case "flyFurnace": return foundFurnace(j) ? "" : "需从残刃、启航印记或旧梨根辨出回星墟的方位。";
    case "fixFoot": return f.fixed || f.turned ? "炉盘已经落定。" : "";
    case "readVein": return f.reading ? "已辨明暗口的朝向。" : "";
    case "turnSea": case "turnMountain":
      return f.turned ? "炉盘已经契合。" : f.dispersed ? "散念正被风牵扯，须先收回。" : "";
    case "steadyMind": return f.dispersed ? "" : "神念仍稳。";
    case "claimBlade": case "shareFlame": case "traceRune":
      return f.outcome !== "none" ? "炉心这一轮余火已有归处。" : !f.turned ? "炉盘尚未相合，余火无法落进炉心。" : "";
    case "recall": return f.recalled ? "本次实证已经带回，不重复领悟。" :
      f.outcome === "none" ? "先取得一种可验证的熔纹，再循绳收念。" : "";
    case "advanceMiddle": return j.growth.cultivation >= 600 ? "已能分念两处。" :
      !nascentEvidenceCount(j) ? "尚缺一份亲手取得并安全收回的实证。" : j.growth.cultivation < 599 ? "修为积至599，可在静室收功晋阶。" : "";
    case "visitPass": return j.growth.cultivation < 600 ? "山口风压须由能分处两点的元婴照看。" : "";
    case "shelterCart": return j.pass.sheltered ? "神念已入脉眼。" : "";
    case "partWind": return j.pass.cleared ? "地脉已通。" : !j.pass.sheltered ? "先分念镇住雪下脉眼。" : "";
    default: return "";
  }
}

export function nascentJourneyQuote(s: State, kind: NascentJourneyMove) {
  const j = s.nascentJourney;
  let months = 0;
  if (!j || s.realm !== 3 || s.nascentSoul.ability !== "done")
    return { error: "待亲自定住潮隙，再来查这艘舟。", months };
  const atRetreat = isSkySite(kind) || kind === "advanceMiddle" || kind === "advanceLate" || kind === "prepareUnity";
  let error = activityInterruption(s, { allowNascentJourney: true });
  if (!error && atRetreat && !nascentRoomLocation(s, true))
    error = "合念须在外海古渡静室或听松行前居进行。";
  if (!error && !atRetreat && s.outerSea.location !== "ferry")
    error = "古渡船工捎来了消息。循原航路回到外海古渡，即可登舟。";
  if (!error && nascentJourneyConflict(s, atRetreat)) error = "先结束眼前的行程或试炼，再到古渡查舟。";
  error ||= localError(s, kind);
  if (!error && isLessonMove(kind)) {
    const option = lessonOptions(s).find(o => o.kind === kind);
    if (!option) error = "须在旧地亲自实测，且尚未收功。";
  }
  if (!error && kind==="endowWatch") error=!mayEndow(s) ? "当班已散、已托付或已立碑。" : s.stones<watchCost(s) ? "灵石不足，仍可在当班期内叩门。" : "";
  if (!error && isWitnessMove(kind)) error=witnessError(s,kind);
  if (!error && isHearing(kind)) error=hearingError(s,kind);
  if (!error && isWar(kind)) error=warError(s,kind);
  if (!error && isFourth(kind)) error=fourthError(s,kind);
  if (!error && isRuan(kind)) error=ruanError(s,kind);
  if (!error && isPeopleMove(kind)) error = peopleError(s,kind);
  if (!error && ["shareRemedy","queTow","shareFlame"].includes(kind) && queRemaining(s)<=0) error="当年的炉绳已经换了主人，不能再请阙行舟亲手接应。";
  if (!error && (kind === "drainSteps" || kind === "freeTowline") && wharfMove(s) !== kind) error = "眼前的水阶或出战主器不合。";
  if (!error && isValleyArt(kind) && valleyArt(s) !== kind) error = "须先勘过旧水线，主修通达，且水势与守兽尚可借用。";
  if (!error && (kind === "cutFruit" || kind === "divideSpring") && valleyTool(s) !== kind) error = "器物或眼前的水势不合。";
  if (!error && isEndingTrialMove(kind)) error = endingTrialError(s,kind);
  if (!error && isLegacyMove(kind)) error = legacyError(s,kind);
  if (!error && kind==="braceArrayNeedle"&&!practicedNeedleWard(s))error="须亲自在金丹护阵试具上练过照应两处。";
  if (!error && isForgePattern(kind)) error = bridgePatternError(s, kind);
  if (!error && isFullWorksMove(kind)) error = fullWorksError(s, kind);
  if (!error && isWorksMove(kind)) error = worksError(s, kind);
  if (!error) {
    const to = travelTargets[kind];
    if (kind === "continueTravel") months = j.travel!.remaining;
    else if (isSkySite(kind)) months=Math.max(1,secretAt(kind).months-skySaving(s));
    else if (kind==="teachLampWatch" || kind==="rigBankLantern" || kind==="landByVoice" || kind==="bleedLastValve") months=1;
    else if (isHearing(kind)) months=hearingMonths(s,kind);
    else if (isRidgeMove(kind)) months=ridgeMonths(s,kind);
    else if (isSuMove(kind)) months=suMonths(s,kind);
    else if (kind === "proveReturnLine" || kind === "reserveEbb") months=1;
    else if (isFullWorksMove(kind)) months = fullWorksMonths(s, kind);
    else if (isWorksMove(kind)) months = worksMonths(s, kind);
    else if (to) months = journeyMonths(j.location, to, j.furnace.bridgeBroken) ?? 0;
    else if (kind === "steadyMind" && !j.starRecovery?.side || (kind === "fixFoot" && j.furnace.dispersed) || kind === "recoverBoat" || kind === "settleBeast") months = 1;
    if (s.limit - s.age <= months) error = "余寿不足以走完这段年月。";
  }
  return { error, months };
}

const arrival: Record<JourneyPlace, string> = {
  swordyard: "越过听松后山，旧演武场练剑声还在。持灯弟子的步子比教习矮了半掌。",
  estate: "古渡已经隐在重山之后。田埂尽头，种药人提起水板看畦底的泥，石碾与旧晒架还立在庄口。",
  gate: "外碑在身后缩成一列细点。山肩下横卧着旧闸，向左能见古渡灯，向右沿旧航线才能认出接舟岸。",
  valley: "云层退到身下，断潮山的群峰中露出几道空缺。山阴整片草木都未发芽，唯有一线白色深入谷底。",
  steles: "旧界闸后的平原上，成排石碑随星光逐一显影。碑前刻着转轴，碑阴连一丝月色也透不进。",
  trialBank: "万山之间，只剩一缕古渡灯影系在神念上。空舟到这里还要拐过最后一道回汊。",
  home: "潮声隔在石门外。静室中可安心闭关，所得的炉纹仍在。",
  ferry: "测绘队上次立的杆还在。潮退到杆脚，一艘旧舟却从云里坠下，斜斜搁上了古渡浅滩。",
  orchard: "越过两重山口，旧梨园的石阶还在。新枝从旧根上长出，人已几度换代。",
  furnace: "云海的缺口在身下合拢，外海的帆船只剩一线白点。断桥另一端，三层炉盘悬在回星墟上空。",
  pass: "青嶂关的雪直往天上落。山腹深处有东西在吞吐，每一息，山脊便矮一寸。",
};

function arrive(j: NascentJourney, to: JourneyPlace): string {
  const from = j.location;
  j.location = to;
  j.travel = null;
  if (from === "pass" && !j.pass.cleared) j.pass.sheltered = false;
  if (from === "steles") j.steles.inside = false;
  if (from === "valley" && !j.valley.lured) { j.valley.held = false; j.valley.startled = false; }
  if (from === "furnace" && j.furnace.dispersed) j.furnace.dispersed = false;
  if (j.pilgrimage.monument && ["estate","orchard","ferry","trialBank","gate","furnace","pass"].includes(to)) {
    const site = pilgrimageView(j).description;
    if (site) return site;
  }
  if (to === "home") {
    if (j.voyage.returned) return "你在静室铺开合缀的两岸水签，起航和接舟水位仍清晰可辨。";
    if (j.steles.recalled || j.valley.outcome !== "none") return "你掩上静室石门。" +
      (j.steles.recalled ? "碑背双星的方位仍在神念中。" : "") +
      (j.valley.outcome !== "none" ? "根须逆水行气的触感也未散去。" : "");
    return j.furnace.recalled ? arrival.home : "古渡静室里还听得见潮声。你可以在此修炼，也可随时再赴浅滩。";
  }
  const works = j.fullWorks;
  if (to === "estate" && works.phase >= 1) return works.phase === 1
    ? "你沿地脉跨过山岭。药农已经换好了水板，地底最后一段灵脉还隔着一层岩壁。"
    : "末段药渠送来一线清水。庄口的人守着换水板，从田埂就能看到末畦的泥色。";
  if (to === "gate" && j.works.plan === "beacon" && works.phase === 1)
    return "从门内回望，炉台已经隐去。银叶悬在门石上方，石上刻针映着与炉图左右相反的星位。";
  if (to === "furnace" && j.works.plan === "beacon" && works.phase === 2)
    return "你沿倒过来的副星刻独自穿过云海。脚掌碰到炉沿时腕上的归标仍亮着，下一位问路的人站在星架旁。";
  if (to === "trialBank" && j.works.plan === "locks" && works.phase === 1)
    return "上闸隔山打来两声灯号。船边的春种袋压低了吃水线，岸上挂着一根带麻结的测绳。";
  if (to === "trialBank" && j.works.plan === "locks" &&
      j.works.installed === prototypeTerms.locks.months && j.works.phase === 0)
    return "接舟岸的刻漏已经装好。首只带白漆水尺的量潮舟仍系在古渡；可循灯回古渡，在空舟系缆处放舟。";
  if (to === "trialBank") return (j.voyage.bank === "ridge" ? "青嶂关在云上，药道下方的背水湾被山影围成一圈。" : "梨树栽在药乡堤内，自古渡望不见的老根如今就在脚边。") + (j.voyage.returned ? "试航空舟已系于接舟桩。" : j.voyage.pair === "rootStele" ? "本体循远标落到下游接桩；途中神念已沿归绳折返，独守古渡上游药引。两端灯色互换，水势从未脱手。" : arrival.trialBank);
  if (to === "pass" && j.pass.cleared) return "山脉的吐纳已和缓。循着融雪往下看，断桥下露出了三根旧桩。";
  if (to === "ferry") {
    if (atReflection(j,"ruler") && !j.oldSites?.lessons?.last && j.growth.cultivation < 2399)
      return "古渡的晚钟才响了一声，水里又响了一声。循天门倒影，可分念出游。";
    if (j.voyage.returned) return "你落到古渡试航石埠。空舟已经系在接舟岸，手里的两岸水签仍可核对。";
    if (j.boat.landed) return "你落回测杆旁。归舟仍停在浅滩；船工沿着彼岸的灯火行船。";
    j.boat.landed = true;
  }
  return arrival[to];
}

function resolve(s: State, kind: NascentJourneyMove, art?: CombatArt): string {
  const j = s.nascentJourney, b = j.boat, f = j.furnace;
  if (isHearing(kind))return resolveHearing(s,kind);
  if (isWar(kind))return resolveWar(s,kind,art);
  if (isFourth(kind))return resolveFourth(s,kind,art);
  if (isRuan(kind))return resolveRuan(s,kind,art);
  if (isPeopleMove(kind)) return resolvePeople(s,kind,art);
  if (isLessonMove(kind)) return applyFieldLesson(s,kind);
  if (isOldMove(kind)) return resolveOld(s,kind);
  if (isRidgeMove(kind)) return resolveRidgeSurvey(s,kind);
  if (isEndingTrialMove(kind)) return resolveEndingTrial(s,kind);
  if (isLegacyMove(kind)) return resolveLegacy(s,kind);
  if (kind==="endowWatch")return endowWatch(s);
  if (isWitnessMove(kind)) return resolveWitness(s,kind);
  if (isGateMove(kind)) return afterGateSurge(j,kind,resolveGate(s,kind));
  if (kind === "drainSteps" || kind === "freeTowline") return rescueWharf(j,kind);
  if (isFullWorksMove(kind)) return resolveFullWorks(s,kind);
  if (isPilgrimageMove(kind)) {
    const note = resolvePilgrimage(s,kind);
    if (kind === "receivePublicBoat" && harvestBell(j))
      return note + "那船春种已长成连片稻浪。你把一道归印留在田间，叩天门时，两岸的稻芒会应钟声指明落标时机。";
    return note;
  }
  if (isWorksMove(kind)) { const result=resolveWorks(s,kind); if(kind==="repairWorks" && j.oldSites) delete j.oldSites.firstValve; return result; }
  if (isForgePattern(kind)) return temperOnBridge(s,kind);
  if (isValleyArt(kind)) return performValleyArt(s, kind);
  if (kind === "cutFruit" || kind === "divideSpring") return useValleyTool(s,kind);
  if (isVoyage(kind)) return settlePassage(s, kind);
  if (isPilotage(kind)) return resolvePilotage(j, kind);
  switch (kind) {
    case "examineBlade":
      b.blade = b.lifted = true;
      return "你拔刃半寸。测杆上的灯先暗，远岸的渡灯随即一盏盏熄灭。船工收篙，元婴从刃上听出云外炉鸣的方位。";
    case "sheathBlade":
      b.lifted = false;
      return "刃口按回旧痕，近处第一盏渡灯重新亮起。彼岸的灯接连回应，船工这才把舟推出去。";
    case "rubNames":
      b.inscription = true;
      return "盐霜下是十一枚启航签押。末行迟了三百年，收笔仍与首行同手，只添了「归者一人」。旧炉印的星位指向回星墟。";
    case "readLetter":
      b.letter = true;
      return boatLetter;
    case "inspectTree":
      b.tree = true;
      return "新梨枝接在数百年前的老根上。你察看几段突然变窄的年轮，树旁旧桩刻着同年的炉星方位。萎缩究竟因何而来，还待亲自实测。";
    case "fixFoot": return wedgeFurnace(f);
    case "readVein":
      probeFurnace(f);
      return "本体留在炉脚，神念沿返识绳沉入盘背。" + furnaceReading(f);
    case "turnSea": return turnFurnace(f, "sea",queRemaining(s)>0);
    case "turnMountain": return turnFurnace(f, "mountain",queRemaining(s)>0);
    case "steadyMind":
      f.dispersed = false;
      if(j.starRecovery?.side) return "你把侧盘贴在炉脚下，等慢半息的星潮卷回。散念顺着第二道亮线落到掌心，尚是同一天。";
      return "守住炉脚调息一月，散念沿返识绳一缕缕合拢。错开的炉盘仍可重新安置。";
    case "claimBlade":
      f.outcome = "blade"; f.bridgeBroken = !f.fixed;
      return f.bridgeBroken ? "你争得余火，为残刃淬出斩纹。未固定的炉脚猛地一沉，外侧炉桥坠入云海，桥外刻纹台断了通路。"+salvageBlade(s)+"回程须多绕一月。" :
        "你独掌余火，残刃上一线斩纹亮起。炉脚的楔石吃住反震，悬桥仍在。"+(queRemaining(s)>0?"阙行舟揭开":"你自己揭开")+"桥外刻纹台的护布，可以带器过去换纹。";
    case "shareFlame":
      f.outcome = "shared";
      return "你与阙行舟各守一盘，分走一道余火。他把图上缺的一角推过来：分炉并流的手法，两人都能复验。";
    case "traceRune":
      f.outcome = "rubbing";
      return "你让出炉锋，将神念潜入盘底。熔纹拓在素箓上，云风穿过细孔时，引锋符的回路逐一显出。";
    case "recall": return recallFurnace(j);
    case "advanceMiddle":
      confirmNascentMiddle(j.growth, nascentEvidenceCount(j) > 0);
      if (!f.recalled) return "你在静室重演异地收回神念的那一刻。回身以后，第二缕神念依然照住远处的灯。元婴中期，修为600。";
      return "你在静室再现炉心三层天光。收回第一缕时，第二缕仍稳稳守住另一盏灯。元婴中期，修为600；青嶂地脉在脚下一颤，千里之外的雪罡也在识海里亮起。";
    case "shelterCart":
      j.pass.sheltered = true;
      return "一道神念穿过百丈冻土，定住脉眼。山脊不再下沉，本体面前的雪罡却拧成了一柄刀。";
    case "partWind":
      j.pass.cleared = true;
      return (!f.recalled ? (j.steles.recalled ? "你将神念留在关后返标处，本体引雪罡入空谷。" : "你以稳婴法钉住脉眼，本体迎着刀锋撕开雪罡。") : f.outcome === "blade" ? "你循炉中斩纹劈开横风。" : f.outcome === "shared" ? "你用与阙行舟分炉的手法，把两道横风引向两侧山壁。" : "你照着亲拓的熔纹将风锋引上空坡。")
        + "神念在地下松开五指。千里山脉吐出一口白气，山脚旧桥下现出三道回流。";
    default: throw new Error("未知元婴现场行动");
  }
}

export function runNascentJourney(input: State, a: NascentJourneyAction, id: string, tick: (s: State) => State): State {
  const q = nascentJourneyQuote(input, a.kind);
  if (q.error || isStar(a.kind) && starCommandError(input,a as StarAction) || input.seen.includes(id)) return input;
  if(a.weave===true && a.kind==="lastStep"){
    if(!Number.isInteger(a.contest)||a.contest!<0||a.contest!>2)return input;
  } else if(a.contest!==undefined)return input;
  if(a.trial!==undefined){
    if(a.trial!==true||a.weave!==true||!isSkySite(a.kind)||!a.trace||!skyTrial(input,a.kind,a.trace)?.solved)return input;
  } else if(a.weave!==undefined){
    if(a.weave!==true || !isSkySite(a.kind) || !validWeave(input,a.kind,a.trace))return input;
  } else if (isSkySite(a.kind) ? !validTrace(a.kind,a.trace) : a.trace!==undefined) return input;
  if (a.art !== undefined) {
    if (!a.art || typeof a.art !== "string") return input;
    const k = a.kind;
    const valid = isWarTurn(k) ? !gameArtError(warArtContext(input), warTurns[k], a.art)
      : isTurn(k) ? heRound(input, exchanges[k], a.art)
      : isExchange(k) ? ruanRound(input, turns[k], a.art)
      : Object.hasOwn(youngSwordMoves,k) ? youngSwordRound(input, youngSwordMoves[k as PeopleMove]!, a.art)
      : k === "starTurn"; // starCommandError owns target, order and art validation.
    if (!valid) return input;
  }
  let s = structuredClone(input);
  const to = travelTargets[a.kind] ?? s.nascentJourney.travel?.to;
  if (to && q.months > 0 && !s.nascentJourney.travel)
    s.nascentJourney.travel = { to, total: q.months, remaining: q.months };
  const tickAction = (before: State) => {
    const next = tick(before);
    if (isFullWorksMove(a.kind) && next.month > before.month) fullWorksMonth(next, a.kind);
    if (isWorksMove(a.kind) && next.month > before.month) worksMonth(next, a.kind);
    return next;
  };
  const elapsed = advanceMonths(s, q.months, { tick: tickAction, interrupt: state => activityInterruption(state, { allowNascentJourney: true }) });
  s = elapsed.state;
  const j = s.nascentJourney;
  if (j.travel) j.travel.remaining -= elapsed.elapsed;
  // A local recovery paid for this month finishes even when a letter arrives on its last day.
  const paidRecovery = !to && q.months > 0 && elapsed.elapsed === q.months && s.status === "alive";
  if (elapsed.stopped && !paidRecovery) {
    j.note = j.travel ? `途中暂歇，已走${j.travel.total - j.travel.remaining}月。处理眼前之事后，余程${j.travel.remaining}月。` :
      (isWorksMove(a.kind) || isFullWorksMove(a.kind)) ? `工程暂歇，已结算${elapsed.elapsed}月。回应眼前之事后可接着做。` : "调息暂止，先回应眼前之事。";
  } else {
    j.note = to ? arrive(j, to) + arrivalSign(s) : isSkySite(a.kind) ? resolveSky(s,a.kind,a.trace!,a.weave,a.contest,a.trial) : isStar(a.kind) ? resolveStar(s,a as StarAction) : resolve(s, a.kind, a.art);
    if (!to && !isWar(a.kind)) j.note += newTrail(input,s);
  }
  s.log.unshift({ month: s.month, kind: "major", text: j.note });
  s.log = s.log.slice(0, 180);
  s.seen = [...input.seen, id].slice(-512);
  return s;
}
