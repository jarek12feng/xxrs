import { oldBook } from "./old-sites";
import { convoyReading, convoyWindow, landConvoy } from "./lock-convoy";
import { channelMonths, materialsDue } from "./works-state";
import type { State } from "../world";
import { fullWorksTerms } from "./fullworks-state";
import type { JourneyPlace, NascentJourney } from "./state";
import { firstLampEnd, lockWindow } from "./works-rules";

export const fullWorksSites = {
  reviseNear:["ferry"], reviseFar:["ferry"], reviseTwo:["ferry"], reviseThree:["ferry"],
  reviseBright:["ferry"], reviseOffset:["ferry"], surveyFull:["ferry"], fundFull:["ferry"], buildFull:["ferry"],
  cutTrunk:["orchard"], floodTrunk:["orchard"], feedBeds:["estate"], yieldRoots:["estate"],
  soundKeel:["trialBank"], dropSeed:["trialBank"], useWharfGear:["trialBank"], handLock:["ferry"], delayThree:["trialBank"], delayFour:["trialBank"], leaveHelm:["trialBank"],
  enterChart:["furnace"], steerMirror:["gate"], steerGlare:["gate"], leaveAnchor:["furnace"],
  repairFull:["orchard","trialBank","gate"],
} satisfies Record<string, JourneyPlace[]>;
export type FullWorksMove = keyof typeof fullWorksSites;
export const isFullWorksMove = (k: string): k is FullWorksMove => Object.hasOwn(fullWorksSites,k);

export function fullSurveys(s: State) {
  const j = s.nascentJourney;
  if (j.works.plan === "none") return 0;
  const t = fullWorksTerms(j.works.plan);
  return channelMonths(t.cost, j.fullWorks, s.stones, j.skyRoad?.includes("headwater"));
}
export function fullWorksMonths(s: State, kind: FullWorksMove) {
  const j = s.nascentJourney;
  if (kind === "buildFull" && j.works.plan !== "none") return fullWorksTerms(j.works.plan).months - j.fullWorks.installed;
  if (kind === "surveyFull") return fullSurveys(s);
  return kind === "repairFull" ? 1 : 0;
}
const revisions = {
  lamp:["reviseNear","reviseFar"], locks:["reviseTwo","reviseThree"], beacon:["reviseBright","reviseOffset"],
} as const;
const trials = {
  lamp:[["cutTrunk","floodTrunk"],["feedBeds"],["yieldRoots"]],
  locks:[["handLock"],["delayThree","delayFour"],["leaveHelm"]],
  beacon:[["enterChart"],["steerMirror","steerGlare"],["leaveAnchor"]],
} as const;

export function currentFullMoves(j: NascentJourney): readonly FullWorksMove[] {
  const f = j.fullWorks, p = j.works.plan;
  if (p === "none" || !j.works.complete || j.growth.cultivation < 1800 || f.phase === 3) return [];
  if (!f.revised) return revisions[p];
  if (!f.paid) return ["surveyFull","fundFull"];
  if (f.installed < fullWorksTerms(p).months) return ["buildFull"];
  if (p === "locks" && f.phase === 1) {
    if (f.failed) return f.wharfGear ? ["useWharfGear","dropSeed","repairFull"] : ["dropSeed","repairFull"];
    return [...(f.sounded ? [] : ["soundKeel"] as const),"delayThree","delayFour","dropSeed"];
  }
  return f.failed ? ["repairFull"] : trials[p][f.phase] ?? [];
}
function repairSite(j: NascentJourney) {
  return j.works.plan === "lamp" ? "orchard" : j.works.plan === "locks" ? "trialBank" : "gate";
}
export function fullWorksFailureObservation(j: NascentJourney) {
  if (j.works.plan === 'lamp')
    return '远近细渠同时见白，泉水全抢进最粗的旧干。药庄那头打来一只空桶。';
  if (j.works.plan === 'beacon')
    return '你循炉图正面的刻线转针，反光从指间漏过。银叶在门外打转，门石上照着左右相反的两道刻痕。';
  const shutter = convoyWindow(j) === 4
    ? '第三格放舟时，重舟的尾水还压在旧痕上。'
    : '第四格才放舟，重舟吃水所需的那线深水已经退过闸槛。';
  return shutter + '末舟横在闸槛上，春种尚干，舱底开始进水。';
}
export function fullWorksError(s: State, k: FullWorksMove) {
  const j = s.nascentJourney;
  if (j.works.plan === "none" || !currentFullMoves(j).includes(k)) return "眼下做不了这一步，先看看样图上的进度。";
  if (k === "repairFull" && j.location !== repairSite(j)) return "须回失准的那一段重校。";
  const t = fullWorksTerms(j.works.plan);
  if (k === "surveyFull" && fullSurveys(s) <= 0) return s.stones >= materialsDue(t.cost, j.fullWorks, j.skyRoad?.includes("headwater")) ? "现款已足以付清余料。" : "全线水册已测完，可回洞府镇守界隙筹余款。";
  if (k === "fundFull" && s.stones < materialsDue(t.cost, j.fullWorks, j.skyRoad?.includes("headwater"))) return `尚差 ${(materialsDue(t.cost, j.fullWorks, j.skyRoad?.includes("headwater")) - s.stones).toLocaleString("zh-CN")} 下品灵石。`;
  return "";
}
export function fullWorksMonth(s: State, k: FullWorksMove) {
  if (s.status !== "alive") return;
  if (k === "buildFull") s.nascentJourney.fullWorks.installed++;
  if (k === "surveyFull") {
    s.nascentJourney.fullWorks.surveyMonths++;
  }
}
export function resolveFullWorks(s: State, k: FullWorksMove): string {
  const j = s.nascentJourney, f = j.fullWorks, p = j.works.plan;
  if (p === "none") throw new Error("未选定全域工程");
  const t = fullWorksTerms(p);
  if (!f.revised) {
    const correct = p === "lamp" ? (firstLampEnd(j) === "near" ? "reviseNear" : "reviseFar")
      : p === "locks" ? (lockWindow(j) === 2 ? "reviseTwo" : "reviseThree") : "reviseOffset";
    if (k !== correct) return p === "lamp" ? "你把样图叠在两盏灯的旧水痕上。先熄的灯分到细槽，撑不过下一轮断流。料匠放下了刻刀。"
      : p === "locks" ? "把刻格压回两条尾水签上，画出的开闸线与旧签上干桩初露的时刻错开一格。闸工等你重划。"
      : "你遮住主星试照新图。亮星消失时，图上已经没有第二条路可循。炉师把试送的银叶放回图上。";
    f.revised = true;
    return (p === "lamp" ? "料匠把先失水一端的槽拓宽，另一端留细渠慢渗，两地之间添了分水石。"
      : p === "locks" ? "上闸保留原刻，下闸添一枚能独立挪动的铜齿，旧水签钉在齿旁。"
      : "副标沿银叶的半寸错刻另起一环；撤掉主光，环上依然留着归路。")
      + `账房把一期划去，余料 ${materialsDue(t.cost, f, j.skyRoad?.includes("headwater")).toLocaleString("zh-CN")} 下品，余工 ${t.months} 月。`;
  }
  switch (k) {
    case "surveyFull": return `你将神念铺过群山，已有 ${f.surveyMonths} 段灵脉连成一气。余下阵材折合 ${materialsDue(t.cost, f, j.skyRoad?.includes("headwater")).toLocaleString("zh-CN")} 下品。`;
    case "fundFull": s.stones -= materialsDue(t.cost, f, j.skyRoad?.includes("headwater")); f.paid = true; return j.skyRoad?.includes("headwater") ? "源水分作千万缕，循地脉铺开。余阵已得灵源，未动用灵石。" : `阵材已齐，实付灵石 ${materialsDue(t.cost, f, j.skyRoad?.includes("headwater")).toLocaleString("zh-CN")} 下品。两期料账一并封存。`;
    case "buildFull": return p === "lamp" ? "山脊间的细渠相继接通。从故乡到药庄，沿线人家各领了一块分水板。梨园旧干还承着最后一股急流。"
      : p === "locks" ? "两岸的铜齿咬住闸轴，古渡排起一列重船。旧水签还挂在下闸边，船工等着接你的上闸手印。"
      : "最后一道星环送入云外。炉沿一线细光越过群山，照到半开天门的内侧；那里挂着反向的星图。";
    case "floodTrunk": f.failed = true; return fullWorksFailureObservation(j) + "你赶在根须裂开前合上总阀。";
    case "cutTrunk": f.phase = 1; return "你亲手斩断最能吞吐灵压的旧干。远望数百里山脊，水光分成小段，院里水缸先满，最后一截还得去药庄接。";
    case "feedBeds": f.phase = 2; return "你分念百里，牵动梨根下的地脉。药农趁势换板。旧渠底露出第一线清泉，畦尾的泥先润，远处故乡的水灯并未变暗。种药人把下一轮换水的时辰写在板上。";
    case "yieldRoots": f.phase = 3; return "你收回遍布群山的神念。种药人一看日影，便抬手换板。「水到啦！」下村有人应了一声，接着放水进畦。直到天黑，两头的灯都没灭。你摊开手，掌中最后一线牵着山河的光也淡了。";
    case "handLock":
      f.phase = 1;
      // Capture the departing tide; waiting or reloading at the far bank never rerolls it.
      if (s.month % 2 === 1) f.shiftedCurrent = true;
      return "上闸的钥印落进老闸工手中。第一列重舟出渡，下游灯火隔着群山传回：末舟压着一季春种，龙骨比样舟沉得多。侧渡的小艇已经靠到近旁。" + (f.shiftedCurrent ? "船工回头看了一眼，铜环上今日的水印偏离了平时的那道。" : "铜环上今日的水印与旧痕相合。");
    case "soundKeel": f.sounded = true; oldBook(j).grain="late"; return "渡工把系结的测绳顺着龙骨放下去，等了一个浪头才收绳。漂出的测工被下游拖网兜住，记录匣没在闸牙里。" + convoyReading(j);
    case "dropSeed": return "你割开外舷种袋，种粮散入急水；船身抬起半尺，顺势越过闸槛。" + landConvoy(j,"lostSeed");
    case "useWharfGear": return (f.wharfGear === "tube" ? "你把当年救回的竹筒楔入舱缝，定域倒引积水，船身渐渐浮正。" : "你把当年救回的长索绕过铜齿，借定域稳住侧艇，把末舟绞回深槽。") + landConvoy(j,f.wharfGear === "tube" ? "spentTube" : "spentRope");
    case "delayThree": case "delayFour": {
      if ((k === "delayThree" ? 3 : 4) !== convoyWindow(j)) {
        f.failed = true;
        return fullWorksFailureObservation(j) + "闸工及时抛缆，把其余重船靠进了侧汊。";
      }
      return "你撤去一重潮压，下闸的铜齿应声错开一格。最后一艘重船带着白浪进喉，正好衔上退潮。远处的上闸已由闸工重新扣紧。" + landConvoy(j,"whole");
    }
    case "leaveHelm": f.phase = 3; return "你散去罩在两岸的定域。上游发灯，下游等重舟尾浪越过新刻再放下一班。群山间两道水门依次开合，第三班船已在闸外候着。闸工朝对岸打了个手势，船便进了闸。";
    case "enterChart": f.phase = 1; return "炉师留下作见证，你循副标放出银叶，本体赶往天门。云外看到的是炉图背面，副标的半寸偏差到了门外正好反向。";
    case "steerGlare": f.failed = true; return fullWorksFailureObservation(j) + "腕上的护绳止住了偏航。";
    case "steerMirror": f.phase = 2; return "你朝炉图背面的半寸处转针。满天亮星寂下，一点暗光穿过门隙，落到银叶背面，沿途的人都能看见它。";
    case "leaveAnchor": f.phase = 3; return "你在云外炉沿放下系在腕上的归标，自己退入石柱阴影。学徒循暗星独自唤回银叶。「快看叶背！」一道细光从叶脉里透出来。门外也亮起同样的回信。";
    case "repairFull":
      if (p === "locks") return "渡工拆开侧渡小艇，以船板垫住龙骨，整月卸货接人。" + landConvoy(j,"lostSkiff");
      f.failed = false; return "你花一月扶正失准处，留下刚才的水痕或星痕。已装成的器件继续行用，无须再付料款。";
    default: throw new Error("未知全域工程行动");
  }
}
