import {exposedLine} from "./field-turn";
import { starBeat } from "../field-signs/master-beats";
import { rawEnemy } from "../combat";
import { activeCombatScale, combatText, tacticalEffects as effects } from "../combat";
import { snowTell } from "./snow-encounter";
import type { State } from "../world";
import { moves, type Move } from "../expedition/content";
import { challenges, isGuestBout, type GuestBout } from "./content";
import { frontierContact, frontierTell } from "./frontier-current";
import { guestSkill, expectedMove, fadedWellMarks, tacticalCue } from "./tactics";
import type { BattleId } from "./state";
import { pactManualEffect } from "../secret-pact/values";
import { wellOpening, wellOpeningWindow } from "./well-entry";
// Match the same turn/pattern as combat. Descriptions never select a move or consume RNG.
const cues: Record<Exclude<BattleId, GuestBout>, Record<Move, string>> = {
  moon:{discern:"水上水下两条白影，只有一道影子压弯了莲茎。",strike:"灵虺换气，颈下的月纹露出了水面。",guard:"虺尾扫过灯影，石阶底下一阵轰鸣。"},
  sluice:{discern:"鼍将沉锚，两股水倒着旋，只有一边带着铁链响。",strike:"锚尖咬进闸底，绷紧的链扣翻出水面。",guard:"铁链骤松，鼍将抡锚卷起一堵水墙。"},
  pactRival: {guard:"贺崇沉肩逼近，剑锋正压向护体灵光。",discern:"他右腕微颤，剑影分开，真正的落点藏在左侧。",strike:"贺崇收剑换气，右腕旧伤令剑势停了一息。"},
  application: {guard:"墙上两道水纹一前一后压下来，腕间的气息随第一道一沉。",discern:"壁上亮起一轮阵光，井水里的倒影却向另一侧偏去。",strike:"交错的乱流分开了一瞬，露出一道没被水遮住的刻缝。"},
  salamander: {guard:"玄鳞螈朝石隙缩头，尾根却压进淤泥。你面前的水鼓了起来。",discern:"水下尾影摆动，冲势正在变向。",strike:"水面落下，玄鳞螈的后足离了泥，侧腹擦着石隙向后滑。"},
  deer: {guard:"霜角发亮，鹿蹄向你压来。",discern:"蹄声停了一息，雪纹指向另一侧。",strike:"冲势已尽，采髓点露出空隙。"},
  steady: {guard:"逆流压向经脉，呼吸渐急。",discern:"两股灵流交错，去向藏在明暗之间。",strike:"滞涩松动，经脉间露出空隙。"},
  culmination: {
    guard: "三股风贴阶而下，枯叶压在脚边。腕脉跟着一沉。",
    discern: "两股风在石阶上交叉。脚边的叶子翻了面，石缝里的草尖却还指向下坡。",
    strike: "逆风并入正流，枯叶在风口停了一瞬。你蓄住的那口气正好送出去。",
  },
  well: {
    guard: "石偶双臂合拢，石梁般的重击正面压来。",
    strike: "石偶收回双臂，胸前阵核短暂露出。",
    discern: "石偶身上的三道阵纹轮流亮起，落点尚未定下。",
  },
  exit: {
    guard: "执卫并步压近，长兵封住两侧退路。",
    strike: "执卫换手收兵，护住胸前的架势露出空隙。",
    discern: "前排执卫只作虚刺，后排的脚步正在换位。",
  },
  estate: {
    guard: "水渠两侧阵石同时抬起，灵流迎面挤来。",
    strike: "阵石回落，连接渠口的阵枢露出水面。",
    discern: "三条水渠的灵光交替闪动，回流藏在其中。",
  },
  snow: {
    guard: "山门残阵卷起整片积雪，正向你压下。",
    strike: "积雪散开，门轴下的阵枢短暂显露。",
    discern: "雪雾遮住门影，地面阵纹却先后亮了两次。",
  },
  frontier: {
    guard: "踏罡彪后爪蹬壁，几条虎尾齐甩，乱流当头压来。",
    strike: "踏罡彪回身收爪，颈下空门大开。",
    discern: "岩壁回声交错，虎爪下的阵纹先于风刃亮起。",
  },
  rescue: {
    guard: "内层禁制向外鼓起，一整圈乱流迎面压来。",
    strike: "乱流回缩，牵住石室的支点短暂显露。",
    discern: "两股回流先后穿过石室，远处的灯讯藏在间隙中。",
  },
  rank1: {
    guard: "罗砺沉肩提刀，厚重刀势迎面压下。",
    strike: "罗砺收刀转腕，刀背尚未护回身前。",
    discern: "罗砺刀尖虚晃，脚步却向另一侧移去。",
  },
  rank2: {
    guard: "周雁回身子向后让了半尺，后脚却钉着砖缝，剑穗还在往前荡。",
    strike: "周雁回收剑退步。后脚跟抬了起来，两块青砖之间空出半步。",
    discern: "周雁回留下半道剑影，真正的剑尖隐在袖后。",
  },
  rank3: {
    guard: "孟照野落下阵石，三面石影向中央合拢。",
    strike: "孟照野抬手移石，阵盘一角暂时失了遮护。",
    discern: "孟照野指间两点灵光交错，脚下阵纹有明有暗。",
  },
  rank4: {
    guard: "江问荷长息不断，掌势一层接一层推近。",
    strike: "江问荷吐尽一口长息，双掌回收，正要换气。",
    discern: "江问荷掌影忽快忽慢，呼吸的节拍却未改变。",
  },
  rank5: {
    guard: "邱星罗踏定阵步，四方灵流同时向你收紧。",
    strike: "邱星罗移盘换位，前后两道阵势之间露出窄隙。",
    discern: "邱星罗拨转阵盘，明处的阵纹熄灭，脚下另有微光游走。",
  },
};
import { interruption } from "../turning-point/encounter";
export function foundationBattleCue(s: State) {
  return [battleTell(s), exposedLine(s)?.warning].filter(Boolean).join(" ");
}
function battleTell(s: State) {
  const d = s.foundationJourney.duel;
  if (!d) return "";
  const stopped = interruption(d);
  if (stopped) return stopped;
  if (isGuestBout(d.id)) return guestSkill(d)?.sign ?? challenges[d.id].purpose;
  if (d.id === "frontier") return frontierTell(s) ?? cues.frontier[expectedMove(s)];
  if (wellOpeningWindow(s)) return wellOpening.cue;
  if (fadedWellMarks(s, "discern")) return "三道阵纹都暗了。" + cues.well[expectedMove(s)];
  if (d.ruleset === 2 && d.id === "deer") return snowTell(s);
  if (d.id === "rank5" && d.ruleset === 2 && d.combatScale && rawEnemy(d) <= challenges.rank5.hp / 2) {
    const beat = starBeat(d.turn,d.effect,true);
    return "翻盘 · " + beat.title + "。"+beat.tell;
  }
  const move = expectedMove(s);
  if (d.ruleset === 2 && d.id === "rank3" && d.effect === "discern" && move !== "discern")
    return "方才的亮纹移到了空石上。" + cues.rank3[move];
  const phase = d.ruleset === 2 && d.id === "culmination"
    ? ({guard:"第一重：",discern:"第二重：",strike:"最后一重："} as const)[move] : "";
  if (d.choice === "saveYe" || d.choice === "splitFlow") return "叶照已钉好退路。" + cues[d.id][move];
  return phase + cues[d.id][move];
}

const missedCues: Partial<Record<BattleId, Record<Move, string>>> = {
  sluice: {
    discern: "你盯着明处的旋涡，铁链却从另一股水底扫上了岸。",
    strike: "链扣刚沉回水里，鼍将便拔起铁锚，浪头撞上了你的胸口。",
    guard: "铁链一松，锚头已越过水墙，砸在你脚边。",
  },
  well: {
    guard: "石偶双臂尚未分开，正面那一下已把你脚下的水压出了两条白线。",
    discern: "亮在高处的阵纹一闪便灭，贴着水的那一道却把力送到了你脚边。",
    strike: "胸前的阵核只露了一息，石偶收回的双臂又挡在它前面。",
  },
  application: {
    guard: "第一道水纹刚退，第二道便推着没收住的灵息往腕脉里压。",
    discern: "壁上那轮阵光亮得扎眼，倒影偏去的地方才涌上了真流。",
    strike: "你还没送出那口气，两股乱流已经合回去，刚露的刻缝重新没进水下。",
  },
  exit: {
    guard: "两侧长兵一齐压近，执卫并步时留下的退路已经合死。",
    discern: "前排虚刺停在半空，身后换位的执卫却从另一侧递出了长兵。",
    strike: "他换手那一下露出的空隙已经过去，兵刃又横回胸前。",
  },
  estate: {
    guard: "两侧水渠一齐抬高，阵石还没落下，迎面的灵流已经把脚边的软泥推翻。",
    discern: "亮处的两道水渠只动了浅水，最暗那股回流却越过渠沿打来。",
    strike: "阵石回落时露出的渠口已被水盖住，枢石重新沉进两股水之间。",
  },
  snow: {
    guard: "雪脊翻下来的那一片先压住了脚，随后才撞上护体灵光。",
    discern: "门影还在雪中晃，早先亮起那道阵纹却已从靴边掀起第二重雪。",
    strike: "门轴只露出一息，新卷起的雪已经把那道空隙填平。",
  },
  frontier: {
    guard: "虎爪还扣着岩壁。长啸声沿两壁传来，碎石从你脚下弹起。",
    discern: "尾影留在正面，先亮起来的脚下阵纹却已把乱流送过岩壁。",
    strike: "虎爪重新扣住岩壁，踏罡彪拧身再扑，落脚处又窄了一截。",
  },
  rescue: {
    guard: "外层禁制鼓起时，外桩上的白布结先沉了下去，回流紧接着撞上桩脚。",
    discern: "第一股回水盖住了灯口。真正的回讯在后一道，白布结已经被卷得翻了面。",
    strike: "回流短暂退开时露出的支点重新没了进去，隔阵的灯火也跟着一暗。",
  },
};

export function foundationExchangeContact(s: State, move: Move, correct: boolean, incoming: number) {
  const d = s.foundationJourney.duel;
  if (!d) return "";
  if (d.ruleset === 2 && d.effect === move) {
    if (d.id === 'estate') return '你把灵息又送进原来那道渠，水却沿旧槽折回来，推了你一个趔趄。';
    if (d.id === 'steady' || d.id === 'culmination') return '你照原来的走向再送一股灵息，前一股尚挤在经脉里，两股撞在同一处。';
  }
  if (d.id === "frontier") {
    const reading = frontierContact(s, move);
    if (reading) return reading;
  }
  if (correct && d.id === "sluice") {
    if (move === "discern") return "你循着链响避开暗涡，锚尖咬住了闸底。";
    if (move === "strike") return "你一击打偏链扣，鼍将抽锚时踉跄了半步。";
    return "你顺势卸开锚头，水墙从两侧泻入闸中。";
  }
  if (correct) return "";
  if (d.ruleset === 2 && d.id === "rescue" && d.effect === "guard" && move === "discern")
    return incoming > 0 ? "回水打湿了衣襟，绳头却传来清楚的两下轻颤。" : "";
  if (wellOpeningWindow(s)) return "井口敲过两声，石偶抬臂时，第三道刻缝已经被水遮住。";
  return incoming > 0 ? missedCues[d.id]?.[expectedMove(s)] ?? "" : "";
}

/** Optional explanation, separate from the observable enemy tell. */
export function foundationBattleHint(s: State) {
  const d = s.foundationJourney.duel;
  if (!d) return "";
  const firstUse = d.id === "application" && s.spirit.manual === "learned"
    ? d.effect === "guard" ? "这时辨影，可用分念诀分开逆流。"
      : d.turn === 0 ? "先守势，再辨影，便能用上分念诀。" : ""
    : "";
  const pactUse = d.ruleset === 2 && s.secretPact.manual
    ? d.effect === "guard" ? "接「凝神辨影」，可使出照玄护脉法。"
      : d.turn === 0 ? "照玄护脉法可在「守势化劲」后接「凝神辨影」用出。" : ""
    : "";
  const teaching = d.id === "well" || d.id === "rank1";
  const unit = activeCombatScale(s);
  return tacticalCue(s) + firstUse + pactUse + (d.ruleset === 2 && d.id === "culmination"
    ? `同招连用会被灵流截住，伤害 −${6 * unit}、承伤 +${3 * unit}。` : "") + (teaching
    ? `初试提示：${moves[expectedMove(s)]}可顺势应对；也可比一比伤害与消耗。` : "");
}

// Prospective effects are visible before committing a move; no extra settlement or prediction.
export function foundationMoveSetup(s: State, move: Move): string {
  const d = s.foundationJourney.duel;
  if (!d) return "";
  const unit = activeCombatScale(s);
  const hints: string[] = [];
  const faded = fadedWellMarks(s, move);
  if (faded) hints.push(combatText(faded.note, unit));
  if (challenges[d.id].array) {
    if (move === "guard") hints.push(`蓄势：下合反击伤害 +${effects.array.counter * unit}`);
    if (move === "discern") hints.push(`探阵：下合伤害 +${effects.array.exposedDamage * unit}、承伤 −${effects.array.exposedProtection * unit}`);
  }
  if (d.ruleset === 2) {
    if (move === "strike" && wellOpeningWindow(s))
      hints.push(`循测得的刻缝抢攻：伤害 +${wellOpening.damage * unit}、承伤 −${wellOpening.protection * unit}`);
    if (s.secretPact.manual && move === "guard")
      hints.push("下合接凝神辨影可使出照玄护脉法");
    if (s.secretPact.manual && move === "discern" && d.effect === "guard")
      hints.push("照玄护脉法：" + pactManualEffect(s));
    if (s.journey.main === "blade" && (move === "guard" || move === "discern"))
      hints.push(`剑经循隙：下合反击另增伤 ${2 * unit}、减伤 ${5 * unit}`);
    if (s.journey.main === "spring" && move === "guard" && d.effect !== "guard")
      hints.push(`长春固护：转入守势另减伤 ${4 * unit}，无草也生效`);
    if (d.id === "exit" && move === "discern")
      hints.push(`下合反击另增伤 ${12 * unit}、减伤 ${4 * unit}`);
    if (d.id === "frontier" && move === "discern")
      hints.push(`下合反击另增伤 ${8 * unit}`);
    if (d.id === "rescue" && move === "guard")
      hints.push(`下合辨影另增伤 ${12 * unit}、减伤 ${4 * unit}`);
    if (d.id === "snow" && move === "guard") hints.push(`下合反击另增伤 ${6 * unit}`);
    if (d.id === "rank2" && move === "discern") hints.push(`下合反击伤害 +${8 * unit}`);
    if (s.foundationJourney.condensation)
      hints.push(`下合换招可贯流：伤害 +${5 * unit}、承伤 −${2 * unit}`);
  }
  return hints.join("；");
}
