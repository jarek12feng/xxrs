import { adultAgeMonths } from "../hero-age";
import { companionPresent, suNewsPastLimit } from "../friend-journey/presence";
import { grantTechnique } from "../techniques";
import { plans } from "./content";
import type { State } from "../world";

export type Method = "strength" | "insight" | "supplies";
export type Plan = "public" | "detour" | "relay" | "backup";
export interface Companionship {
  stage: "unstarted" | "prepare" | "dispute" | "trial" | "done";
  method: Method | null;
  plan: Plan | null;
  last: string;
}
export type CompanionAction = "start" | Method | Plan | "test" | "revisit";
export const freshCompanionship = (): Companionship => ({
  stage: "unstarted",
  method: null,
  plan: null,
  last: "",
});
export function companionshipError(s: State) {
  if (s.status !== "alive") return "这段修行已经结束";
  if (s.pending || s.social.scene || s.social.arena.duel || s.expedition.duel)
    return "先处理眼前之事或结束交锋";
  if (suNewsPastLimit(s)) return "驿中已无苏婉宁的近信，只能翻看当年的路簿。";
  if (s.social.gender === "male" && !companionPresent(s)) return "苏婉宁不在，等她回来再商议行程。";
  if (s.social.gender === "male" && Number(s.version) >= 22) return "请到听松行前居，与苏婉宁商议行程";
  if (s.realm < 1) return "筑基后才能承受这段险路的灵流";
  if (s.age < adultAgeMonths) return "成年后再与同行者相约";
  if (!s.social.met || !s.social.gender) return "先在山门外相识，无需定情";
  return "";
}
export function methodError(s: State, method: Method) {
  if (s.injury > 2) return "先将伤势养至 2 以下或等于 2；可免费静养";
  if (method === "strength" && s.root + s.mastery < 12)
    return "需根骨与剑意合计 12，可历练积累剑意";
  if (method === "insight" && (s.sense < 8 || s.study < 2))
    return "需神识 8、心得 2；凝神与研读可以准备，不消耗心得";
  if (method === "supplies" && s.herbs < 4) return "需灵草 4，可采药准备";
  return "";
}
export function availablePlans(s: State): Plan[] {
  return s.social.gender === "male"
    ? ["public", "detour"]
    : ["relay", "backup"];
}
export function runCompanionship(
  input: State,
  action: CompanionAction,
  id: string,
): State {
  if (companionshipError(input)) return input;
  const q = input.companionship;
  if (action === "start" && q.stage !== "unstarted") return input;
  if (
    ["strength", "insight", "supplies"].includes(action) &&
    q.stage !== "prepare"
  )
    return input;
  if (
    Object.hasOwn(plans, action) &&
    (q.stage !== "dispute" || !availablePlans(input).includes(action as Plan))
  )
    return input;
  if (action === "test" && q.stage !== "trial") return input;
  if (action === "revisit" && q.stage !== "done") return input;
  if (
    ![
      "start",
      "strength",
      "insight",
      "supplies",
      "public",
      "detour",
      "relay",
      "backup",
      "test",
      "revisit",
    ].includes(action)
  )
    return input;
  if (Object.hasOwn(plans, action) && input.stones < plans[action as Plan].cost)
    return input;
  // Invalid or unprepared attempts do not consume resources, time or RNG.
  if (
    ["strength", "insight", "supplies"].includes(action) &&
    methodError(input, action as Method)
  )
    return input;
  if (action === "test" && input.injury > 2) return input;
  const s = structuredClone(input),
    n = s.companionship;
  const femaleCompanion = s.social.gender === "male";
  if (action === "start") {
    n.stage = "prepare";
    n.last = femaleCompanion
      ? "你要为自己的远行勘一条安全路。苏婉宁带来尺绳：“我量坡度，你稳住上面的石梁。能御剑过去，不代表背粮的人也能走。”雨棚外有一道松动的落石，先准备好再动手。"
      : "你沿岸走到上游，尹照川留在主灯旁。试航的空船还没解缆，船工要等看到他的灯才能离岸。灯讯若有误，船就退回备用泊点。";
  } else if (["strength", "insight", "supplies"].includes(action)) {
    n.method = action as Method;
    if (action === "supplies") s.herbs -= 4;
    n.stage = "dispute";
    const methods = femaleCompanion
      ? {
          strength:
            "你以剑意卸去松石的力道，稳住石梁；苏婉宁拴好尺绳，测出背粮人能走的坡度。",
          insight:
            "你循灵流找出石梁下的承力处；苏婉宁顺着你的标记重测，避开那截看似平坦的空壳石。",
          supplies:
            "你用四份灵草调出固根药液，把崖边根系护住；苏婉宁系绳复核每一段落脚点。灵草 −4。",
        }
      : {
          strength:
            "你以剑意分开压向阵石的乱流；尹照川按约定亮灭主灯，让你抓住重新固定阵石的空隙。",
          insight:
            "你辨出旧阵回流的节点，指出风标应偏回半格；尹照川立即修正灯讯，空船稳稳进了备用泊点。",
          supplies:
            "你用四份灵草调出护脉药液，顶住回流稳住阵石；尹照川守着灯讯引空船入泊。灵草 −4。",
        };
    const learned = grantTechnique(s, "guard");
    if (!learned) s.study = Math.min(4, s.study + 2);
    n.last =
      methods[action as Method] +
      (learned
        ? "你把这次稳住周身灵流的办法记成护身诀，已习得，可于功法中装配。它在交锋中每合减伤 2，历练不新增伤势。"
        : "你已学过护身诀，此行再添心得 2（上限 4）。") +
      "装配护身诀后，再亲自试走归路。";
  } else if (Object.hasOwn(plans, action)) {
    n.plan = action as Plan;
    s.stones -= plans[n.plan].cost;
    n.stage = "trial";
    n.last = femaleCompanion
      ? "“我没写名字。”苏婉宁看着药舍住户指出的井口与果树，终于放下刻刀：“可这些已经够找上门了。”门外那家人仍抱着孩子等消息。她亲自刮去刻样上的旧线，请你去复核新路，刻坊的人被她留在门外。"
      : n.plan === "relay"
        ? "两名渡工过来认灯谱。尹照川指给他们看新添的那半格，空出原先排给自己的两班，请他们签上姓名。你去试走这段水路。"
        : "尹照川把余下的船班挪到天明。今夜当值的渡工拿了新灯谱，先试引一条船。你去验备用泊点。";
  } else if (action === "test") {
    // The same existing support technique that reduces combat damage now
    // protects this announced, deterministic field test. No new stat system.
    if (s.journey.support !== "guard") {
      s.injury = Math.min(6, s.injury + 2);
      n.last =
        "两股回流接连撞上经脉，伤势 +2。你们按事先约定退回安全泊点；方案与已学功法保留。先免费静养，再装配护身诀重试，同行者不替你硬扛。";
    } else {
      n.stage = "done";
      n.last =
        "护身诀已装配：归路试验的两股回流被护势化开，本次新增伤势 0（未装配时承受 2 层伤势并退回）。" +
        plans[n.plan!].result +
        (femaleCompanion
          ? s.social.bonded
            ? "你们仍记得定情时各自的远方，约好下次出关后再来看看。"
            : "你们以同行朋友的身份互相道谢，各自继续修行。"
          : s.social.bonded
            ? "临走，他低声问你：「下回出关，我过来接你，好不好？」"
            : "") +
        "护身诀留在你的功法中，后续交锋与历练都能继续使用。";
    }
  } else {
    if (hasCompanionRevisited(s)) return input;
    n.last = companionRevisitText(s);
  }
  s.seen = [...input.seen, id].slice(-512);
  s.log.unshift({ month: s.month, kind: "story", text: n.last });
  s.log = s.log.slice(0, 180);
  return s;
}
export function validCompanionship(s: State): boolean {
  const q = s.companionship;
  if (
    !q ||
    !["unstarted", "prepare", "dispute", "trial", "done"].includes(q.stage) ||
    ![null, "strength", "insight", "supplies"].includes(q.method) ||
    ![null, "public", "detour", "relay", "backup"].includes(q.plan) ||
    typeof q.last !== "string" ||
    q.last.length > 2000
  )
    return false;
  if (q.stage === "unstarted")
    return q.method === null && q.plan === null && q.last === "";
  if (!s.social.met || !s.social.gender || s.realm < 1 || s.age < adultAgeMonths)
    return false;
  if (q.stage === "prepare") return q.method === null && q.plan === null;
  if (!q.method || !s.journey.known.includes("guard")) return false;
  return q.stage === "dispute"
    ? q.plan === null
    : q.plan !== null && availablePlans(s).includes(q.plan);
}

const pastRevisitClosing = "你路过时，新接手的人正照着路簿做事。他认出你，招呼你坐下喝碗茶。";

function companionRevisitText(s: State) {
  const plan = s.companionship.plan;
  if (plan === "public") return "岔路上立着一块新木牌，只画了干道。轮值的药工放下路簿，领着背粮人往前走。";
  if (plan === "detour") return "新路比旧路多绕了两道弯。路边有人正在扫落石，最后一担粮食从药舍外的缓坡上稳稳过去了。";
  if (plan === "relay") return "渡工在灯房交班，一人擦灯罩，一人翻灯谱。尹照川来巡过阵，值夜簿上只记着他巡查的时辰。";
  if (plan === "backup") return "夜班的船已经进了备用泊点。渡工收了灯，余下几条药船还系在岸边，等天明。";
  return "";
}

export function hasCompanionRevisited(s: State) {
  const { last, plan, stage } = s.companionship;
  return stage === "done" && plan !== null &&
    (last === companionRevisitText(s) || last === plans[plan].result + pastRevisitClosing);
}
