import { convoyReading, landingRecord } from "./lock-convoy";
import { riverSurveyIncome } from "../preparation-rates";
import type { State } from "../world";
import type { NascentJourney } from "./state";
import { firstLampEnd, lockWindow } from "./works-rules";
import { worksTerms } from "./works-state";
import { fullWorksTerms } from "./fullworks-state";
import { currentFullMoves, fullSurveys, fullWorksSites, type FullWorksMove } from "./fullworks";

const names: Record<FullWorksMove,string> = {
  reviseNear:"拓宽梨园近渠", reviseFar:"拓宽药庄远渠", reviseTwo:"以二格立闸齿", reviseThree:"以三格立闸齿",
  reviseBright:"以亮星作归刻", reviseOffset:"以暗星错刻另起一环", surveyFull:"循线测绘筹余料", fundFull:"付清余料", buildFull:"接续工程余段",
  cutTrunk:"截去吞水旧干", floodTrunk:"开足旧干总阀", feedBeds:"在畦尾接通分水板", yieldRoots:"收念，由种药人接水",
  soundKeel:"贴着龙骨放测绳", dropSeed:"割种袋，轻船过闸", useWharfGear:"用渡工留下的备具", handLock:"把上闸钥印交给闸工", delayThree:"第三格放重舟", delayFour:"第四格放重舟", leaveHelm:"松开闸柄，看下一班船",
  enterChart:"从炉沿照向天门", steerMirror:"沿镜向错半寸转针", steerGlare:"照原图同向转针", leaveAnchor:"留下自己的归标", repairFull:"重校失准处",
};
const trialGoals = {
  lamp:["梨园主干一开便能吞尽全线水。近渠与药庄新渠已接好，旧干仍横在分水石前。","梨园已经见水。沿山脊向旧药庄走，看看新渠最末一畦。","旧药庄的换水板上记着时辰。种药人能否在你收念后照料下一轮？"],
  locks:["重船在古渡上闸排成行。上游闸工朝你摊开手掌，下游还有一枚能独立挪动的铜齿。","船身沉过了样舟的旧泥线。岸边盘着测绳，闸柄旁的两道刻痕都还清楚。","末舟已过接舟岸。下一班船何时开闸，要看两岸能否自己递灯。"],
  beacon:["云外炉台已经能照进门隙。把信物送到门内，再亲赴旧闸看反面的星位。","旧闸内壁映出副标。炉沿刻度在你身后，这里是它的背面。","银叶已找到回程，云外炉台还有最后一环，那里等着第一次独自认星归航的人。"],
};
export function fullWorksGoal(j: NascentJourney): string {
  const p = j.works.plan, f = j.fullWorks;
  if (p === "none" || !j.works.complete || j.growth.cultivation < 1800 || j.growth.cultivation === 2400) return "";
  if (f.phase === 3) {
    const site = {lamp:"晴川药庄的分水板",locks:"接舟岸的下闸",beacon:"云外炉台的归标"}[p];
    return j.growth.cultivation < 2399 ? `全域承压已通过。回古渡静室将婴元修至2399，再到${site}旁归一收念。`
      : `婴元已至2399，全域负载依然平稳。到${site}旁收回最后一缕神念。`;
  }
  const t = fullWorksTerms(p), proto = worksTerms(p);
  if (!f.revised) {
    const reading = p === "lamp" ? (firstLampEnd(j) === "near" ? "阀落时梨园近灯先灭，药庄远灯尚有余光。" : "阀落时药庄远灯先熄，梨园近灯迟了半息。")
      : p === "locks" ? `样舟尾浪退净时，下闸刻漏走到第${lockWindow(j) === 2 ? "二" : "三"}格。`
      : "主标熄灭后，银叶只沿错开半寸的暗星归来。";
    return `古渡样图上还留着小试读数：${reading}`;
  }
  if (!f.paid) return `古渡料账已扣除一期 ${proto.cost.toLocaleString("zh-CN")} 下品、${proto.months} 月。余料 ${t.cost.toLocaleString("zh-CN")} 下品，余工 ${t.months} 月。`;
  if (f.installed < t.months) return `余料已齐，古渡尚有 ${t.months-f.installed} 个月的工段待装。`;
  if (p === "locks" && f.phase === 2 && f.landing) return landingRecord(j) + "闸工等你交出闸柄。";
  if (p === "locks" && f.failed) return "末舟横在闸槛上，进水快要漫到种袋。侧渡小艇就在船边。";
  if (p === "locks" && f.sounded && f.phase === 1) return convoyReading(j);
  if (f.failed) return "失准处留着两道不同的读数，可在原处重校一月，原有工段均保留。";
  return trialGoals[p][f.phase] ?? "";
}
const descriptions: Partial<Record<FullWorksMove,string>> = {
  reviseNear:"给故乡梨根刻一道宽槽，余流分给下游药畦。", reviseFar:"给药庄末畦刻一道宽槽，留下细渠润梨根。",
  reviseTwo:"以两格为两舟的基准间隔，给可动铜齿留下槽位。", reviseThree:"以三格为两舟的基准间隔，给可动铜齿留下槽位。",
  reviseBright:"循原图上最亮的星重新定标。", reviseOffset:"将银叶的错刻拓到副架，给它独立的回路。",
  cutTrunk:"让水退出旧干，拦入已接好的分段水渠。", floodTrunk:"打开总阀，让旧干尽量多吞一股灵压。",
  feedBeds:"把从故乡流来的细水接进末畦。",yieldRoots:"收回守板的神念，等一轮分水时辰。",
  soundKeel:"把同一根测绳放过两个水窗，比较绳结带回的东西。",dropSeed:"抛下这一船春种，减轻吃水。人和船能过去，种粮收不回来。",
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
    return {kind,label:names[kind],detail:kind === "surveyFull" ? `沿线勘测 ${fullSurveys(s)} 段，每月 ${riverSurveyIncome(s).toLocaleString("zh-CN")} 下品，遇事可停。`
    : kind === "fundFull" ? `支付余料 ${terms.cost.toLocaleString("zh-CN")} 下品，封存两期料账。`
    : kind === "buildFull" ? `尚余 ${terms.months - j.fullWorks.installed} 个月工段，按月装配。`
    : descriptions[kind] ?? ""};
  });
}
