import {nextSky,secretAt} from "./sky-road";
import { isLessonMove,lessonOptions } from "./field-lessons";
import { peopleActions, queRemaining, peopleCopy, isPeopleMove } from "./old-acquaintances";
import { afterSites, type AfterMove } from "./su-afterword";
import { isOldMove, oldCopy, oldUseMoves } from "./old-site-uses";
import { isRidgeMove, ridgeField, ridgeMoves, ridgeSurveyCopy } from "./ridge-survey";
import { suSites, type SuMove } from "./su-return";
import { legacyCopy, legacyError, isLegacyMove } from "./ending-legacy";
import { pendingSiege } from "./ending-state";
import { bridgePatterns, isForgePattern, bridgePatternCopy } from "./forge-tempering";
import { watchTerm, watchCost, watchLabel, watchNotice, mayEndow, gateChances, isWitnessMove } from "./gate-witness";
import { gateMoves, gateActionCopy, isGateMove } from "./gate";
import { gateFieldDescription, gateGoal, gateRoad } from "./gate-ui";
import { wharfMove } from "./lock-convoy";
import { fullWorksGoal, fullWorksOptions, lampWorksTravelCopy } from "./fullworks-view";
import { pilgrimageView, pilgrimageCopy, unityTravelCopy } from "./pilgrimage";
import { worksActions, worksGoal } from "./works-view";
import { furnaceOutcome, furnaceReading } from "./furnace";
import type { State } from "../world";
import { passageRumor } from "./war/omens";
import { nascentTravelDestination, nascentJourneyQuote, type NascentJourneyMove } from "./rules";
import { foundFurnace, type JourneyPlace, type NascentJourney } from "./state";

import { nascentEvidenceCount } from "./growth";
import { valleyArt, valleyArts, isValleyArt } from "./valley-mastery";
import { valleyTool } from "./voyage-equipment";
import { voyageActionCopy, voyageCopy, voyageDescription, voyageMoves } from "./voyage-view";

const titles: Record<JourneyPlace, string> = {
  swordyard:"青岳宗 · 旧剑院", estate:"药庄 · 山泉梯田", gate:"旧界闸 · 天门石台", valley: "断潮山 · 无春药谷", steles: "旧界闸 · 无字碑林", trialBank: "试航接舟岸",
  home: "古渡静室", ferry: "古渡归舟", orchard: "药乡旧梨园", furnace: "云外铸天炉", pass: "青嶂雪岭",
};
const details: Partial<Record<NascentJourneyMove, [string, string]>> = {
  ...voyageCopy,
  enterStar:["循返识绳下墟","三重星潮中仍有古人的观测盘。带着炉纹完成回收，也能将熔纹带回本体。留标换眼，自己决定是否探侧天；返标熄灭或气势耗尽会伤退。"],
  sparStar:["叩醒守桥云鹤","本体可与云鹤试招，一合可辅以一条神念副令；可在桥栏叫停。"],
  drainSteps:["定住水阶，倾瓶倒引积水","倒灌的排水筒在阶下翻滚。借流转纹吸水，渡工能沿干阶把筒带回来。"],
  freeTowline:["定住断桩，出剑解索","木楔咬住了救生索。定住人和断桩，剑锋可以贴着索身只削木楔。"],
  divideSpring:["倾瓶分泉","顺着瓶上的流转纹分水护根，还能安抚受惊的守兽。"],
  cutFruit:["隔泉出剑取熟药","一剑挑下熟药，可制一服回春散。本季这枚果子便无法留种。"],
  visitFerry: ["走到旧测杆旁", "离开静室，沿潮声步入浅滩。"],
  examineBlade: ["拔刃半寸", "试一试卡在船骨间的天外残刃。"],
  sheathBlade: ["按回残刃", "船工已收篙等候，岸灯正暗。"],
  rubNames: ["拓下启航签押", "擦去盐霜，查看末行墨迹与炉印。"],
  readLetter: ["拾起家书", "船底木匣上还有寄信人的乡址。"],
  visitOrchard: ["循信访梨园", "赴药乡核对信中那棵梨树。"],
  inspectTree: ["察看接枝旧根", "对照家书年代与老树的年轮。"],
  flyFurnace: ["飞赴云外铸天炉", "循星位穿越云层，抵达回星墟悬桥。"],
  fixFoot: ["本体楔住炉脚", "楔住桥骨，保住桥外给灵剑、灵瓶换纹的炉台。若留桥骨受火，独取余火时可熔出剑坯，桥也会塌。"],
  readVein: ["借阵探入炉背", "本体留在炉脚，神念沿古阵的返识绳察看泄火方向。"],
  turnSea: ["将炉盘转向外海", "本体转盘，神念随盘接火。撞上冷槽会震散神念。"],
  turnMountain: ["将炉盘转向山脊", "本体转盘，神念随盘接火。撞上冷槽会震散神念。"],
  steadyMind: ["倚炉调息收念", "守住返识绳，调稳震散的神念。"],
  claimBlade: ["争取余火淬刃", "独得斩纹；未固定的炉脚会崩落，回程多一月。"],
  shareFlame: ["与阙行舟分炉", "一人照看一道余火，换得分流手法。"],
  traceRune: ["让锋拓下熔纹", "保留炉刃，潜读底层纹路，取得引锋符拓。"],
  recall: ["循绳收回神念", "将所得完整带回本体，首次实证参悟180。"],
  returnFerry: ["折返古渡", "可先退回古渡，保留已经读出的纹理与实证。"],
  returnHome: ["回古渡静室", "安顿、闭关或整备。若要回听松山，可在静室左上切换行旅，选「外海归路」循归山海路返山。"],
  advanceMiddle: ["合念突破中期", "以599修为重现自己亲证的本领，同时照住两点。"],
  visitPass: ["赴青嶂山口", "分念镇住山腹的地脉，本体应对雪罡。"],
  shelterCart: ["分念入地 · 镇住脉眼", "山脊还在下沉。神念穿过冻土，本体留在迎风处。"],
  partWind: ["本体破开雪罡", "脉眼已定，趁山脉吐息的一瞬破罡。"],
  continueTravel: ["续行余程", "沿原路线继续前往目的地。"],
};

export function ferryDispatch(j: NascentJourney) {
  const boat = j.boat;
  if (!boat.landed) return "船工捎来半截沾盐的旧缆，说旧测杆旁搁浅了一艘长舟。";
  const traces = [];
  if (boat.inscription) traces.push("舷侧的签押拓本上，末行还写着「归者一人」。");
  if (boat.letter) traces.push(boat.tree ? "家书和梨根的拓记叠在一起，封上仍是药乡旧梨园的地址。" : "船上拾起的家书，封上写着药乡旧梨园。");
  if (boat.blade && !boat.lifted && !traces.length) traces.push("船首残刃已经按回旧痕，当时是近岸的灯先亮起来。");
  return traces.join("") || "你见过那条长舟了。旧测杆旁就是当时看船的浅滩。";
}

export function nascentJourneyGoal(s: State) {
  const j = s.nascentJourney;
  if (!j || s.nascentSoul.ability !== "done") return "以元婴神识贯通两岸。";
  if (j.travel) return `前往${titles[j.travel.to]}的行程尚余${j.travel.remaining}月。`;
  if (j.pilgrimage.monument && j.ending.outcome === "none") {
    if (j.location === "gate" && pendingSiege(j.war))
      return "三宗的旗阵封住了门阶。门前勘尺仍能试出三关的深浅。要正式叩门，先到「天门石台 · 三宗争渡」解围。";
    const place = pilgrimageView(j).description;
    const next = j.location === "home" ? "归卷书案上摆着此生的实证，可以衡量去留。" : j.location === "gate" ? "门前勘尺能试出三关的深浅。" : "回古渡静室可看去留案，也可到旧界闸观门。";
    return place + next;
  }
  const site = j.location==="home" && nextSky(j);
  if (site) return `元婴离窍，神游「${secretAt(site).name}」。循界外异象寻访灵界，参悟此境可壮大婴元。`;
  if (j.growth.cultivation >= 1800) return pilgrimageView(j).description || fullWorksGoal(j);
  if (j.gate.solved) return gateGoal(j) || worksGoal(j);
  const underway = gateGoal(j);
  if (underway) return gateFieldDescription(j) || underway;
  if (j.location === "furnace") {
    const f = j.furnace;
    if (f.recalled) return f.bridgeBroken ? "外桥已塌，刻纹台隔在云外。归渡须绕背崖。" : "炉外悬桥通向刻纹台，可带器过桥换纹，也可返回古渡。";
    if (f.outcome !== "none") return "炉底余火已尽。循返识绳把亲验的熔纹带回本体。";
    if (f.dispersed) return "盘背散念仍系着返识绳，可在炉脚调息或从悬桥撤下。";
    if(f.turned&&queRemaining(s)<=0)return "旧炉图还压在对面的石上，落灰的石凳已许久无人来坐。";
    if (f.turned) return "炉心三孔已合。阙行舟留出半边炉火，余火的去处由你决定。";
    if (f.reading) return furnaceReading(f);
    return "三层炉盘悬在断桥外。炉脚有一道返识绳，能借阵看清本体窥不到的背面。";
  }
  if (j.location === "orchard") return j.boat.tree ? "旧梨根与旧桩已有拓记。古渡的舟还在浅滩。" : "梨树接过新枝。旧根、年轮和树旁石桩仍有迹可查。";
  if (j.location === "pass") return j.pass.cleared ? "雪罡已散。可循地脉查探旧桥，或沿旧路返居。" :
    j.pass.sheltered ? "神念已定脉眼，本体面前还有一道雪罡。" : "地脉在地下翻涌，罡风却从头顶劈落。试试一心二用。";
  if (j.location === "ferry" && j.boat.lifted) return "残刃离鞘，岸灯熄灭。船工收篙候在渡头。";
  if (j.location === "valley" || j.location === "steles" || j.location === "trialBank") return voyageDescription(j);
  if (j.growth.cultivation >= 1200) return j.voyage.domain ? "定域已成。去旧界闸试开天门，听一听人界之外的风声。" : "你已能定住一小片空间。回试航接舟岸，渡工还在等候踏过水阶。";
  if (j.voyage.returned) return j.growth.cultivation >= 1199 ? "两岸潮尺与归舟俱在，静室里可以定域晋入后期。" : "分念已经归窍，两岸方位已印入识海。静室积至1199婴元，可再现定域。";
  if (j.voyage.launched) return voyageDescription(j);
  if (j.growth.cultivation >= 600) return nascentEvidenceCount(j) >= 2 ? "两处亲证已经在手。去古渡试航石埠，借阵舟将分念送入潮隙，试着合两岸为一域。" :
    "一处亲证尚难独渡逆潮。古渡上可望见断潮山的枯水线，也能循星位找到旧闸碑林。";
  if (nascentEvidenceCount(j)) {
    const proof = j.furnace.recalled ? "天炉" : j.steles.recalled ? "碑林" : "药谷";
    return j.growth.cultivation >= 599 ? `${proof}实证与599修为俱足，可在静室合念晋入中期。` : `已带回${proof}实证。回静室积蓄修为，至599可合念晋入中期。`;
  }
  if (s.outerSea.location !== "ferry") return ferryDispatch(j) + "可循旧航路回古渡。";
  if (j.furnace.outcome !== "none") return "已从云外天炉得法，神念仍须循绳收回。";
  if (foundFurnace(j)) return "回星墟上空的炉影已有方位。可从古渡飞抵云外铸天炉。";
  return ferryDispatch(j);
}

function actionsAt(j: NascentJourney): NascentJourneyMove[] {
  if (j.travel) return ["continueTravel"];
  const b = j.boat, f = j.furnace;
  switch (j.location) {
    case "swordyard":return ["returnHome"];
    case "gate": return j.gate.ridgeSkiff === "drifting" || j.gate.opened && j.gate.response === "none" ? [] : ["returnFerry"];
    case "home": return [
      "visitFerry",
      ...(j.voyage.returned && j.growth.cultivation < 1200 ? ["advanceLate" as const] : []),
      ...(nascentEvidenceCount(j) > 0 && j.growth.cultivation < 600 ? ["advanceMiddle" as const] : []),
      ...(j.growth.cultivation >= 600 ? ["visitPass" as const] : []),
    ];
    case "ferry": return [
      ...(!b.blade ? ["examineBlade" as const] : []),
      ...(b.lifted ? ["sheathBlade" as const] : []),
      ...(!b.inscription ? ["rubNames" as const] : []),
      ...(!b.letter ? ["readLetter" as const] : ["visitOrchard" as const]),
      ...(foundFurnace(j) ? ["flyFurnace" as const] : []), ...voyageMoves(j), "returnHome",
    ];
    case "estate": return ["returnFerry"];
    case "orchard": return b.tree ? ["returnFerry"] : ["inspectTree", "returnFerry"];
    case "furnace": {
      const moves: NascentJourneyMove[] = [];
      if (f.dispersed) {
        moves.push("steadyMind");
        if (!f.fixed) moves.push("fixFoot");
      }
      else if (!f.turned) {
        if (!f.fixed) moves.push("fixFoot");
        if (!f.reading) moves.push("readVein");
        moves.push("turnSea", "turnMountain");
      } else if (f.outcome === "none") moves.push("claimBlade", "shareFlame", "traceRune");
      else if (!f.recalled) moves.push("recall");
      moves.push("returnFerry"); return moves;
    }
    case "valley": case "steles": case "trialBank": return voyageMoves(j);
    case "pass": return j.pass.cleared || j.pilgrimage.pass ? [...ridgeMoves(j), "returnHome"] : j.pilgrimage.monument ? ["returnHome"] : [j.pass.sheltered ? "partWind" : "shelterCart", "returnHome"];
  }
}

function description(s: State) {
  const j = s.nascentJourney, f = j.furnace;
  if (j.travel) return `行往${titles[j.travel.to]}。已行${j.travel.total - j.travel.remaining}月，尚余${j.travel.remaining}月。`;
  if (j.pilgrimage.monument && j.ending.outcome === "none") return nascentJourneyGoal(s);
  if (j.growth.cultivation >= 1800) return pilgrimageView(j).description || fullWorksGoal(j);
  const w = j.works;
  if (j.gate.solved && !w.complete && (j.location === "ferry" || j.location === "home" ||
      w.plan === "lamp" && j.location === "orchard" || w.plan === "beacon" && j.location === "furnace" ||
      w.plan === "locks" && j.location === "trialBank")) return worksGoal(j);
  const changed = gateFieldDescription(j);
  if (changed) return changed;
  switch (j.location) {
    case "swordyard":return "风吹过旧剑院，沙上只有一双小脚印绕到持灯人的背后。";
    case "estate": case "gate": case "home": return nascentJourneyGoal(s);
    case "valley": case "steles": case "trialBank": return voyageDescription(j);
    case "ferry": return j.boat.lifted ? "浅滩上残刃离鞘半寸，两岸渡灯皆暗，船工停篙未发。" :
      "远岸灯火沿潮线展开。旧测杆下，船骨里嵌着一柄残刃，舷边结盐的木牌依稀有字。";
    case "orchard": return j.boat.tree ? "几道极窄的年轮与旧桩上的星位同年。晚风掠过青梨，园主在树下接回果筐。" :
      "坡下苔痕漫过旧桩，粗根上嫁接着新枝。" + (j.boat.letter ? "家书所问的梨还挂在枝头。" : "青梨压弯了枝头。");
    case "furnace": return f.dispersed ? "盘纹碰撞时反震冲开神念，绳仍系在炉脚。散念可以就地拢回，也可撤守。" :
      f.outcome !== "none" ? furnaceOutcome(f) :
      f.turned && queRemaining(s)<=0 ? "三层天光合在炉心。对岸石上压着半幅遗图。" : f.turned ? "三层天光合在炉心。阙行舟压着半张炉图，自己让开一侧的余火。" :
      f.reading ? furnaceReading(f) :
      f.fixed ? "炉脚已经垫平，靠帆影的铜唇比先前高了半寸。返识绳还通着盘背。" :
      "炉身歪向桥下的一线白帆，另一头抵着岩壁。盘背被遮住了，返识绳从外盘底下穿过。";
    case "pass": return j.pass.cleared ? ridgeField(j) :
      j.pass.sheltered ? "地底的神念纹丝不动，雪罡卷到了本体跟前。" : "关石沉入雪中，山脊还在下陷。神识探到地下百丈，脉眼正吞吐寒气。";
  }
}

/** Offer only the next legal leg from the same set as the local scene. */
export function retreatReturn(s: State) {
  const j = s.nascentJourney;
  if (s.realm !== 3 || s.status !== "alive" || s.nascentSoul.ability !== "done" || j.travel || j.location === "home" || j.ending.snapshot) return;
  const kind = actionsAt(j).find(k => k === "returnFerry" || k === "returnHome");
  if (!kind) return;
  const { months, error } = nascentJourneyQuote(s, kind);
  if (!error) return { kind, months };
}

export function nascentJourneyView(s: State) {
  const j = s.nascentJourney;
  const projects = j.travel ? [] : [...worksActions(s), ...fullWorksOptions(s)];
  const pilgrimage = pilgrimageView(j);
  const road = j.location === "ferry" ? gateRoad(j) : null;
  const moves = j.travel ? actionsAt(j) : [...new Set([...actionsAt(j), ...oldUseMoves(s), ...gateMoves(s), ...pilgrimage.moves, ...projects.map(a => a.kind), ...(road?.moves ?? [])])];
  const chances = gateChances(s);
  moves.unshift(...chances.map(a => a.move));
  if(mayEndow(s))moves.push("endowWatch");
  if (!j.travel) moves.push(...(Object.keys(suSites) as SuMove[]).filter(k=>!legacyError(s,k)));
  if (!j.travel && j.location==="ferry" && j.ending.outcome==="stay") moves.push(...(Object.keys(afterSites) as AfterMove[]).filter(k=>!legacyError(s,k)));
  if (!j.travel && j.location==="furnace" && !j.starRecovery?.fight) moves.push("enterStar","sparStar");
  if(!j.travel)moves.push(...peopleActions(s));
  const wharf = wharfMove(s);
  if (!j.travel && wharf) moves.push(wharf);
  const mastery = valleyArt(s);
  if (mastery) moves.unshift(mastery);
  const tool = valleyTool(s);
  if (!j.travel && tool) moves.push(tool);
  if (!j.travel && j.location === "furnace" && !j.furnace.bridgeBroken && j.furnace.outcome !== "none") {
    for (const kind of Object.keys(bridgePatterns).filter(isForgePattern)) if (s.journey.relics[bridgePatterns[kind].id]) moves.push(kind);
  }
  const lessons=lessonOptions(s);
  moves.push(...lessons.map(o=>o.kind));
  const actions = moves.map(kind => {
    if (isLessonMove(kind)) {
      const {label,detail}=lessons.find(o=>o.kind===kind)!;
      return {kind,label,detail,...nascentJourneyQuote(s,kind)};
    }
    if (isValleyArt(kind)) {
      const {label,detail}=valleyArts[kind];
      return {kind,label,detail,...nascentJourneyQuote(s,kind)};
    }
    if(isPeopleMove(kind)){const [label,detail]=peopleCopy(s,kind);return {kind,label,detail,...nascentJourneyQuote(s,kind)};}
    if (isOldMove(kind)) {const [label,detail]=oldCopy(s,kind);return {kind,label,detail,...nascentJourneyQuote(s,kind)};}
    if (isRidgeMove(kind)) { const [label,detail]=ridgeSurveyCopy(s,kind); return {kind,label,detail,...nascentJourneyQuote(s,kind)}; }
    if (isLegacyMove(kind)) {const [label,detail]=legacyCopy(s,kind);return {kind,label,detail,...nascentJourneyQuote(s,kind)};}
    if (isForgePattern(kind)) return {kind, ...bridgePatternCopy(kind), ...nascentJourneyQuote(s,kind)};
    if ((kind === "turnSea" || kind === "turnMountain") && !j.furnace.fixed) {
      return {kind, label:details[kind]![0], detail:"炉脚未楔，合盘后便不能补楔。独取余火会熔出剑坯、断掉通往刻纹台的桥；分炉或拓纹仍可保桥。", ...nascentJourneyQuote(s,kind)};
    }
    if (kind === "claimBlade") {
      const rank = s.journey.relics.sword;
      const prize = rank === 0 ? "得一阶灵剑" : rank === 1 ? "灵剑升至二阶" : s.workshop.iron < 1e9 ? "得玄铁料一份" : "玄铁已满，剑坯无法收取";
      return {kind, label:"争取余火淬刃", detail:j.furnace.fixed ? "取得斩纹。楔石撑住桥骨，桥外刻纹台可以长用。" : `取得斩纹，熔桥取坯，${prize}。外台永久断路，返程多一月。分炉或拓纹可保桥。`, ...nascentJourneyQuote(s,kind)};
    }
    if(kind==="steadyMind" && j.starRecovery?.side) return {kind,label:"循侧盘迟潮收念",detail:"云炉仍向外泄火。按侧盘慢半息的实测回收散念，当天可重整。",...nascentJourneyQuote(s,kind)};
    const project = projects.find(a => a.kind === kind);
    if (project) return { ...project, ...nascentJourneyQuote(s, kind) };
    const travel = unityTravelCopy(j, kind) ?? lampWorksTravelCopy(j, kind);
    if (travel) {
      const [label, detail] = travel;
      return {kind,label,detail,...nascentJourneyQuote(s, kind)};
    }
    const visit = pilgrimage.moves.find(action => action === kind);
    if (visit) {
      const [label, detail] = pilgrimageCopy(s,visit);
      return {kind,label,detail,...nascentJourneyQuote(s,kind)};
    }
    if (kind==="endowWatch")return {kind,label:watchCost(s)?watchLabel:"持灯托付下一班守闸人 · 免资",detail:watchNotice(s)+"续守后接应不限期。",...nascentJourneyQuote(s,kind)};
    if (isWitnessMove(kind)) {
      const {label,detail,source}=chances.find(a => a.move===kind)!;
      return {kind,label,detail:(source ? source+" · " : "")+detail+watchTerm(j)+(watchCost(s) ? "，可出资续守。" : "，当年留下的铜灯可免资续守。"),...nascentJourneyQuote(s,kind)};
    }
    if (isGateMove(kind)) {
      const [label, detail] = gateActionCopy(s, kind);
      return { kind, label, detail, ...nascentJourneyQuote(s, kind) };
    }
    if (road?.visitCopy && road.moves.includes(kind)) {
      const [label, detail] = road.visitCopy;
      return { kind, label, detail, ...nascentJourneyQuote(s, kind) };
    }
    if (kind === "fixFoot" && j.furnace.dispersed) return { kind, label: "楔炉牵回散念", detail: "用楔头承住返识绳。拢念后桥身会稳住，原先的火路也会挪位。", ...nascentJourneyQuote(s, kind) };
    const [label, detail] = kind in voyageCopy ? voyageActionCopy(j, kind as keyof typeof voyageCopy) : details[kind]!;
    return { kind, label, detail, ...nascentJourneyQuote(s, kind) };
  });
  if (j.war?.opened && !j.war.siege) {
    for (const row of actions) {
      const hint = passageRumor(s, nascentTravelDestination(j,row.kind), row.months);
      if (hint) row.detail += " " + hint;
    }
  }
  const title = j.location === "home" && s.outerSea.location === "home" ? "听松行前居" : titles[j.location];
  return { title: j.location === "trialBank" ? (j.voyage.bank === "ridge" ? "青嶂峡口 · 接舟岸" : "药乡梨渡 · 接舟岸") : title, description: description(s), location: j.location, actions, note: j.note };
}
