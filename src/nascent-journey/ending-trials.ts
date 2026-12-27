import {skyRescue} from "./sky-weave";
import { formatLifeMonths, remainingLifeMonths } from "../progression/cultivation";
import { activeAid, promisedAid } from "./gate-witness";
import { proofGate } from "../proof-chronicle/reflection";
import { guardAnchor, guardLabels, guardMisstep, guardReceipt, guardTell, isGuardChoice, spentGuardAnchor, type GuardRescue } from "./guard-pulse";
import { breachRig, hasSeamMark, splitChoice, splitLabel, splitMisstep, splitReceipt, splitRecovery, splitTell } from "./breach";
import { atSuWater } from "./su-return";
import { projectAnchor, anchorAction, anchorSigns, hasKeepers, projectAnchorMisstep, projectGlareLabel, rescueDetails } from "./project-anchor";
import { rescueMooring, skyBeatLabel, skyMisstep, skyTell, skyWindow } from "./sky-mooring";
import { equipmentControl } from "../equipment/control";
import { spiritReadiness } from "../spirit";
import type { State } from "../world";
import { knockTraits, trialCombatPower } from "./ending-combat";
import { gateLifeCost, canBurnGateLife, anchorRecoveryError, pilotReady, relicReady, gateLineage, lineageBonus, verifiedReturn,wardAvailable,trialChoices, guidedMove, trialOperation, trialScore, trialBonus, gateBonus, pendingSiege, crossedGate, type KnockSnapshot, type TrialChoice, type Operation } from "./ending-state";

export const trialSites = {
  invokeSky:["gate"], burnGateLife:["gate"], invokeRelic:["gate"], callPilot:["gate"], callWitness:["gate"], startKnock:["gate"], proveReturnLine:["gate"], splitSeam:["gate"], splitBrace:["gate"], splitRush:["gate"],
  guardRecall:["gate"], guardDraught:["gate"], guardPress:["gate"], anchorReverse:["gate"], anchorWait:["gate"], anchorGlare:["gate"],
  spillNursery:["gate"], pinSurveyMap:["gate"], drawSkyWater:["gate"], spliceSkyRope:["gate"], recoverTrace:["gate"], abandonTrace:["gate"],
} as const;
export type EndingTrialMove = keyof typeof trialSites;
export const isEndingTrialMove = (k:string):k is EndingTrialMove => Object.hasOwn(trialSites,k);

export function hasVerifiedReturn(s:State) {
  return verifiedReturn(s.nascentJourney);
}
export { pilotReady };
export function gateLifeNotice(s: State) {
  const remaining=remainingLifeMonths(s);
  return "折去百年寿元，接回真岸。余寿 "+formatLifeMonths(remaining)+" → "+formatLifeMonths(remaining-gateLifeCost)+"。寿限永久缩短，年月不变。";
}
const pilotReply = [
  "「师父，看篙尖！」引渡人迎浪撑篙，合拢的云缝间又透出一线光。",
  "背水道里传来熟悉的桨声。引渡人一桨一息，你跟着那节拍辨清了两重脉动。",
  "引渡人把桅灯沉入水中。门外只剩半截灯影，正落在真岸上。",
];
function makeSnapshot(s:State):KnockSnapshot {
  const j=s.nascentJourney, spirit=spiritReadiness(s);
  // The keeper's five seals demonstrate the same pressure without inventing a root sample.
  const pressure=j.gate.solved, returnProof=j.voyage.returned;
  const ward=wardAvailable(s);
  const backup=hasVerifiedReturn(s);
  const mark=projectAnchor(j);
  const frontBonus = gateBonus(j.war);
  const gear=equipmentControl(s).ids;
  return {knockRules:2, gateLimit:s.limit, ...gateLineage(s,gear.length>0), ...trialCombatPower(s), ...(frontBonus ? { frontBonus } : {}), guardPulse:true,breach:breachRig(s), ...(mark ? {projectAnchor:mark} : {}), ...(skyWindow(j) ? {tideWindow:skyWindow(j)} : {}),...knockTraits(s.foundation,spirit.effectiveSense),
    p:25*[pressure,returnProof,ward,backup].filter(Boolean).length,
    foundation:s.foundation,sense:spirit.effectiveSense,injury:s.injury,main:s.journey.main,support:s.journey.support,
    gear,medicine:s.growth.medicines.spirit,pressure,returnProof,ward,backup};
}
export function endingTrialPreview(s:State) {
  const snapshot=s.nascentJourney.ending.snapshot ?? makeSnapshot(s);
  const conservative=[0,1,2].map(index=>trialScore(snapshot,index,75));
  const bonus = conservative.map((_,index) => trialBonus(snapshot,index,75));
  const lineage = conservative.map((_,index)=>lineageBonus(snapshot,index,75));
  return {snapshot,conservative,bonus,lineage,minimum:Math.min(...conservative),average:conservative.reduce((a,b)=>a+b,0)/3};
}
const labels:Record<EndingTrialMove,[string,string]> = {
  burnGateLife:["燃百年寿元，重定归标",""],
  invokeSky:["召回界外分神","循旧日探明的灵路重过此关。"],
  invokeRelic:["引本命器接应","耗尽器中温养，循器纹重过此关。器物仍在，三关共此一次。"],
  callPilot:["唤背水道的引渡人","循舟讯重过此关。三关共此一次。"],
  callWitness:["接住旧闸的应援",""],
  startKnock:["正式叩天门","跨入界缝，封存此时根基、神识、行装和准备。门内三程须走到底。"],
  proveReturnLine:["熄主标，实走副路","把副绳留在门石背面，花一月从不同落点回到原刻，亲验主标熄灭时的退路。"],
  splitSeam:["循薄纹开隙","等逆浪越过青梗，沿仍透出天光的细缝破开云层。"],
  splitBrace:["稳住回流缓渡","压住两侧卷云，守住一道较窄的缝让本体慢慢挤过去。"],
  splitRush:["直击最亮的云心","赶在云墙落下之前，以全身的力道正面破云。"],
  guardRecall:["收念归身","放开远处牵引，把返识阵拢在眉心，以已练成的护婴之法定形。"],
  guardDraught:["借丹定形","用一枚养神丹稳住散开的婴影，药力只在本次护婴生效。"],
  guardPress:["压住本体的脉门","把行气锁回经脉，硬挡丹田以外的第二股冲力。"],
  anchorReverse:["循背阴暗刻钉标","转身辨灯影的背面，顺已走通的副路辨出人界真岸。"],
  anchorWait:["守住末灯等回响","以静念维持末灯，等一轮门潮过去，再慢慢定住坐标。"],
  anchorGlare:["追上最近的明灯","放开脚下归绳，疾追眼前光芒最盛的一盏灯。"],
  spillNursery:["开苗圃蓄水口",""], pinSurveyMap:["以归图钉标",""],
  drawSkyWater:["用旧竹筒接回瓶水","侧渡小艇送来当年救渡工的竹筒。借新药草的气息辨清来水，把筒留在门隙作引。"],
  spliceSkyRope:["借剑把旧长索钉进舟楔","渡工从侧渡小艇抛来旧长索。取剑卡住绳头，把索留在门石上承住回拉。"],
  recoverTrace:["收住余势，救回失标处","放掉已经走过的一段，只循还连着本体的最后一线接回。"],
  abandonTrace:["舍下这一段继续","放手让失准处脱落，以现有结果承受下一阵门潮。"],
};
const titles=["裂界","护婴","定标"];
const signs=[
  "云墙中心白得刺眼，一道逆浪穿过时那里立刻闭合。右侧青梗后的薄纹暗了半息，天光却从背面一直透出。",
  "本体脚下的尘埃纹丝不动，自己的影子却在云外多出一层。每次脉搏一响，那层婴影就离眉心更远。",
  "人界的灯越来越远。近处最明的一盏随你转头而动，门石背面的暗刻慢了半拍，正和来时水签上的回响相合。",
];
const losses=[
  "亮处的云壁合拢，把神念拍出裂隙。青梗上的细纹仍与掌心相连。",
  "本体脉门稳住了，偏离的婴影却又退了一层。眉心还留着末缕回响。",
  "最近的明灯果然是倒影。你已偏出航线，腕上的归绳还有一截沉在真岸。"
];
const successes=[
  "云层沿薄纹两侧翻开，本体越过第一道重压。",
  "云外的第二道影子与眉心重合，元婴重新落进本体。",
  "虚灯从身旁流过，掌下的刻线仍牢牢系着人界。"
];
export function endingTrialView(s:State) {
  const j=s.nascentJourney, e=j.ending, i=e.rounds.length;
  const moves:EndingTrialMove[]=[];
  let title="半门外沿",description="";
  if (j.pilgrimage.monument && e.outcome==="none" && j.location==="gate" && !j.travel) {
    if (!e.snapshot) {
      description="门外的回石仍在手边。可试验自己的退路，或踏进门缝，亲自承受三关。";
      if (projectAnchor(j) ? !e.testedLine : !hasVerifiedReturn(s)) moves.push("proveReturnLine");
      moves.push("startKnock");
    } else if (i<3) {
      title=titles[i]!;
      description=e.misstep ? losses[i]! : signs[i]!;
      if (i===0 && e.snapshot.breach) description=e.missedSplit ? splitMisstep(e.snapshot,e.missedSplit) : splitTell(e.snapshot);
      if (i===1 && e.snapshot.guardPulse) description=e.misstep ? guardMisstep(e.missedGuard!) : guardTell(e.snapshot,e.rounds[0]!);
      if (i===2 && e.snapshot.tideWindow) description=e.misstep ? skyMisstep(s,e.missedBeat) : skyTell(s);
      if (i===2 && e.snapshot.projectAnchor) description=e.missedBeat ? projectAnchorMisstep(e.snapshot.projectAnchor,e.missedBeat) : anchorSigns(e.snapshot.projectAnchor);
      if (i===2 && !e.misstep && e.legacy.chart && e.legacy.pilot==="returned" && e.legacy.pact!=="none" && atSuWater(s)) {
        const source=e.legacy.pact==="together" ? "她的测舟贴在外侧，船尾递来潮讯" : "古渡归航台还回一道潮讯";
        const signal=j.voyage.bank==="ridge" ? "青嶂那次贴水才见的白绳在信里打了个结" : "药乡那次举过芦梢的灯在信上落下一点黑油";
        description+=source+"。"+signal+"；她只报归尺，何时下标还要你辨。";
      }
      if (e.misstep) {
        const tool=i===2 && e.snapshot.tideWindow ? rescueMooring(s) : undefined;

        if(i===1 && e.snapshot.guardPulse && e.snapshot.medicine) moves.push("guardDraught");
        moves.push("recoverTrace","abandonTrace");
        if (tool) moves.push(tool);
        if(i===2 && e.snapshot.projectAnchor && hasKeepers(j)) moves.push(e.snapshot.projectAnchor==="mirror" ? "pinSurveyMap" : "spillNursery");
      }
      else if (i===0 && e.snapshot.breach) moves.push("splitRush","splitSeam","splitBrace");
      else if (i===1 && e.snapshot.guardPulse) {
        moves.push("guardRecall","guardPress");
        if (e.snapshot.medicine) moves.push("guardDraught");
      }
      else if (i===2 && e.snapshot.projectAnchor==="mirror") moves.push("anchorWait","anchorReverse","anchorGlare");
      else if (i===2 && e.snapshot.projectAnchor) moves.push("anchorGlare","anchorWait","anchorReverse");
      else moves.push(...trialChoices[i]!);
    }
  }
  const rescue=skyRescue(s,i);
  if(moves.length&&rescue&&e.snapshot){
    if(e.misstep)moves.unshift("invokeSky");
    else description+="「"+rescue+"」尚有一道分神可召。";
  }
  if (moves.length && e.misstep && relicReady(e)) moves.unshift("invokeRelic");
  if (moves.length && e.snapshot && pilotReady(s)) {
    if (e.misstep) moves.unshift("callPilot");
    else if (i === 0) description += "背水道里亮着一盏桅灯。三关中若有一次失手，可唤引渡人。";
  }
  // A mastered discipline can test one physical sign at the gate. Use the
  // sealed encounter's actual answer, including preparations and the last round.
  const main = s.journey.main;
  if (e.snapshot?.knockRules === 2 && moves.length && !e.misstep && main && s.growth.training[main] >= 2) {
    const fails = (choice:TrialChoice) => trialOperation(e.snapshot!,i,choice,e.rounds[0]) === null;
    if (i === 0 && main === "blade")
      description += fails("splitRush") ? "剑尖才触云心，刃上便崩出一线白霜。" : "剑尖探入云心，锋上传来的阻力忽然一轻。";
    if (i === 1 && main === "spring")
      description += fails("guardPress") ? "长春真气才覆脉门，眉心的生息反而细了一线。" : "按住本脉，长春真气便顺着婴影连回掌心。";
    if (i === 2 && main === "breath")
      description += fails("anchorReverse") ? "分念摸过背阴的刻痕，那里没有回声。" : "分出的一念抵住背阴暗刻，脚下传来同一声震响。";
  }
  const aid=activeAid(s);
  const promised=promisedAid(j);
  if(promised && e.snapshot && promised.round===i && e.outcome==="none") {
    if(!aid)description+=promised.expired;
    else if(e.misstep)moves.unshift("callWitness");
    else description+=aid.reminder;
  }
  if (moves.length && canBurnGateLife(s)) {
    description+="脚下只剩一线残光。你按住腕脉，每跳一下，那线光便往岸上伸出一寸。";
    moves.unshift("burnGateLife");
  }
  return {title,description,moves:moves.map(kind=>{
    if(kind==="invokeSky")return {kind,label:"召回界外分神",detail:"借「"+rescue+"」重过此关。"+(e.rounds.some(r=>r.skyAid)?"这是最后一次。":"三关最多召回两次，其中一次须借重探留印。")};
    if(kind==="burnGateLife") return {kind,label:labels[kind][0],detail:gateLifeNotice(s)};
    if(kind==="abandonTrace" && e.snapshot?.knockRules===2 && i<2)
      return {kind,label:i===0?"舍去裂隙 · 留在人间":"带伤收婴 · 留在人间",
        detail:(i===0?"裂界未成。":s.injury===6?"护婴未成，伤势已达六层。":"护婴未成，伤势加重一层。")+"仍须走完余关，此生只能回人间传法。"};
    if(kind==="callWitness" && aid)return {kind,label:aid.call,detail:aid.use};
    if(kind==="proveReturnLine") return {kind,label:labels[kind][0],detail:"失手可抽绳救婴或定标一次。裂界时须一手握绳，无法留掌印。"};
    if(i===0 && e.snapshot?.breach) {
      if(splitChoice(kind)) return {kind,label:splitLabel(e.snapshot,kind),detail:""};
      if(kind==="recoverTrace") return {kind,label:e.snapshot.breach.tool==="flow" ? "转瓶兜住回浪" : "收掌借浪过门",detail:"先保住本体，放掉身后尚未成形的印。"};
    }
    if (i===1 && e.snapshot?.guardPulse) {
      if (isGuardChoice(kind)) return {kind,label:guardLabels[kind],detail:kind==="guardDraught" ? (guardAnchor(e) ? "消耗一枚养神丹，护住婴身，留存归标。" : "消耗一枚养神丹，护住婴身。") : ""};
      if (kind==="recoverTrace") {
        const anchor=guardAnchor(e);
        const label=anchor==="mark" ? "化去掌印，接婴归身" : anchor==="line" ? "抽回副绳，接婴归身" : "借归标稳住婴身";
        return {kind,label,detail:anchor ? "用尽这条归路，定标时还得另寻真岸。" : ""};
      }
      if (kind==="abandonTrace") {
        const wound=s.injury===6 ? "伤势已达六层。" : "伤势加重一层。";
        return {kind,label:"以经脉接下余震",detail:wound+(guardAnchor(e) ? "旧岸的归标仍可留到定标。" : "本体带伤过门。")};
      }
    }
    if (i===2 && kind==="recoverTrace" && spentGuardAnchor(e)) return {kind,label:"循原先的归标回岸",detail:""};
    if (i===2 && kind==="recoverTrace" && hasSeamMark(e)) return {kind,label:"循裂界时的掌印回标",detail:"门石上仍有另一只手留下的力。循印接回本体，岸上的人不用出手。"};
    const mark=e.snapshot?.projectAnchor;
    if(mark && i===2) {
      if(kind==="anchorReverse" || kind==="anchorWait") return {kind,label:anchorAction(mark,kind==="anchorReverse"),detail:""};
      if(kind==="spillNursery" || kind==="pinSurveyMap") return {kind,...rescueDetails(mark)};
      if(kind==="recoverTrace") return {kind,label:"循亲手系下的副绳回标",detail:"放掉外层标位，从亲自试过的落点重来。人间的田与图都能留下，定标余量较小。"};
      if(kind==="abandonTrace") return {kind,label:"撤标退回人间",detail:mark==="mirror" ? "把归图留给测路人。此生留在人间，放弃肉身飞升。" : "保住苗圃的蓄水。此生留在人间，放弃肉身飞升。"};
      if(kind==="anchorGlare") return {kind,label:projectGlareLabel,detail:"松开人间的标，趁门隙尚亮时冲过去。"};
    }
    if(e.snapshot?.tideWindow && (kind==="anchorReverse" || kind==="anchorWait")) return {kind,label:skyBeatLabel(s,kind==="anchorReverse"),detail:""};
    if(e.snapshot?.tideWindow && i===2 && kind==="abandonTrace") return {kind,label:"断绳退还人间",detail:"失去真岸的坐标，这一生将留在人间传法。"};
    if(e.snapshot?.tideWindow && i===2 && kind==="recoverTrace") return {kind,label:"循亲验的副路收绳",detail:"沿入门前走过的另一条归路接回本体，渡口的备具可以留下。"};
    if(kind==="guardDraught" && !e.snapshot?.medicine)
      return {kind,label:"放缓吐息稳婴",detail:"手边没有养神丹。守住鼻息，等婴影一寸寸落回，慢一些也稳当。"};
    const [label,detail]=labels[kind];
    return {kind,label,detail};
  })};
}
export function endingTrialError(s:State,kind:EndingTrialMove) {
  const j=s.nascentJourney,e=j.ending;
  if(!j.pilgrimage.monument || j.growth.cultivation!==2400) return "须圆满立碑才可走到最后一门。";
  if(e.outcome!=="none") return "这一生的去留已有定论。";
  if(kind==="startKnock") {
    if (pendingSiege(j.war)) return "三宗封住了门路。先回天门石台 · 三宗争渡，解了围再来。";
    const proof = proofGate(s);
    if (proof.next) return "先看完门前的心象。";
    if (proof.direction === 'stay') return "心象已收回人间，可在此地留界落款。";
  }
  if(kind==="startKnock" || kind==="proveReturnLine") {
    if(e.snapshot) return "已经入门，不能重算准备。";
    if(kind==="proveReturnLine" && (projectAnchor(j) ? e.testedLine : hasVerifiedReturn(s))) return "备用归路已经亲自验证。";
    return "";
  }
  if(!e.snapshot || e.rounds.length>=3) return "尚未进入此关。";
  if(kind==="burnGateLife")return canBurnGateLife(s) ? "" : "唯有定标失手、再无接应，且余寿超过百年，才可燃寿挽回飞升。";
  if(kind==="invokeSky")return e.misstep&&skyRescue(s,e.rounds.length)?"":"此关没有可召回的界外分神。";
  if(kind==="invokeRelic")return e.misstep && relicReady(e) ? "" : "须在失手时引出随身器物里的温养，三关共此一次。";
  if(kind==="callPilot")return e.misstep && pilotReady(s) ? "" : "失手时可唤背水道的引渡人，三关共此一次。";
  if(kind==="callWitness")return e.misstep && activeAid(s)?.round===e.rounds.length ? "" : "此关没有可接的旧闸应援。";
  if(kind==="drawSkyWater" || kind==="spliceSkyRope") return e.misstep && e.rounds.length===2 && e.snapshot.tideWindow && rescueMooring(s)===kind ? "" : "岸上没有可接的这件备具。";
  if(kind==="spillNursery" || kind==="pinSurveyMap") {
    const mark=e.snapshot.projectAnchor;
    return mark && e.misstep && e.rounds.length===2 && hasKeepers(j) &&
      (mark==="mirror" ? kind==="pinSurveyMap" : kind==="spillNursery") ? "" : "岸上还没有人能接应这一步。";
  }
  if(e.misstep && e.rounds.length===2 && kind==="recoverTrace") return anchorRecoveryError(e);
  if(e.rounds.length===1 && e.snapshot.guardPulse) {
    if(kind==="guardDraught") return e.snapshot.medicine ? "" : "入门时没有携带养神丹。";
    if(e.misstep && kind==="recoverTrace" && !guardAnchor(e)) return "裂界没有留下掌印，入门前也没有亲系副绳。";
  }
  if(e.misstep) return kind==="recoverTrace" || kind==="abandonTrace" ? "" : "须先处置眼前失准处。";
  return (trialChoices[e.rounds.length] as readonly string[]).includes(kind) ? "" : "当前征兆与这项处置不合。";
}
export function resolveEndingTrial(s:State,kind:EndingTrialMove):string {
  const e=s.nascentJourney.ending;
  if(kind==="proveReturnLine") {
    e.testedLine=true;
    return "你在熄灯的闸口留下独标，沿门石背后的潮纹走回。神念断去一头时，手腕上的副绳仍能带你找到原刻。";
  }
  if(kind==="startKnock") {
    e.snapshot=makeSnapshot(s);
    if (proofGate(s).direction === 'teach') e.snapshot.returnToTeach = true;
    const address=e.legacy.chart && e.legacy.pact==="none" ? "你先行叩门，把旧驿共勘时记下的古渡药驿抄到回舟信签上。" : "";
    return address+"你从人界最后一方门石跨出。"+splitTell(e.snapshot);
  }
  const i=e.rounds.length, snapshot=e.snapshot!;
  if(kind==="invokeSky" || kind==="callWitness" || kind==="callPilot" || kind==="invokeRelic" || kind==="burnGateLife") {
    // Re-enter the normal resolution with a legal physical move. Never spend a pill
    // or invent an operation score, and keep the actual equipment and final vow.
    const move=guidedMove(snapshot,i,e.rounds[0]);
    const missedBeat=e.missedBeat;
    e.misstep=false;
    delete e.missedBeat;
    delete e.missedGuard;
    delete e.missedSplit;
    const result=resolveEndingTrial(s,move);
    if(kind==="burnGateLife") {
      e.rounds[i]!.lifeAid=missedBeat!;
      s.limit-=gateLifeCost;
      return "你用指甲划开腕上那一点光。鬓发一寸寸白下去，血色细线越过虚灯，钉进真岸的石缝。折寿百年，余寿 "+formatLifeMonths(remainingLifeMonths(s))+"。"+result;
    }
    if(kind==="invokeSky") {
      const source=skyRescue(s,i);
      e.rounds[i]!.skyAid=true;
      return source+"亮起。"+["山根一沉，云壁从旧痕间裂开。","门外的分神迎面走入眉心。","迟来的潮声盖过虚灯，故土仍在脚下。"][i]+result;
    }
    if(kind==="invokeRelic") {
      e.rounds[i]!.relicAid=true;
      return ["器纹透入云缝，你顺着余光撕开裂口。","本命器震了两声，婴影随器鸣沉回丹田。","本命器上的潮痕转向真岸，倒影从脚下散去。"][i]+"掌心最后一点暖意散尽。"+result;
    }
    if(kind==="callPilot") {
      s.fieldPractice!.nascent!.spent=true;
      e.rounds[i]!.pilotAid=true;
      return pilotReply[i]!+result;
    }
    e.rounds[i]!.aidMonth=s.month;
    return promisedAid(s.nascentJourney)!.reply+result;
  }
  let operation:Operation|null;
  let choice:TrialChoice;
  let guardRescue:GuardRescue|undefined;
  if (i===1 && snapshot.guardPulse && e.missedGuard && e.misstep) {
    choice=e.missedGuard;
    if (kind==="guardDraught") {
      s.growth.medicines.spirit--;
      guardRescue="medicine";
      operation=100;
    } else if(kind==="recoverTrace") {
      guardRescue=guardAnchor(e);
      operation=75;
    } else {
      operation=0;
      s.injury=Math.min(6,s.injury+1);
    }
    e.misstep=false;
    delete e.missedGuard;
  } else if(kind==="spillNursery" || kind==="pinSurveyMap" || kind==="recoverTrace" || kind==="abandonTrace" || kind==="drawSkyWater" || kind==="spliceSkyRope") {
    choice=e.missedSplit ?? e.missedBeat ?? trialChoices[i]![2];
    operation=kind==="recoverTrace"?(i===0 && snapshot.breach ? splitRecovery(snapshot) : 50):kind==="abandonTrace"?0:75;
    e.misstep=false;
    delete e.missedBeat;
    delete e.missedSplit;
  } else {
    choice=kind; operation=trialOperation(snapshot,i,choice,e.rounds[0]);
    if(operation===null) {
      e.misstep=true;
      if(i===1 && snapshot.guardPulse && (choice==="guardPress" || choice==="guardRecall")) {
        e.missedGuard=choice;
        return guardMisstep(choice);
      }
      if(i===0 && snapshot.breach && splitChoice(kind)) {
        e.missedSplit=kind;
        return splitMisstep(snapshot,kind);
      }
      if(i===2 && snapshot.projectAnchor && (kind==="anchorReverse" || kind==="anchorWait" || kind==="anchorGlare")) {
        e.missedBeat=kind;
        return projectAnchorMisstep(snapshot.projectAnchor,kind);
      }
      if(i===2 && snapshot.tideWindow && (kind==="anchorReverse" || kind==="anchorWait" || kind==="anchorGlare")) {
        e.missedBeat=kind;
        return skyMisstep(s,kind);
      }
      return losses[i]!;
    }
    if(kind==="guardDraught" && snapshot.medicine>0) s.growth.medicines.spirit--;
  }
  const score=trialScore(snapshot,i,operation);
  const points = trialPoints(snapshot,i,operation,score);
  const round={choice,operation,score,...(guardRescue ? {guardRescue} : {})};
  e.rounds.push(round);
  if(i===0 && snapshot.breach && splitChoice(choice)) {
    return splitReceipt(snapshot,choice,operation)+points+
      (snapshot.guardPulse ? guardTell(snapshot,round) : signs[1]);
  }
  const anchorName = snapshot.projectAnchor && choice==="anchorGlare" ? projectGlareLabel : snapshot.projectAnchor && (choice==="anchorReverse" || choice==="anchorWait") ? anchorAction(snapshot.projectAnchor,choice==="anchorReverse") : snapshot.tideWindow && (choice==="anchorReverse" || choice==="anchorWait") ? skyBeatLabel(s,choice==="anchorReverse") : "";
  const actionName = anchorName || (choice==="guardDraught" && !snapshot.medicine ? "放缓吐息稳婴" : labels[choice][0]);
  const result = (kind==="spillNursery" || kind==="pinSurveyMap") ? (snapshot.projectAnchor==="mirror" ? "测路人送上原图。你循纸背找到真星，把这一页钉在门石上。石龛空了。" : "两岸一齐抽板，苗圃的水托起根标。末田仍绿着，苗床露出干泥。") : kind==="drawSkyWater" ? "瓶水循竹筒落入旧汊，药农从侧艇递来的草叶贴回真岸。竹筒留在了两界之间。" :
    kind==="spliceSkyRope" ? "你把剑横过舟楔，牵住渡工从侧艇抛来的长索。门石咬住绳结，人过去了，索留在门上。" :
    actionName + (operation===50 ? "，失手后救回。" : operation===0 ? "，失手后舍去。" : "。");
  const held = i===2 && snapshot.projectAnchor && operation!==0 && kind===choice
    ? snapshot.projectAnchor==="mirror" ? "针尖穿过炉灰，门外亮起实星。碑阴的半寸副刻完好。" : "水漫过白根，标稳在实土上。苗圃的闸仍关着。" : "";
  const retrieved=i===2 && kind==="recoverTrace" && hasSeamMark(e) ? "你摸回旧岸那道掌印，借裂界时留下的力把归标拨正。" : result;
  const pulse=i===1 && snapshot.guardPulse;
  const receipt=(pulse ? guardReceipt(round) : retrieved+held)+points;
  if(i<2) return receipt+(pulse ? "" : operation ? successes[i] : "这段门路在身后合拢。")+(i===1 && snapshot.projectAnchor ? anchorSigns(snapshot.projectAnchor) : i===1 && snapshot.tideWindow ? skyTell(s) : signs[i+1]);
  const passed = crossedGate(e);
  e.outcome = passed && !snapshot.returnToTeach ? "ascend" : "teach";
  if (!passed) s.injury = Math.min(6, s.injury + 1);
  const lost=snapshot.knockRules===2 ? e.rounds.findIndex(r=>!r.operation) : -1;
  if (lost>=0) return receipt + ["先前的裂隙已经合拢，本体被挡在天门之外。","先前舍去的婴影仍在门内，肉身无法独渡。","归标沉没，脚下只剩人间的旧岸。"][lost]+"你循闸灯退回人间。";
  return receipt + (e.outcome === "ascend" ? "天门在脚下让出一步，陌生江岸已有风来。" :
    passed ? "天门已容一身过。你摸清门背的刻线，循归索踏回石阶，把护婴的第一笔画在手稿上。" :
    "门石冷下，旧闸在你身后合拢。你带着失手的刻痕回到人间。");
}

export function trialPoints(snapshot:KnockSnapshot, i:number, operation:Operation, score:number) {
  const bonus = trialBonus(snapshot,i,operation);
  const lineage = lineageBonus(snapshot,i,operation);
  return titles[i]+" "+score.toFixed(1)+" 分"+(lineage ? "（含金丹传承 "+lineage.toFixed(1)+" 分）" : "")+(bonus ? "（含争渡所得 "+bonus.toFixed(1)+" 分）" : "")+"。";
}
