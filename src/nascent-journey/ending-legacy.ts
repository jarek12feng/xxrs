import { pupilAt } from "./pupils";
import { ferrySkills } from "./lesson-effects";
import { usesReturn } from "./breach";
import { legacySites, type afterSites, type suSites } from "./legacy-sites";
export { legacySites } from "./legacy-sites";
import { choseToTeach } from "./ending-resolution";
import { companionIntimacy } from "../companion-voice";
import { publicChartsOnly } from "../ties/record";
import { oathBroken } from "./war/record";
import { witnessPages } from "./witness-scenes";
import { afterCopy, afterError, afterPage, afterReading, isAfterMove, resolveAfter, validSuAfter, type SuAfter } from "./su-afterword";
import { guardLabels, guardReceipt, isGuardChoice, pulseInBody, spentGuardAnchor } from "./guard-pulse";
import { hasSeamMark, splitLabel, splitChoice } from "./breach";
import { anchorAction, projectAfterword, projectGlareLabel, projectRescued, rescueDetails } from "./project-anchor";
import { suPublicExchange, atSuWater, validSuChart, suMemory, suError, suCopy, isSuMove, resolveSu, type SuChart } from "./su-return";
import { convoyWindow, landingRecord } from "./lock-convoy";
import { skyBeatLabel, usedWharfGear } from "./sky-mooring";
import { proofGate } from "../proof-chronicle/reflection";
import { chronicleFacts } from "../proof-chronicle/content";
import { reflectionMoments } from "../proof-chronicle/reflection-lines";
import { companionMilestone } from "../golden-story/companion";
import { promisedAid } from "./gate-witness";
import type { State } from "../world";
import type { JourneyPlace, NascentJourney } from "./state";
import { firstLampEnd, lockWindow } from "./works-rules";
import type { WorksPlan } from "./works-state";

export type LegacyMove = keyof typeof legacySites;
export const isLegacyMove = (kind:string):kind is LegacyMove => Object.hasOwn(legacySites,kind);

const recipients = {teachDisciple:"disciple",teachEstate:"estate",teachArchive:"archive"} as const;
const arts = {sendBlade:"blade",sendRoot:"root",sendStar:"star"} as const;
type Recipient = typeof recipients[keyof typeof recipients];
type Gift = typeof arts[keyof typeof arts];
const isTeaching = (k:LegacyMove):k is keyof typeof recipients => Object.hasOwn(recipients,k);
const isSending = (k:LegacyMove):k is keyof typeof arts => Object.hasOwn(arts,k);

const companionPages = {
  none:"",
  oldLetter:"信路已断。接卷人用油纸重裱了早年留下的旧信，折痕里那一笔山口走向仍清清楚楚。",
  publicMap:"苏婉宁署名的公图还摊在药站。主道画到了山口，进药舍那段仍空着；问路的人照旧去找当值药工。",
  detour:"苏婉宁另勘的运药路留在图上。押车人把绕开药舍的那条线反复描粗，纸上的旧折痕已经磨白。",
  promiseLetter:"卷末夹着结契时约定的信驿地址。一封平安札留在这个驿格，封口仍用当年的结法。",
  shoalChart:"苏婉宁寄回的浅滩测记已经抄进药船航册。翻到她自己量的那道横流，页边仍留着休整后补上的水深。",
  ownChart:"苏婉宁独自回航时描出的背水线，后来钉在两岸的值船亭。船工每年重测一次，把新线画在她的旧线上。",
  joined:"「收了你的标。看我这边。」苏婉宁抬起手，另一道光先落在灵界渡口。灵界渡口的第一张逆潮图由她署名，寄回人间的航记上，两人的方位相互校过。",
  followed:"你与苏婉宁约好先后过门。苏婉宁将半张新图叠好，塞进你袖中。「这边我领完最后一班。你把那头画好，等我来合。」",
  waiting:"她收起同你约过的案纸，把此番门隙合拢的位置补进公图。后来出渡的人认得她署名的双岸刻线。",
  mapsAtHome:"古渡的值班牌上还挂着苏婉宁的名字。她把归航图交给药铺和渡工，年轻掌舟人能在她的旧尺旁自行标出下一笔。",
  oldRoad:"卷袋里还夹着同行时用过的路签。旧友当年量过的落脚处，至今容得一担药通过。",
} as const;
type CompanionPage = keyof typeof companionPages;
export interface EndingLegacy {
  suAfter?:SuAfter;
  chart?:SuChart;
  pilot:"none"|"sailed"|"returned";
  pact:"none"|"together"|"later"|"map";
  recipient:Recipient|"none";
  gift:Gift|"none";
  landed:boolean;
  witnessed:boolean;
  sealedAt:number|null;
  companion:CompanionPage;
}
export const freshLegacy = ():EndingLegacy => ({pilot:"none",pact:"none",recipient:"none",gift:"none",landed:false,witnessed:false,sealedAt:null,companion:"none"});

const works = {
  lamp:{object:"药庄的分水板",person:"晴川药庄的值水人",site:"药庄",trace:"一块板上有两道深浅不同的凹线。值水人看过末畦泥色，才让下一班换水。",
    stay:"一名来问长生之法的少年站在田埂上。你让他把锄头送到下畦，自己坐在碑旁等。末田的孩子跑来报水到了，他这才读懂那道最浅的刻痕。"},
  locks:{object:"接舟岸的双闸水尺",person:"接舟岸的当值船工",site:"接舟侧堤",trace:"尺上并排钉着样舟和重舟的尾水签。船工掌住上闸，新来的学徒照另一道刻线等后船；「候仙师」三个旧字只在木牌背面。",
    stay:"来拜师的少年追着你到下闸。你把他拉到岸上等。头班药舟拖过长浪，他正要解缆，听见船工再敲了一声——原来还得多等一格。你让少年自己把这格写进簿里。"},
  beacon:{object:"天炉碑阴的归锚副刻",person:"旧闸石龛的守图人",site:"旧界闸",trace:"半寸副刻藏在主标背面。主灯熄的时候，守图人仍认得铁架上那道旧痕；离开此地的人可以沿它找回人间。",
    stay:"来问路的少年带了一张空图。你请守图人熄掉主标，陪少年在风里站了一阵。他看见炉影背后还有一点细光，自己在图上落下第一笔。"},
} as const satisfies Record<WorksPlan,{object:string;person:string;site:string;trace:string;stay:string}>;

export const teachingRecipients = {
  disciple:{name:"守关弟子",scene:"数十年后，守关人的弟子带师弟夜渡。师弟的灯先灭了，做师兄的摸出你当年留给师父的那页纸。",close:"那夜，两个人都过了关。"},
  estate:{name:"晴川药庄",scene:"数十年后，药庄两名学徒入山接药。师弟失足滑入界隙，师姐拆开药袋夹层，取出你缝在里面的批注。",close:"天擦黑时，两只药篓都进了庄门。"},
  archive:{name:"公开藏院",scene:"数十年后，借卷的新修带师弟赶路，撞上山道移位。师弟隔在了雾里，他摊开抄在掌心的旧批注。",close:"回藏院时，借卷人把原稿还上，又为师弟借了一份。"},
};
const skyGifts = {
  blade:{name:"带双重剑痕的舟楔",act:"浮山合拢。你循斩纹从两山最薄处劈开旧航道，落在船舷上的一段石楔还带着剑痕。把它和过峡水深装进回信匣。",proof:"匣里有一块从未在本界见过的黑石舟楔。石上两条剑痕深浅相衔，被救的船还在背面刻了吃水线。"},
  root:{name:"界瘴褪色的根须药囊",act:"灵界江潮里涌来满船病客。你认出母株回护活根的脉序，分段引走瘴气，把救下客船时用过的药囊系上回舟。",proof:"匣里的药囊一面仍留着青瘴，另一面褪得发白。解开根须编的结，能摸到船上每救醒一个人便添的一枚木珠。"},
  star:{name:"天舟背面的一对返标",act:"一艘天舟的主灯没入乱星。你从标背另立归向，直到船首冲出云翳才卸下双标。留下方位拓本，将原标送回人间。",proof:"匣里两枚薄铜标相背而立。守灯人把亮面遮住，背面的星路仍把一艘迷航天舟最后的航向投在墙上。"},
};

const shoreReplies = {
  lamp: "信收到了。最远的那畦也浇上了水。你在那头还好么？",
  locks: "末班药船刚到岸，匣子也收到了。你要是安顿妥了，给我们捎句话。",
  beacon: "你的信我收着了。闸边夜里还是风大。等你在那头安顿下来，写个地名给我，下回回信好写封皮。",
} satisfies Record<WorksPlan, string>;

export function skyLetterReply(s: State): string {
  const j = s.nascentJourney, l = j.ending.legacy;
  if (l.companion === "oldLetter") return "开匣人把新拓搁在那封旧信旁。信已用油纸重裱，折痕里那一笔山口走向还看得清。";
  if (suPublicExchange(s) && l.chart) return oathBroken(s) || s.ties?.loss?.cause==="betray"
    ? "古渡药驿寄回一张公签。收信处盖了渡工的章，余下的地方一片空白。"
    : "古渡药驿回签。「新图已录。两岸掌舟人各收一份。」落款是苏婉宁端端正正的三个字。";
  if (l.companion === "joined" && l.chart) return "渡工把旧驿拓纸覆在双署航记上。两岸的水线，在光里接到了一处。";
  if (l.companion === "mapsAtHome" && l.chart)
    return "苏婉宁回札：“信我在渡头拆的。下回除了画潮，也说说你在那头过得怎么样。你住的渡头叫什么？”";
  if (l.chart && l.pilot !== "returned" && l.witnessed && atSuWater(s))
    return "苏婉宁回札：“信收到了，学舍的孩子也都看了。人间这段我还没亲自走完。等量完了，我也给你寄张图。”";
  if (j.works.plan === "none") return "";
  return `${works[j.works.plan].person}回札：“${shoreReplies[j.works.plan]}”`;
}

function companionPage(s:State):CompanionPage {
  if (!s.social.met) return "none";
  if (s.foundationJourney.whereabouts === "missing" || companionMilestone(s)?.id === 3) return "oldLetter";
  const {legacy,outcome}=s.nascentJourney.ending;
  if (legacy.pact === "map") return "mapsAtHome";
  if (legacy.pact === "together") return outcome === "ascend" ? "joined" : "waiting";
  if (legacy.pact === "later") return outcome === "ascend" ? "followed" : "waiting";
  if (legacy.pilot === "returned") return "ownChart";
  if (s.social.gender === "male" && (s.friendJourney.carried || s.friendJourney.suppliedAt !== null) && s.friendJourney.facts.some(f => f.id === "complete" && f.confirmedAt !== null)) return "shoalChart";
  if (s.social.gender === "male" && s.foundationJourney.heroine.map === "public") return "publicMap";
  if (s.social.gender === "male" && s.foundationJourney.heroine.map === "detour") return "detour";
  if (s.nascentSoul.covenant.promise !== "none" && ["married","renewed"].includes(s.nascentSoul.ceremony)) return "promiseLetter";
  return s.companionship.stage === "done" ? "oldRoad" : "none";
}
function provenGift(j:NascentJourney, gift:Gift) {
  if (gift === "blade") return j.pilgrimage.pass || j.furnace.recalled && j.furnace.outcome === "blade" || j.voyage.pair === "forgeRoot" && j.voyage.fused;
  if (gift === "root") return j.valley.outcome !== "none";
  return j.steles.recalled || j.works.plan === "beacon" && j.fullWorks.phase === 3;
}

export function validLegacy(j:NascentJourney, world?:State) {
  const e = j.ending, l = e?.legacy;
  if (!l || !validSuAfter(j) || !validSuChart(j,world) || !["none","sailed","returned"].includes(l.pilot) || !["none","together","later","map"].includes(l.pact) ||
      l.pact !== "none" && l.pilot !== "returned" || l.pilot !== "none" && !l.chart && (!j.pilgrimage.monument || !j.voyage.returned) ||
      !["none",...Object.values(recipients)].includes(l.recipient) ||
      !["none",...Object.values(arts)].includes(l.gift) ||
      typeof l.landed !== "boolean" || typeof l.witnessed !== "boolean" ||
      !Object.hasOwn(companionPages,l.companion)) return false;
  if (world && publicChartsOnly(world) && (l.pact==="together" || l.pact==="later")) return false;
  if (l.witnessed !== (l.sealedAt !== null) || (l.sealedAt !== null &&
      (!Number.isSafeInteger(l.sealedAt) || l.sealedAt < 0 || world && l.sealedAt > world.month)) ||
      (!l.witnessed && l.companion !== "none")) return false;
  if (world && l.chart && (world.social.gender !== "male" || world.goldenStory.companionConfirmedAt === null ||
      l.chart.origin==="private" && world.goldenStory.reunion.sharing!=="private" ||
      l.chart.origin==="public" && world.goldenStory.reunion.sharing!=="public" && world.foundationJourney.heroine.map!=="public")) return false;
  if (world && !l.chart && l.pilot !== "none" && (world.social.gender !== "male" || world.goldenStory.reunion.stage !== "departed" ||
      world.goldenStory.companionConfirmedAt === null || (l.pact === "together" && !["married","renewed"].includes(world.nascentSoul.ceremony)))) return false;
  if ((l.companion === "joined" && (l.pact !== "together" || e.outcome !== "ascend")) ||
      (l.companion === "followed" && (l.pact !== "later" || e.outcome !== "ascend")) ||
      (l.companion === "mapsAtHome" && l.pact !== "map")) return false;
  const emptyHands = l.gift === "none" && l.recipient === "none" && !l.landed;
  if (e.outcome === "none") return emptyHands && !l.witnessed;
  if (!j.pilgrimage.monument || j.works.plan === "none") return false;
  if (e.outcome === "stay") return emptyHands && l.witnessed;
  if (world && world.status !== (l.witnessed ? "complete" : "alive")) return false;
  if (e.outcome === "teach") return !l.landed && l.gift === "none" && (!l.witnessed || l.recipient !== "none");
  return e.outcome === "ascend" && l.recipient === "none" && (!l.witnessed || l.gift !== "none") &&
    (l.gift === "none" || l.landed && provenGift(j,l.gift));
}

export function seamLesson(j: NascentJourney) {
  const s = j.ending.snapshot;
  if (s?.breach && usesReturn(s)) {
    const art = s.breach.tool === "flow" ? "瓶中灵流" : s.main === "spring" ? "一缕生息" : "一口余息";
    return {
      note: "裂界处的批注写着「初开时莫追，等云唇将合，借回势托住两边」。",
      line: `雾缝将合，${art}折返，托住了两边。师弟趁势侧身穿过来。`,
    };
  }
  return {
    note: "裂界处的批注写着「薄纹初现就出手，透过亮脊便停，留出归路」。",
    line: "薄纹初现，接卷人沿纹开缝，在亮脊收手。师弟侧身穿过来。",
  };
}

export function weakestGate(j:NascentJourney) {
  const rounds = j.ending.rounds;
  if ((j.ending.snapshot?.tideWindow || j.ending.snapshot?.projectAnchor) && rounds[2]?.operation===0) return 2;
  return rounds.reduce((best,r,i) => r.score < rounds[best].score ? i : best,0);
}
function failedLesson(j:NascentJourney) {
  const mark=j.ending.snapshot?.projectAnchor;
  const e=j.ending;
  if (choseToTeach(e)) return "你将过门时最吃力的一关画在纸上，连归索从哪根指头绕过都一一标清。";
  if (e.snapshot?.guardPulse && weakestGate(j)===1 && pulseInBody(e.snapshot,e.rounds[0]!))
    return "护婴处的批注写着「影已贴身，碎石却随脉跳；先按住本脉再抬脚」。";
  if (mark && weakestGate(j)===2) return mark==="mirror" ? "定标批注上描着一对反字：门内炉图上的半寸错刻，到了门背，要从另一侧找。" : "定标批注里夹着一截白根：两道渠只够先灌一端，摸到干泥再开板。";
  return [
    seamLesson(j).note,
    "护婴处的批注写着「先把散在风里的神念一缕缕接回身，再伸手去护旁人」。",
    "定标处的批注写着「主标只可信半程，回头以前，先从背面辨第二道刻痕」。",
  ][weakestGate(j)];
}

export function legacyError(s:State, kind:LegacyMove) {
  const j = s.nascentJourney, e = j.ending, l = e.legacy;
  if (!(legacySites[kind] as JourneyPlace[]).includes(j.location)) return "到案前或旧闸现场，才能亲手交付。";
  if (isAfterMove(kind)) return afterError(s,kind);
  if (isSuMove(kind)) return suError(s,kind);
  if (s.status !== "alive" || l.witnessed) return "这部行卷已经落款。";
  if (j.growth.cultivation !== 2400 || !j.pilgrimage.monument || j.works.plan === "none") return "待元婴圆满，在收念处立碑，再来案前落款。";
  if (kind.startsWith("agreeSu")) {
    if (e.snapshot || e.outcome !== "none" || !atSuWater(s)) return "她的下落须能核实，再谈两人的约书。";
    if (publicChartsOnly(s) && kind!=="agreeSuMap") return "她只托古渡药驿收公图，不再相约过门。";
    if (l.chart && l.pilot==="returned" && l.pact==="none") {
      const stay=publicChartsOnly(s)||l.chart.handoff!=="ready";
      if (kind==="agreeSuMap") return stay ? "" : "此岸已有人独掌，她准备出门测潮。";
      return stay ? "这班渡工还要她带。她已决定留守归航台。" : "";
    }
    if (l.pilot !== "returned" || l.pact !== "none") return "要先见她独自归航，再在案前定约；已有的约书只写一次。";
    return kind === "agreeSuTogether" && !["married","renewed"].includes(s.nascentSoul.ceremony) ? "她想留在这边领航。两人尚未立共同过门的道侣之约。" : "";
  }
  if (kind === "leaveChronicle") {
    if (e.outcome !== "none" || e.snapshot) return "此生已经叩门，须走完这段道途。";
    const proof = proofGate(s);
    if (proof.next) return "先看完门前的心象。";
    if (proof.direction && proof.direction !== 'stay') return "已辨明门前所愿，请从旧闸入门。";
    return j.location === 'gate' && !proof.direction ? "请回静室案前留界落款。" : "";
  }
  if (isTeaching(kind)) return e.outcome !== "teach" ? "退还人界后，方能亲授此卷。" : l.recipient !== "none" ? "遗稿已有收卷人。" : "";
  if ((kind==="seeTeaching" || isSending(kind) || kind==="receiveSkyReply") && atSuWater(s) && afterPage(j) &&
      (l.suAfter==="watch" || l.suAfter==="missed" || l.pact==="later" && e.outcome==="ascend" && l.landed && l.gift==="none" && l.suAfter!=="moored"))
    return "约好的舟已在水上，接妥再合卷。";
  if (kind === "seeTeaching") return e.outcome !== "teach" || l.recipient === "none" ? "先在亲历的关口写下手稿，交给收卷人。" : "";
  if (e.outcome !== "ascend") return "须肉身跨过天门，才能踏上陌生江岸。";
  if (kind === "landBeyond") return l.landed ? "你已经踏上天外江岸。" : "";
  if (isSending(kind)) return !l.landed ? "先在灵界江岸落足。" : l.gift !== "none" ? "回信匣已经启航。" : !provenGift(j,arts[kind]) ? "这门本领还缺能带过天门的亲证。" : "";
  return l.gift === "none" ? "回信匣还空着，须留下亲历的物证。" : "";
}

const copy = {
  agreeSuTogether:["应她之约 · 一同过门","苏婉宁把自己校过的两幅归图分开：“我愿同去，也能自己回来。你若愿意，咱们各收一幅。”"],
  agreeSuLater:["与她约好先后渡","她翻开下一班的轮值簿：“你先去。等我交了班，就按图出发。头一个能靠岸的渡头，给我留个记号。”"],
  agreeSuMap:["请她留图，约下收信处","她在图角写下古渡药驿的地址：“你寄到这里。我再描一份，给新上舟的渡工。”"],
  leaveChronicle:["留界立传 · 在行卷落款","正式定下这一生的去向。立传以后仍可巡游旧地，天门不再为此生另开。"],
  teachDisciple:["写下补法，亲授守关弟子","把你的失手与补法留给一个人，由他在下一次过关时护持同门。"],
  teachEstate:["把批注交给晴川药庄","把手稿缝入行药袋，交给亲自过水的采药人。"],
  teachArchive:["让藏院公开这页手稿","把原卷交给抄书人，后来的修士都能按原样查阅。"],
  seeTeaching:["翻到后辈用过的一页","看多年后的收卷人如何照这行批注护住同行的人。"],
  landBeyond:["踏上天外江岸","踏出人界。灵界江岸的石碑上，刻着化神修士留下的问道偈。"],
  sendBlade:["斩开浮山航道 · 寄回舟楔","以剑为天舟开路，把留有剑痕的石楔寄回人间。"],
  sendRoot:["救出瘴潮病舟 · 寄回药囊","用药谷带回的活根脉序救人，留下曾裹住药根的一只药囊。"],
  sendStar:["接引迷途天舟 · 寄回双标","用亲证的返标从错位星路接船，寄回船上用过的一对铜标。"],
  receiveSkyReply:["随归舟信匣，回看人间开信","看当值的人怎样从信物上留下的痕迹验明来处。"],
} satisfies Record<Exclude<LegacyMove,keyof typeof suSites|keyof typeof afterSites>,[string,string]>;
export function legacyCopy(s:State,kind:LegacyMove):[string,string] {
  if (publicChartsOnly(s) && kind==="agreeSuMap")
    return ["把归图交给药驿","古渡药驿在图角落下公印。来往两岸的航记由值船人轮流签收。"];
  if (suPublicExchange(s)) {
    if (kind === "agreeSuMap") return ["把归图交给药驿", "轮值的渡工在古渡药驿签收航图。"];
    if (kind === "agreeSuTogether") return ["约定同潮分舟过门", "苏婉宁把两张渡签分开放好。「一人一舟，各记一道水。」"];
    if (kind === "agreeSuLater") return ["先渡，在彼岸立标", "她在轮值簿上添了一笔。「你在那头立标。我交了班再走。」"];
  }
  if (isAfterMove(kind)) return afterCopy(s,kind);
  if (isSuMove(kind)) return suCopy(s,kind);
  if (kind === "teachDisciple" && choseToTeach(s.nascentJourney.ending)) return ["写下归法，亲授守关弟子", "把门背的刻线和归索的结留给一个人，由他照此护持同门。"];
  if (isSending(kind) && projectRescued(s.nascentJourney)) {
    const joint=s.nascentJourney.ending.legacy.pact==="together" && atSuWater(s);
    const mirror=s.nascentJourney.ending.snapshot?.projectAnchor==="mirror";
    const detail=mirror ? kind==="sendStar" ? "双标能替石龛补绘一张归图。" : "留在人间的独行客，仍得请守图人领过旧闸。" :
      kind==="sendRoot" ? "囊里的活根还能给药庄空下的苗床补种。" : "药庄这一床只得空到来春。";
    return [copy[kind][0]+(joint?" · 联署寄回":""),copy[kind][1]+detail];
  }
  if (s.nascentJourney.ending.legacy.pact==="together" && atSuWater(s)) {
    if (kind==="landBeyond") return ["与她分舟登陆 · 勘定新渡","苏婉宁向回流里放下归尺，你携另一半图登岸，以两岸回声定下第一处渡头。"];
    if (isSending(kind)) return [copy[kind][0]+" · 联署寄回","她掌天外回潮，你亲办这件事。把航记和实物一同送回药乡。"];
    if (kind==="receiveSkyReply") return ["在人界拆开双署信匣","查验异界的物证，再看当年收过她航图的渡工怎样识出这封来信。"];
  }
  if (s.nascentJourney.ending.legacy.chart && kind==="agreeSuMap") return ["应她的留界之约 · 古渡收信","她翻到轮值簿末页：“船上的名字添了又换，后来的新手还是怕这道浅。我要留在归航台，把这张图教到人人都会用。你的信寄古渡药驿，我亲自来收。”"];
  if (s.nascentJourney.ending.legacy.chart && kind==="agreeSuTogether") return ["受她邀约 · 各掌一舟同渡","她把学徒独掌的轮值簿合上：“我想去量量天外的第一道回潮。你跟我一道去么？来，分你半张图。”"];
  return copy[kind];
}

const titles = {none:"",stay:"留界称尊 · 天下再无过不去的山",teach:"叩门留法 · 人间犹读此人书",ascend:"飞升传名 · 天外有人寄信来"};
export function endingReview(s:State) {
  const j = s.nascentJourney, e = j.ending, plan = j.works.plan;
  if (!e || e.outcome === "none" || plan === "none") return {title:"",body:"",records:[] as string[]};
  const w = works[plan], l = e.legacy;
  const reading=plan==="lamp" ? (firstLampEnd(j)==="near" ? "宽槽刻在最先熄灯的梨园近渠。" : "宽槽刻在最先熄灯的药庄远渠。") :
    plan==="locks" ? `样舟旧刻${lockWindow(j)}格，重船的新刻留在第${convoyWindow(j)}格。` : "碑上的归针留着从门背反拨半寸的刻度。";
  const records = [w.object + "。"+w.trace+reading+landingRecord(j)];
  const p=j.people;
  records.push(...witnessPages(s));
  const pupil = pupilAt(s), lessons = j.oldSites?.lessons;
  if (pupil) {
    const learned = lessons?.revisedAt !== undefined;
    const echo = learned && lessons?.last === pupil.form
      ? "你回去学的那一式，在天门倒影中成了「" + pupil.skill.name + "」。"
      : learned ? "你也曾回去学过这一式。" : "";
    records.push(pupil.place + " · " + pupil.text + echo);
  }
  if (p?.tide) records.push((p.tide === "knife" ? "陆迟的断剑磨成了裁信刀。" : "灯塔下，陆迟收势的足印仍刻在石墩上。") +
    (lessons?.last === p.tide ? "你在天门倒影中续完了「" + ferrySkills[p.tide].name + "」。" : "你在青嶂旧尺旁拓下了半招。"));
  if(p?.que)records.push(({together:"门侧的空药瓶，记着你和阙行舟替凡舟扛住旁闸的那一日。",opposed:"闸牙上一痕旧刀口，是你拦住阙行舟抢开旁闸时留下的。",bequest:"过闸的后来人接回了阙行舟遗案里的返流绳。"} as const)[p.que.result]);
  if(p?.plate==="copied")records.push("衡璇院归还清单留着两枚手印；闸房还存着未删去误数的全尺。");
  if(p?.skiff==="returned")records.push("澄渊的副舟已还给岸班。那次先行的第一班船，载的是两岸凡人。");
  if(p?.challenge==="won")records.push("留界后在青嶂接过后辈一战。他落剑时护住的那盏灯，如今挂在关前。");
  if (e.rounds.length === 3) {
    const witness = promisedAid(j);
    if(witness && e.rounds[witness.round]?.aidMonth!==undefined)records.push(witness.reply);
    const labels:Record<string,string>={splitSeam:"沿裂隙开门",splitBrace:"撑稳门沿",splitRush:"硬推裂界",guardRecall:"收念护婴",guardDraught:"借药护婴",guardPress:"顶住罡风",anchorReverse:"按背刻定标",anchorWait:"候双标应答",anchorGlare:"追主标亮影"};
    const names=["裂界","护婴","定标"];
    if(e.rounds[2]?.lifeAid) records.push("定标时无人接应。你折寿百年，以腕上一线血光钉住真岸。门石的裂缝里还留着一道红痕。");
    e.rounds.forEach((r,sky)=>{if(r.skyAid)records.push(names[sky]+"将失的那一瞬，旧日留在界外的分神替你走回了原路。")});
    if(j.skyFinds?.includes("lastStep")&&e.outcome==="ascend")records.push("青衣人在灵界留下半幅图。循墨痕可往"+(e.snapshot?.main==="blade"?"洗剑池赴约。":e.snapshot?.main==="spring"?"万木原问春。":"空明谷听第九声。"));
    const saved=e.rounds.findIndex(r=>r.relicAid);
    if(saved>=0)records.push(names[saved]+"一关，本命器上的旧纹接住了你。余温散尽，器身还留着一道细痕。");
    const guided = e.rounds.findIndex(r => r.pilotAid);
    if (guided >= 0) records.push("背水道的渡簿换了几代笔迹。末页写着：「" + names[guided] + "一关，接师父一程。」");
    const scores=e.rounds.map(r=>r.score), mean=scores.reduce((a,b)=>a+b,0)/3;
    records.push(e.rounds.map((r,i)=>{
      if (i===1 && e.snapshot?.guardPulse && isGuardChoice(r.choice))
        return "护婴 · "+guardLabels[r.choice]+"，"+guardReceipt(r)+"此关 "+r.score.toFixed(1)+" 分";
      const tidal=i===2 && !!e.snapshot?.tideWindow;
      const mark=i===2 && e.snapshot?.projectAnchor;
      const action=i===0 && e.snapshot?.breach && splitChoice(r.choice) ? splitLabel(e.snapshot,r.choice) : mark && r.choice==="anchorGlare" ? projectGlareLabel : mark && (r.choice==="anchorReverse" || r.choice==="anchorWait") ? anchorAction(mark,r.choice==="anchorReverse") : tidal && (r.choice==="anchorReverse" || r.choice==="anchorWait") ? skyBeatLabel(s,r.choice==="anchorReverse") : r.choice==="guardDraught" && !e.snapshot?.medicine ? "放缓吐息稳婴" : labels[r.choice];
      const response=i===0 && hasSeamMark(e) ? "，双手在旧岸留印" : i===2 && r.operation===50 && hasSeamMark(e) && !spentGuardAnchor(e) ? "，循裂界掌印接回真岸" : i===0 && e.snapshot?.breach && r.operation===75 && e.snapshot.breach.tool==="flow" && r.choice!=="splitBrace" ? "，转瓶兜住回浪" : mark && projectRescued(j) ? "，"+rescueDetails(mark).label : tidal && usedWharfGear(r,e.snapshot!.tideWindow!) ? (j.fullWorks.wharfGear==="tube" ? "，拿护渡工时的竹筒接回旧岸" : "，拿护渡工时的长索接回旧岸") : r.operation===50 ? "，失手后救回" : r.operation===0 ? "，舍去失标处" : "";
      return `${names[i]} · ${action}${response}，${r.score.toFixed(1)}分`;
    }).join("；")+"。");
    const low=scores.map((n,i)=>n<55 ? names[i] : "").filter(Boolean);
    records.push(`三关均分 ${mean.toFixed(1)}。各关至少55分，均分至少70分。`+
      ((e.snapshot?.tideWindow || e.snapshot?.projectAnchor) && e.rounds[2]?.operation===0 ? "末关舍去真岸，本体退还人间。" : low.length ? low.join("、")+"未守住单关底线。" : mean<70 ? "各关均保住底线，三关合力仍未达到开门所需。" : "三关合力足够肉身渡过。"));
  }
  if (e.outcome === "teach" && l.recipient !== "none") records.push("受卷人是"+teachingRecipients[l.recipient].name+"。"+failedLesson(j));
  if (e.outcome === "ascend" && l.gift !== "none") records.push(skyGifts[l.gift].name+"。"+skyGifts[l.gift].proof);
  if (l.chart && l.pact==="none" && e.snapshot) records.push(suPublicExchange(s) ? "你自行叩门。回舟信签上盖着古渡药驿的公印。" : "你自行叩门，回舟信签留的是共勘旧驿时两人抄下的古渡药驿。");
  const proof = proofGate(s);
  const promised = proof.reason && reflectionMoments[proof.reason.fact];
  if (promised && proof.reason) records.push(`卷末是你在「${chronicleFacts[proof.reason.fact][0]}」那一页应下的话。「${promised.keep}。」`);
  if (l.companion === "waiting" && proof.byIntent && (proof.direction === "stay" || choseToTeach(e))) {
    records.push("苏婉宁在案纸边上添了一行：「我照自己的潮期去量。哪日看清了归向，先给你寄图。」");
  } else if (l.companion === "followed" && l.suAfter === "moored") {
    records.push("苏婉宁把最后一班船交给学徒。她的测舟从候舟石背面的水道靠岸。");
  } else if (l.companion !== "none") records.push(l.companion==="joined" && s.social.gender==="male" && companionIntimacy(s)==="spouse"?companionPages.joined.replace("「收了","「夫君，收了"):companionPages[l.companion]);
  let body = "";
  if (l.witnessed) {
    if (e.outcome === "stay") body = w.stay;
    if (e.outcome === "teach" && l.recipient !== "none") {
      const use = ["照着批注，"+seamLesson(j).line,"照着批注，接卷人先把外放的神念收回眉心，再稳住师弟的婴影。两道身影合在岸上，才敢松开相牵的手。","照着批注，接卷人先遮主灯，半尺外的假岸顿时消失。师弟抓住递来的绳索，两人只认背刻暗标，踩上实地。"][weakestGate(j)];
      const heir = teachingRecipients[l.recipient];
      const mark=e.snapshot?.projectAnchor;
      const recoil=e.snapshot?.guardPulse && weakestGate(j)===1 && pulseInBody(e.snapshot,e.rounds[0]!);
      const lesson=recoil ? "接卷人看到师弟的婴影正贴着肩，鞋底碎石却一下一下跳起来。他替师弟按住本脉，等石粉落定，两人才敢挪步。" : mark && weakestGate(j)===2 ? (mark==="mirror" ? "接卷人拿掌心的反字去对门石，翻到图背才看见能下脚的半寸。师弟沿他压住的暗星一步步走回来。" : "雾下有两道水痕。接卷人摸到一边的白根，先把水引进干泥。师弟脚下的石头露出来，两人才一前一后上岸。") : use;
      body = heir.scene+lesson+heir.close;
    }
    if (e.outcome === "ascend" && l.gift !== "none") {
      const inspect = {blade:"用细针沿石楔深浅两重剑痕划过，在印有船底泥沙的一侧摸到一排凿下的水深",root:"解开药囊的活结，挨个数完囊中的木珠，又捻了捻根须上仍凝着的青瘴",star:"把两枚铜标一正一反扣在一起。遮住亮面以后，暗星仍在信纸上投出一道回舟的细影"}[l.gift];
      body = "开匣人"+inspect+"。认出封匣的手印，便从"+w.object+"上取下一张新拓。";
    }
  }
  const memory=suMemory(j);
  if (memory && l.witnessed && l.companion!=="oldLetter") {
    records.push(memory);
    if (e.outcome==="ascend" && l.gift!=="none") {
      if (l.companion==="ownChart") body+="古渡药驿按初勘时抄下的地址转收航记。值船亭将消息贴在她亲验的水线旁，远行者来这里查两界的潮。";
      if (l.companion==="mapsAtHome") body+="古渡药驿把信匣送到归航台。苏婉宁展开新印的《人间归程图》，对看自己独航时量过的那段水。";
      if (l.companion==="joined") body+="药乡收到的双署航记盖着「回声津」新印。";
    }
    if (e.outcome==="teach") body+=choseToTeach(e)
      ? "她沿旧驿亲航的水线重新校过归索的泊点，把你带回的门背图与自己的归程图合订成册。"
      : "她用旧驿亲航的水线重新校出坠回的泊点，将焦边批注与自己的归程图合订成校本。";
    if (e.outcome==="stay" && l.suAfter!=="moored") body+=suPublicExchange(s)
      ? "苏婉宁把亲航那页交给古渡学徒掌印。明春复测，领船的是她亲手教出来的弟子。"
      : "苏婉宁把亲航那页交给古渡学徒掌印，最险一段仍留着空白：“明春，陪我再去量一趟？”";
  }
  if (l.chart && l.pilot!=="returned" && l.witnessed && atSuWater(s) && e.outcome==="ascend") {
    const fragment=l.chart.station==="copied" ? "当年在横梁下抄出的逆尺" : l.chart.station==="salvaged" ? "两位阵师还魂时留下的阵纹" : "旧驿尚未合拢的两扇水门";
    body+="古渡药驿把天外的信送到学舍。苏婉宁把"+fragment+"刻进学舍的第一张教图。";
  }
  const window=e.snapshot?.tideWindow, last=e.rounds[2];
  if (window && last && l.witnessed) {
    if (e.outcome==="teach" && last.operation===0) body+="卷里还夹着当年的双岸水签，水渍正压在你失手的那一刻。";
    if (e.outcome==="ascend" && j.pilgrimage.second) {
      const rescued=usedWharfGear(last,window);
      if (rescued) body+=j.fullWorks.wharfGear==="tube" ? "开信人认得岸边的空筒架。那根救渡工的竹筒如今嵌在门石里，两界的水还从筒口一滴滴落下来。" : "渡工抬头看见天门下绷着旧长索。索盘已经空了，隔界送来的信匣正系在索尾。";
      else if (j.fullWorks.landing==="lostSkiff") body+="侧汊还缺那条小艇，正班客舟绕进来接了信。";
      else body="那条侧渡小艇又绕进了外汊，这一次接回的是天外的信匣。"+body;
    }
  }
  if (e.outcome === "ascend" && l.witnessed && l.gift !== "none") body += skyLetterReply(s);
  if (l.suAfter==="moored" && l.pact!=="later") {
    const closing=afterReading(s);
    if (l.witnessed && e.outcome!=="stay") body+=" "+closing;
    else records.push(closing);
  }
  return {title:titles[e.outcome],body:body+projectAfterword(j),records};
}
export function legacyView(s:State) {
  const j=s.nascentJourney, e=j.ending, l=e.legacy, plan=j.works.plan;
  if (j.growth.cultivation !== 2400 || !j.pilgrimage.monument || plan === "none")
    return {description:"",moves:[] as LegacyMove[],title:"",review:[] as string[]};
  const moves=(Object.keys(legacySites) as LegacyMove[]).filter(k => !legacyError(s,k));
  const review=endingReview(s);
  let description="";
  if (e.outcome === "teach") description = l.recipient === "none" ? "天门在身后合拢。"+failedLesson(j)+(choseToTeach(e) ? "这张归索图，你想交给谁？" : "你想把补法教给谁？") : "收卷人带走了手稿。";
  if (e.outcome === "ascend") description = !l.landed ? "门外是一条陌生的江。回头还有一线人间灯火，江对岸尚无人为这处渡头取名。" :
    l.gift === "none" ? "石阶下的回舟正待开航。趁缆绳还没解，挑一件信物托船捎回人间。" : "江上的回舟已经走远。人界的信匣里，压着一件"+skyGifts[l.gift].name+"。";
  if (e.outcome==="ascend" && l.pact==="together" && atSuWater(s)) description=!l.landed
    ? "两艘测舟一前一后越过界隙。苏婉宁已经绕到对岸，把一端测绳抛给你。天外江岸空着第一块渡牌，正等你们分头勘定。"
    : l.gift==="none" ? "她为新渡题下「回声津」，认出天外第一道回潮。你们各收半张归图。回舟正待开航，你办成的事和她新测的水线都能随船寄回。"
    : "苏婉宁掌过回潮的信舟已抵人间。带回来的"+skyGifts[l.gift].name+"和双署航记，正等古渡药驿拆封。";
  if (l.witnessed) description=review.body;
  if (afterPage(j) && !l.witnessed && l.suAfter && l.gift==="none") description=afterReading(s);
  return {description,moves,title:review.title,review:review.records};
}
export function resolveLegacy(s:State, kind:LegacyMove) {
  const j=s.nascentJourney, e=j.ending, l=e.legacy;
  if (isAfterMove(kind)) return resolveAfter(s,kind);
  if (isSuMove(kind)) return resolveSu(s,kind);
  if (j.works.plan === "none") throw new Error("缺少本人生的人界工程");
  if (kind === "agreeSuTogether" || kind === "agreeSuLater" || kind === "agreeSuMap") {
    l.pact=kind==="agreeSuTogether" ? "together" : kind==="agreeSuLater" ? "later" : "map";
    if (suPublicExchange(s)) return legacyCopy(s,kind)[1];
    return legacyCopy(s,kind)[1]+"两人在案纸上分别落了款。";
  }
  if (isTeaching(kind)) {
    l.recipient=recipients[kind];
    if (kind === "teachArchive") return "抄书人接过原卷，拿镇纸压平折角。你将批注挪到页边，给后来借卷的人留出一行空白。";
    if (kind === "teachEstate") return "你把手稿缝进行药袋的夹层。采药人背起药篓，伸手摸了摸那道新缝的线。";
    return "你把手稿递给守关弟子，点了点纸上新添的那一笔。「合上书，咱们再走一遍。」";
  }
  if (kind === "landBeyond") {
    l.landed=true;
    const beyond = j.skyRoad?.includes("lastStep") ? "又是那缕青木香。巨树下的道人向你招手。「人界来的道友，可愿上山一听化神之法？」" : "";
    if(l.pact==="together" && atSuWater(s)) return beyond+"你将半图按在岸石，苏婉宁独驾小舟从第一股逆潮量回来。她拿归尺在石上轻轻一叩。「听，隔着这么宽的江，还能听见你那头应一声。」她提笔题下「回声津」三字。两张半图一拼，回潮的水线正好接上。";
    return beyond+"脚底踩到潮湿的砂石，头顶是认不出的星群。你把自己的名字写在江岸空白的渡簿上。";}
  if (isSending(kind)) {
    l.gift=arts[kind];
    const mail=l.pact==="together" && atSuWater(s) ? "她把刚校过的回潮画在封纸上，你们分别署名，她转舵把信匣送入通往药乡的那股水。" : "";
    return skyGifts[l.gift].act+mail;
  }
  if (kind === "leaveChronicle") e.outcome="stay";
  l.witnessed=true;
  l.sealedAt=s.month;
  l.companion=companionPage(s);
  const review=endingReview(s);
  if (kind !== "leaveChronicle") {s.status="complete";s.result=review.title+"。"+review.body;}
  return review.title+"。"+review.body;
}
