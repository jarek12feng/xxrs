import type { State } from "../world";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { advanceMonths } from "../timeline";
import { absorb, practiceRoom } from "./field-practice";
import { anchorGate, extraAnchor } from "../nascent-journey/sky-weave";
import { activeImprints, sites, keys, type Key } from "./hidden-site-content";
import {
  isSkySite,
  skySites,
  secretAt,
  type SkySite,
} from "../nascent-journey/sky-road";

type Site = Key | SkySite;
type Choice = "imprint" | "refine";
export type Revisited = Partial<Record<Site, Choice>>;
export type ReturnCommand = {
  type: "returnSite";
  site: Site;
  steps: number[];
  choice: Choice;
  id: string;
};
type Echo = [
  string,
  string,
  string[],
  "pulse" | "balance" | "twin" | "turn" | "swap",
];
const echoes: Record<Site, Echo> = {
  dew: [
    "听露归根",
    "夜露倒悬，三株药苗各缺一口水。",
    ["白须", "青叶", "石蕊"],
    "pulse",
  ],
  vein: [
    "引泉过山",
    "水道下陷，泉眼与地脉错开了。",
    ["泉眼", "石脉", "地窍"],
    "twin",
  ],
  chamber: [
    "与影换座",
    "古修离去，三座上有了你不同年岁的影子。",
    ["少年", "壮年", "白首"],
    "swap",
  ],
  furnace: [
    "分炭养丹",
    "一炉余炭分作两处，文武火须同时合度。",
    ["文火", "武火", "炭"],
    "balance",
  ],
  tide: [
    "蜃龙回潮",
    "真龙已去，三门投下的影子随潮轮转。",
    ["潮门", "月门", "砂门"],
    "turn",
  ],
  eye: [
    "分焰入海",
    "经你调和的寒焰分出两缕，火灵却只有一捧。",
    ["蓝焰", "赤焰", "火灵"],
    "balance",
  ],
  shadow: [
    "石镜留形",
    "照壁里的小人已会自己行功，灵台和丹田各走一周天。",
    ["眉心", "丹田", "掌心"],
    "twin",
  ],
  husk: [
    "蝉鸣破空",
    "遗蜕下又有新蝉。叩错一声，三只幼蝉都要遁走。",
    ["金壳", "薄翼", "空蜕"],
    "pulse",
  ],
  starSea: [
    "星潮移位",
    "倒星沉入海底，礁石间升起另一重星盘。",
    ["日轮", "孤礁", "倒星"],
    "turn",
  ],
  hangingStone: [
    "还碑入山",
    "无字碑崩作三块，罡风将残句吹乱。",
    ["起笔", "转折", "收锋"],
    "swap",
  ],
  skyWall: [
    "悬山分重",
    "断层下显出两座倒悬的峰。界骨须分置两地。",
    ["左峰", "右峰", "界骨"],
    "balance",
  ],
  thunderWell: [
    "闻雷无声",
    "雷眼中只余回声，循回声熄尽三道余雷。",
    ["云心", "天顶", "雷脊"],
    "pulse",
  ],
  headwater: [
    "送水还山",
    "两缕源水各往一界。要让两条水脉一道接上。",
    ["云端", "人界", "分汊"],
    "twin",
  ],
  lastStep: [
    "隔界传音",
    "青衣人在灵界一侧轻叩三声。石阶一转，声音便换个方向。",
    ["风声", "足音", "晚钟"],
    "turn",
  ],
};
const all: Site[] = [...keys, ...skySites];
function found(s: State, k: Site) {
  return isSkySite(k)
    ? Array.isArray(s.nascentJourney?.skyRoad) &&
        s.nascentJourney.skyRoad.includes(k)
    : s.discoveries?.[k];
}
export function returnSites(s: State) {
  if (
    s.version < 147 ||
    s.ascension ||
    s.rift?.phase === "active" ||
    activityInterruption(s) ||
    sceneOwner(s) ||
    (s.realm === 1 &&
      !["home", "ferry"].includes(s.foundationJourney.location)) ||
    (s.realm === 2 && !["home", "ferry"].includes(s.outerSea.location)) ||
    (s.realm === 3 &&
      (s.nascentJourney.ending.snapshot ||
        s.nascentJourney.ending.outcome !== "none"))
  )
    return [];
  return all.filter((k) => siteRealm(k) === s.realm && found(s, k));
}
export function siteRealm(k: Site) {
  return isSkySite(k) ? 3 : sites[k].realm;
}
export function returnName(k: Site) {
  return isSkySite(k) ? secretAt(k).name : sites[k].name;
}
export function validReturns(s: State, version: number) {
  if (!Object.hasOwn(s, "revisited")) return true;
  const a = s.revisited;
  if (
    version < 147 ||
    !a ||
    typeof a !== "object" ||
    Array.isArray(a) ||
    !Object.keys(a).length
  )
    return false;
  return Object.entries(a).every(
    ([k, v]) =>
      all.includes(k as Site) &&
      !!found(s, k as Site) &&
      !(
        v === "imprint" &&
        isSkySite(k) &&
        extraAnchor(s, anchorGate(k)) !== k
      ) &&
      (v === "imprint" || v === "refine"),
  );
}
// The first return claims the imprint. Free practice rotates the local puzzle
// without commands, random draws, or changes to the calendar.
export function returnPuzzle(s: State, k: Site, steps: number[], practice = 0) {
  if (
    !all.includes(k) ||
    !Array.isArray(steps) ||
    steps.length > 8 ||
    Array.from(steps).some((i) => !Number.isInteger(i) || i < 0 || i > 2)
  )
    return;
  const [title, scene, a, mode] = echoes[k];
  const kept = isSkySite(k)
    ? s.nascentJourney.skyFinds?.includes(k)
    : s.discoveries?.[k] !== "drink" && s.discoveries?.[k] !== "cache";
  const seed = s.birthSeed ?? 1;
  const v =
    (((seed ^ (seed >>> 3)) >>> 0) +
      all.indexOf(k) +
      (kept ? 1 : 0) +
      practice) %
    3;
  const n = steps.length;
  const names = a as [string, string, string];
  function play(
    clue: string,
    labels: string[],
    status: string,
    solved: boolean,
  ) {
    return {
      title,
      scene,
      clue,
      labels,
      status,
      solved,
      art: isSkySite(k) ? secretAt(k).art : sites[k].art,
    };
  }
  if (mode === "pulse") {
    if (n > 4) return;
    const answer = [v, (v + 1) % 3, v, (v + 2) % 3];
    const wrong = steps.some((m, i) => answer[i] !== m);
    return play(
      "记下前两声，第三声重应第一处，最后寻未响过的那一处。",
      a,
      wrong
        ? "杂音入耳，退回错处。"
        : n < 2
          ? "第" + (n + 1) + "声 · " + a[answer[n]!]
          : "已应 " + steps.map((i) => a[i]).join(" → "),
      n === 4 && !wrong,
    );
  }
  if (mode === "turn") {
    const values = [1, 2, -1];
    let at = v;
    const pivot = (v + 1) % 3;
    for (const move of steps) {
      if (move === 1 && at !== pivot) return;
      at = (at + values[move]! + 3) % 3;
    }
    const goal = (v + 1 + v) % 3;
    const flip = steps.filter((i) => i === 1).length;
    return play(
      a.join(" → ") +
        " 循环。走到" +
        a[goal] +
        "，途中须在" +
        a[pivot] +
        "翻面一次。",
      ["顺行一步", "翻面并行两步", "逆行一步"],
      "此刻在" + a[at] + " · 已翻面 " + flip + " 次",
      at === goal && flip === 1,
    );
  }
  if (mode === "swap") {
    const order = [...a];
    for (const i of steps) {
      const j = (i + 1) % 3;
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    const target = [a[(v + 1) % 3], a[(v + 2) % 3], a[v]];

    // Every opening is out of order.
    if (target[0] === a[0]) target.reverse();
    return play(
      "依次排成 " + target.join("、") + "。每次只换两处。",
      ["换左中", "换中右", "换首尾"],
      order.join("　·　"),
      order.join() === target.join(),
    );
  }
  if (mode === "balance") {
    const left = 2 + v,
      right = 6 - left;
    let x = 0,
      y = 0;
    for (const step of steps) {
      if (step === 0) x += 2;
      else if (step === 1) y += 2;
      else {
        x--;
        y++;
      }
      if (x < 0 || x + y > 6) return;
    }
    return play(
      "共六份" +
        names[2] +
        "。" +
        names[0] +
        "须得 " +
        left +
        " 份，" +
        names[1] +
        "须得 " +
        right +
        " 份。",
      ["左添二", "右添二", "左移一至右"],
      names[0] +
        " " +
        x +
        "　·　" +
        names[1] +
        " " +
        y +
        "　·　余 " +
        (6 - x - y),
      x === left && y === right,
    );
  }
  const x = steps.reduce((r, i) => (r + [1, 2, 0][i]!) % 4, 0),
    y = steps.reduce((r, i) => (r + [0, 1, 2][i]!) % 4, 0);
  const goal = 1 + v;
  return play(
    "四位循环，三之后归零。将" +
      names[0] +
      "送至 " +
      goal +
      "，" +
      names[1] +
      "送至 " +
      (4 - goal) +
      "。",
    ["左行一", "左二右一", "右行二"],
    names[0] + " " + x + "　·　" + names[1] + " " + y,
    x === goal && y === 4 - goal,
  );
}
export function returnQuote(s: State, k: Site) {
  const sky = isSkySite(k);
  const months = sky ? 3 : 1 + s.realm;
  const gain = Math.min(practiceRoom(s), [12, 35, 65, 80][s.realm]!);
  if (sky) {
    const gate = anchorGate(k);
    const use = ["裂界", "护婴", "定标"][gate]!;
    const available = !extraAnchor(s, gate);
    return {
      months,
      gain,
      gift: "界外分神",
      available,
      benefit: available
        ? use + "失手时先用此印召回分神，三关合计最多两次"
        : use + "已有分神印，同关不能重用",
    };
  }
  const prior = activeImprints(s).length;
  const style =
    s.journey.main === "blade"
      ? "守后反击"
      : s.journey.main === "spring"
        ? "辨后转守"
        : s.journey.main === "breath"
          ? "辨后反击"
          : "主修变招";
  return {
    months,
    gain,
    gift: sites[k].gift,
    available: true,
    benefit:
      "第 2 至 " +
      (5 + prior) +
      " 合" +
      style +
      "应招得当，" +
      (prior ? "同境增效仍为五成，多一合" : "旧境助招增效五成"),
  };
}
export function runReturn(
  s: State,
  c: ReturnCommand,
  tick: (s: State) => State,
  log: (s: State, msg: string) => void,
) {
  if (
    !returnSites(s).includes(c.site) ||
    s.revisited?.[c.site] ||
    s.seen.includes(c.id) ||
    !returnPuzzle(s, c.site, c.steps)?.solved
  )
    return s;
  const q = returnQuote(s, c.site);
  if (
    s.limit - s.age <= q.months ||
    !(
      (c.choice === "imprint" && q.available) ||
      (c.choice === "refine" && q.gain > 0)
    )
  )
    return s;
  const out = advanceMonths(structuredClone(s), q.months, {
    tick,
    interrupt: activityInterruption,
  });
  const n = out.state;
  n.seen = [...s.seen, c.id].slice(-512);
  if (out.remaining || activityInterruption(n)) log(n, "途中生变，未竟此行。");
  else {
    (n.revisited ??= {})[c.site] = c.choice;
    if (n.version >= 148)
      (n.renewals ??= {})[c.site] = { last: n.month, visits: 0 };
    const gain = c.choice === "refine" ? Math.min(q.gain, practiceRoom(n)) : 0;
    if (gain) absorb(n, gain);
    log(
      n,
      echoes[c.site][0] +
        "。" +
        (gain
          ? (s.realm === 3 ? "婴元" : s.realm === 2 ? "丹元" : "修为") +
            " +" +
            gain
          : q.benefit),
    );
  }
  return n;
}
