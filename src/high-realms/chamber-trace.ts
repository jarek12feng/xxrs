import type { Chamber } from "../insights/lessons";
import { learned, lessons } from "../insights/lessons";
import type { State } from "../world";
import type { Page } from "./page";
import { cutOff } from "./competition";
import { traces } from "./traces";

type Trace = {
  name: string;
  kind: "walk" | "share" | "echo";
  objects: string[];
  clue: string;
  // In a vessel puzzle each digit deposits a drop. Their order is immaterial.
  path: string;
  levels?: number[];
  capacity?: number;
  reveal: string;
  miss: string;
};
const patterns: Record<Chamber, Trace> = {
  twinRiver: {
    name: "隔水传灯",
    kind: "echo",
    objects: ["灯芯", "船影", "人影"],
    clue: "灯芯亮了一下。水里先见人上船，又见人下船。照着倒影叩四声。",
    path: "0212",
    reveal: "船底两道倒影交灯，灯油沿船舷润透了拓纸。",
    miss: "水中人在船影两侧各现了一次。",
  },
  heavenScale: {
    name: "分剑压阶",
    kind: "share",
    objects: ["剑首", "剑身", "剑镡"],
    clue: "分六缕剑气。剑身压三阶，剑镡比剑首多压一阶，每阶各需一缕。",
    path: "011122",
    reveal: "三段剑气同时沉底，悬阶翻面，露出断剑旧痕。",
    miss: "剑首只压得住一阶，剑身却压住了三阶。",
  },
  inkstone: {
    name: "连峰取墨",
    kind: "walk",
    objects: ["东峰", "南峰", "西峰", "北峰"],
    clue: "砚心有日出之象。自日出起，穿过砚心落在日落处，再由南向北补全一线。",
    path: "0213",
    reveal: "四道焦墨合成山脊，水下峰影印入了掌心。",
    miss: "日从东起，墨线却直落西峰。",
  },
  starRuins: {
    name: "听环扣轴",
    kind: "echo",
    objects: ["外环", "内环", "锁轴"],
    clue: "外环先鸣，内环迟一拍。第二遍只听见先声，趁尾音未落时锁轴。",
    path: "0102",
    reveal: "内环空转半寸，星纹从缺口里落上纸面。",
    miss: "第二次外环鸣响后，别等内环。",
  },
  undercurrent: {
    name: "逆走暗潮",
    kind: "walk",
    objects: ["初潮", "二潮", "回潮"],
    clue: "第三道水纹往回走。自回潮逆行到头，再借第二道水纹浮起。",
    path: "2101",
    reveal: "潮退一瞬，三折水纹在石尺上烙下了印子。",
    miss: "从第三道回到第一道，再踏一次二潮。",
  },
  palace: {
    name: "分霜养莲",
    kind: "share",
    objects: ["白瓶", "青瓶", "墨瓶"],
    clue: "六滴霜露须分给三根。白根最短，青根次之，墨根最长。各比前一根多一滴。",
    path: "011222",
    reveal: "三根同时开花，霜页从花心一寸寸展平。",
    miss: "白根只含一滴露，墨根需要三滴。",
  },
  shuttle: {
    name: "折剑穿隙",
    kind: "echo",
    objects: ["平刺", "挑锋", "回剑"],
    clue: "平刺后挑锋，第三剑回转。循倒影，把头两剑按相反次序还回去。",
    path: "01210",
    reveal: "两道剑光合而复分，缝中一张银箔飘入袖内。",
    miss: "回剑后，先见挑锋的影子。",
  },
  starSea: {
    name: "倒读星谱",
    kind: "walk",
    objects: ["一星", "二星", "三星", "四星", "五星"],
    clue: "第三枚星贝下，星谱倒悬。自第三颗起倒数，每次跨过一颗，尽头接回另一端。",
    path: "20314",
    reveal: "五颗星在海底连成星芒，背面亮起一行古字。",
    miss: "三星之后是一星，再往回跨一颗便是四星。",
  },
  hangingStone: {
    name: "续篆留息",
    kind: "echo",
    objects: ["横", "竖", "点"],
    clue: "试摹四笔。横起，竖落，第三笔同第一笔，最后一点仍是湿的。",
    path: "0102",
    reveal: "一点苔露渗进蒲团，旧篆浮上了纸背。",
    miss: "收笔那滴水要留到最后。",
  },
  skyWall: {
    name: "踏影过罅",
    kind: "walk",
    objects: ["浅痕", "中痕", "深痕"],
    clue: "从贴影处起步，向最深处逐痕而行。风起，原路折回，峰顶只踏一次。",
    path: "01210",
    reveal: "你踩着自己的影子退回浅痕。剑风割下一片薄薄的石衣。",
    miss: "深痕通风，落脚一次就得折返。",
  },
  thunderWell: {
    name: "收雷入心",
    kind: "share",
    objects: ["内印", "中印", "外印"],
    clue: "六丝雷光由外而内收紧。外印留一丝，中印留它的两倍，余下全归内印。",
    path: "000112",
    reveal: "三重水印同时收拢，雷液落在拓纸正中。",
    miss: "雷液悬在内印，最重的三丝还得归心。",
  },
  headwater: {
    name: "引流同落",
    kind: "share",
    objects: ["山瓶", "河瓶", "海瓶"],
    levels: [3, 1, 2],
    capacity: 4,
    clue: "山瓶三滴、河瓶一滴、海瓶两滴，每瓶容四滴。把手上六滴分尽，恰好注满三瓶。",
    path: "011122",
    reveal: "三瓶齐满，花根下浮出一张薄如水膜的拓片。",
    miss: "河瓶还缺三滴，山瓶只缺一滴。",
  },
  lastStep: {
    name: "循声上阶",
    kind: "walk",
    objects: ["旧阶", "新阶", "断阶"],
    clue: "旧阶足印两深，新阶两浅，中间只余一道断痕。由深至浅，再循旧路归来。",
    path: "01210",
    reveal: "第五步落地，门外那人倒走五步，将旧阶上的纹路留给了你。",
    miss: "第一步与第五步同在旧阶，第三步落在断处。",
  },
};

export function tracePlan(s: State) {
  const trip = s.high?.trip;
  if (!trip?.detour || s.high?.duel || !Object.hasOwn(patterns, trip.place))
    return;
  const key = trip.place as Chamber,
    r = s.high!.routes?.[key];
  if (!r || r.path || trip.step) return;
  const due = cutOff(s, key, traces[key]!.months);
  if (s.month > due) return;
  const t = patterns[key],
    pair = lessons[key]!.pair;
  const order = t.objects.map((_, i) => i);
  if (trip.side) order.reverse();
  return {
    key,
    name: t.name,
    kind: t.kind,
    clue: t.clue,
    objects: order.map((i) => t.objects[i]!),
    length: t.path.length,
    levels: order.map((i) => t.levels?.[i] ?? 0),
    capacity: t.capacity ?? t.path.length,
    last: s.month === due,
    memory: learned(s, pair)
      ? "「" +
        lessons[pair]!.name +
        "」映出" +
        (t.kind === "share"
          ? t.objects[0] +
            "须再分" +
            [...t.path].filter((x) => x === "0").length +
            "份"
          : "起手处 · " + t.objects[Number(t.path[0])])
      : "",
  };
}

// The UI keeps the uncommitted gestures. A complete attempt is one command.
// Rebuild the board from the actual detour, never accept a claimed result.
export function traceChoice(p: Page, action: string) {
  if (typeof action !== "string" || action === "chamberTrace") return;
  if (!action.startsWith("rubbing-"))
    return p.list.find((x) => x.id === action);
  const option = p.list.find((x) => x.id === "chamberTrace"),
    plan = tracePlan(p.s);
  if (!option || !plan) return;
  const prefix = "rubbing-" + plan.key + "-";
  if (
    !action.startsWith(prefix) ||
    action.length !== prefix.length + plan.length
  )
    return;
  const path = action.slice(prefix.length);
  if (
    !/^[0-4]+$/.test(path) ||
    [...path].some((i) => Number(i) >= plan.objects.length)
  )
    return;
  const t = patterns[plan.key];
  const seq = [...path].map((i) => t.objects.indexOf(plan.objects[Number(i)]!));
  if (t.kind === "share") seq.sort((a, b) => a - b);
  if (seq.join("") === t.path) return { ...option, id: action, months: 0 };
  return {
    ...option,
    id: action,
    months: 1,
    run() {
      delete p.v.trip!.detour;
      p.b.cue = "stone-echo";
      p.b.last =
        t.miss +
        (plan.last
          ? " 迟了一月，拓片已失，正门仍在。"
          : " 失手退出，耗去一月。");
    },
  };
}

export function offerTrace(p: Page, take: (text: string) => void) {
  const plan = tracePlan(p.s);
  if (!plan) return;
  const warning = plan.last
    ? "失手耗一月，拓片会被取走"
    : "失手退回门外，耗一月";
  p.add(
    "chamberTrace",
    plan.name,
    "当场取拓 · " + warning,
    () => take(patterns[plan.key].reveal),
    "",
    1,
  ).quoteOnly = true;
}
