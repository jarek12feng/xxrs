import type { State } from "../world";
import { channelMonths, materialsDue } from "./works-state";
import type { JourneyPlace, NascentJourney } from "./state";
import { worksTerms, type WorksPlan } from "./works-state";

export const worksSites = {
  planLamp:["ferry"], planLocks:["ferry"], planBeacon:["ferry"], surveyWorks:["ferry"], fundWorks:["ferry"], buildWorks:["ferry"],
  closeLampValve:["orchard"], graftNear:["orchard"], graftFar:["orchard"], launchGaugeBoat:["ferry"],
  releaseEarly:["trialBank"], releaseAfterBell:["trialBank"], sendToken:["furnace"], setSpareMark:["furnace"],
  removeMainMark:["furnace"], recallByMain:["furnace"], recallBySpare:["furnace"], repairWorks:["orchard","trialBank","furnace"],
} satisfies Record<string, JourneyPlace[]>;
export type WorksMove = keyof typeof worksSites;
export const isWorksMove = (kind: string): kind is WorksMove => Object.hasOwn(worksSites,kind);

const selections: Partial<Record<WorksMove,WorksPlan>> = { planLamp:"lamp", planLocks:"locks", planBeacon:"beacon" };
export function firstLampEnd(j: NascentJourney) {
  return j.voyage.bank === "ridge" ? "near" : "far";
}
/** The ridge bend holds a wake longer; the orchard shallows have a shorter outgoing window. */
export function lockWindow(j: NascentJourney) {
  return j.voyage.bank === "ridge" ? 3 : 2;
}
export function worksFailureObservation(j: NascentJourney) {
  const { plan, phase } = j.works;
  if (plan === 'lamp') {
    const dryNear = (firstLampEnd(j) === 'near') === (phase === 1);
    return dryNear
      ? '细流接到了远处药畦，转眼被旧干吸回。梨根旁的干泥没见一点湿色。'
      : '细流接到了梨园近根，又沿旧干倒走。药畦那头的灯更冷了，渠底仍是白的。';
  }
  if (plan === 'locks') return lockWindow(j) === 3
    ? '第二格举灯时，尾涡还压着青泥线。第二舟追进白水，两只舟在侧闸挤住。'
    : '第三格才举灯，旧堤已经露出泥痕。第二舟没赶上出水口，横在淤浅处。';
  return phase === 1
    ? '原标一撤，银叶便在云里没了光。腕上护绳接住散念，副架上还没有独立的归刻。'
    : '你只牵回了原位那道空辉，银叶仍在云外。副架上的半寸暗刻还亮着。';
}
export function surveyNeeded(s: State) {
  const w = s.nascentJourney.works;
  if (w.plan === "none") return 0;
  return channelMonths(worksTerms(w.plan).cost, w, s.stones, s.nascentJourney.skyRoad?.includes("skyWall"));
}
export function worksMonths(s: State, kind: WorksMove) {
  const w = s.nascentJourney.works;
  if (kind === "surveyWorks") return surveyNeeded(s);
  if (kind === "buildWorks" && w.plan !== "none") return worksTerms(w.plan).months - w.installed;
  return kind === "repairWorks" ? 1 : 0;
}

export function worksError(s: State, kind: WorksMove) {
  const j = s.nascentJourney, w = j.works;
  if (!j.gate.solved || j.growth.cultivation < 1200) return "先查清半门失掉的灵压落在了哪段活脉上。";
  const choice = selections[kind];
  if (choice) return w.paid ? "首批料钱已付，不能再换图了。" : w.plan === choice ? "案上已铺着此图。" : "";
  if (w.plan === "none") return "先去古渡选一张样图。";
  const t = worksTerms(w.plan);
  if (kind === "surveyWorks") return w.paid ? "该批料款已经付清。" : s.stones >= materialsDue(t.cost, j.works, j.skyRoad?.includes("skyWall")) ? "现有灵石已经够付本案首期。" :
    !surveyNeeded(s) ? "这批十三段水路已全部勘完，可回洞府镇守界隙筹余款。" : "";
  if (kind === "fundWorks") return w.paid ? "已经付过一期料款。" : s.stones < materialsDue(t.cost, j.works, j.skyRoad?.includes("skyWall")) ? `还差 ${(materialsDue(t.cost, w, j.skyRoad?.includes("skyWall"))-s.stones).toLocaleString("zh-CN")} 下品灵石。` : "";
  if (!w.paid) return "先付清首批料钱。";
  if (kind === "buildWorks") return w.installed >= t.months ? "首批器件已经装好。" : "";
  if (w.installed !== t.months) return "首批器件还没装好。";
  if (w.complete) return "已经试过了，结果记在样图上。";
  if (kind === "repairWorks") return !w.failed ? "没有失准的器件需要重校。" : j.location !== t.site ? "回到刚才试做的地方才能调准。" : "";
  if (w.failed) return "先在原处调准器件。方才记下的刻度还在。";
  switch (kind) {
    case "closeLampValve": return w.plan !== "lamp" || w.phase !== 0 ? "此处没有待隔断的支脉。" : "";
    case "graftNear": case "graftFar": return w.plan !== "lamp" || w.phase < 1 ? "先短闭主脉，观察两盏脉灯。" : "";
    case "launchGaugeBoat": return w.plan !== "locks" || w.phase !== 0 ? "首只量潮舟已经离开上游，或本案未造小闸。" : "";
    case "releaseAfterBell": case "releaseEarly": return w.plan !== "locks" || w.phase !== 1 ? "先从古渡发出第一只量潮舟。" : "";
    case "sendToken": return w.plan !== "beacon" || w.phase !== 0 ? "问路信物没有待发的航次。" : "";
    case "setSpareMark": return w.plan !== "beacon" || w.phase !== 1 ? "须趁主标还照着信物另立返标。" : "";
    case "removeMainMark": return w.plan !== "beacon" || (w.phase !== 1 && w.phase !== 2) ? "须先将信物沿主标送出。" : "";
    case "recallByMain": case "recallBySpare": return w.plan !== "beacon" || w.phase !== 3 ? "撤去主标后，方可验证独立归航。" : "";
    default: return "";
  }
}

/** The calendar owns every month. Only completed living months settle this work. */
export function worksMonth(s: State, kind: WorksMove) {
  if (s.status !== "alive") return;
  const w = s.nascentJourney.works;
  if (kind === "buildWorks") w.installed++;
  if (kind === "surveyWorks") {
    w.surveyMonths++;
  }
}

export function resolveWorks(s: State, kind: WorksMove) {
  const j = s.nascentJourney, w = j.works;
  const choice = selections[kind];
  if (choice) {
    w.plan = choice;
    return `你把《${worksTerms(choice).name}》样图摊在古渡矮案上。只拟首批用料，尚可换图，引来的地脉可转入新阵。`;
  }
  if (w.plan === "none") throw new Error("工程未选型");
  const t = worksTerms(w.plan);
  switch (kind) {
    case "surveyWorks":
      return `你引地脉入阵，已有 ${w.surveyMonths} 处阵眼自行吐纳。首期还需阵材折合 ${materialsDue(t.cost, w, j.skyRoad?.includes("skyWall")).toLocaleString("zh-CN")} 下品。`;
    case "fundWorks":
      s.stones -= materialsDue(t.cost, w, j.skyRoad?.includes("skyWall")); w.paid = true;
      if (j.skyRoad?.includes("skyWall")) return "界骨沉入阵眼，群山与它一道呼吸。首期阵材已齐，未动用灵石。";
      return `首期阵材已齐，实付灵石 ${materialsDue(t.cost, w, j.skyRoad?.includes("skyWall")).toLocaleString("zh-CN")} 下品，木牌钉在《${t.name}》的料架上。管事在账上勾去这一笔。「先做一批试试。余下的，等您试成了再付。」`;
    case "buildWorks":
      return w.plan === "lamp" ? "一对细脉灯与截流阀已经送至梨园；那里的旧根通着故乡和药畦两处断点。"
        : w.plan === "locks" ? "上下游各装了一扇小闸，两只量潮舟压着相同的石块。第一只系在古渡，第二只待下游来信。"
        : "炉台旁装起一主一副两座微型星架。一枚银叶刻着今夜的归刻，可以借它试送一缕神念。";
    case "closeLampValve":
      w.phase = 1;
      return firstLampEnd(j) === "near" ? "阀落。梨园的近灯先灭，远处药畦的青灯稍后才薄了一圈。"
        : "阀落。远处药畦的青灯先熄，梨园近灯仍亮了半息。";
    case "graftNear": case "graftFar": {
      const nearFirst = firstLampEnd(j) === "near";
      if ((kind === "graftNear") !== (w.phase === 1 ? nearFirst : !nearFirst)) {
        w.failed = true;
        return worksFailureObservation(j) + "你及时合阀，已经接好的断点和用料都保住了。";
      }
      w.phase++;
      if (w.phase === 2) return "这一端的湿痕不再回缩，脉灯也稳了。另一端只剩灯芯一点红，渠底的湿痕还没连上。";
      w.complete = true;
      return "两盏灯先后复明。梨根留住第一线水，药畦末端随后渗出细泉。你把两段回流的迟速记进样图，留待扩大供水时改配。守灯续脉小试完成。";
    }
    case "launchGaugeBoat":
      w.phase = 1;
      return "你放出首只压石量潮舟，把上游小闸交给看闸人。舟尾拖出一条白痕。第二只暂系桩边，等你亲去下游以灯号示意。";
    case "releaseEarly": case "releaseAfterBell": {
      const interval = kind === "releaseEarly" ? 2 : 3;
      const window = lockWindow(j);
      if (interval !== window) {
        w.failed = true;
        return worksFailureObservation(j) + "船工收住缆绳，首航的水签还在。";
      }
      w.phase = 2; w.complete = true;
      return `刻漏走到第${window === 2 ? "二" : "三"}格，你从下闸举灯。第二舟驶到闸喉时，正接上首舟散去的尾水。从首舟进闸到放第二舟，岸尺记下${window === 2 ? "两" : "三"}格安全间隔。灯号与刻漏交给看闸人，共闸小试完成。`;
    }
    case "sendToken":
      w.phase = 1;
      return "一缕神念缀着银叶出炉。主标亮时叶尖指向山门。隔了云海，旁侧暗星却向外错了半寸。";
    case "setSpareMark":
      w.phase = 2;
      return "你在暗星移过炉齿时刻下副标。主标和副标先后应了两次光，银叶上仍叠着两道影。";
    case "removeMainMark":
      if (w.phase === 1) { w.failed = true; return worksFailureObservation(j); }
      w.phase = 3;
      return "主灯撤下，亮处只剩旧影。副标在暗星移过炉齿处微闪；银叶正等你把这一缕神念领回来。";
    case "recallByMain":
      w.failed = true;
      return worksFailureObservation(j);
    case "recallBySpare":
      w.phase = 4; w.complete = true;
      return "你舍了空亮的原位，沿副标那半寸错刻引念回身。银叶落在炉沿，叶背添了一道闸外风痕。第一条独立归路有了回信，远照小试完成。";
    case "repairWorks":
      w.failed = false;
      return (w.plan === "locks" ? "一个月后，两只舟都已解开，闸工把第一舟原来的尾水签重新插回木桩。" :
        w.plan === "lamp" ? "你花一月清掉倒笼的泥水，把灯芯扶回原来的尺位。已经接活的根仍在。" :
        "你用一月在炉齿上重校星位，银叶最后一次回光的刻线还在。") + "先前装好的器件还能用，不用再付料钱。";
    default: throw new Error("未知工程动作");
  }
}
