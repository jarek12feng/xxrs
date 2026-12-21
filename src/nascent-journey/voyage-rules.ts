import { awardNascentInsight, confirmNascentLate } from "./growth";
import type { JourneyPlace, NascentJourney } from "./state";
import { towlineReading, trialReadings } from "./tide-readings";
import { freshVoyage, hasPairEvidence, type VoyagePair } from "./voyage-state";

export const voyageSites = {
  flyValley:["ferry"], flySteles:["ferry"],
  surveyPeaks:["valley"], holdRoots:["valley"], lureBeast:["valley"],
  openRill:["valley"], lureRidge:["valley"], settleBeast:["valley"],
  pickRipe:["valley"], tendSeed:["valley"], shareRemedy:["valley"],
  tieCord:["steles"], turnStone:["steles"], enterStone:["steles"], readStars:["steles"], followReflection:["steles"], retreatStone:["steles"], recallStone:["steles"],
  pairForgeRoot:["ferry"], pairRootStele:["ferry"], pairSteleForge:["ferry"],
  chooseRidge:["ferry"], chooseOrchard:["ferry"], readNear:["ferry"], launchBoat:["ferry"], followBoat:["ferry"],
  readFar:["trialBank"], guardReach:["trialBank","ferry"], braceStone:["trialBank"], workCurrent:["trialBank"], cutReturn:["trialBank"],
  divertVein:["trialBank"], recoverBoat:["trialBank"], receiveBoat:["trialBank"], takeShadowReach:["trialBank"],
  holdDomain:["trialBank"], advanceLate:["home"],
} satisfies Record<string, JourneyPlace[]>;
export type VoyageMove = keyof typeof voyageSites;

const pairs: Partial<Record<VoyageMove,VoyagePair>> = {
  pairForgeRoot:"forgeRoot", pairRootStele:"rootStele", pairSteleForge:"steleForge",
};
export function voyageError(j: NascentJourney, kind: VoyageMove): string {
  const v = j.valley, k = j.steles, t = j.voyage;
  const pair = pairs[kind];
  if (pair) {
    if (t.launched) return "试航船已经离岸，不能中途改换所用技法。";
    if (j.growth.cultivation < 600) return "要先修入中期，才能让本体与神念在两岸各守一处。";
    if (!hasPairEvidence(j,pair)) return "两门本领都须带回亲证，再在船上布置。";
    return t.pair === pair ? "这两门本领已经配好。" : "";
  }
  switch (kind) {
    case "flyValley": case "flySteles": return "";
    case "surveyPeaks": return v.surveyed ? "残峰和旧水线已经对过。" : "";
    case "holdRoots": return v.held ? "根须已护住。" : v.surveyed ? "" : "先从高处找出哪一道泉眼还通着活根。";
    case "openRill": return !v.surveyed ? "须先从山脊找到与药畦相连的旧泉眼。" :
      v.lured || v.startled ? "兽群已动，不能在这时动它脚下的水路。" : v.rill ? "引水槽已通，山下药畦正得水。" : "";
    case "settleBeast": return v.startled ? "" : "守兽还未受惊。";
    case "lureBeast": case "lureRidge": return v.startled ? "兽群听见乱石响，先静候它回泉。" : v.lured ? "守药兽已经回到水边。" : v.held ? "" : "兽蹄正踩在根床上，要先护住根须。";
    case "pickRipe": case "tendSeed": case "shareRemedy": return v.outcome !== "none" ? "本季药引已有归处，稳婴法亦已亲证。" :
      !v.lured ? "守药兽伏在最后一株药前。" : "";
    case "tieCord": return k.roped ? "返识绳已经系牢。" : "";
    case "turnStone": return k.layers ? "碑面已迎上第一束星光。" : "";
    case "enterStone": return k.recalled ? "碑背的星路已拓清。" : k.inside ? "神念已在碑背。" :
      !k.roped ? "碑阴无影，先系绳留下退路。" : !k.layers ? "石碑尚未迎光，背面还没有路。" : "";
    case "retreatStone": return !k.inside ? "神念仍在碑前。" : "";
    case "followReflection": case "readStars": return !k.inside ? "须从碑背观察，两面的星位才会重合。" : k.layers === 3 ? "第三层的返程星序已读出。" : "";
    case "recallStone": return k.recalled ? "此段星路的实证已经收回。" :
      k.layers < 3 || !k.inside ? "须读清第三层星序，再沿绳携证折返。" : "";
    case "chooseRidge": case "chooseOrchard": return t.launched ? "船已离岸，需守原定的接舟地点。" :
      t.pair === "none" ? "先在空舟上布置两种亲证所得。" :
      (kind === "chooseRidge" ? "ridge" : "orchard") === t.bank ? "本次航向已定在这里。" : "";
    case "readNear": return t.nearRead ? "已留下启航时的水尺读数。" : t.bank === "none" ? "先定接舟处，选定方向的那一支水尺才管用。" : "";
    case "launchBoat": return t.launched ? "古渡空舟已放出，循它的信号去另一岸。" : !t.nearRead ? "还缺出发岸实测的水位。" :
      t.pair === "rootStele" && !t.guard ? "先以本体稳住上游药性，遣神念越闸系好下游标，再开缆。" : "";
    case "followBoat": return t.launched ? "" : "还没有从古渡放舟。";
    case "readFar": return t.farRead ? "两岸读数已经记下。" : "";
    case "braceStone": case "guardReach":
      if (kind === "braceStone" && t.pair !== "forgeRoot") return "这趟没有在舟首布炉纹。";
      if (t.guard) return "这一路的护持已就位。";
      if (t.adrift) return "空舟正偏入回汊，先把船带回可见的航段。";
      if (t.pair === "rootStele") return j.location === "ferry" && t.nearRead ? "" : "须在古渡量过水位，本体守上游，分念越闸。";
      return j.location !== "trialBank" || !t.farRead ? "须到接舟岸看清回压往哪处走。" : t.fused ? "逆涌已经散去。" : "";
    case "divertVein": if (t.pair !== "forgeRoot" || j.furnace.outcome !== "rubbing") return "须用天炉亲拓的引锋符，配合稳婴辨清空脉。"; break;
    case "cutReturn": if (t.pair !== "steleForge" && t.pair !== "rootStele") return "这里只有潮壁与根床。"; break;
    case "recoverBoat": return t.adrift ? "" : "空舟仍在可见的水路上。";
    case "takeShadowReach":
      case "receiveBoat":
      if (kind === "takeShadowReach" && (t.ridgeAnchor !== "aboard" || !t.ridgeSurvey?.crossed)) return "须带着舟上的铁锚，并曾在青嶂用空车亲证三桩回路。";
      return t.returned ? "空舟已经由你亲手接回。" : !t.fused ? "舟仍隔着回流；先让两门真功共同护它进湾。" : "";
    case "holdDomain": return t.domain ? "接舟岸的阵眼已牢靠，渡工已经登岸。" :
      j.growth.cultivation < 1200 ? "同时护住渡工与阵眼须有后期定域之能。" : "";
    case "advanceLate": return j.growth.cultivation >= 1200 ? "定域已成。" :
      !t.returned ? "须亲自记录两岸水位，使空舟越过回流并在彼岸接回。" :
      j.growth.cultivation !== 1199 ? "婴元积至1199，再于静室重演两岸定域。" : "";
  }
  if (kind === "workCurrent" || kind === "divertVein" || kind === "cutReturn") {
    if (t.fused) return "空舟已过回潮，正向岸边漂来。";
    if (t.adrift) return "船已偏入回汊，先沿副标带回航段。";
    return !t.farRead ? "先贴近水尺，看清本岸水位与对岸读数之差。" : "";
  }
  return "";
}
function grant(j: NascentJourney, amount:180 | 120) {
  const before = j.growth.cultivation;
  awardNascentInsight(j.growth, amount);
  if (before === 2400) return "此地实证已收入行录，婴元已圆满。";
  const gain = j.growth.cultivation - before;
  return gain === amount ? `参悟${amount}，已入婴元。` : `参悟${amount}，入婴元${gain}，余下${amount-gain}留作心得。`;
}

export function resolveVoyage(j: NascentJourney, kind: VoyageMove): string {
  const v = j.valley, k = j.steles, t = j.voyage;
  const pair = pairs[kind];
  if (pair) {
    j.voyage = {...freshVoyage(), pair, backwater:t.backwater, lamp:t.lamp, ...(t.ridgeSurvey ? {ridgeSurvey:t.ridgeSurvey} : {})};
    return pair === "forgeRoot" ? "将天炉手法布入船首，根须系在舵旁。潮壁能破，反震却会顺活脉走。" :
      pair === "rootStele" ? "稳婴药引悬在上游，越闸星图平铺舟底。药水逆卷时，上下游都要有人守。" :
      "空船挂上炉纹，返识星序刻入船尾。切掉外层潮纹能破浪，内层却维系着归路。";
  }
  switch (kind) {
    case "surveyPeaks": v.surveyed=true; return "旧图原有九峰，云开时只余六座山尖。消失的山影下，有一簇白花仍向上游伸根。";
    case "holdRoots": v.held=true; return "你借根床相连的细脉扎下神念。身后的花不再随水漂移。" + (v.rill ? "急水漫过涧口，露出高石梁上一条干路。" : "碎石涧里能听见松子落地，高石梁却满是滑苔。");
    case "openRill":
      v.rill=true;
      return "你扳开石闩。断流多年的药畦重新接到山泉，碎石涧被急水漫过；高石梁上的青苔却露出来了，兽蹄可以从那里绕开药根。";
    case "lureBeast": case "lureRidge":
      if ((kind === "lureRidge") !== v.rill) {
        v.startled=true;
        return v.rill ? "守兽刚踏入涧口便被急流冲退，惊得伏低双角。药根仍有神念护着。留一月候它平息，再试那道干燥的高石梁。" :
          "空槽旁的高石梁青苔湿滑，兽蹄打滑，守兽退回泉眼低吼。神念护住了根。候它一月再试；碎石涧里还听得见松子滚动。";
      }
      v.lured=true;
      return (v.rill ? "你在高石梁上拨落山果。守兽沿露出的干脊上山，脚下新渠一路流进山下的药畦。" : "本体踩开碎岩，把泉声引到干涧；守药兽循声跳过沟去。") + "神念仍守着药根，亲见药气如何穿过倒流。";
    case "settleBeast":
      v.startled=false;
      return "你将气息藏进山风，守根一月。守兽低头饮泉，受惊时踩乱的泥印还在，可以改走另一条路。";
    case "pickRipe": case "shareRemedy": case "tendSeed":
      v.outcome=kind === "pickRipe" ? "ripe" : kind === "shareRemedy" ? "shared" : "seed";
      return (kind === "pickRipe" ? "你摘下最后一枚熟药，自行循根收念。枝梗留着空萼，这一季已无药可分。" :
        kind === "shareRemedy" ? "你分一半熟药给阙行舟。他把药封入瓷瓶，你沿根须重演药气倒行的路径。" :
        "你留下母株与种荚，只取一线根须。稳婴清气沿须回到本体，明年山阴还能开花。") + "无春药谷实证。" + grant(j,180);
    case "tieCord": k.roped=true; return "你将绳一端系在实碑，一端缠腕。风吹过碑面，返路仍握在手中。";
    case "turnStone": k.layers=1; return "你把第一面石碑转向落星。正面显出启航年的江图，背面有一条河逆着星影流。";
    case "enterStone": {
      const returning = k.layers >= 2;
      k.inside = true;
      k.layers = Math.max(2, k.layers);
      return (returning ? "神念循旧绳回到碑阴，先前辨出的刻线仍在。" : "本体抵住石轴，神念循绳进入碑阴。") +
        (k.layers === 3 ? "第三层星孔仍对着闸外的灯。" : "水中的亮星随每一圈波纹向外飘，头顶那两颗暗星却始终夹着碑前留下的山影。");
    }
    case "retreatStone": k.inside=false; return "你循绳收念，石背风声擦着绳尾而过。已辨的星层仍留在碑上，可再探或离开。";
    case "followReflection": k.inside=false; return "你追着水面那颗最亮的星越过闸影，一阵湿风却把你送回原碑。水里有几圈浪，亮星就有几道；碑面那双承着山影的暗星纹丝未动。第二层仍在，可循绳重入核对。";
    case "readStars": k.layers=3; return "你自碑背仰观，正面的山影正好填上碑阴的空星。第三层刻的是越闸后仍可重立的返识坐标。";
    case "recallStone": k.recalled=true; k.inside=false; return "你沿绳回到星光下，闭眼仍能在闸后重立一道返标。无字碑林实证。" + grant(j,180);
    case "chooseRidge": case "chooseOrchard":
      t.bank=kind === "chooseRidge" ? "ridge" : "orchard"; t.nearRead=t.guard=false;
      return t.bank === "ridge" ? "水手将舟首转向青嶂背水湾。由此越过三重山影，才见山口下旧水桩。" : "水手把缆移到南岸，空舟将沿药乡旧堤回泊；那里的梨根一直伸到堤下。";
    case "readNear": t.nearRead=true; return trialReadings(j).nearText + "渡工将竹简封好，待你在接舟岸亲自核对。";
    case "launchBoat":
      t.launched=true;
      if (t.bank === "ridge") t.ridgeAnchor="aboard";
      return "你松开缆绳。空舟从古渡越过第一道潮脊，身后岸灯渐成一点，对岸仍隔着群山。" + (t.ridgeAnchor ? "青嶂入湾最窄处还有一股侧冲。船头的豁齿铁锚连着双股索，到了再择处落锚。" : "");
    case "readFar": t.farRead=true; return trialReadings(j).farText + trialReadings(j).nearText + (t.pair === "forgeRoot" ? towlineReading(j) : "") + "两端水头相差两格，空船顺风而来，侧流却在把船尾拉向回汊。";
    case "braceStone": case "guardReach":
      if (t.pair === "forgeRoot") {
        if ((kind === "braceStone") !== (t.bank === "ridge")) {
          t.adrift=true;
          return "你守住的一侧毫无动静。另一头的缆骤然绷直，连舟带器胎被拖进回汊，副标还浮在水面。";
        }
        t.guard=true;
        return kind === "braceStone" ? "神念抵住摇晃的石脚，系在石上的缆绳终于松了半寸。舟首炉纹仍亮着。" : "神念托住被拖直的梨根，缠在根上的缆绳松下来。舟首仍迎着潮壁。";
      }
      t.guard=true;
      return t.pair === "steleForge" ? "神念越过水下封纹，在归路背面另立一标。两点灯光隔闸相望，外层水纹可切。" :
      "本体镇住上游药引，神念穿过水闸，把标绳系到下游堤脚。上游药气不再倒卷，两端灯火同时应答。";
    case "workCurrent": case "divertVein": case "cutReturn":
      if (kind === "cutReturn" || (!t.guard && kind !== "divertVein")) {
        t.adrift=true;
        return t.pair === "forgeRoot" ? "斩纹劈开眼前白浪，绷紧的岸缆猛地一扯，船首被推入回汊。副标还亮着；器胎的吊索已经吃满了力。" :
          t.pair === "steleForge" ? "归路的星纹熄了一截。空舟离开视野，外侧副标还在摇动；可循标接回已测的航段。" :
          "你顺亮水纹牵船，药性也随水倒卷。舟身偏进闸后回汊，下游副标留下了它的位置。";
      }
      t.fused=true;
      return (kind === "divertVein" ? "神念辨清根下空脉，本体按亲拓的引锋符改斩，反震泄入空床，活根与小舟都保住。" :
        t.pair === "forgeRoot" ? "神念稳住岸缆，本体循炉纹劈开潮壁。白浪从船底两侧分过，空舟完好地滑入湾中。" :
        t.pair === "rootStele" ? "你留在上游的神念压稳药性，本体站在下游返标，逆水牵动船头。药色留在根床，两端灯同时闪了三次，舟过闸心。" :
        "本体切开外层封纹，绕在内层的返识标仍亮。神念引着船尾在闸后折返，一星舟灯穿过浪幕。") + "你头一回合用两法，护着空舟过了回流。" + grant(j,120);
    case "recoverBoat":
      t.adrift=false;
      if (t.pair === "forgeRoot") {
        t.guard=true;
        t.fused=true;
        return "你截断器胎吊索，器胎沉底。神念攥住松开的岸缆，本体趁舟身变轻破浪拖舟进湾。潮尺留住了，淬器的机会随器胎沉入回汊。" + grant(j,120);
      }
      return "你沿副标下到回汊，与船工重新拖带一个月，将空舟牵回险口。两岸已读的水尺与守住的阵位仍在。";
    case "takeShadowReach": case "receiveBoat": {
      t.returned=true;
      let approach="";
      if (t.ridgeAnchor === "aboard") {
        t.ridgeAnchor=kind === "takeShadowReach" ? "kept" : "set";
        approach=t.ridgeAnchor === "kept" ? "你认出三桩之间折返的叶脉，照当年空车过水的弯折拨正船首。白浪在外侧扑空，豁齿铁锚和双股索一并收上岸。" : "你将豁齿铁锚从船头垂入石喉。双股索一紧，船尾稳稳转过侧浪；锚爪卡死在桩下，割索以后仍留在那里。";
      }
      return approach+"舟底擦上湿石。你亲手接缆，取回出发时留下的古渡水签，与此岸的水位合缀成册。两岸试航至此完成，回静室积至1199可定域叩关。";
    }
    case "advanceLate":
      if (confirmNascentLate(j.growth, t.returned)) j.confluence = true;
      return "你重演空舟入湾时的两岸水势。神念守住另一端，本体将其间那一小片天地稳稳合住。元婴后期，修为1200；可再赴接舟岸护人定阵。往后要将两岸潮息合一，亲自教渡工辨潮，能把水上所见带回静室。";
    case "holdDomain": t.domain=true; return "你把潮眼与落水的渡工一并圈入小域。外面江潮越堤，域内的竹篙却立得笔直；待渡工登岸，你才撤去神通。";
    default: throw new Error("未结算的两岸行动");
  }
}
