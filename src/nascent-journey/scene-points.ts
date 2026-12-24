import type { SceneHotspot } from "../scene2d/NarrativeStage.vue";
import type { Point } from "../scene2d/navigation";
import type { JourneyPlace } from "./state";
import type { Witness } from "./people-history";

export interface JourneyPoint extends SceneHotspot {
  foot: Point;
  approach?: Point;
  actions: readonly string[];
  reading?: string;
  witness?: Witness;
}
export function withJourneyActor(point: JourneyPoint, speaker: string, actor: string, x: number, y: number): JourneyPoint {
  const label = point.label.includes(speaker) ? point.label : `${speaker} · ${point.label}`;
  return { ...point, kind: "person", speaker, actor, label, approach: point.foot, foot: { x, y } };
}
function point(id: string, label: string, x: number, y: number, footX: number, footY: number, actions: readonly string[]): JourneyPoint {
  return { id, label, x, y, foot: { x: footX, y: footY }, actions };
}

export const placeArt: Record<JourneyPlace, string> = {
  swordyard:"/art/sect-contest/tingsong-empty-v1.webp",
  estate: "/art/foundation-journey/herb-estate.webp",
  gate: "/art/nascent-journey/half-gate.webp",
  valley: "/art/nascent-journey/springless-valley.webp",
  steles: "/art/nascent-journey/star-steles.webp",
  trialBank: "/art/nascent-journey/ridge-bank.webp",
  home: "/art/foundation-growth/meridian-retreat.webp",
  ferry: "/art/nascent-journey/returned-ship.webp",
  orchard: "/art/nascent-journey/pear-orchard.webp",
  furnace: "/art/nascent-journey/cloud-forge.webp",
  pass: "/art/foundation-journey/snow-gates.webp",
};
export const terraceArt = "/art/nascent-journey/forge-terrace.webp";
export const orchardBankArt = "/art/nascent-journey/orchard-bank.webp";

// Feet stay on the nearest accessible bank or terrace when inspecting a distant object.
export const placePoints: Record<JourneyPlace, JourneyPoint[]> = {
  swordyard:[point("swordyard-path","松间归路",13,72,18,85,["returnHome"])],
  estate: [point("estate-road","下山归渡",22,70,31,82,["returnFerry"]),
    point("water-board","畦尾分水板",64,52,60,82,["feedBeds","yieldRoots","watchEstateIrrigation"]),
    point("estate-monument","山泉分水石",11,71,21,83,["gatherUnity","raiseMonument"])],
  gate: [
    point("back-chart","天门背星图",63,39,55,82,["steerMirror","steerGlare","repairFull","seeTravelerReturn"]),
    point("gate-winch","承闸铜盘",83,70,75,84,["halfOpen","brakeGate","shearCog","endowWatch"]),
    point("gate-skiff","回汊里的尺艇",71,58,65,83,["hookRidgeSkiff","throwRidgeCrest","saveDial","saveHull","liftRidgePilot","readSkiffDial","bringBackFloat"]),
    point("gate-boat","门下勘测舟",54,58,57,84,["haulGateBoat","twinSounding"]),
    point("gate-bank","岸脚悬灯",77,44,62,83,["shieldGateBank","rootCradle"]),
    point("gate-archive","守闸旧录",33,73,37,86,["readGateArchive"]),
    point("gate-vein","三水分汊处",37,59,52,83,["blameDarkBank","blameOpenGate","traceSideVein"]),
    point("gate-return","回望古渡",21,39,32,83,["returnFerry"]),
  ],
  valley: [
    point("summits","山壁旧水线",38,34,50,71,["surveyPeaks"]),
    point("rill", "古水槽", 29,68,46,83,["openRill","divideSpring"]),
    point("root-bed","泉下活根",86,51,75,74,["graftSpring","cutFruit","holdRoots","pickRipe","tendSeed","soundSideVein"]),
    point("valley-beast","守药兽",62,65,57,80,["splitLedge","forkCall","lureBeast","lureRidge","settleBeast"]),
    point("remedy-trader","上坡药路",42,60,47,79,["shareRemedy","offerTrailMedicine"]),
    point("valley-return","归渡山道",18,77,34,88,["returnFerry"]),
  ],
  steles: [
    point("cord","系绳石环",30,66,34,84,["tieCord","recallStone","retreatStone"]),
    point("stone-face","向星碑面",69,42,59,83,["turnStone","rubGateCopy"]),
    point("stone-back","碑阴星孔",84,53,66,83,["enterStone","readStars","followReflection"]),
    point("stele-return","返渡石径",20,74,32,85,["returnFerry"]),
  ],
  trialBank: [
    point("su-signal","返舟芦灯",20,55,36,85,["meetSuPilot","suHighLamp","suRefloat"]),
    point("su-watch","学徒的候潮索",41,72,48,87,["suTeachOne","suTeachTwo","suRetryWatch"]),
    point("public-bell","下闸铜齿",54,47,57,85,["delayThree","delayFour","repairFull","leaveHelm","receivePublicBoat"]),
    point("lock-monument","双岸水则石",43,66,48,84,["gatherUnity","raiseMonument"]),
    point("far-gauge","接舟岸潮尺",69,53,71,86,["readFar","readGateFar"]),
    point("downstream","神念守处",29,37,72,86,["guardReach"]),
    point("stone-foot","系缆岸石",49,77,57,90,["braceStone"]),
    point("current","相撞的潮线",51,62,62,88,["workCurrent","cutReturn","divertVein"]),
    point("signal","失舟副标",30,59,62,88,["recoverBoat","followBackwater","raisePilotLamp","rootTow","queTow"]),
    point("drain","倒灌的竹筒",70,68,68,86,["drainSteps"]),
    point("snag","咬索的断桩",81,57,77,86,["freeTowline"]),
    point("freight","末舟种袋",36,60,56,85,["soundKeel","dropSeed","useWharfGear"]),
    point("catch","接舟缆桩",88,71,78,89,["receiveBoat","takeShadowReach","holdDomain","salvageBoatGauge"]),
    point("lock-sluice","副闸刻漏",73,47,72,86,["releaseEarly","releaseAfterBell","repairWorks"]),
    point("bank-return","循灯回古渡",66,24,72,84,["returnFerry"]),
  ],
  home: [
    point("swordyard-road","剑院木料账",75,54,66,81,["visitSwordyard"]),
    point("dispatch", "渡口来讯", 75, 48, 65, 78, ["visitFerry"]),
    point("mat", "静室蒲团", 39, 59, 40, 65, ["advanceMiddle","advanceLate","prepareUnity"]),
    point("ridge", "青嶂山道", 86, 64, 74, 79, ["visitPass"]),
  ],
  ferry: [
    point("su-after","药驿双灯",72,48,64,81,["suReadReturn","suCatchLow","suCatchHigh","suRelight"]),
    point("su-station","水下旧驿",60,39,52,62,["inspectSuStation","suPostInner","suPostOuter","suSavePilot","suCopyBearing","suRefloat"]),
    point("prow", "船首残刃", 21, 44, 34, 51, ["examineBlade", "sheathBlade"]),
    point("names", "舷侧签押", 62, 58, 58, 52, ["rubNames"]),
    point("cabin", "船尾舱口", 81, 42, 74, 44, ["readLetter"]),
    point("moor", "系舟石埠", 53, 78, 53, 86, ["visitOrchard", "returnHome"]),
    point("valley-flight", "断潮山水痕", 74, 24, 57, 51, ["flyValley"]),
    point("stele-flight", "闸外星位", 30, 22, 35, 56, ["flySteles"]),
    point("gate-flight","旧界闸云路",62,24,47,76,["visitGate"]),
    point("quay-approach", "去试航石埠", 17, 67, 30, 86, []),
    point("cloud", "云外炉影", 47, 24, 48, 69, ["flyFurnace"]),
  ],
  orchard: [
    point("trunk","旧干分水口",61,48,58,84,["cutTrunk","floodTrunk","repairFull","watchPearWater"]),
    point("root", "老梨树", 59, 60, 56, 80, ["inspectTree","soundSideVein"]),
    point("lamp-valve","引脉总阀",40,56,45,82,["closeLampValve","repairWorks"]),
    point("near-graft","近段护根灯",54,65,55,83,["graftNear"]),
    point("far-graft","远段护根灯",77,48,71,80,["graftFar"]),
    point("orchard-road", "下河小径", 28, 72, 37, 81, ["returnFerry"]),
  ],
  furnace: [
    point("star-bridge","桥下观测台",36,47,37,79,["enterStar","sparStar"]),
    point("approach", "循断桥至炉台", 54, 64, 44, 70, []),
    point("descent", "归渡云径", 18, 70, 25, 78, ["returnFerry"]),
  ],
  pass: [
    point("ridge-ford","山脚漫水旧桥",53,67,50,83,["learnBackwater"]),
    point("pass-stone","青嶂旧关石",11,43,28,78,[]),
    point("snow-ridge","照雪山脊",58,38,49,80,["sweepSnowPass"]),
    point("cart", "雪下脉眼", 35, 64, 28, 79, ["shelterCart"]),
    point("wind", "山隘横风", 65, 50, 52, 77, ["partWind"]),
    point("pass-road", "返居山道", 83, 75, 72, 82, ["returnHome"]),
  ],
};

export const quayPoints = [
  point("su-after","药驿双灯",72,48,64,81,["suReadReturn","suCatchLow","suCatchHigh","suRelight"]),
    point("su-station","水下旧驿",60,40,49,84,["inspectSuStation","suPostInner","suPostOuter","suSavePilot","suCopyBearing","suRefloat"]),
  point("su-helm","苏婉宁的测舟",71,65,58,85,["launchSuPilot","escortSuPilot","crewSuPilot"]),
  point("full-plan","小试底图",38,58,37,86,["reviseNear","reviseFar","reviseTwo","reviseThree","reviseBright","reviseOffset"]),
  point("lock-key","上闸钥印",64,55,46,86,["handLock","handOverGauge"]),
  point("estate-route","循水上药庄",28,40,37,86,["visitEstate"]),
  point("manifest","试航图与样本",26,75,29,87,["pairForgeRoot","pairRootStele","pairSteleForge","makePilotLamp"]),
  point("answer-lamp","彼岸灯号",83,38,40,87,["chooseRidge","chooseOrchard","followBoat"]),
  point("gauge","起航岸潮尺",14,60,21,81,["readNear","readGateNear"]),
  point("gate-flight","旧界闸云路",62,28,40,86,["visitGate"]),
  point("works-plan","三家工图",36,62,34,85,["planLamp","planLocks","planBeacon"]),
  point("works-yard","料棚与匠台",35,43,43,86,["surveyWorks","fundWorks","buildWorks","surveyFull","fundFull","buildFull"]),
  point("lamp-log","旧灯房",72,53,49,88,["recoverLampLog"]),
  point("works-road","循支流赴工地",50,42,38,86,[]),
  point("upstream","上游闸口",48,34,37,87,["guardReach"]),
  point("cast-off","空舟系缆",43,64,36,87,["launchBoat","launchGaugeBoat"]),
  point("quay-return","沿岸回归舟",72,83,54,93,[]),
];

export const forgePoints = [
  point("star-bridge","下墟绳桥",16,42,27,80,["enterStar","sparStar"]),
  point("star-foil","云外系星台",58,44,57,85,["enterChart","leaveAnchor"]),
  point("beacon-traveler","测路人",57,61,51,85,["lendStarAnchor"]),
  point("beacon-monument","炉沿界石",44,68,48,85,["gatherUnity","raiseMonument"]),
  point("foot", "承炉石脚", 56, 54, 49, 85, ["fixFoot", "steadyMind"]),
  point("rings", "三重炉盘", 69, 37, 54, 86, ["readVein", "turnSea", "turnMountain"]),
  point("pattern-table", "桥外刻纹台", 32, 52, 36, 76, ["forgeKeen","forgeArray","forgeShell","forgeFlow"]),
  point("mouth", "铸剑炉口", 83, 23, 62, 87, ["claimBlade", "traceRune"]),
  point("que-forge", "阙行舟 · 炉盘余火", 79, 68, 68, 85, ["shareFlame"]),
  point("seal", "返识阵", 68, 85, 61, 88, ["recall"]),
  point("beacon-main","望星主标",72,41,52,86,["sendToken","removeMainMark","recallByMain"]),
  point("beacon-spare","阵背副标",82,51,60,87,["setSpareMark","recallBySpare","repairWorks"]),
  point("bridge", "回望断桥", 23, 62, 30, 84, ["returnFerry"]),
];

export const starts: Record<JourneyPlace, Point> = {
  estate:{x:30,y:84}, gate:{x:59,y:86}, valley: { x:49, y:86 }, steles: { x:37,y:88 }, trialBank:{x:76,y:87},
  swordyard:{x:48,y:84}, home: { x: 50, y: 79 }, ferry: { x: 34, y: 86 }, orchard: { x: 32, y: 86 },
  furnace: { x: 24, y: 86 }, pass: { x: 25, y: 79 },
};
