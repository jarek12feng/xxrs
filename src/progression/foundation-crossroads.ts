import type { State } from "../world";
import {
  formatResourceAmount,
  quoteSettlement,
  settleResources,
  type ResourceAmounts,
} from "../economy";
import { monthlyWorkIncome } from "../preparation-rates";
import { isLineageForm, type LineageForm } from "../golden-core/lineage";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { advanceMonths } from "../timeline";
import { foundationCap } from "./caps";
import { formatLifeMonths } from "./cultivation";

const stages = [200, 400] as const;
type Stage = (typeof stages)[number];
type Choice = "keep" | "share";
type Decision = { form: LineageForm; choice: Choice };
export type FoundationCrossroads = Partial<
  Record<Stage, Decision & { month: number }>
>;
export type CrossroadsCommand = Decision & {
  type: "crossroads";
  id: string;
  stage: Stage;
};

function canRead(s: State) {
  return (
    s.realm === 1 &&
    (s.foundationJourney.location === "home" ||
      s.foundationJourney.location === "ferry") &&
    !s.ascension &&
    s.rift?.phase !== "active" &&
    !s.shortLoops.work &&
    !s.adventure.rescue &&
    !activityInterruption(s) &&
    !sceneOwner(s)
  );
}

function opportunity(s: State, form: LineageForm, stage: Stage) {
  const q = s.foundationJourney;
  const late = stage === 400;
  const wage = monthlyWorkIncome(s);
  const source = late ? q.growth.routes : null;
  if (form === "spring") {
    const rooted = source
      ? source.estate.processed && source.estate.choice === "careful"
      : q.inheritance === form;
    return {
      title: late ? "一床双生药" : "枯藤返青",
      scene: late
        ? rooted
          ? "药庄保住的根床又抽出新枝。药签上写着，分根可活两床。"
          : "药圃里两枝共根。药行来问，能否连根移走？"
        : rooted
          ? "依沉井传承运气，窗下枯藤一夜返青。药行递来一张收条。"
          : "窗下枯藤吐了新芽。药行来收第一茬。",
      keep: late ? "留根入药" : "养藤煎药",
      months: 12,
      cost: { herbs: 4 },
      gain: late ? 70 : 54,
      extra: { healing: 2 },
      share: late ? "分根给药行" : "交出第一茬",
      pay: 36,
      gift: { ward: 3 },
      bonus: rooted ? "根须尚存，交药也能自用，修为计至瓶颈" : "",
      combined: rooted ? 24 : 0,
    };
  }
  if (form === "blade") {
    const tested = late
      ? s.secretPact.trial === "complete"
      : q.won.includes("application");
    return {
      title: late ? "逆水一剑" : "剑痕拓本",
      scene: late
        ? tested
          ? "照玄逆流里那一剑，拓在纸上仍带水声。渡工送来一把缺口的旧剑。"
          : "渡工送来一把缺口的旧剑，剑身上还留着水涡的旋痕。"
        : tested
          ? "试法阵里留下的剑痕拓好了。门外的弟子正等着借阅。"
          : "石壁上的剑痕拓好了一份。门外的弟子正等着借阅。",
      keep: late ? "逆流磨剑" : "闭门拆剑",
      months: 3,
      cost: {},
      gain: (late ? 56 : 40) + (tested ? 20 : 0),
      extra: {},
      share: late ? "授渡工破浪剑" : "给弟子讲剑",
      pay: 36,
      gift: s.journey.branch !== "none" ? { contribution: 8 } : { ward: 2 },
      bonus: tested ? "重演旧战，修为可多得 20，计至瓶颈" : "",
      combined: 0,
    };
  }
  const traced = source ? source.frontier.processed : q.inheritance === form;
  return {
    title: late ? "回流阵眼" : "一图两用",
    scene: late
      ? traced
        ? "古道阵髓的纹路正好补齐回流阵。坊市在悬赏收图。"
        : "阵盘的流光正绕回原处，坊市的悬赏帖已送到山门。"
      : traced
        ? "照着沉井传承重描，阵图的两端合拢了。坊市来求原图。"
        : "一张聚气图摊在案头。坊市求购，阵盘也只差这一页。",
    keep: late ? "闭合回流阵" : "铺图开阵",
    months: 1,
    cost: { stones: wage * 9 },
    gain: late ? 72 : 54,
    extra: {},
    share: late ? "应悬赏交阵图" : "把阵图交给坊市",
    pay: traced ? 84 : 60,
    gift: {},
    bonus: traced ? "阵图已补全，价增两年工钱" : "",
    combined: 0,
  };
}

function offer(
  s: State,
  stage: Stage,
  route: ReturnType<typeof opportunity>,
  choice: Choice,
) {
  const keep = choice === "keep";
  const months = keep ? route.months : 6;
  const room = Math.max(0, foundationCap(s) - s.foundationJourney.cultivation);
  const gain = Math.min(room, keep ? route.gain : route.combined);
  const guard = !keep && stage === 400 && !s.goldenCore.guard;
  const cost: ResourceAmounts = keep ? route.cost : {};
  const reward: ResourceAmounts = keep
    ? route.extra
    : {
        ...route.gift,
        stones:
          monthlyWorkIncome(s) *
          (route.pay + (stage === 400 && !guard ? 12 : 0)),
      };
  const quote = quoteSettlement(s, cost, reward);
  const effects = [
    ...quote.lines.map(
      (l) =>
        (l.cost ? "耗" : "得") +
        formatResourceAmount(l.resource, l.cost || l.reward),
    ),
    gain && "修为 +" + gain,
    guard && "备好凝丹护持",
  ]
    .filter(Boolean)
    .join(" · ");
  const error =
    keep && !gain
      ? s.foundationJourney.cultivation === 600
        ? "修为已满"
        : "突破瓶颈后可选，至多得修为 " + route.gain
      : s.limit - s.age <= months
        ? "余寿不足"
        : quote.error;
  return {
    choice,
    label: keep ? route.keep : route.share,
    months,
    cost,
    reward,
    gain,
    guard,
    error,
    detail: [formatLifeMonths(months), effects].filter(Boolean).join(" · "),
  };
}

// The thresholds include the two hard caps. No month hook, deadline or pending event.
export function crossroads(s: State) {
  const form = s.journey.main;
  if (!isLineageForm(form) || !canRead(s)) return [];
  return stages
    .filter(
      (stage) =>
        s.foundationJourney.cultivation >= stage - 1 &&
        !s.foundationCrossroads?.[stage],
    )
    .map((stage) => {
      const route = opportunity(s, form, stage);
      return {
        stage,
        form,
        title: route.title,
        scene:
          (s.foundationJourney.location === "ferry"
            ? "渡头驿使递来一封信。"
            : "") + route.scene,
        bonus: route.bonus,
        options: [
          offer(s, stage, route, "keep"),
          offer(s, stage, route, "share"),
        ],
      };
    });
}

export function runCrossroads(
  s: State,
  c: CrossroadsCommand,
  tick: (s: State) => State,
  log: (s: State, text: string) => void,
) {
  const scene = crossroads(s).find(
    (row) => row.stage === c.stage && row.form === c.form,
  );
  const action = scene?.options.find((a) => a.choice === c.choice);
  if (!scene || !action || action.error || !c.id || s.seen.includes(c.id))
    return s;
  const draft = structuredClone(s);
  draft.seen = [...s.seen, c.id].slice(-512);
  const result = advanceMonths(draft, action.months, {
    tick,
    interrupt: (state) => activityInterruption(state),
  });
  const n = result.state;
  if (result.stopped || !canRead(n)) {
    if (n.status === "alive") log(n, scene.title + "尚未了结，未耗用物资。");
    return n;
  }
  if (settleResources(n, action.cost, action.reward).error) return n;
  n.foundationJourney.cultivation += action.gain;
  if (action.guard) n.goldenCore.guard = true;
  n.foundationCrossroads = {
    ...n.foundationCrossroads,
    [scene.stage]: { month: n.month, form: scene.form, choice: action.choice },
  };
  log(n, scene.title + " · " + action.label + "，" + action.detail + "。");
  return n;
}

export function validCrossroads(s: State, version: number) {
  if (!Object.hasOwn(s, "foundationCrossroads")) return true;
  const entries = s.foundationCrossroads;
  if (
    version < 127 ||
    s.realm < 1 ||
    !entries ||
    typeof entries !== "object" ||
    Array.isArray(entries) ||
    !Object.keys(entries).length
  )
    return false;
  if (entries[200] && entries[200].month === entries[400]?.month) return false;
  return Object.keys(entries).every((key) => {
    if (key !== "200" && key !== "400") return false;
    const record = entries[key];
    return (
      !!record &&
      typeof record === "object" &&
      !Array.isArray(record) &&
      Object.keys(record).length === 3 &&
      isLineageForm(record.form) &&
      Array.isArray(s.journey?.known) &&
      s.journey.known.includes(record.form) &&
      (record.choice === "keep" || record.choice === "share") &&
      Number.isSafeInteger(record.month) &&
      record.month > 0 &&
      record.month <= s.month &&
      (s.goldenCore?.formedAt == null ||
        record.month < s.goldenCore.formedAt) &&
      s.foundationJourney?.cultivation >= Number(key) - 1
    );
  });
}
