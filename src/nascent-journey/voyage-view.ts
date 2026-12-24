import { towlineReading } from "./tide-readings";
import type { NascentJourney } from "./state";
import type { NascentJourneyMove } from "./rules";

import { nascentEvidenceCount } from "./growth";
import { pilotageLabels } from "./pilotage";
import { queRemedyYears } from "./people-history";

type Copy = [string, string];
export const voyageCopy = {
  ...pilotageLabels,
  flyValley: ["循枯水线赴断潮山", "几重旧水线刻在山腰，一脉细泉还在向山阴流。"],
  flySteles: ["迎星光访无字碑林", "旧界闸外有石影迎星而亮；可以独自前去系绳探碑。"],
  surveyPeaks: ["对照历年峰影", "旧水痕比眼前的山脊高出一截。循旧痕找出活水仍经过的根床。"],
  openRill: ["掀开药畦旧水槽","槽下几畦地正干裂。引水能养活下游幼苗，碎石涧也会被淹。"],
  lureRidge: ["沿高石梁引兽","踩过高处窄梁，脚下的碎石涧绕到兽后。"],
  settleBeast: ["候守兽回泉","在泉外调息一月，待守兽重新卧下。根床仍由神念护着。"],
  retreatStone: ["趁风起前撤念","暂时离开碑阴，保留已读层数。重入时可从旧处续读。"],
  holdRoots: ["分念守住根床", "将神念留在水下活根，本体腾手引开守药兽。"],
  lureBeast: ["沿碎石涧引兽", "向下游碎石涧落足。干石能传声引兽，水漫过石头后脚下容易打滑。"],
  pickRipe: ["摘下熟药", "取走此季成熟的一株，辨出药性逆水时的走向。"],
  tendSeed: ["留果养根", "把药种送回泉眼，守到下一拨细根抽芽。"],
  shareRemedy: ["与阙行舟换药引", `给阙行舟半枚熟药，可为他延寿${queRemedyYears}年。你换得药引，根床留给山民。`],
  tieCord: ["系下返识绳", "独行也能给神念留一条归路。"],
  turnStone: ["转动碑面迎星", "本体缓缓转碑，让第一层字在斜光里现形。"],
  enterStone: ["分念入碑背", "本体留在碑前，神念绕到碑阴，寻找纸上没有的第二层。"],
  readStars: ["对准天顶双星", "用本体留下的不动刻线与天顶星位相合。"],
  followReflection: ["追随水中亮星", "水里的星影最亮，每起一阵波纹，它就在碑背偏过一线。"],
  recallStone: ["循绳收念返身", "趁风尚未封住回路，带着已读出的碑层回来。"],
  pairForgeRoot: ["合参炉纹与活根", "试用炉纹破潮。反震会循水入根，须让根床同舟一起活下来。"],
  pairRootStele: ["合参活根与碑文", "上游稳住活性，下游凭碑法穿闸认标。两岸须能同时回应。"],
  pairSteleForge: ["合参碑文与炉纹", "神念能隔闸照舟。若斩断内层归纹，船也会失去归航的参照。"],
  chooseRidge: ["把接舟灯定在青嶂", "接舟处在青嶂峡口。寄灯上山，隔百里雪水应答。"],
  chooseOrchard: ["把接舟灯定在药乡", "接舟处在药乡外河。让老梨根下的石埠应答。"],
  readNear: ["量古渡起航水位", "认下起航时的湿痕，回流经过对岸后可作比照。"],
  launchBoat: ["寄念入舟 · 穿越潮隙", "将分念留在阵舟上。本体循云路赴对岸，试一试两岸能否同入一域。"],
  followBoat: ["本体越江 · 追索分念", "脱离古渡，循天上灯号飞往接舟处。"],
  readFar: ["量接舟岸水位", "把近岸的湿痕与古渡的读数相对，看清实际回流。"],
  braceStone:["抵住岸石","石脚和水下根须之间，缆绳绕了一个弯。神念只能照住一头。"],
  guardReach: ["分念守住受压处", "在发力前先护住会被反震波及的那一处。"],
  workCurrent: ["以所得处置回流", "本体与神念各自有一处要顾。"],
  cutReturn: ["斩靠舟的内层归纹", "此纹牵着船影与回程。斩下去，船可能脱离主标。"],
  divertVein: ["循引锋符改斩空脉", "让剑锋绕过有活根的水脉，切在空处。"],
  recoverBoat: ["循副标唤回分念", "循灯号重新锁定阵舟，稳住神识再试。"],
  takeShadowReach:["循三桩阴影接舟","临岸前一道侧浪横扫桩头。你曾亲自打通三桩阵脉，从桩影绕入可留下船头铁锚。"],
  receiveBoat: ["收回分念 · 合两岸潮尺", "两处潮痕相合的一瞬，将两岸的方位一同印入识海。"],
  holdDomain: ["定住水阶护渡工", "圈住水阶，先把人接到身边。岸外的排水筒和长索会被回潮带走。"],
  advanceLate: ["定域突破后期", "以两岸亲测的回流重现空间的边界，在静室定域收功。"],
} satisfies Record<string, Copy>;

export function voyageActionCopy(j: NascentJourney, kind: keyof typeof voyageCopy): Copy {
  const v = j.voyage;
  if (kind === "enterStone" && j.steles.layers >= 2)
    return ["循旧绳重入碑阴", "已辨的刻线还在，可接着对照星位。"];
  if (kind === "receiveBoat" && v.ridgeAnchor==="aboard") return ["在石喉布锚接舟","铁爪咬石，双股索能顶过最后一道侧冲。这枚锚会留在石喉里。"];
  if (kind === "followBoat" && v.returned) return [v.bank === "ridge" ? "重访青嶂背水湾" : "重访药乡旧堤","空舟已系在对岸石桩。循先前量定的航路，回访渡工。"];
  if (v.pair === "forgeRoot" && kind === "recoverBoat") return ["弃器胎，拖舟进湾","截断吊索，仍能带回潮尺、晋入后期。这一炉器胎将沉底。"];
  if (v.pair === "forgeRoot" && kind === "launchBoat") return ["带淬器胎放舟","舟侧悬着一枚器胎。完整过潮可将出战的一阶主器淬至二阶，其他情形可收玄铁一份。"];
  if (kind === "guardReach") {
    if (v.pair === "forgeRoot") return ["托住水下根须", "神念沉进水下，托起绕在根须上的岸缆。"];
    if (v.pair === "rootStele") return ["守住上游，分念穿闸立标", "上游压住药性，本体仍在古渡；神念先越闸，让两岸的灯一同应声。"];
    if (v.pair === "steleForge") return ["在外层碑背留下返识标", "留一处归路。即使斩偏，舟影还有副标可循。"];
  }
  if (kind === "cutReturn" && v.pair === "rootStele") return ["追亮纹顺流牵舟","水纹亮处看似通畅，药屑却在亮处打转。要试着顺它牵船吗？"];
  if (kind === "workCurrent") {
    if (v.pair === "forgeRoot") return ["挥炉锋斩开潮壁", "舟首对着浪脊，舟尾的岸缆还拴在堤上。"];
    if (v.pair === "rootStele") return ["沿两岸灯标逆牵舟头", "上游压住逆涌，下游沿灯标把船引离倒卷的亮水纹。"];
    if (v.pair === "steleForge") return ["斩外层横潮纹", "外层横纹截住水面；舟影随内层细纹起伏，须给它留路。"];
  }
  return voyageCopy[kind];
}

export function voyageMoves(j: NascentJourney): NascentJourneyMove[] {
  const v = j.voyage, g = j.valley, t = j.steles;
  const moves: NascentJourneyMove[] = [];
  if (j.location === "valley") {
    if (!g.surveyed) moves.push("surveyPeaks");
    else if (!g.held) moves.push("holdRoots");
    else if (g.startled) moves.push("settleBeast");
    else if (!g.lured) moves.push("lureBeast","lureRidge");
    else if (g.outcome === "none" && j.people?.trail !== "tracks") moves.push("pickRipe","tendSeed","shareRemedy");
    if (g.surveyed && !g.lured && !g.startled && !g.rill) moves.push("openRill");
    return [...moves,"returnFerry"];
  }
  if (j.location === "steles") {
    if (!t.roped) moves.push("tieCord");
    if (t.layers === 0) moves.push("turnStone");
    if (t.layers >= 1 && !t.inside && !t.recalled) moves.push("enterStone");
    if (t.inside && t.layers < 3) moves.push("readStars","followReflection");
    if (t.inside) moves.push(t.layers >= 3 ? "recallStone" : "retreatStone");
    return [...moves,"returnFerry"];
  }
  if (j.location === "trialBank") {
    if (!v.farRead) moves.push("readFar");
    if (v.adrift) {
      moves.push("recoverBoat");
      if (v.backwater && v.bank === "ridge") moves.push("followBackwater");
      if (v.lamp === "ready") moves.push("raisePilotLamp");
      if (v.bank === "orchard" && g.outcome === "seed") moves.push("rootTow");
      if (j.furnace.outcome === "shared" && g.outcome === "shared") moves.push("queTow");
    }
    else if (!v.fused && v.farRead) {
      if (!v.guard && v.pair !== "rootStele") moves.push("guardReach");
      if (!v.guard && v.pair === "forgeRoot") moves.push("braceStone");
      moves.push("workCurrent");
      if (v.pair === "steleForge" || v.pair === "rootStele") moves.push("cutReturn");
      if (v.pair === "forgeRoot" && j.furnace.outcome === "rubbing") moves.push("divertVein");
    } else if (v.fused && !v.returned) {
      moves.push("receiveBoat");
      if (v.ridgeAnchor==="aboard" && v.ridgeSurvey?.crossed) moves.push("takeShadowReach");
    }
    if (v.returned && j.growth.cultivation >= 1200 && !v.domain) moves.push("holdDomain");
    return [...moves,"returnFerry"];
  }
  if (j.location !== "ferry") return [];
  moves.push("flyValley","flySteles");
  if (j.growth.cultivation < 600 || nascentEvidenceCount(j) < 2) return moves;
  if (!v.launched) {
    if (v.lamp === "none") moves.push("makePilotLamp");
    if (v.pair !== "forgeRoot" && j.furnace.recalled && g.outcome !== "none") moves.push("pairForgeRoot");
    if (v.pair !== "rootStele" && t.recalled && g.outcome !== "none") moves.push("pairRootStele");
    if (v.pair !== "steleForge" && j.furnace.recalled && t.recalled) moves.push("pairSteleForge");
    if (v.pair !== "none") {
      if (v.bank !== "ridge") moves.push("chooseRidge");
      if (v.bank !== "orchard") moves.push("chooseOrchard");
      if (v.bank !== "none") {
        if (!v.nearRead) moves.push("readNear");
        if (v.pair === "rootStele" && v.nearRead && !v.guard) moves.push("guardReach");
        if (v.nearRead) moves.push("launchBoat");
      }
    }
  }
  if (v.launched) moves.push("followBoat");
  return moves;
}

export function voyageDescription(j: NascentJourney): string {
  const v = j.voyage, g = j.valley, t = j.steles;
  if (j.location === "valley") {
    if (j.people?.trail === "tracks") return "熟药已被阙行舟摘走。山梁上还有他的脚印，泉水正从空萼往根里走。";
    if (j.people?.trail === "root") return "阙行舟带熟药离了山。你从空萼下的根须辨出倒流药性，留下根床与种荚。药谷亲证已入行卷。";
    if (j.people?.trail === "exchanged") return `阙行舟封起半瓶熟药下山，可延寿${queRemedyYears}年。你得了药引，泉边还留着活根。药谷亲证已入行卷。`;
    if (g.outcome === "ripe") return "药香留在指间，根床上空出一窝春泥。回望断潮山，旧水线还悬在高处。";
    if (g.outcome === "seed") return "根须旁留着新芽，泉水顺着你守住的根床流到下游药畦。";
    if (g.outcome === "shared") return `阙行舟带着分到的半枚熟药下山，可延寿${queRemedyYears}年。溪边的药根仍在，你得了药引。药谷亲证已入行卷。`;
    if (g.lured) return "守兽已离开根床。泉边还剩一枚熟药，根床的嫩芽正浸在泉水里。";
    if (g.startled) return "守兽伏低头拦在泉边。山梁上传来一声长鸣，它的耳朵动了动。";
    if (g.held && g.rill) return "水已漫过碎石涧。神念守着泉根；上头石梁仍露出干燥的棱面。";
    if (g.held) return "神念在细根旁守住一捧泉。本体抬头，守兽的耳朵已转向上坡。";
    if (g.surveyed) return "旧水线下还有一股活泉。守兽在根床上刨土，白须已露出半寸。";
    return "对岸一线褪色的石痕高过峰头。去年此地还是山肩，今年药畦已露出水底。";
  }
  if (j.location === "steles") {
    if (t.recalled) return "三层星孔已读通。你循绳收回神念，碑背的返识坐标已收入行卷，可在旧闸另一侧重立归标。";
    if (t.inside && t.layers >= 3) return "第三层星孔对准了闸外的灯。返识绳另一头，本体仍在等这一缕神念回来。";
    if (t.inside) return "碑阴的两颗天星不动，涧中的亮星随水摇晃。本体的刻线仍压在那道不动的光上。";
    if (t.layers >= 2) return t.layers === 3
      ? "第三层星序已经辨清。神念已退到碑前，可循绳重入，把返识坐标带回。"
      : "已读到第二层，神念已退到碑前。返识绳还系着，碑阴留下的刻线可以接着对读。";
    if (t.layers > 0) return "碑面显出一层旧痕，第二层却藏在石背。远山已开始起风。";
    return "入夜后，空碑的棱线从山脊一直延伸到更远的山头。脚边有个系绳旧环。";
  }
  if (v.returned && j.location !== "trialBank") {
    const bank = v.bank === "ridge" ? "青嶂峡口" : "药乡梨渡";
    if (v.domain) return `古渡听见${bank}的回号，渡工已经安全登岸。两岸的灯还亮着。`;
    return j.growth.cultivation < 1200 ? `空舟停在${bank}。你已将两岸实测带回古渡，静室积至1199可定域。` :
      `灯号从${bank}传回。那边的渡工正等水阶落潮，可以从古渡循已测过的航路回访。`;
  }
  if (v.returned) return v.domain ? "渡工已踏过水阶。两岸的灯还照着同一条航线。" : "接回的空舟靠在石埠。下一股回流正要漫过渡工脚下的水阶。";
  if (j.location === "trialBank") {
    if (v.adrift && v.pair === "forgeRoot") return "器胎坠在舟侧，副标随着吊索往下沉。岸缆接得住舟，也可以趁吊索还在设法把两样一起牵回来。";
    if (v.adrift) return "空舟偏离主流。水面仍有一点断续的副标灯，循光可以救回。";
    if (v.fused && v.ridgeAnchor==="aboard") return "空舟穿过潮壁。贴岸一道侧流冲着桩头折回，船上豁齿铁锚还没下水。";
    if (v.fused) return "两股潮线终于分开。船尖再次对准石阶，缆绳即将擦过接舟桩。";
    if (!v.farRead) return "隔着整条大江，古渡只余一点灯色。尺身新露出一段湿亮的旧痕。";
    if (v.guard) return "远岸的守标已有回应。船首正横着一道白浪，本体仍能动手。";
    return v.pair === "forgeRoot" ? towlineReading(j) : "横潮纹拦在外层，内层细纹却追着船影移动。";
  }
  if (v.launched) return "空船已离古渡，横过白浪，正向江面最窄的一线行去。对岸灯仍在应答。";
  if (v.pair === "rootStele" && v.nearRead && !v.guard) return "上游的药引贴着逆水打转。古渡的本体须先压住它，让一缕神念越闸去接远岸的灯。";
  if (v.pair === "rootStele" && v.guard) return "药引在本体脚下落定，闸后的灯也回了一闪。空舟两端现在各有人守，可以解缆。";
  if (v.nearRead) return "近岸湿痕已经记下。空舟还系在岸边，松缆才能让水替两岸送信。";
  if (v.bank !== "none") return "远处出现接舟的灯。一场试航需要两岸各自量过的潮尺。";
  if (v.pair !== "none") return "古渡的石埠可以放舟。两条支流通向不同岸脚，接舟灯该立在哪一处？";
  return "潮尺刻在近岸石上。归舟卸下的一只轻艇空着，可以取两处亲证在今日的逆潮里一试。";
}
