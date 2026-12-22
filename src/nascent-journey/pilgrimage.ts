import type { State } from "../world";
import type { Expedition } from "../expedition/rules";
import { landingRecord } from "./lock-convoy";
import { journeyMonths, type JourneyPlace, type NascentJourney } from "./state";
import { canReachEstate } from "./fullworks-state";
import { monumentNames, monumentSites } from "./pilgrimage-state";

export const pilgrimageSites = {
  gatherUnity:["estate","trialBank","furnace"], raiseMonument:["estate","trialBank","furnace"],
  visitEstate:["ferry"], watchPearWater:["orchard"], watchEstateIrrigation:["estate"],
  handOverGauge:["ferry"], receivePublicBoat:["trialBank"], lendStarAnchor:["furnace"], seeTravelerReturn:["gate"],
  sweepSnowPass:["pass"],
} satisfies Record<string, JourneyPlace[]>;
export type PilgrimageMove = keyof typeof pilgrimageSites;
export const isPilgrimageMove = (kind:string):kind is PilgrimageMove => Object.hasOwn(pilgrimageSites,kind);

const copy = {
  gatherUnity:["亲手归一收念","把留在两端的神念一并收回，看这条路还能不能走通。"],
  raiseMonument:["在此立碑","把实测的走向留在现场，让后人能自己读懂这一道。"],
  visitEstate:["循药渠赴晴川药庄","沿着药乡下游的旧药渠，踏虚抵达晴川药庄的分水口。"],
  watchPearWater:["走到石槽边看放水","昔年梨根底下的石槽连年干裂。今日一名看园人守着两道闸板，等轮到末田。"],
  watchEstateIrrigation:["放手让药农开渠","第一名药农掀开沟口的小板，后田的人尚在等水。看看你收回神念以后，末畦还能不能喝到这道水。"],
  handOverGauge:["把水尺交给当值船工","晨潮上来，头船装药，二船载客。船工在桩边举起旧水尺，等你把放行的位置让给他。"],
  receivePublicBoat:["在侧堤等第二班船","听见上游的钟声，堤脚已有挑担人等船。此番掌舵与接缆都由船工自己来。"],
  lendStarAnchor:["把备用归锚借给测路人","她会带着手抄的星图，独自试过旧闸。"],
  seeTravelerReturn:["在旧闸候归程","旧闸背面的副标亮了一瞬。离开炉台的人正在辨别自己的来路。"],
  sweepSnowPass:["一剑分开满关风雪","近车停在旧关石边，山腰和关门下也各有一盏车灯。越过关石，剑锋便能照见两条山道。"],
} satisfies Record<PilgrimageMove,[string,string]>;

const unityScenes = {
  lamp: "最后一缕神念从药庄末畦回到眉心。你撤了掌力，细水仍轮流注进两道药渠。元婴归一，婴元2400，圆满。",
  locks: "你同时松开上下游的闸索。神念循最后一声钟从古渡回到侧堤。头舟已经靠岸，后舟正依次入湾，水窗在你收功以后依旧合拍。元婴归一，婴元2400，圆满。",
  beacon: "星图错开半寸，你循留下的归锚独自回来。待炉外那一缕神念归身，旧闸外的标仍朝向人间。元婴归一，婴元2400，圆满。",
};
const inscriptions = {
  lamp:"碑上没有法诀。你刻下两道细水各要几息才到根边，又添一句：末畦得水，才算一轮。药农用湿手摸了摸石上那道最浅的凹线。",
  locks:"你把上下游两支水尺拓到一块青石上。船工用掌心比过两道线，在旁边刻下一只小船：等头舟过尾水，再放后舟。第一班药船系在碑下等潮。",
  beacon:"你把归锚的错刻拓进炉台的碑阴，留下半面空石。一个素未谋面的测路人读了两遍，在空石边刻下她自己的去向。",
};

const firstEscortMemory = {
  guarded: "当年守车尾，你就是在这样的篓绳旁架住了刀。",
  pursued: "当年你踏进车辙，两剑挑开刀背，篓绳连晃都没晃。",
  scattered: "当年你掩住郁青，半篓药沿着这样的车辙撒了一路。",
  stopped: "当年那人倒在车辙旁，伸出的手还差一步才够得着药篓。",
};

export function snowPassTracks(escort: Expedition): string {
  const memory = escort.cleared > 0 && escort.cargo && escort.cargo !== "tied"
    ? firstEscortMemory[escort.cargo] : "";
  return "关石背风的一面还留着旧绳磨出的槽。" + memory +
    "两行新车辙从石旁分开，一行下山，一行拐过远处的雪脊。";
}

export function pilgrimageError(j:NascentJourney, kind:PilgrimageMove) {
  const plan = j.works.plan, p = j.pilgrimage;
  if (kind === "visitEstate") return canReachEstate(j) ? "" : "先照守灯续脉图接好水渠，才能循水找到药庄。";
  if (kind === "gatherUnity" || kind === "raiseMonument") {
    if (plan === "none" || j.location !== monumentSites[plan]) return "先回到当初留下神念的阵眼。";
    if (j.fullWorks.phase !== 3) return "两端还离不得你的神念，暂时不能收回。";
    if (kind === "gatherUnity") return j.growth.cultivation === 2399 ? "" : j.growth.cultivation === 2400 ? "元婴已圆满。" : "须先回静室将婴元修至2399。";
    return j.growth.cultivation !== 2400 ? "尚未归一收念。" : p.monument ? "此地的碑已经立起。" : "";
  }
  if (!p.monument) return "圆满后在收念处立碑，留下亲证的办法，再访故地。";
  switch (kind) {
    case "watchPearWater": return plan !== "lamp" ? "此地尚无守灯工程。" : p.first ? "你已见到故乡依次放水。" : "";
    case "watchEstateIrrigation": return plan !== "lamp" ? "此地尚无守灯工程。" : p.second ? "你已在末畦亲见药农自主分水。" : "";
    case "handOverGauge": return plan !== "locks" ? "此地尚无共闸航班。" : p.first ? "水尺已经在当值船工手中。" : "";
    case "receivePublicBoat": return plan !== "locks" || !p.first ? "去古渡把第一班船的水尺交给船工，侧堤才有船可接。" : p.second ? "药船与客船均已靠埠。" : "";
    case "lendStarAnchor": return plan !== "beacon" ? "此地尚无可传给旁人的归锚。" : p.first ? "测路人已携锚独行。" : "";
    case "seeTravelerReturn": return plan !== "beacon" || !p.first ? "炉台的测路人尚未携锚出发。" : p.second ? "独行者已凭副标自行归来。" : "";
    case "sweepSnowPass": return p.pass ? "车队已经出了关，雪廊仍通。" : "";
  }
}

function snowPass(s: State) {
  if (s.journey.main === "spring") return {
    label: "以长春诀唤醒雪下草木",
    detail: "旧关石下还压着一截青藤。顺着它探去，两条山道下都有草根相连。",
    result: "你俯身点醒石下的青藤。两道青意越过层峰，冻土间万千草茎一齐抬头，将厚雪托向道旁。第一辆药车过关时，远山那头也摇起了报平安的灯。",
  };
  if (s.journey.main === "breath") return {
    label: "运归元息引雪归谷",
    detail: "近车的灯焰向山里偏，远处两盏却迎风往外倒。两股山风正好在关前交汇。",
    result: "你在关石旁缓缓吐出一息。两山之间的风随之一转，积雪腾空，沿着山谷奔流而下。药车穿过雪幕，三盏灯连晃都没晃。",
  };
  if (s.journey.equipped === "sword") return {
    label: copy.sweepSnowPass[0], detail: copy.sweepSnowPass[1],
    result: "你越过旧关石，凌空一剑。雪浪一路分到远山。近车先从你脚下过，待你收剑，最远那盏药灯也穿过了关门。",
  };
  return {
    label: "并指分开满关风雪", detail: "雪埋了两条山道。循三盏车灯定准方向，分念护车。",
    result: "你并指一划，两道气劲沿山脊分开雪浪。近车从你脚下过时，最远那盏药灯也穿过了关门。",
  };
}

export function resolvePilgrimage(s: State, kind:PilgrimageMove):string {
  const j = s.nascentJourney;
  const p = j.pilgrimage, plan = j.works.plan;
  if (kind === "gatherUnity" && plan !== "none") {
    const unspent = j.growth.insight;
    j.growth.cultivation = 2400;
    return unityScenes[plan] + (plan === "locks" ? landingRecord(j) : "") + (unspent ? `余下${unspent}点心得随收念归入此生实证。` : "");
  }
  if (kind === "raiseMonument" && plan !== "none") { p.monument=true; return inscriptions[plan]; }
  switch (kind) {
    case "watchPearWater":
      p.first=true;
      return "你站到老梨树下面。看园人用木瓢扣了两声。「开哪块？」「第二块！」孩子应声抽开闸板。水先沿老梨根走，随后薄薄一线也到了末田。没人回头请你再发一次功。";
    case "watchEstateIrrigation":
      p.second=true;
      return "药农按碑上两道浅刻轮换水板。上畦水刚够润土便止，下畦的幼苗也喝上了水。有人把掘井的铁锹收进棚里，替下一轮值水人留下半碗茶。";
    case "handOverGauge":
      p.first=true;
      return "你从桩前退开。船工独自按尺放出头班药船。「客船慢着！等这道浪过去。」尾水退过刻线，他才朝第二班客船挥旗。两船先后出古渡，侧堤的挑担人已经听见了钟。";
    case "receivePublicBoat":
      p.second=true;
      if (j.fullWorks.landing === "lostSkiff") return "两班正船按刻抵埠。侧汊的人还在等，闸工让客舟另停一趟，把原先靠小艇接送的人也渡过来。";
      if (j.fullWorks.landing === "lostSeed") return "头舟卸下药箱，客船照常靠岸。领种的农人把空筐扣在码头，只能等下一批粮种。";
      return "先听见药箱落地，过了一阵才听见孩子喊岸。第二班客船循水窗抵埠。船工自己套上缆，擦掉黑板上旧时的「候仙师」，换上明日两班的时辰。";
    case "lendStarAnchor":
      p.first=true;
      return "你把自己的归锚留在副星架，测路人把去程方位记在手腕上。主灯熄后，她独自越过旧闸；炉旁仍可看见副星架的亮点。";
    case "seeTravelerReturn":
      p.second=true;
      return "测路人从副标一侧走了回来，伸手在石龛边扶了一把。她朝你笑道：「主灯一灭，我差点掉头。再看一眼，背面那点光还在。」她将走过的那条线补到图上，留在石龛里，给下一位问路的人。";
    case "sweepSnowPass":
      p.pass=true;
      return snowPass(s).result;
    default: throw new Error("此事须在巡游现场结算。");
  }
}

export function pilgrimageCopy(s: State, kind:PilgrimageMove):[string,string] {
  if (kind === "sweepSnowPass") {
    const { label, detail } = snowPass(s);
    return [label, detail];
  }
  return copy[kind];
}

const stoneRoutes = {
  lamp: ["visitEstate", "循药渠赴晴川药庄"],
  locks: ["followBoat", "循灯赴接舟岸"],
  beacon: ["flyFurnace", "飞赴云外铸天炉"],
} as const;

export function unityTravelCopy(j: NascentJourney, move: string): [string, string] | undefined {
  const plan = j.works.plan;
  if (plan === "none" || j.fullWorks.phase !== 3 || j.pilgrimage.monument) return;
  const site = monumentSites[plan], stone = monumentNames[plan];
  const missing = 2399 - j.growth.cultivation;
  if (move === "returnFerry" && j.location === site && missing <= 0) {
    const task = missing === 0 ? "收念" : "立碑";
    return ["折返古渡", `尚未${task}。眼下便能在${stone}旁${task}，若先回古渡，日后还得再来一趟。`];
  }
  const [route, label] = stoneRoutes[plan];
  if (j.location !== "ferry" || move !== route) return;
  if (missing > 0) {
    const out = journeyMonths("ferry", site, j.furnace.bridgeBroken)!;
    const back = journeyMonths(site, "ferry", j.furnace.bridgeBroken)!;
    return [label, `离收念还差${missing}点婴元。此行往返${out + back}个月，可先回静室修至2399。`];
  }
  return [label, missing === 0 ? `婴元已足。到${stone}旁收念，便可就地立碑。` : `上回收念的地方还留着空石基。回${stone}旁立碑。`];
}

export function pilgrimageView(j:NascentJourney) {
  const p = j.pilgrimage, plan = j.works.plan;
  if (j.growth.cultivation < 1800) return {description:"", moves:[] as PilgrimageMove[]};
  const moves = (Object.keys(pilgrimageSites) as PilgrimageMove[]).filter(kind =>
    (pilgrimageSites[kind] as JourneyPlace[]).includes(j.location) && !pilgrimageError(j,kind));
  let description = "";
  if (j.growth.cultivation === 2400 && plan !== "none") {
    if (!p.monument) description = j.location === monumentSites[plan]
      ? "最后一缕神念归了位，远处的灯火依旧安稳。收念处的石基还空着，可以亲手立碑。"
      : `最后一缕神念已收回。${monumentNames[plan]}旁还留着空石基，等你回去立碑。`;
    else if (j.location === "pass") description = p.pass ? "雪廊一直开到关外，两行车辙都通往晴天。" : "横雪堆到近车的轮毂。越过关石望去，山腰和关门下也亮着药车的灯。";
    else if (plan === "lamp" && j.location === "orchard") description = p.first ? "两道木板轮流开落。老树下的细水沿沟走，挑水的空桶已挪去装梨。" : "梨根边的分水槽有了第二块木板。园里的人也开始自己轮班。";
    else if (plan === "lamp" && j.location === "estate") description = p.second ? "上田收口，末畦来水。药农轮流开板，药畦青到了坡脚。" : "原本总是先干的末畦，还有人守着一小块木板等水。";
    else if (plan === "locks" && j.location === "ferry") description = p.first ? "当值船工带着水尺，下一班船在岸边装药。" : "船工守在新刻的公用潮尺前，等头班晨潮。";
    else if (plan === "locks" && j.location === "trialBank") description = p.second ? "两班船的时辰晒在岸石上。药箱有人接，孩子从客舟上跳到堤边。" : p.first ? "上游两声钟相隔一阵。承药的头舟快到，客舟仍在下一道弯外。" : "侧堤已经铺好木板。古渡船工还在等第一班开航。";
    else if (plan === "beacon" && j.location === "furnace") description = p.first ? "副标仍在炉台外亮着，石上多了一行别人的笔迹。" : "炉台风大，有人用两枚碎石压住纸角，伏在碑旁抄图。";
    else if (plan === "beacon" && j.location === "gate") description = p.second ? "石龛内收着独行者留下的新图，后来的访客已经翻过第一页。" : p.first ? "主标熄灭，副标在闸后微亮。测路人该从那一侧回来。" : "旧闸背后的副标仍朝向人间，等下一位自己找归路的人。";
    else if (p.first && p.second) {
      description = ({
        lamp:"梨根和末畦都已见水。园中人与晴川药农照着同一轮时辰换板。",
        locks:"古渡的水尺如今在船工手里。药船、客船照着侧堤的班次牌往来。",
        beacon:"炉台的副标仍亮着，先行者留下的归图已传到旧闸石龛。"
      })[plan];
    } else {
      description = ({
        lamp: p.second ? "晴川末畦已得水。药乡旧梨园里也传来开渠的木瓢声。" : p.first ? "梨根已得水，晴川药庄的末畦还在等轮次。" : "药乡梨园和晴川药庄的分水板旁，各有人等下一轮水。",
        locks:p.first ? "古渡船工已经放行。去接舟侧堤，看第二班载客船能否自行抵埠。" : "古渡船工等着接手水尺，接舟侧堤的挑担人等着首班公船。",
        beacon:p.first ? "测路人已携归锚离开炉台。半开天门的背星图旁，也许能候到她的归程。" : "云外炉台来了一位独行的测路人，想借你的归锚去看看旧闸。"
      })[plan];
    }
  }
  if (plan === "locks" && j.location === "trialBank" && p.second) description += landingRecord(j);
  if (j.location === "gate" && p.monument && j.ending.outcome === "none") {
    if (j.war?.siege === "broke") description = "旗阵已撤，三片残印在门石前微微发热。";
    else if (j.war?.siege === "shared") description = "七面小旗排到侧门，领路的孩子还在朝你招手。";
    else if (j.war?.siege === "ceded") description = "门石背后露出一道暗阶，正通向勘尺。";
    else if (plan === "lamp") description = "旧界闸下的水面映着一线灯火。";
    else if (plan === "locks") description = "旧界闸的勘尺贴在门缝旁。远处传来下闸的钟声，隔着门石还能听见回响。";
  }
  return {description,moves};
}
