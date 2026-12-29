import { limit as crossingLimit, playCrossing, type DuelInput } from "./crossing/duel";
import { duanAtPass, settleDuan, type DuanChoice } from "./qi-journey/duan-return";
import { roadGuide } from "./expedition/road-guide";
import { packetMove, packetMethod, packetWays, type PacketMove } from "./field-signs/wet-medicine";
import { roadLedgerEntry } from "./road-ledger";
import { teachingPost } from "./recognition/mentors";
import { combatSense } from "./spirit";
import { evaluateEquipment, hasEquippedRelic } from "./equipment";
import { expeditionGoal } from "./expedition/progression";
import { expeditionBlocksPass } from "./expedition/rules";
import type { State } from "./world";
import {
  passActionError,
  applyPassAction,
  passEcho,
  isPassAction,
} from "./pass-solutions";
export * from "./pass-solutions";

export type RoadStage =
  "home" | "market" | "pass" | "camp" | "beyond" | "lookout";
export type RoadRoute = "none" | "art" | "relic" | "friend";
export type RoadClue = "ledger" | "marks" | "names";
export const roadClues = {
  ledger: {
    stage: "market",
    action: "examineLedger",
    name: "药队旧账册",
    hint: "郁青为何总把归程画得更细？",
    text: "药钱旁边另记了一列归来的人数。郁青指着空白的那行：“那年山风转急，我们只顾赶路。如今一听见风哨响，我就叫大伙儿停下。少跑一趟，亏得起。”",
  },
  marks: {
    stage: "pass",
    action: "examineMarks",
    name: "石阶上的刻痕",
    hint: "风声骤紧时，石缝里的草为何没有动？",
    text: "裂石上并排刻着三道短线，豁口都朝着内弯。青嶂说：“那年雾大，最后一个挑担的看不见前头的人。我一边走，一边给他留记号。”",
  },
  names: {
    stage: "lookout",
    action: "examineNames",
    name: "路簿里的旧名字",
    hint: "有人在第一页旁，留了一盏从未撤去的灯。",
    text: "路簿最旧的一页记着当年失散的药队，旁边是青嶂的刻印。几个人名旁没有归期，纸边已被翻得起毛。你可以把这页故事带回坊市。",
  },
} as const;
export function roadClueText(s: State, clue: RoadClue): string {
  if (clue === "ledger" && roadGuide(s) === "渡尺传人")
    return "渡尺传人指向旧簿上空着的一行：“郁师傅从前吃过山风的亏。您瞧，这以后每一趟，他都要亲手记下归队的人数。”";
  if (clue === "marks" && s.shortLoops.completed.cart)
    return "石阶上也刻着三道短线。你认出渡口车把式教你的记号：等风把最外侧的草压低，就贴着内弯过。青嶂侧身让你看清那条背风路。";
  if (clue === "marks")
    return roadClues.marks.text + (s.adventure.road.discoveries.includes("ledger")
      ? " 你记起郁青账册里的歇脚时刻：路和时辰都对上了。"
      : " 石上只记了路。那一队人是什么时辰歇脚的，得问走过这里的人。");
  return roadClues[clue].text;
}
export type PassSolution = "medicine" | "sword" | "array";
export interface Road {
  duelTurns?: number;
  solution: "none" | "legacy" | PassSolution;
  prepared: "none" | PassSolution;
  stage: RoadStage;
  thanked: boolean;
  met: boolean;
  commission: boolean;
  map: boolean;
  obstacle: "none" | "mist" | "gale";
  route: RoadRoute;
  ally: boolean;
  attempts: number;
  roll: number;
  chance: number;
  passed: boolean;
  surveyed: boolean;
  result: string;
  discoveries: RoadClue[];
  lastApproach: "direct" | "sheltered";
}
export const freshRoad = (): Road => ({
  solution: "none",
  prepared: "none",
  stage: "home",
  thanked: false,
  met: false,
  commission: false,
  map: false,
  obstacle: "none",
  route: "none",
  ally: false,
  attempts: 0,
  roll: 0,
  chance: 0,
  passed: false,
  surveyed: false,
  result: "",
  discoveries: [],
  lastApproach: "direct",
});
export type RoadAction =
  | DuanChoice
  | PacketMove
  | "diagnoseRoots"
  | "markCut"
  | "traceArray"
  | "healPass"
  | "cutPass"
  | "restorePass"
  | "thanks"
  | "market"
  | "talk"
  | "accept"
  | "deliver"
  | "verify"
  | "preserveMedicine"
  | "pass"
  | "inspect"
  | "scoutPass"
  | "holdWindTrace"
  | "camp"
  | "art"
  | "relic"
  | "friend"
  | "invite"
  | "challenge"
  | "lookout"
  | "survey"
  | "back"
  | "shelteredChallenge"
  | RoadInvestigationAction;
export type RoadInvestigationAction = (typeof roadClues)[RoadClue]["action"];
export const roadScenes = {
  home: {
    name: "有人记得你",
    image: "/scenes/apothecary.jpg",
    mood: "warm",
    body: "温蘅把炉火拨小。药工正在膝上补篓，听见脚步，往旁边让了让。那张缺角的旧航图摊在手边。",
  },
  market: {
    name: "山下坊市",
    image: "/scenes/mountain-market.jpg",
    mood: "warm",
    body: "街口的脚夫歇下扁担，朝图摊望了两回。郁青拂开秤盘里的碎叶，一角旧纸从秤砣下露了出来。",
  },
  pass: {
    name: "青嶂关",
    image: "/art/scene2d/qingzhang-pass-v1.webp",
    mood: "mist",
    body: "关楼下，一块裂石把石阶分成两股。外侧的草伏得贴地，内弯还留着一层薄土。青嶂在裂石前停下，等你站稳。",
  },
  camp: {
    name: "山口行营",
    image: "/scenes/moon-terrace.png",
    mood: "moon",
    body: "你用石块压住航图，山风仍把图角吹得哗哗作响。营地留有一座旧丹炉，石台上的蒲团已经磨薄了。",
  },
  beyond: {
    name: "云外长路",
    image: "/scenes/cloud-frontier.jpg",
    mood: "warm",
    body: "你终于站到了云层之上。曾经只在航图上见过的瀑布就在脚下，远处旅亭亮起了灯。青嶂收起木杖：“上头有座旅亭。到了，在路簿上留个信，省得下面的人惦记。”",
  },
  lookout: {
    name: "云栈旅亭",
    image: "/art/scene2d/cloud-pavilion-v1.webp",
    mood: "warm",
    body: "灯芯刚剪过，路簿摊在靠窗的矮案上。守簿人压住叫山风翻起的旧页，把笔搁在空白的一面。",
  },
} as const;
export const springMedicineHerbs = 2;
export function canCompleteMedicine(s: State) {
  return canSupplyMedicine(s) || packetWays(s).some(move => !roadError(s, move));
}
export function canSupplyMedicine(s: State) {
  return !roadError(s, "preserveMedicine") || !roadError(s, "deliver") || !roadError(s, "verify");
}
export function medicineRequest(s: State) {
  if (packetWays(s).length) return {
    goal: `湿药包底下还有几处是干的。${roadGuide(s)}把秤盘递了过来。`,
    speech: "轻点，底下还有好药。你瞧瞧，能救回这一包么？",
  };
  if (s.realm === 0 && s.journey.main === "spring" && s.herbs >= springMedicineHerbs)
    return {
      goal: "可以用长春诀保全受潮药包，再补两株灵草换取图角。",
      speech: "叶子一碰就烂，可你瞧，根尖还冒着白须。这些根要是能活，再补两株就够了。",
    };
  if (s.herbs >= 4) return {
    goal: `伤药已齐，可以交给${roadGuide(s)}换图角。`,
    speech: "你带来的灵草正好用得上。给我四株，我包好伤药就把图角给你。",
  };
  if (s.sense >= 6 && s.study >= 2) return {
    goal: `你已能替${roadGuide(s)}辨药，留下自己的灵草。`,
    speech: "你辨得出毒叶，来替我过一遍这筐药，图角就交给你。",
  };
  const spring = s.realm === 0 && s.journey.main === "spring";
  const missing = (spring ? springMedicineHerbs : 4) - s.herbs;
  if (spring) return {
    goal: `用长春诀续养湿药还缺 ${missing} 株灵草。街口药铺可以分拣潮药。`,
    speech: `你会长春诀？这几株根还活着。替我护住它们，再添 ${missing} 株就够了。街口帮忙分拣能得四株，也能花八枚灵石买一包。`,
  };
  return {
    goal: `给${roadGuide(s)}配伤药还缺 ${missing} 株灵草，街口药铺收人分拣潮药。`,
    speech: `还缺 ${missing} 株灵草。街口药铺有几筐潮药要分拣，掌柜肯拿四株好草抵工钱。也能花八枚灵石买一包。`,
  };
}
export function roadGoal(s: State): string {
  const r = s.adventure.road;
  const quest = expeditionGoal(s);
  if (quest) return quest;
  if (r.stage === "home")
    return r.thanked
      ? `带上缺角航图，去山下坊市寻找${roadGuide(s)}。`
      : `回访药工与${teachingPost(s, "dan").speaker}，问清航图缺角的去向。`;
  if (r.passed && r.stage === "market")
    return r.surveyed
      ? `听听${roadGuide(s)}的回应；归路已通，可重访旅亭，或展开山河见闻。`
      : "山口已经打通，去云栈旅亭留下归路，往返不再消耗补给。";
  if (r.passed && r.stage === "camp")
    return "归路已经打通。可以在此休整，也可免费重访云栈旅亭。";
  if (r.stage === "market")
    return !r.met
      ? `图角画着青嶂关前未封的药道。去图摊问问${roadGuide(s)}。`
      : !r.commission
        ? `决定是否帮${roadGuide(s)}备齐山口伤药，换取图角。`
        : !r.map
          ? medicineRequest(s).goal
          : r.ally
            ? `${roadGuide(s)}已经收好了行囊，在街口等你一起去青嶂关。`
            : `航图补全了。可以邀${roadGuide(s)}同行，去青嶂关看看。`;
  if (r.stage === "beyond")
    return r.surveyed
      ? "沿熟悉的归路重访旅亭，或展开山河见闻，继续追寻未完的故事。"
      : "你已越过青嶂关。前往云栈旅亭，留下属于你的第一段路。";
  if (r.stage === "lookout")
    return r.surveyed
      ? "归路已记入路簿。回访坊市看看回应，或继续现有山河见闻。"
      : "辨认路簿上的安全标记，将你的过关经验留给后来的人。";
  if (r.obstacle === "none") return "沿图走到了关前药道。药车在裂石旁候着，可以先接护送，或跟青嶂去看风口。";
  if (s.realm === 0)
    return "准备筑基：积累修为、赴陆迟旧约、凝神固本，再挑战山口。";
  return "疏通青嶂归路，让后来的人也能过山；草根、断崖与旧阵都留下了线索。";
}
export function passWindReading(s: State) {
  const obstacle = s.adventure.road.obstacle;
  if (obstacle === "none") return null;
  const fog = obstacle === "mist";
  const value = fog ? s.sense : s.foundation;
  const threshold = fog ? 8 : 12;
  return { name: fog ? "识破迷雾" : "抵御罡风", skill: fog ? "神识" : "根基", value, threshold, bonus: value >= threshold ? 5 : 0 };
}
export function roadDetails(
  s: State,
  approach: "direct" | "sheltered" = "direct",
) {
  const r = s.adventure.road;
  const routeBonus =
    r.route === "art" && (s.journey.main || s.journey.support)
      ? 20
      : r.route === "relic" && hasEquippedRelic(s)
        ? evaluateEquipment(s, { kind: "road" }).chance
        : r.route === "friend" && r.ally
          ? 20
          : 0;
  const wind = passWindReading(s);
  const terms = [
    { name: "稳住气息", value: 14 + Math.floor(s.root / 2) },
    { name: "神识", value: combatSense(s.sense) * 2 },
    { name: "根基", value: s.foundation },
    { name: "识路心得", value: s.study * 4 },
    { name: "所选准备", value: routeBonus },
    {
      name: wind?.name ?? "抵御罡风",
      value: wind?.bonus ?? 0,
    },
    { name: "伤势", value: -s.injury * 8 },
  ];
  if (approach === "sheltered" && hasShelteredRoute(s))
    terms.push({ name: s.shortLoops.completed.cart ? "护车认得的背风刻线" : "避风路与歇脚时刻", value: 10 });
  return {
    terms,
    chance: Math.max(
      5,
      Math.min(
        100,
        terms.reduce((sum, t) => sum + t.value, 0),
      ),
    ),
  };
}
export function hasShelteredRoute(s: State): boolean {
  return (
    (s.adventure.road.discoveries.includes("ledger") || !!s.shortLoops.completed.cart) &&
    s.adventure.road.discoveries.includes("marks")
  );
}
export function roadError(s: State, action: RoadAction): string {
  const r = s.adventure.road;
  if (s.expedition?.duel) return "先结束当前交锋";
  if (
    [
      "healPass",
      "cutPass",
      "restorePass",
      "challenge",
      "shelteredChallenge",
    ].includes(action) &&
    expeditionBlocksPass(s)
  )
    return expeditionBlocksPass(s);
  if (s.adventure.step !== "done") return "先完成药工营救";
  if (
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel
  )
    return "先处理眼前的事情";
  const allowed: Record<RoadAction, RoadStage[]> = {
    reclaimNotes: ["pass"],
    returnNotes: ["pass"],
    diagnoseRoots: ["pass"],
    markCut: ["pass"],
    traceArray: ["pass"],
    healPass: ["pass"],
    cutPass: ["pass"],
    restorePass: ["pass"],
    thanks: ["home"],
    market: ["home", "camp", "pass", "lookout"],
    talk: ["market"],
    accept: ["market"],
    deliver: ["market"],
    verify: ["market"],
    preserveMedicine: ["market"],
    partWater: ["market"],
    freeShoots: ["market"],
    nurseRoots: ["market"],
    pass: ["market", "camp"],
    inspect: ["pass"],
    scoutPass: ["camp", "market"],
    holdWindTrace: ["pass"],
    camp: ["pass", "market"],
    art: ["camp"],
    relic: ["camp"],
    friend: ["camp"],
    invite: ["market", "camp"],
    challenge: ["pass"],
    lookout: ["beyond"],
    survey: ["lookout"],
    back: ["lookout"],
    examineLedger: ["market"],
    examineMarks: ["pass"],
    examineNames: ["lookout"],
    shelteredChallenge: ["pass"],
  };
  if (!Object.hasOwn(allowed, action) || !allowed[action].includes(r.stage))
    return "不在对应地点";
  if (action === "reclaimNotes" || action === "returnNotes") return duanAtPass(s) ? "" : "青嶂关前没有未了的札记旧债";
  if (packetMove(action) && !packetWays(s).includes(action)) return "须在图摊接下伤药，凭亲历救回湿药。";
  if (isPassAction(action)) return passActionError(s, action);
  const clue = (Object.keys(roadClues) as RoadClue[]).find(
    (key) => roadClues[key].action === action,
  );
  if (clue) {
    if (r.discoveries.includes(clue)) return "已记入行路手记";
    if (clue === "ledger" && !r.met) return `先认识摊主${roadGuide(s)}，再询问他的账册`;
    if (clue === "marks" && r.obstacle === "none")
      return "先观察山风，辨清眼前的危险";
  }
  if (action === "thanks" && r.thanked) return "已经回访";
  if (action === "market" && !r.thanked) return "先听药工说完";
  if (action === "talk" && r.met) return `已经认识${roadGuide(s)}`;
  if (action === "accept" && (!r.met || r.commission))
    return r.commission ? "已接下委托" : `先与${roadGuide(s)}交谈`;
  if (action === "deliver" || action === "verify" || action === "preserveMedicine") {
    if (!r.commission || r.map) return r.map ? "已拿到图角" : "先接下委托";
    if (action === "deliver" && s.herbs < 4)
      return "需要灵草 4；坊市药铺可购药或分拣抵工";
    if (action === "verify" && (s.sense < 6 || s.study < 2))
      return "需要神识 6、心得 2";
    if (action === "preserveMedicine") {
      if (s.realm !== 0 || s.journey.main !== "spring") return "需在炼气期主修长春诀";
      if (s.herbs < springMedicineHerbs) return `需要灵草 ${springMedicineHerbs}，还缺 ${springMedicineHerbs - s.herbs} 株；坊市药铺可购药或分拣抵工`;
    }
  }
  if (["pass", "camp", "invite"].includes(action) && !r.map)
    return "先补全航图";
  if (action === "invite" && r.ally) return `${roadGuide(s)}已经答应同行`;
  if (action === "inspect" && r.obstacle !== "none")
    return "险情已探明";
  if (action === "scoutPass") {
    if (s.realm !== 1 || s.wayfaring.swordFlight === "none") return "先在试剑坡学会起落";
    if (!r.map || r.passed || !s.expedition.accepted || s.expedition.cleared !== 2)
      return "须在取签后、重开旧阵前护送药队";
    if (s.shortLoops.work || s.wayfaring.trip || s.wayfaring.passage) return "先了结手头行程";
  }
  if (action === "holdWindTrace") {
    if (r.passed) return "归路已通";
    if (s.realm < 1) return "筑基后才能稳住外阶的风。眼下可从内弯辨认刻痕。";
  }
  if (r.passed && ["art", "relic", "friend"].includes(action))
    return "归路已经留下，无需重新准备";
  if (["art", "relic", "friend"].includes(action) && r.route === action)
    return "已选择此准备方向";
  if (action === "challenge" || action === "shelteredChallenge") {
    if (r.passed) return "已经过关";
    if (r.obstacle === "none") return "先观察山口";
    if (s.realm < 1) return "山风剥离护体，需先筑基；可回行营安排修行";
    if (s.injury >= 3) return "伤势过重，先养伤至 2 以下";
    if (r.route === "none") return "回行营选择一种准备方向";
    if (r.route === "art" && !s.journey.main && !s.journey.support)
      return "先学会并装配一本功法";
    if (r.route === "relic" && !hasEquippedRelic(s))
      return "先炼制并装配一件灵器";
    if (r.route === "friend" && !r.ally) return `先邀请${roadGuide(s)}同行`;
    if (action === "shelteredChallenge" && !hasShelteredRoute(s))
      return "需查山口刻痕，再以坊市药队账册或护车经历认出避风路";
    const cost = action === "shelteredChallenge" ? 6 : 4;
    if (s.stones < cost) return `过关补给需灵石 ${cost}，还差 ${cost - s.stones} 枚；坊市兴和堂付钱请人校药单`;
  }
  if (action === "survey" && r.surveyed) return "已为后来者记路";
  return "";
}
function roll(s: State) {
  let x = s.seed;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  s.seed = x >>> 0 || 1;
  return Math.floor((s.seed / 4294967296) * 100) + 1;
}
export function runRoad(input: State, action: RoadAction, id: string, duel?: DuelInput): State {
  if (roadError(input, action)) return input;
  const s = structuredClone(input),
    r = s.adventure.road;
  r.result = "";
  const clue = (Object.keys(roadClues) as RoadClue[]).find(
    (key) => roadClues[key].action === action,
  );
  if (clue) {
    r.discoveries.push(clue);
    r.result = roadClueText(s, clue);
  }
  if (isPassAction(action)) applyPassAction(s, action);
  switch (action) {
    case "reclaimNotes":
    case "returnNotes":
      settleDuan(s, action);
      break;
    case "thanks":
      r.thanked = true;
      if (teachingPost(s, "dan").successor) {
        r.result = "掌药人递来半张油纸。药工从旧簿中抽出航图：“您当年救人的事，老药工在这页记得清清楚楚。这张缺角的图，劳您带去山下坊市。图摊的人认得药队的旧印。”";
        break;
      }
      r.result = ({
        medicine: "温蘅把你配药用过的小秤挂回柜边。",
        guide: "陆迟留下的那段红绳，就系在药篓提手上。",
        ward: "檐下铜铃又响了两声，药工抬头听了一会儿。",
        none: "",
      }[s.adventure.method]) + (s.adventure.rescueChoice === "roots"
        ? "药工把一封山里捎来的信折好：“你留下的那丛草，根边又冒了两片叶。等养足了，我带你去看。”"
        : s.adventure.rescueChoice === "supplies"
          ? "药工抬起手腕，给你看指节上淡下去的青痕：“那日渡口敷过药的几个人，今早已经能下地了。”"
          : "药工把篓绳绕回掌心：“在山里盼了那么久，如今连这根磨手的绳子都舍不得换。”") +
        ` 药工用指甲在旧航图上划过一道折痕：“下山找${roadGuide(s)}。他跟着药队走过这段路，缺的图角在他手里。”`;
      break;
    case "market":
      r.stage = "market";
      r.result = r.surveyed
        ? `${roadGuide(s)}已经收到旅亭捎来的消息：“现在那条归路上，也有你的名字了。”`
        : r.map
          ? `${roadGuide(s)}替你留着茶，问你山口的风是否还大。`
          : "你循着药工的介绍来到坊市。";
      if (r.discoveries.includes("names"))
        r.result =
          `你把路簿中的旧名字交代清楚。${roadGuide(s)}沉默许久，收起了往日的笑：“下回送药，我要去山口好好谢他。”他将那几个名字抄进了账册封底。`;
      if (r.map && s.shortLoops.completed.cart)
        r.result +=
          ` ${roadGuide(s)}瞥见你腰间那片渡口竹签：“车把式还念叨你，说那趟车多亏有人搭手。”`;
      break;
    case "talk":
      r.met = true;
      r.result =
        roadGuide(s) === "渡尺传人"
          ? "渡尺传人把旧纸角贴到图旁：“郁师傅跑的那条药道还通着。前辈，山口正缺伤药，劳您帮我配齐药包，我就把图角交给您。”"
          : "郁青把纸角贴到图旁：“这是青嶂关前还走得通的药道。那边还等着伤药。你帮我把药备齐，这半张图就归你。”";
      break;
    case "accept":
      r.commission = true;
      r.result =
        `${roadGuide(s)}把图角搁在药秤旁：“${medicineRequest(s).speech}”`;
      break;
    case "partWater":
    case "freeShoots":
    case "nurseRoots": {
      const method = packetMethod(action);
      r.map = true;
      r.result = method.result + `${roadGuide(s)}拿起图角，按在撕口上：“` + method.reply + "”";
      break;
    }
    case "deliver":
      s.herbs -= 4;
      r.map = true;
      r.result =
        `脚夫接过包好的伤药，挑担出了街口。${roadGuide(s)}把纸角贴上撕口：“看，这几点墨连起来，就是去青嶂关的路。”`;
      break;
    case "verify":
      r.map = true;
      r.result =
        `你挑出混在灵草里的毒叶，保住了这批伤药。${roadGuide(s)}把图角贴上撕口，指给你看山口旁的小印：“这枚印记是我们药队用的。路上找不到落脚处，拿给驿亭的人看。”`;
      break;
    case "preserveMedicine":
      s.herbs -= springMedicineHerbs;
      r.map = true;
      r.result =
        "你以长春诀续住湿药根中的灵息，剔去烂叶，再补上两株灵草。" +
        (s.adventure.rescueChoice === "roots" ? "你照守祠者教的手法，把细根拢在绳结里。" : "") +
        `脚夫拎起药包，${roadGuide(s)}把图角嵌进撕口：“瞧，白须又长了一截。跟着药包走，这道墨线直通青嶂关。”`;
      break;
    case "pass":
      r.stage = r.passed ? "beyond" : "pass";
      break;
    case "scoutPass":
    case "holdWindTrace":
    case "inspect":
      if (r.obstacle === "none") r.obstacle = roll(s) <= 50 ? "mist" : "gale";
      if (action === "scoutPass") {
        r.stage = "pass";
        if (!r.discoveries.includes("marks")) r.discoveries.push("marks");
        r.result = "你从风口上方掠过，三道刻痕连成一道弯。剑光沿着内弯一折，挑担人循光走到阵外。队尾的脚夫扬起扁担：“最后一担也到了！仙师，前头还有只木魈！”";
        break;
      }
      if (action === "holdWindTrace") {
        const parted = r.obstacle === "mist" ? "雾里的假石阶散了" : "卷来的碎砂落了地";
        r.result = `你以灵元牵住阵痕，${parted}。你踩上外阶的背风处，松手时，身后的风声又紧了。`;
        if (!r.discoveries.includes("marks")) {
          r.discoveries.push("marks");
          r.result += "脚边三道短线都朝着内弯。" + (s.shortLoops.completed.cart
            ? "这是渡口车把式说的记号，草梢伏低时，贴着内弯走。"
            : r.discoveries.includes("ledger")
              ? `你记起${roadGuide(s)}账册里的歇脚时刻，辨出了背风路。`
              : "药队何时歇脚，还得找走过这里的人问问。");
        }
        break;
      }
      r.result =
        r.obstacle === "mist"
          ? "雾漫过外阶。你刚看清的一道石缝，转眼竟在雾里多出了一道。青嶂说：“盯着石根。影子会走，石头不会。”神识达到 8 能辨清假路，穿过风壁仍需筑基。"
          : "外阶的砂砾先跳了一下，紧接着又被推远半尺。青嶂说：“第一阵只掀衣角。站稳了，后面那阵才吃劲。”根基达到 12 能稳住第一轮冲击，穿过风壁仍需筑基。";
      break;
    case "camp":
      r.stage = "camp";
      break;
    case "art":
    case "relic":
    case "friend":
      r.route = action;
      r.result = {
        art: "风一紧，护体灵气就散了。过关前装配一门主修或辅修功法。神识与根基也能帮你站稳。",
        relic: "山瘴贴着石阶往上涌。过关前装配一件灵器，归元灵瓶就能用。",
        friend:
          s.realm ? `内弯的路${roadGuide(s)}熟。你已筑基，过风口时能替他挡一阵。` : `图上有一段背风的石阶，得请${roadGuide(s)}带路。风壁还得自己过，须先筑基。`,
      }[action];
      break;
    case "invite":
      r.ally = true;
      r.result =
        `${roadGuide(s)}答应与你同行：“等我把摊子一收，咱们一道走。两峰夹着的那条小路，我认得。”`;
      break;
    case "shelteredChallenge":
    case "challenge": {
      const sheltered = action === "shelteredChallenge";
      const preparation = roadDetails(s, sheltered ? "sheltered" : "direct").chance;
      const result = playCrossing(s,action,preparation,duel);
      if (!result) return input;
      if (result.outcome === "ongoing") {
        s.crossing = {site:action, moves:result.history};
        s.seen = [...s.seen,id].slice(-512);
        return s;
      }
      delete s.crossing;
      s.herbs = result.herbs;
      r.duelTurns = result.battle.turn;
      s.stones -= sheltered ? 6 : 4;
      r.attempts++;
      r.lastApproach = sheltered ? "sheltered" : "direct";
      r.chance = preparation;
      r.roll = roll(s);
      if (result.outcome === 'win') {
        r.passed = true;
        r.solution = "legacy";
        r.prepared = "none";
        r.stage = "beyond";
        r.result =
          {
            art: "你让功法的运转贴着山风的节奏，稳稳穿过风壁。",
            relic: "灵器替你挡住最凌厉的一阵风，你沿着航图走出了迷雾。",
            friend:
              `${roadGuide(s)}找出背风的石阶，你稳住灵气，与他一起越过山口。他随后回去接应药队，托你继续探访旅亭。`,
            none: "",
          }[r.route] + " 青嶂让出道路，你第一次看见云层那边的世界。";
        if (sheltered)
          r.result = (s.shortLoops.completed.cart
            ? "外侧草梢一低，你就认出了护车时见过的风势。三道短线贴着内弯，你沿石壁绕过了迎面的乱风。"
            : "你依照药队歇脚的时刻，在刻痕旁等风回落，再沿背风石阶前行。青嶂点头：“风回落了。就是现在，贴着石壁走。”") + " " + r.result;
      } else {
        if (!sheltered) s.injury = Math.min(6, s.injury + 1);
        const retreat = sheltered
          ? "你退进石缝，肩背贴住了岩壁。等砂声停下，手脚都还能使力，没有新增伤势。"
          : s.injury >= 3
            ? `你撑着岩壁才站稳。伤势已到 ${s.injury}，先回行营养伤再来。`
            : "第二阵风压过来，你膝头一软，沿原路退了下来。回行营稳住气息，还能换一种准备再来。";
        r.result = retreat + (sheltered ? "此行用去灵石 6。" : "此行用去灵石 4，伤势 +1。") +
          `航图、同行约定和装备都还在。`;
      }
      r.result += ` 斗法 ${r.duelTurns} 合，${result.last}。`;
      break;
    }
    case "lookout":
      r.stage = "lookout";
      break;
    case "survey":
      r.surveyed = true;
      s.stones += 8;
      r.result = `你提笔写下这一段山路。“${roadLedgerEntry(r)}”`;
      if (r.discoveries.includes("names"))
        r.result += " 你把旧页上还能辨认的药工姓名一并抄下，缺字处留了空。";
      r.result += " 守簿人按住新写的这一页，递来灵石 8 作谢礼。";
      break;
    case "back":
      r.stage = "camp";
      r.result =
        "归路已通。此后再过青嶂关，无须缴费，也无须再闯阵。";
      break;
  }
  if (["market", "pass", "lookout", "back"].includes(action)) {
    const echo = passEcho(s);
    if (echo) r.result = echo.body + " " + echo.quote;
  }
  s.seen = [...s.seen, id].slice(-512);
  s.log.unshift({
    month: s.month,
    kind: "story",
    text: `山外·${roadScenes[r.stage].name}：${r.result || roadGoal(s)}`,
  });
  s.log = s.log.slice(0, 180);
  return s;
}
function validRoadProgress(r: Road, s: State): boolean {
  if (s.adventure.step !== "done") {
    const { discoveries: _, lastApproach: __, ...initial } = freshRoad();
    return (
      !!r &&
      (Object.keys(initial) as (keyof typeof initial)[]).every(
        (k) => r[k] === initial[k],
      )
    );
  }
  const int = (x: unknown, max = 1e9) =>
    Number.isSafeInteger(x) && Number(x) >= 0 && Number(x) <= max;
  return (
    !!r &&
    Object.hasOwn(roadScenes, r.stage) &&
    ["thanked", "met", "commission", "map", "ally", "passed", "surveyed"].every(
      (k) => typeof r[k as keyof Road] === "boolean",
    ) &&
    ["none", "mist", "gale"].includes(r.obstacle) &&
    ["none", "art", "relic", "friend"].includes(r.route) &&
    int(r.attempts) &&
    int(r.roll, 100) &&
    int(r.chance, 100) &&
    typeof r.result === "string" &&
    r.result.length < 1500 &&
    (!r.met || (r.thanked && r.stage !== "home")) &&
    (!r.commission || r.met) &&
    (!r.map || r.commission) &&
    (!r.ally || r.map) &&
    (r.route === "none" || r.map) &&
    (!r.thanked || s.adventure.step === "done") &&
    (r.stage === "home" || r.thanked) &&
    (!["pass", "camp", "beyond", "lookout"].includes(r.stage) || r.map) &&
    (r.obstacle === "none" ? r.attempts === 0 : r.map) &&
    (r.attempts === 0
      ? r.roll === 0 && r.chance === 0
      : r.roll >= 1 &&
        r.chance >= 5 &&
        r.route !== "none" &&
        ((r.passed && r.solution === "legacy") || !!r.duelTurns || r.roll > r.chance)) &&
    (!r.passed ||
      (s.realm >= 1 &&
        (r.solution !== "legacy" || (r.attempts > 0 && (!!r.duelTurns || r.roll <= r.chance))))) &&
    (!["beyond", "lookout"].includes(r.stage) || r.passed) &&
    (!r.surveyed || r.passed || (!!s.second && s.wayfaring?.swordFlight==="learned"))
  );
}
export function validRoad(r: Road, s: State): boolean {
  return (
    validRoadProgress(r, s) &&
    (r.duelTurns === undefined || (s.version >= 164 && Number.isInteger(r.duelTurns) && r.duelTurns >= 1 && r.duelTurns <= crossingLimit && r.attempts > 0)) &&
    ["none", "legacy", "medicine", "sword", "array"].includes(r.solution) &&
    ["none", "medicine", "sword", "array"].includes(r.prepared) &&
    r.passed === (r.solution !== "none") &&
    (r.prepared === "none" || (r.map && r.obstacle !== "none")) &&
    (r.solution === "none" || r.solution === "legacy"
      ? !r.passed || r.prepared === "none"
      : r.prepared === r.solution) &&
    Array.isArray(r.discoveries) &&
    r.discoveries.length <= 3 &&
    r.discoveries.every(
      (k) => typeof k === "string" && Object.hasOwn(roadClues, k),
    ) &&
    new Set(r.discoveries).size === r.discoveries.length &&
    (r.prepared !== "array" || hasShelteredRoute(s)) &&
    ["direct", "sheltered"].includes(r.lastApproach) &&
    (!r.discoveries.includes("ledger") || r.met) &&
    (!r.discoveries.includes("marks") || r.obstacle !== "none") &&
    (!r.discoveries.includes("names") || r.passed) &&
    (r.lastApproach === "direct" || (r.attempts > 0 && hasShelteredRoute(s))) &&
    (s.adventure.step === "done" ||
      (r.discoveries.length === 0 && r.lastApproach === "direct"))
  );
}
