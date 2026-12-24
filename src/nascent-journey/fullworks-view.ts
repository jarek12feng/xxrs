import { convoyReading, landingRecord } from "./lock-convoy";
import { materialsDue, veinSaving } from "./works-state";
import type { State } from "../world";
import type { NascentJourney } from "./state";
import { firstLampEnd, lockWindow } from "./works-rules";
import { worksTerms } from "./works-state";
import { monumentNames } from "./pilgrimage-state";
import { canReachEstate, fullWorksTerms } from "./fullworks-state";
import { currentFullMoves, fullSurveys, fullWorksFailureObservation, fullWorksSites, type FullWorksMove } from "./fullworks";

const names: Record<FullWorksMove,string> = {
  reviseNear:"分灵压，先护梨园近脉", reviseFar:"分灵压，先护药庄远脉", reviseTwo:"以二格立闸齿", reviseThree:"以三格立闸齿",
  reviseBright:"以亮星作归刻", reviseOffset:"以暗星错刻另起一环", surveyFull:"合域引脉代阵材", fundFull:"定下全阵", buildFull:"布阵贯通两岸",
  cutTrunk:"斩断独吞灵压的旧干", floodTrunk:"以旧干独承百里灵压", feedBeds:"隔山接续最后一段地脉", yieldRoots:"散去神念，等下一轮换水",
  soundKeel:"定住潮头，示意渡工测深", dropSeed:"割种袋，轻船过闸", useWharfGear:"用渡工留下的备具", handLock:"把上闸钥印交给闸工", delayThree:"第三格放重舟", delayFour:"第四格放重舟", leaveHelm:"撤去定域，看下一班船",
  enterChart:"从炉沿照向天门", steerMirror:"沿镜向错半寸转针", steerGlare:"照原图同向转针", leaveAnchor:"留下自己的归标", repairFull:"重校失准处",
};
const trialGoals = {
  locks:["重船在古渡上闸排成行。上游闸工朝你摊开手掌，下游还有一枚能独立挪动的铜齿。","船身沉过了样舟的旧泥线。岸边盘着测绳，闸柄旁的两道刻痕都还清楚。","末舟已过接舟岸。下一班船何时开闸，要看两岸能否自己递灯。"],
  beacon:["云外炉台已经能照进门隙。把信物送到门内，再亲赴旧闸看反面的星位。","旧闸内壁映出副标。炉沿刻度在你身后，这里是它的背面。","银叶已找到回程，云外炉台还有最后一环，那里等着第一次独自认星归航的人。"],
};
function lampTrialGoal(j: NascentJourney): string {
  switch (j.fullWorks.phase) {
    case 0:
      return j.location === "orchard"
        ? "梨园近渠与晴川远渠都已接好。旧干阀口一动，两道细渠的水便一起退下去。"
        : "近渠与远渠已经接好。先从古渡的药乡灯脉工地赴旧梨园，看看旧干怎样牵动两条新渠。";
    case 1:
      return j.location === "estate"
        ? "山下已换过分水板，畦底地脉却还断着。"
        : j.location === "orchard"
          ? "梨园已经见水。沿下河小径回古渡，再循旧药渠赴晴川药庄查末畦。"
          : "梨园已经见水。从古渡循水上药庄，去看新渠最末一畦。";
    default:
      return "晴川药庄的分水板上记着换水时辰。种药人能否在你收念后照料下一轮？";
  }
}
export function lampWorksTravelCopy(j: NascentJourney, move: string): [string, string] | undefined {
  const f = j.fullWorks;
  if (!canReachEstate(j)) return;
  if (move === "visitOrchard" && f.phase === 0)
    return ["赴药乡旧梨园", "循灯脉工地赴旧梨园，到旧干分水口查看上游。"];
  if (move === "returnFerry" && j.location === "orchard" && f.phase === 1)
    return ["折返古渡转赴药庄", "从古渡循旧药渠赴晴川药庄，隔山接续最后一段地脉。"];
  if (move === "visitEstate" && f.phase === 0)
    return ["循药渠赴晴川药庄", "可先去认路。梨园旧干尚未分流，末畦还接不到水。"];
}
export function fullWorksGoal(j: NascentJourney): string {
  const p = j.works.plan, f = j.fullWorks;
  if (p === "none" || !j.works.complete || j.growth.cultivation < 1800 || j.growth.cultivation === 2400) return "";
  if (f.phase === 3) {
    const site = monumentNames[p];
    const retreat = j.location === "home" ? "在静室" : "回古渡静室";
    return j.growth.cultivation < 2399 ? `大阵已能自转。${retreat}神游人界尽头，婴元至2399，再到${site}旁归一收念。`
      : `婴元已至2399。到${site}旁收回最后一缕神念。`;
  }
  const t = fullWorksTerms(p), proto = worksTerms(p);
  if (!f.revised) {
    const reading = p === "lamp" ? (firstLampEnd(j) === "near" ? "阀落时梨园近灯先灭，药庄远灯尚有余光。" : "阀落时药庄远灯先熄，梨园近灯迟了半息。")
      : p === "locks" ? `样舟尾浪退净时，下闸刻漏走到第${lockWindow(j) === 2 ? "二" : "三"}格。`
      : "主标熄灭后，银叶只沿错开半寸的暗星归来。";
    return `古渡的样图旁，留着上回的批注。「${reading}」`;
  }
  if (!f.paid && j.skyRoad?.includes("headwater")) return `将源水引入阵中，无须灵石。还需 ${t.months} 个月就能让大阵自行运转。`;
  if (!f.paid) return `首期阵材原价 ${proto.cost.toLocaleString("zh-CN")} 下品、${proto.months} 个月，都已入账。余下阵材折合 ${materialsDue(t.cost, f, j.skyRoad?.includes("headwater")).toLocaleString("zh-CN")} 下品，工期 ${t.months} 个月。`;
  if (f.installed < t.months) return `料已备齐。回古渡再做 ${t.months-f.installed} 个月就能完工。`;
  if (p === "locks" && f.phase === 2 && f.landing) return landingRecord(j) + "闸工已接过闸柄，试试撤去定域。";
  if (p === "locks" && f.failed) return fullWorksFailureObservation(j) + "侧渡小艇就在船边。";
  if (p === "locks" && f.sounded && f.phase === 1) return convoyReading(j);
  if (f.failed) return fullWorksFailureObservation(j) + "在原处花一个月调准即可。做好的部分不用拆。";
  return p === "lamp" ? lampTrialGoal(j) : trialGoals[p][f.phase] ?? "";
}

export function lockConvoyReading(j: NascentJourney, point: string): string | undefined {
  if (j.works.plan !== "locks" || j.location !== "trialBank") return;
  const f = j.fullWorks;
  if (point === "freight" && f.phase === 1 && f.sounded && !f.failed) return convoyReading(j);
  if (point !== "public-bell") return;
  if (f.phase === 1 && (f.failed || f.sounded)) return fullWorksGoal(j);
  if (f.phase === 2) return landingRecord(j) || undefined;
  if (f.phase === 3) {
    const landing = landingRecord(j);
    if (!j.pilgrimage.second) return "下闸按上游的灯号自行放船，下一班已经过闸。" + landing;
    const market = "药船和客船都已照着岸上的班次牌靠埠。";
    if (!f.landing) return market;
    if (f.landing === "lostSeed") return market + "农人把空筐扣在岸边，等下一批粮种。";
    if (f.landing === "lostSkiff") return market + "侧渡的小艇已经拆了，客舟另停一趟，把外汊的人也接了回来。春种也收了头一茬。";
    return market + landing + "春种已下地，头一茬药草也收了。";
  }
}

export function beaconWorksReading(j: NascentJourney, point: string): string | undefined {
  if (j.works.plan !== "beacon") return;
  const f = j.fullWorks;
  if (point === "back-chart") {
    if (f.failed) return fullWorksGoal(j);
    if (j.pilgrimage.second) return "石龛内收着测路人亲绘的归图。图背的半寸暗刻，正对她独自走回来的那一侧。";
    if (f.phase === 2) return "门石的反刻错开半寸，暗星的光刚照到银叶背面，归线已经连回炉台。";
    if (f.phase === 3) return "石龛外的暗星还亮着。炉台的学徒循着这道反刻，已经接回银叶。";
  }
  if (point === "star-foil" && f.phase === 3) {
    const result = "银叶落在副星架下。你退开之后，学徒只照暗星就把它接了回来。";
    return j.pilgrimage.first ? result + "后来借走归锚的人，也在架上留了自己的去程刻线。" : result;
  }
}

const descriptions: Partial<Record<FullWorksMove,string>> = {
  reviseNear:"引灵压先入故乡梨根，余流分给下游药畦。", reviseFar:"引灵压先入药庄末畦，留下细渠润梨根。",
  reviseTwo:"以两格为两舟的基准间隔，给可动铜齿留下槽位。", reviseThree:"以三格为两舟的基准间隔，给可动铜齿留下槽位。",
  reviseBright:"循原图上最亮的星重新定标。", reviseOffset:"将银叶的错刻拓到副架，给它独立的回路。",
  cutTrunk:"让水退出旧干，拦入已接好的分段水渠。", floodTrunk:"打开总阀，让旧干尽量多吞一股灵压。",
  feedBeds:"连通百里外的梨根与药庄，试两地能否同时得水。",yieldRoots:"收回守住两地的神念，等一轮分水时辰。",
  soundKeel:"请闸工把同一根测绳放过两个水窗，比较绳结带回的东西。",dropSeed:"抛下这一船春种，减轻吃水。人和船能过去，种粮收不回来。",
  handLock:"收手离开上闸，让老闸工举灯交班。",delayThree:"等刻漏走到第三格，举灯放行。",delayFour:"等刻漏走到第四格，举灯放行。",
  leaveHelm:"让闸工独自递灯，看另一列船通过。",enterChart:"让银叶穿过门缝，记住炉沿的刻线。",
  steerMirror:"按门石所见，把副架向炉图反侧转半寸。",steerGlare:"沿炉图正面的刻线，同向偏转半寸。",
  leaveAnchor:"退到石柱阴影里，请旁人独自接回银叶。",repairFull:"重校失准处，保留两期物料和现有工段。",
};
export function fullWorksOptions(s: State): {kind:FullWorksMove;label:string;detail:string}[] {
  const j = s.nascentJourney;
  if (j.works.plan === "none") return [];
  const terms = fullWorksTerms(j.works.plan);
  return currentFullMoves(j).filter(k => {
    const sites: readonly string[] = fullWorksSites[k];
    return sites.includes(j.location) && (k !== "surveyFull" || fullSurveys(s) > 0) &&
      (k !== "repairFull" || j.location === (j.works.plan === "lamp" ? "orchard" : j.works.plan === "locks" ? "trialBank" : "gate"));
  }).map(kind => {
    if (kind === "repairFull" && j.works.plan === "locks") return {kind,label:"拆侧渡小艇垫船",detail:"保住人和春种。侧渡从此少一条接人的小艇。"};
    if (kind === "useWharfGear") return j.fullWorks.wharfGear === "tube" ?
      {kind,label:"以旧竹筒排舱水",detail:"把救渡工时留下的竹筒楔进漏口。春种和侧艇都能保住，竹筒取不回来。"} :
      {kind,label:"用旧长索绞回末舟",detail:"用救渡工时留下的长索吃住铜齿。春种和侧艇都能保住，索受力后会断。"};
    return {kind,label:names[kind],detail:kind === "surveyFull" ? `合域引脉 ${fullSurveys(s)} 月，每月抵去价值 ${veinSaving.toLocaleString("zh-CN")} 下品的阵材，仅抵本期。`
    : kind === "fundFull" ? j.skyRoad?.includes("headwater") ? "引源水贯通山河，无须灵石。" : `备齐阵材需 ${materialsDue(terms.cost,j.fullWorks).toLocaleString("zh-CN")} 下品。也可回静室神游逆流天河，取源水代阵材。`
    : kind === "buildFull" ? `尚余 ${terms.months - j.fullWorks.installed} 个月工段，按月装配。`
    : descriptions[kind] ?? ""};
  });
}
