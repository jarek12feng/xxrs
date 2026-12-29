import { startingAgeMonths } from "./hero-age";
import { passageCosts } from "./winter-pact";
import type { SpiritState } from "./spirit";
import { senseLimit } from "./spirit";
import { preparationRates, monthlyStudy, monthlyWorkIncome, monthlyGatherBase } from "./preparation-rates";
import { quoteMedicineUse } from "./medicines";
import { breakthroughDetails, breakthroughRuling, breakthroughSuccess, foundationFailure } from "./progression";
export { breakthroughDetails, breakthroughSuccess } from "./progression";
import { foundationCost } from "./workshop/catalog";
import { cultivationGainAtAge, cultivationMonthlyGain } from "./progression";
import {
  hasFoundationRecipe,
  breakthroughError,
  relicJourneyError,
  foundationGoal,
  foundationPassages,
  foundationRetreatQuote,
} from "./foundation";
export {
  hasFoundationRecipe,
  breakthroughError,
  relicJourneyError,
  foundationGoal,
} from "./foundation";
import {
  validState as validLegacy,
  type State as LegacyState,
} from "./legacy-v1";
import { validState as validV2 } from "./legacy-v2";
export type Aptitude = "sturdy" | "insightful" | "perceptive";
export const aptitudes = {
  sturdy: {
    name: "山岳之骨",
    root: 8,
    wisdom: 4,
    sense: 3,
    description: "根骨 8 · 悟性 4 · 神识 3。吐纳更快，能以体魄护友。",
  },
  insightful: {
    name: "明心善悟",
    root: 4,
    wisdom: 8,
    sense: 3,
    description: "根骨 4 · 悟性 8 · 神识 3。研读更快，能参透残诀。",
  },
  perceptive: {
    name: "灵台清明",
    root: 4,
    wisdom: 4,
    sense: 7,
    description: "根骨 4 · 悟性 4 · 神识 7。善察异动，凝神一月可识阵。",
  },
};
export type Path = "wood" | "sword";
export type Inheritance = "none" | "herbal" | "sword" | "bond" | "ember";
export type Activity =
  "cultivate" | "gather" | "train" | "work" | "rest" | "meditate" | "study";
export type Stage = "unmet" | "waiting" | "crossing" | "relic" | "resolved";
export type Decision =
  "meeting" | "departure" | "crossing" | "relic" | "letter" | "visit";
export const paths = {
  wood: {
    name: "长春医道",
    label: "采药 · 炼丹 · 济人",
    gain: 10,
    description:
      "用修行时间培育灵草，闯过遗府取得丹方后可自行补丹。灵草也能解瘴救人。",
  },
  sword: {
    name: "青锋剑道",
    label: "历练 · 破阵 · 争先",
    gain: 14,
    description: "更早积满修为，历练剑意可破遗府阵法；伤势会降低突破把握。",
  },
};
export const inheritances: Record<
  Inheritance,
  { name: string; description: string }
> = {
  ember: {
    name: "孤灯丹诀",
    description:
      "自留孤丹后结算解锁。下一世首次突破失败保留九成修为且不减寿；不叠加。",
  },
  none: { name: "白纸新生", description: "不带传承，重新选择这一世的道路。" },
  herbal: {
    name: "长春丹札",
    description:
      "初始灵草 +4；跨路线采药。各道途取得遗府丹方后均可补炼。亲手炼丹后结算解锁。",
  },
  sword: {
    name: "青锋残谱",
    description: "初始剑意 +2；跨路线历练剑意。剑意达到 4 后结算解锁。",
  },
  bond: {
    name: "渡口旧约",
    description: "解锁与陆迟相认及遗府无伤捷径。赠丹助陆迟筑基后结算解锁。",
  },
};
export interface State {
  version: 3;
  aptitude: Aptitude;
  root: number;
  wisdom: number;
  sense: number;
  spirit?: SpiritState;
  study: number;
  ward: boolean;
  memories: {
    letter: boolean;
    visit: boolean;
    confided: boolean;
    support: string;
    crossing: string;
  };
  seed: number;
  name: string;
  path: Path;
  life: number;
  month: number;
  age: number;
  limit: number;
  realm: 0 | 1 | 2 | 3;
  qi: number;
  stones: number;
  herbs: number;
  pills: number;
  foundation: number;
  mastery: number;
  injury: number;
  legacy: number;
  earned: number;
  status: "alive" | "complete" | "dead" | "legacy";
  pending: { id: string; kind: Decision } | null;
  story: {
    stage: Stage;
    trust: number;
    choice: "none" | "self" | "gift" | "missed";
    luchi: "stranger" | "companion" | "foundation" | "distant";
    deadline: number;
  };
  crafted: number;
  inherited: Inheritance;
  unlocked: Inheritance[];
  result: string;
  log: { month: number; text: string; kind: string }[];
  seen: string[];
  archive: LegacyState | null;
}
export type Command =
  | { id: string; type: "advance"; activity: Activity; months: number }
  | { id: string; type: "prepare"; kind: "refine" | "retreat" }
  | { id: string; type: "choose"; instanceId: string; option: string }
  | { id: string; type: "break"; pill: boolean }
  | { id: string; type: "revisitRelic" }
  | {
      id: string;
      type: "next";
      path: Path;
      inheritance: Inheritance;
      aptitude?: Aptitude;
    }
  | { id: string; type: "beginChapter"; path: Path; aptitude?: Aptitude };
export type Intent = Command extends infer C
  ? C extends Command
    ? Omit<C, "id">
    : never
  : never;
export interface Option {
  id: string;
  label: string;
  hint: string;
  disabled?: string;
  confirm?: string;
}
export interface EventView {
  title: string;
  body: string;
  options: Option[];
}
export const MAX_QI = 360;
export function createGame(
  name: string,
  path: Path,
  seed = 12345,
  aptitude: Aptitude = "insightful",
): State {
  return {
    version: 3,
    aptitude,
    root: aptitudes[aptitude].root,
    wisdom: aptitudes[aptitude].wisdom,
    sense: aptitudes[aptitude].sense,
    study: 0,
    ward: false,
    memories: {
      letter: false,
      visit: false,
      confided: false,
      support: "none",
      crossing: "none",
    },
    seed: seed >>> 0 || 1,
    name: name.trim().slice(0, 16) || "无名",
    path,
    life: 1,
    month: 0,
    age: startingAgeMonths,
    limit: 100 * 12,
    realm: 0,
    qi: 0,
    stones: 12,
    herbs: 0,
    pills: 0,
    foundation: 0,
    mastery: 0,
    injury: 0,
    legacy: 0,
    earned: 0,
    status: "alive",
    pending: null,
    story: {
      stage: "unmet",
      trust: 0,
      choice: "none",
      luchi: "stranger",
      deadline: 36,
    },
    crafted: 0,
    inherited: "none",
    unlocked: [],
    result: "",
    log: [
      {
        month: 0,
        text: "十四岁，你来到听松山。山下渡口，似有一段尚未开始的缘分。",
        kind: "story",
      },
    ],
    seen: [],
    archive: null,
  };
}
function rng(s: State) {
  let x = s.seed;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  s.seed = x >>> 0;
  return s.seed / 4294967296;
}
function record(s: State, text: string, kind = "story") {
  s.log.unshift({ month: s.month, text, kind });
  s.log = s.log.slice(0, 180);
}
function decision(s: Omit<State, "version">, kind: Decision) {
  s.pending = { id: `${s.life}:${s.month}:${kind}`, kind };
}
export function canGather(s: State) {
  return s.path === "wood" || s.inherited === "herbal";
}
export function canTrain(s: State) {
  return s.path === "sword" || s.inherited === "sword";
}
export function cultivationGain(s: State) {
  return cultivationMonthlyGain(s);
}
export const refineCost = foundationCost;
export function replayHints(s: State) {
  const hints: string[] = [];
  if (s.memories.crossing !== "sense")
    hints.push("凝神至神识 8，可看见青石阵眼，另寻无伤通路。");
  if (s.memories.crossing !== "decipher")
    hints.push("选择明心善悟并研读至心得 2，可读懂石门残诀。");
  if (s.story.choice !== "self")
    hints.push("留下孤丹会得到一次护脉丹纹，帮助承受突破失败。");
  if (s.story.choice !== "gift")
    hints.push("赠丹后的故人，会以不同身份再次站在你身边。");
  if (!s.memories.confided)
    hints.push("下次读懂陆迟那封未寄出的信，或许能听见他真正的心愿。");
  return hints.slice(0, 3);
}
export function nextGoal(s: State) {
  if (s.status !== "alive")
    return "此篇已落笔，可回看履历、读取存档或新建角色。";
  if (s.pending) return "完成眼前的选择，时间已暂停。";
  if (s.story.stage === "unmet") return "第三个月，去听松渡口看看。";
  if (s.story.stage === "waiting" && !s.memories.letter && s.month < 12)
    return `再过 ${12 - s.month} 个月，陆迟邀你煮茶。你们约好第 ${s.story.deadline} 月去青石遗府。`;
  if (s.story.stage === "waiting" && !s.memories.visit && s.month < 24)
    return `再过 ${24 - s.month} 个月，陆迟会带回山外的消息。第 ${s.story.deadline} 月在渡口会合。`;
  if (s.story.stage === "waiting")
    return `第 ${s.story.deadline} 月与陆迟在渡口会合，还剩 ${Math.max(0, s.story.deadline - s.month)} 个月。闭关固本须在第 ${s.story.deadline - 1} 月或更早出关，才赶得上。`;
  if (s.realm === 0) return foundationGoal(s);
  return "此段修行将告一段落。";
}
function winterAid(s: State) {
  return {
    injury: Math.min(2, s.injury),
    foundation: Math.min(2, 24 - s.foundation),
    sense: Math.min(1, senseLimit(s.realm, s.spirit) - s.sense),
    study: Math.min(1, 4 - s.study),
  };
}
function gainHint(label: string, gain: number) {
  return gain ? `${label} +${gain}` : `${label}已满`;
}
export function eventView(s: State): EventView | null {
  if (!s.pending) return null;
  const o = (
    id: string,
    label: string,
    hint: string,
    disabled?: string,
  ): Option => ({ id, label, hint, disabled });
  switch (s.pending.kind) {
    case "meeting":
      return {
        title: s.inherited === "bond" ? "旧剑上的刻痕" : "渡口相逢",
        body:
          s.inherited === "bond"
            ? "渡口少年自称陆迟。他剑柄上的刻痕，与你梦中的旧约一模一样。那场遗府之行，仿佛已经发生过。"
            : `陆迟按着伤口，把没封口的家书翻过来。背面画着去青石遗府的水路，旁边注着第 ${s.story.deadline} 月开府。`,
        options: [
          ...(s.inherited === "bond"
            ? [o("remember", "说出梦中的旧约", "无需灵石 · 信任 3 · 前缘专属")]
            : []),
          o(
            "aid",
            "买药相助，约定同行",
            `替他换腕上的药 · 灵石 −8 · 信任 2 · 第 ${s.story.deadline} 月赴约`,
            s.stones < 8 ? "灵石不足" : undefined,
          ),
          o(
            "promise",
            "答应替他送信，约定同行",
            `不花灵石 · 信任 1 · 第 ${s.story.deadline} 月赴约`,
          ),
        ],
      };
    case "letter":
      return {
        title: "未寄出的家书",
        body: "茶凉了两回，陆迟总算写完了那两行字。他吹干墨迹，把信推到你手边。",
        options: [
          o("listen", "陪他把这盏茶喝完", "信任 +1 · 听他讲家里的事，不另耗时"),
          o(
            "read",
            "问他打算几时进山",
            `悟性至少 8 · 信任 +1 · ${gainHint("研读心得", s.study < 4 ? 1 : 0)}`,
            s.wisdom < 8 ? "需要悟性 8" : undefined,
          ),
          o("leave", "将信收好，暂不追问", "信任不变"),
        ],
      };
    case "visit": {
      const aid = winterAid(s);
      const healing = [
        aid.injury && `伤势 −${aid.injury}`,
        gainHint("根基", aid.foundation),
        s.root >= 8 ? "同赴遗府扛阵免伤" : "扛阵需根骨 8",
      ].filter(Boolean).join(" · ");
      const lesson = [
        gainHint("神识", aid.sense),
        gainHint("心得", aid.study),
        s.wisdom >= 8 ? "同赴遗府读诀只需心得 1" : "读诀破阵需悟性 8",
      ].join(" · ");
      return {
        title: "风雪里的一盏灯",
        body: "陆迟掸去肩头的雪，解开包袱。两包药并排搁着，一包鲜草，一包散剂。底下还压着一卷翻得起毛的残诀。",
        options: [
          o("herbs", "收下灵草，留作炼丹", "灵草 +4 · 同赴遗府解瘴少用一株"),
          o("heal", aid.injury ? "请他温养受损经脉" : "请他温养经脉", healing),
          o("lesson", "与他共读残诀", lesson),
        ],
      };
    }
    case "departure":
      return {
        title: "青石之约",
        body: "渡船贴着石阶轻轻一碰。陆迟抬起头，手里还握着缆绳。",
        options: [
          o(
            "go",
            "赴约，共探遗府",
            s.realm >= 1
              ? "接下来选择破阵方式与丹药归属 · 往返三个月"
              : `破阵需修为 180（当前 ${s.qi}）及一种破阵手段；准备不足退出会失去护法机会 · 往返三个月`,
          ),
          o(
            "stay",
            "向陆迟辞行，回洞府修行",
            s.realm >= 1
              ? "失约 · 陆迟独行，之后可独自重返遗府取丹"
              : "失约 · 陆迟独行，无护法；之后可独自重返遗府取丹",
          ),
        ],
      };
    case "crossing": {
      const alone = s.story.choice === "missed";
      return {
        title: "青石阵前",
        body:
          (alone
            ? "你独自站在遗府石门前，毒瘴与剑阵封住去路。"
            : "遗府石门外，瘴气漫过石阶。陆迟扶着石壁停了下来。") +
          (s.realm >= 1
            ? "你可凭筑基修为通过石阵。"
            : "需有 180 修为稳住灵息，再选一种手段破阵。"),
        options: foundationPassages(s).concat([
          o(
            "withdraw",
            "退出石阵，回去准备",
            alone
              ? "不耗时，未取丹。备好后可独自再来"
              : s.realm >= 1
                ? "不耗时，未取丹。陆迟先行，你可独自再来"
                : "不耗时，未取丹。陆迟先行，你会失去护法机会。可独自再来",
          ),
        ]),
      };
    }
    case "relic":
      if (s.story.choice === "missed")
        return {
          title: "独入遗府",
          body: "石阵散去。石匣里留着一枚筑基丹，匣底刻有丹方。",
          options: [
            o(
              "self",
              "取丹，拓下丹方",
              s.realm >= 1
                ? "筑基丹 +1 · 拓下丹方，渡口旧约已过"
                : "筑基丹 +1 · 拓下丹方和一次护脉丹纹，渡口旧约已过",
            ),
          ],
        };
      return {
        title:
          s.realm >= 1
            ? "故人的天关"
            : s.pills > 0
              ? "丹药有余，归途同行"
              : "一丹，两条仙途",
        body: "石匣里只有一枚筑基丹，匣底还刻着丹方。陆迟把手从匣沿收了回去。" +
          (s.realm < 1 && s.pills > 0 ? `你行囊里已有 ${s.pills} 枚筑基丹。` : ""),
        options: [
          o(
            "self",
            "留下筑基丹",
            s.realm >= 1
              ? "筑基丹 +1 · 拓下丹方"
              : "得丹和丹方，陆迟不护法。护脉丹纹一次，失手不减寿、留九成修为",
          ),
          o(
            "gift",
            "将丹药交给陆迟",
            s.realm >= 1
              ? "陆迟收下成丹，你拓下丹方"
              : (s.pills > 0 ? "自备的丹药仍在，另得丹方" : "拓下丹方，循图寻玉髓芝补炼") + ` · 赠丹后信任 ${trustAfterGift(s)}，陆迟护法 +${trustAfterGift(s) >= 4 ? 15 : 10}%`,
          ),
        ],
      };
  }
}
function finish(s: State, dead = false) {
  if (s.status !== "alive") return;
  s.status = dead ? "dead" : "complete";
  s.pending = null;
  s.earned = 0;
  s.result = dead
    ? "灯尽山中：寿元已尽，你走过的路与结识的人留在修行履历中。"
    : s.story.choice === "gift"
      ? "双星照渡：你与陆迟都已筑基，今后可并肩而行。那句青石之约，终于有了回音。"
      : s.story.choice === "self"
        ? s.story.luchi === "distant"
          ? "独剑入云：你独自闯过遗府，以孤丹叩开天关。丹方与护脉丹纹已经记下，渡口的旧约却无法重来。"
          : "独剑入云：你以孤丹叩开天关，记下护脉丹诀。陆迟留下家书，决定先回乡陪母亲过冬；你答应将来替他寻访父亲的下落。"
        : "山门独成：你错过了渡口之约，以自己的准备筑基。山下那道身影，已渐行渐远。";
  record(s, s.result, "major");
}
function maybeFinish(s: State) {
  if (s.realm >= 1 && s.story.stage === "resolved") finish(s);
}
function trustAfterGift(s: State) {
  return Math.min(6, s.story.trust + 2);
}
function missed(s: State, reason: "late" | "farewell" | "withdraw" = "late") {
  s.story.stage = "resolved";
  s.story.choice = "missed";
  s.story.luchi = "distant";
  s.pending = null;
  record(
    s,
    ({
      late: "等你出关，渡口的船早就开了。陆迟已独自去了青石遗府。",
      farewell: "你在渡口向陆迟辞行。他解开缆绳，独自撑船离岸。",
      withdraw: "你退出石阵。陆迟朝你摆了摆手，独自往石门里走去。",
    })[reason] + "此后没有陆迟护法，仍可独自重返青石遗府取丹。",
    "warning",
  );
}
// Death is checked before monthly rewards or story decisions.
function tickCalendar(s: Omit<State, "version">) {
  s.month++;
  s.age++;
}
function month(s: State) {
  tickCalendar(s);
  if (s.age >= s.limit) {
    finish(s, true);
    return false;
  }
  return true;
}
/** The first volume schedules visits at the next safe stop, never inside a fight. */
export function volumeMonth(s: Omit<State,"version">) {
  tickCalendar(s);
  if (s.age < s.limit) return;
  const expired: State = { ...s, version: 3 };
  finish(expired, true);
  const { status, archive, result, earned, legacy } = expired;
  Object.assign(s, { status, archive, result, earned, legacy });
}
function hooks(s: Omit<State, "version">) {
  if (s.pending || s.status !== "alive") return;
  if (s.story.stage === "unmet" && s.month >= 3) {
    decision(s, "meeting");
    return;
  }
  if (s.story.stage !== "waiting") return;
  if (s.month >= s.story.deadline) {
    decision(s, "departure");
    return;
  }
  if (s.month >= 12 && !s.memories.letter) {
    decision(s, "letter");
    return;
  }
  if (s.month >= 24 && !s.memories.visit) decision(s, "visit");
}
/** Safe months inside a private retreat draft. The final month must still go
 * through the ordinary death/normalization path, before any reward. */
export function livingRetreatMonth(s: Omit<State, "version">) {
  if (s.age + 1 >= s.limit || s.pending || s.status !== "alive")
    throw new RangeError("Invalid living retreat month");
  tickCalendar(s);
  hooks(s);
}
// Shared adventure clock: consumes lifespan and processes appointments, without work income.
export function travelMonth(input: State, activity = "行路准备"): State {
  if (input.status !== "alive" || input.pending) return input;
  const s = structuredClone(input);
  const stones = s.stones;
  if (month(s)) {
    s.stones = stones;
    record(s, `${activity}耗时一月，寿元随之流逝。`);
    hooks(s);
  }
  return s;
}
export function actionError(s: State, activity: Activity, learnedAccess = false) {
  if (activity === "meditate" && s.sense >= senseLimit(s.realm, s.spirit)) return "神识已达当前境界上限";
  if (activity === "study" && s.study >= 4) return "研读心得已满";
  if (activity === "train" && s.mastery >= 12) return "剑意已满";
  if (!learnedAccess && activity === "gather" && !canGather(s)) return "需选择长春医道";
  if (!learnedAccess && activity === "train" && !canTrain(s)) return "需选择青锋剑道";
  if (activity === "rest" && s.injury === 0) return "当前无伤势";
  if (activity === "cultivate" && (s.qi >= MAX_QI || s.realm >= 1))
    return "修为已满，可准备突破或做其他行动";
  return "";
}
export function preparationError(s: State, kind: "refine" | "retreat") {
  if (kind === "refine") {
    if (!hasFoundationRecipe(s)) return "先闯过青石遗府，取得筑基丹方";
    const cost = refineCost(s);
    if (s.herbs < cost.herbs || s.stones < cost.stones)
      return `需要灵草 ${cost.herbs}、灵石 ${cost.stones}`;
    if (
      (s.story.stage === "unmet" && s.month + 3 >= 3) ||
      (s.story.stage === "waiting" && s.month + 3 >= s.story.deadline)
    )
      return "即将有约，先处理渡口之事再炼丹";
  } else {
    if (s.story.stage === "unmet") return "先去渡口相识";
    if (s.foundation >= 24) return "根基已圆满";
    const { stones } = foundationRetreatQuote(s);
    if (s.stones < stones) return `需要灵石 ${stones}`;
  }
  return "";
}
export function dispatch(input: State, c: Command, learnedAccess = false): State {
  if (!c.id || input.seen.includes(c.id)) return input;
  if (
    (c.type === "next" || c.type === "beginChapter") &&
    c.aptitude !== undefined &&
    !Object.hasOwn(aptitudes, c.aptitude)
  )
    return input;
  const s = structuredClone(input);
  const accept = () => {
    s.seen = [...s.seen, c.id].slice(-512);
    return s;
  };
  if (c.type === "beginChapter") {
    if (s.status !== "legacy" || !s.archive || !Object.hasOwn(paths, c.path))
      return input;
    const n = createGame(s.name, c.path, s.seed, c.aptitude);
    n.life = s.archive.life + 1;
    n.legacy = s.archive.legacy;
    n.archive = s.archive;
    n.seen = [c.id];
    record(n, "旧版人生已封存，可随时导出。你以全新的十四岁之身进入筑基篇。");
    return n;
  }
  if (c.type === "next") {
    // Retained command name means a fresh character, never a reincarnation reward.
    if (
      !["complete", "dead"].includes(s.status) ||
      !Object.hasOwn(paths, c.path) ||
      c.inheritance !== "none"
    )
      return input;
    rng(s);
    const n = createGame(s.name, c.path, s.seed, c.aptitude);
    n.seen = [c.id];
    return n;
  }
  if (s.status !== "alive") return input;
  if (c.type === "revisitRelic") {
    if (relicJourneyError(s)) return input;
    s.story.stage = "crossing";
    decision(s, "crossing");
    record(
      s,
      s.story.choice === "missed"
        ? "你独自重返青石遗府。旧约已失，石阵仍在，能否取丹要靠自己的准备。"
        : "准备妥当后，你与陆迟重新来到青石阵前。",
    );
    return accept();
  }
  if (c.type === "choose") {
    if (!s.pending || s.pending.id !== c.instanceId) return input;
    const option = eventView(s)?.options.find((o) => o.id === c.option);
    if (!option || option.disabled) return input;
    const kind = s.pending.kind;
    s.pending = null;
    if (kind === "meeting") {
      s.story.stage = "waiting";
      s.story.luchi = "companion";
      s.story.trust = c.option === "remember" ? 3 : c.option === "aid" ? 2 : 1;
      if (c.option === "aid") s.stones -= 8;
      record(
        s,
        `${option.label}。你和陆迟约好第 ${s.story.deadline} 月在渡口会合。信任 ${s.story.trust}。`,
        "major",
      );
    } else if (kind === "letter") {
      s.memories.letter = true;
      if (c.option !== "leave") {
        s.memories.confided = true;
        s.story.trust = Math.min(6, s.story.trust + 1);
      }
      if (c.option === "read") s.study = Math.min(4, s.study + 1);
      record(
        s,
        `未寄出的家书：${option.label}。${s.memories.confided ? "陆迟说起父亲失踪的那天，又在桌上蘸水画出雾岭的山势。水痕干了，他才把信封好。" : "陆迟把信角的折痕抹平，递到你手上。"}`,
        "major",
      );
      hooks(s);
    } else if (kind === "visit") {
      const aid = winterAid(s);
      s.memories.visit = true;
      s.memories.support = c.option;
      if (c.option === "herbs") s.herbs += 4;
      if (c.option === "heal") {
        s.injury -= aid.injury;
        s.foundation += aid.foundation;
      }
      if (c.option === "lesson") {
        s.sense += aid.sense;
        s.study += aid.study;
      }
      record(
        s,
        `陆迟冒雪来访：${option.label}。${option.hint}。`,
        "major",
      );
      hooks(s);
    } else if (kind === "departure") {
      if (c.option === "stay") {
        missed(s, "farewell");
        maybeFinish(s);
      } else {
        s.story.stage = "crossing";
        decision(s, "crossing");
        record(s, "你准时赴约，与陆迟进入青石遗府。");
      }
    } else if (kind === "crossing") {
      if (c.option === "withdraw") {
        if (s.story.choice === "missed") {
          s.story.stage = "resolved";
          record(s, "你独自退出石阵。丹药尚未取得，准备好后仍可再来。");
        } else missed(s, "withdraw");
        return accept();
      }
      const cost = passageCosts(s);
      if (c.option === "medicine") s.herbs -= cost.herbs;
      s.injury = Math.min(
        6,
        s.injury +
          (c.option === "detour"
            ? 2
            : c.option === "endure" ? cost.injury : c.option === "blade" ? 1 : 0),
      );
      if (s.story.choice !== "missed")
        s.story.trust = Math.min(6, s.story.trust + 1);
      s.memories.crossing = c.option;
      record(s, `${option.label}：${option.hint}。`);
      s.story.stage = "relic";
      decision(s, "relic");
    } else {
      const alone = s.story.choice === "missed";
      s.story.choice = c.option === "gift" ? "gift" : "self";
      s.story.stage = "resolved";
      if (c.option === "gift") {
        s.story.luchi = "foundation";
        s.story.trust = trustAfterGift(s);
        const handoff = s.pills > 0
          ? `你将遗府所得的筑基丹交给陆迟，行囊中自备的 ${s.pills} 枚丹药仍留给自己。`
          : "你将遗府中唯一的筑基丹交给陆迟。";
        const reply = s.realm >= 1
          ? "陆迟接过丹药，停了一会儿才收好：“等我过了这关，你还肯陪我去趟雾岭么？”"
          : "陆迟接过丹药：“我收下了。等你要过这关，叫我一声。我在外头守着。”";
        record(
          s,
          (s.realm >= 1
            ? "你把药匣推过去。“我已经筑基了，你还跟我客气什么？快收好。”"
            : s.pills > 0
              ? "你晃了晃自己的丹瓶。“听见没？我这儿还有呢。咱俩都能试试了！”"
              : s.memories.confided
                ? "“陆迟，你先拿着吧。等你进了雾岭，可记得给伯母捎个信。”"
                : "“你先拿去试试吧。我把方子抄下来，回去再炼。”") +
          handoff + reply,
          "major",
        );
      } else {
        s.pills++;
        s.ward = true;
        const kept = (alone ? "你独自取出筑基丹，拓下丹方" : "你留下筑基丹，拓下匣底的丹方") +
          (s.realm >= 1 ? "。" : "与护脉丹纹：可抵消一次突破失败的减寿，保留九成修为。");
        const ask = s.realm >= 1
          ? "你若往雾岭去，替我打听打听我爹。"
          : "等你过了这关，若往雾岭去，替我打听打听我爹。";
        record(
          s,
          kept + (alone ? "旧约已失，丹方留待日后补炼。" :
            (s.realm >= 1 || s.pills > 1 ? "“陆迟，我知道你也急着用丹。可这枚我还是想留下。”" : "“陆迟，我也怕过不了这道关……这一回，让我先试吧。”") +
            `陆迟说：“我先回去看看我娘。${ask}”`),
          "major",
        );
      }
      for (let i = 0; i < 3; i++) if (!month(s)) break;
      if (s.status === "alive") {
        record(
          s,
          alone
            ? "三个月后，你独自离开遗府，带着丹方回到听松山。"
            : s.realm >= 1
              ? "三个月后，你们带着丹方离开遗府。来时堵在石门外的瘴气，被你一袖拂散。"
              : "三个月后，你们带着丹方离开遗府。回望石门时，你试着抬手引气，想知道筑基之后，眼前的山风会不会也变得不同。",
        );
        maybeFinish(s);
      }
    }
    return accept();
  }
  if (s.pending) return input;
  if (c.type === "advance") {
    if (
      ![
        "cultivate",
        "gather",
        "train",
        "work",
        "rest",
        "meditate",
        "study",
      ].includes(c.activity) ||
      !Number.isInteger(c.months) ||
      c.months < 1 ||
      c.months > (c.activity === "cultivate" ? 120 : 12) ||
      actionError(s, c.activity, learnedAccess)
    )
      return input;
    for (let i = 0; i < c.months; i++) {
      const previousQi = s.qi;
      if (actionError(s, c.activity, learnedAccess) || !month(s)) break;
      if (c.activity === "cultivate")
        s.qi = Math.min(MAX_QI, s.qi + cultivationGainAtAge(s));
      if (c.activity === "gather") {
        s.herbs += monthlyGatherBase(s);
        s.qi = Math.min(MAX_QI, s.qi + 3);
      }
      if (c.activity === "train") {
        s.mastery++;
        s.qi = Math.min(MAX_QI, s.qi + 10);
        if (s.mastery % 4 === 0) s.injury = Math.min(6, s.injury + 1);
      }
      if (c.activity === "meditate") {
        s.sense = Math.min(senseLimit(s.realm, s.spirit), s.sense + 1);
        s.qi = Math.min(MAX_QI, s.qi + 2);
      }
      if (c.activity === "study")
        s.study = Math.min(4, s.study + monthlyStudy(s.wisdom));
      if (c.activity === "work") s.stones += monthlyWorkIncome(s);
      if (c.activity === "rest") s.injury = Math.max(0, s.injury - preparationRates.healing);
      if (c.activity !== "cultivate")
        record(
          s,
          `${{ meditate: `凝神内观，神识 +1（本境上限 ${senseLimit(s.realm, s.spirit)}）、修为 +2`, study: `研读残卷，心得 +${s.wisdom >= 8 ? 2 : 1}（上限 4）`, gather: `采药得灵草${monthlyGatherBase(s)}株，修为 +3`, train: "历练剑意 +1，修为 +10；每四重剑意累积一层伤势", work: `山下劳作，灵石 +${monthlyWorkIncome(s)}`, rest: "静养经脉，伤势 −1" }[c.activity]}。`,
        );
      hooks(s);
      if (
        s.pending ||
        (previousQi < MAX_QI && s.qi === MAX_QI && s.realm === 0)
      )
        break;
    }
    return accept();
  }
  if (c.type === "prepare") {
    if (!["refine", "retreat"].includes(c.kind) || preparationError(s, c.kind))
      return input;
    if (c.kind === "refine") {
      const cost = refineCost(s);
      s.herbs -= cost.herbs;
      s.stones -= cost.stones;
      for (let i = 0; i < 3; i++) if (!month(s)) break;
      if (s.status === "alive") {
        s.pills++;
        s.crafted++;
        record(
          s,
          `耗时三个月炼成筑基丹：灵草 −${cost.herbs}、灵石 −${cost.stones}。悟性配合研读可省灵草，神识控火可省灵石。`,
          "major",
        );
        hooks(s);
      }
    } else {
      const quote = foundationRetreatQuote(s);
      s.stones -= quote.stones;
      for (let i = 0; i < quote.months; i++) if (!month(s)) break;
      if (s.status === "alive") {
        s.foundation += quote.foundationGain;
        s.qi += quote.qiGain;
        record(s, `闭关六个月：根基 +${quote.foundationGain}、修为 +${quote.qiGain}。世间约期仍在流逝。`);
        if (quote.crossesAppointment) missed(s);
        maybeFinish(s);
        hooks(s);
      }
    }
    return accept();
  }
  if (c.type === "break") {
    if (breakthroughError(s) || !c.pill) return input;
    const previousStones = s.stones;
    if (!month(s)) return accept();
    s.stones = previousStones;
    hooks(s);
    if (s.pending) return accept();
    const odds = breakthroughDetails(s, c.pill),
      roll = Math.floor(rng(s) * 100) + 1;
    if (c.pill) s.pills = quoteMedicineUse("foundation", { scene: "foundation-breakthrough", count: s.pills, month: s.month }).remaining;
    const ruling = breakthroughRuling(roll, odds);
    if (roll <= odds.chance) {
      Object.assign(s, breakthroughSuccess(s));
      s.result = `道基初成。${ruling}寿元上限增一百年。`;
      record(s, s.result, "major");
      maybeFinish(s);
    } else {
      const protectedFailure = s.ward, injury = s.injury;
      Object.assign(s, foundationFailure(s));
      s.result = `${ruling}${protectedFailure ? "护脉丹纹散去，保住九成修为。" : "修为保留七成，寿元上限减一年。"}伤势 +${s.injury - injury}。`;
      record(s, s.result, "warning");
      if (s.age >= s.limit) finish(s, true);
    }
    return accept();
  }
  return input;
}
const oneOf = (v: unknown, values: readonly unknown[]) => values.includes(v);
const int = (v: unknown, min = 0, max = 1e9) =>
  Number.isSafeInteger(v) && Number(v) >= min && Number(v) <= max;
export function validState(x: unknown): x is State {
  if (!x || typeof x !== "object") return false;
  const s = x as State;
  if (
    s.version !== 3 ||
    typeof s.name !== "string" ||
    !s.name.trim() ||
    s.name.length > 16 ||
    !oneOf(s.path, ["wood", "sword"]) ||
    !oneOf(s.status, ["alive", "complete", "dead", "legacy"])
  )
    return false;
  if (
    !Object.hasOwn(aptitudes, s.aptitude) ||
    s.root !== aptitudes[s.aptitude].root ||
    s.wisdom !== aptitudes[s.aptitude].wisdom ||
    !int(s.sense, aptitudes[s.aptitude].sense, senseLimit(s.realm, s.spirit)) ||
    !int(s.study, 0, 4) ||
    typeof s.ward !== "boolean"
  )
    return false;
  if (
    !s.memories ||
    !["letter", "visit", "confided"].every(
      (k) => typeof s.memories[k as keyof State["memories"]] === "boolean",
    ) ||
    !oneOf(s.memories.support, ["none", "herbs", "heal", "lesson"]) ||
    !oneOf(s.memories.crossing, [
      "none",
      "protect",
      "memory",
      "medicine",
      "blade",
      "detour",
      "endure",
      "sense",
      "decipher",
    ])
  )
    return false;
  if (s.memories.confided && !s.memories.letter) return false;
  if (
    !int(s.seed, 1, 0xffffffff) ||
    !int(s.life, 1) ||
    ![
      "month",
      "age",
      "limit",
      "stones",
      "herbs",
      "pills",
      "legacy",
      "earned",
      "crafted",
    ].every((k) => int(s[k as keyof State]))
  )
    return false;
  if (
    !int(s.realm, 0, 3) ||
    !int(s.qi, 0, 360) ||
    !int(s.foundation, 0, 24) ||
    !int(s.mastery, 0, 12) ||
    !int(s.injury, 0, 6) ||
    typeof s.result !== "string"
  )
    return false;
  if (
    !s.story ||
    !oneOf(s.story.stage, [
      "unmet",
      "waiting",
      "crossing",
      "relic",
      "resolved",
    ]) ||
    !int(s.story.trust, 0, 6) ||
    ![36,120].includes(s.story.deadline) ||
    !oneOf(s.story.choice, ["none", "self", "gift", "missed"]) ||
    !oneOf(s.story.luchi, ["stranger", "companion", "foundation", "distant"])
  )
    return false;
  if (
    !oneOf(s.inherited, Object.keys(inheritances)) ||
    !Array.isArray(s.unlocked) ||
    s.unlocked.length > 4 ||
    new Set(s.unlocked).size !== s.unlocked.length ||
    !s.unlocked.every((k) => oneOf(k, ["herbal", "sword", "bond", "ember"]))
  )
    return false;
  if (s.inherited !== "none" && !s.unlocked.includes(s.inherited)) return false;
  if (
    !Array.isArray(s.seen) ||
    s.seen.length > 512 ||
    !s.seen.every((k) => typeof k === "string") ||
    !Array.isArray(s.log) ||
    s.log.length > 180 ||
    !s.log.every(
      (l) =>
        l &&
        typeof l.text === "string" &&
        typeof l.kind === "string" &&
        int(l.month),
    )
  )
    return false;
  if (s.archive !== null && !validLegacy(s.archive)) return false;
  if (s.status === "legacy" && s.archive === null) return false;
  if (s.status === "alive" && s.age >= s.limit) return false;
  if (
    s.status === "complete" &&
    (s.realm < 1 || s.story.stage !== "resolved")
  )
    return false;
  if (s.pending !== null) {
    if (
      s.status !== "alive" ||
      !s.pending ||
      typeof s.pending.id !== "string" ||
      !oneOf(s.pending.kind, [
        "meeting",
        "departure",
        "crossing",
        "relic",
        "letter",
        "visit",
      ])
    )
      return false;
    if (s.pending.id !== `${s.life}:${s.month}:${s.pending.kind}`) return false;
    if (
      (
        {
          letter: "waiting",
          visit: "waiting",
          meeting: "unmet",
          departure: "waiting",
          crossing: "crossing",
          relic: "relic",
        } as const
      )[s.pending.kind] !== s.story.stage
    )
      return false;
  }
  if (
    s.status === "alive" &&
    ["crossing", "relic"].includes(s.story.stage) &&
    s.pending === null
  )
    return false;
  if (s.story.stage === "resolved" && s.story.choice === "none") return false;
  return true;
}
export function migrateSave(value: unknown): State {
  if (validState(value)) return structuredClone(value);
  if (validV2(value)) {
    const upgraded: State = {
      ...structuredClone(value),
      version: 3,
      aptitude: "insightful",
      root: 4,
      wisdom: 8,
      sense: 3,
      study: 0,
      ward: false,
      memories: {
        letter: value.month >= 12,
        visit: value.month >= 24,
        confided: false,
        support: "none",
        crossing: "none",
      },
    };
    if (
      value.story.choice === "self" &&
      ["complete", "dead"].includes(value.status) &&
      !upgraded.unlocked.includes("ember")
    )
      upgraded.unlocked.push("ember");
    record(
      upgraded,
      "人物与资质版已接续旧进度：补入明心善悟资质。已经过去的相处节点不补发奖励；新建角色时可重新选择资质。",
    );
    return upgraded;
  }
  if (validLegacy(value)) {
    const s = createGame(
      value.name,
      value.path === "sword" ? "sword" : "wood",
      value.seed,
    );
    s.status = "legacy";
    s.archive = structuredClone(value);
    s.life = value.life;
    s.legacy = value.legacy;
    s.result =
      "旧版人生已完整封存。筑基篇采用新规则，确认后以十四岁重新开篇；旧版人物、境界、资源与卷宗均保留在原档中。";
    return s;
  }
  throw new Error("存档格式不受支持或已损坏，原始数据未被修改。");
}
