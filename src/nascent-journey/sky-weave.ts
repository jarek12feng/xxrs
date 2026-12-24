import type { State } from "../world";
import type { SkySite } from "./sky-road";

// One bit per landmark, in the order shown on the painting.
const patterns: Record<SkySite, [number, string, string, string]> = {
  starSea: [3, "遮日", "让孤礁和海底天各映一星，天上不留日影。", "双星引渡"],
  hangingStone: [
    5,
    "续篆",
    "苔下已是一生的起笔，只补丹破和出界两笔。",
    "脱凡残篆",
  ],
  skyWall: [2, "镇山", "界壁将崩，熄去一切虚光，独留不动之物。", "定山钉"],
  thunderWell: [
    6,
    "缚雷",
    "雷心一亮，三境俱焚。只让紫电在雷脊和天顶间奔走。",
    "囚雷环",
  ],
  headwater: [1, "分水", "源水尽归人界。云上须空，分汊须涸。", "一界水印"],
  lastStep: [4, "留锚", "脚下石阶尽数退去。天外风灯熄，唯故土有光。", "归乡锚"],
};
const arts = {
  blade: {
    name: "剑断连环",
    start: 7,
    change: [3, 6, 4],
    hint: "所选与下一处明暗尽反。斩末处只动自身。",
  },
  spring: {
    name: "长春接脉",
    start: 0,
    change: [1, 3, 6],
    hint: "点一处，连同前一处翻转明暗。首处无前脉。",
  },
  breath: {
    name: "归元合照",
    start: 0,
    change: [5, 7, 3],
    hint: "点首翻转首尾，点尾翻转前两处，点中三处尽反。",
  },
};
export function weave(s: State, site: SkySite, marks: number[]) {
  const main = s.journey.main;
  if (!main || !Object.hasOwn(arts, main)) return;
  const art = arts[main as keyof typeof arts];
  const [target, verb, clue, prize] = patterns[site];
  const lights = marks.reduce((value, i) => value ^ art.change[i]!, art.start);
  return {
    ...art,
    verb,
    clue,
    prize,
    solved: lights === target,
    lit: (i: number) => !!(lights & (1 << i)),
  };
}
export function validWeave(s: State, k: SkySite, marks: unknown) {
  return (
    s.version >= 145 &&
    Array.isArray(marks) &&
    marks.length >= 1 &&
    marks.length <= 3 &&
    new Set(marks).size === marks.length &&
    Array.from(marks).every((i) => Number.isInteger(i) && i >= 0 && i < 3) &&
    !!weave(s, k, marks)
  );
}
export const skySaving = (s: State) =>
  Math.min(3, s.nascentJourney.skyFinds?.length ?? 0) +
  (s.discoveries?.husk === "keep" ? 1 : 0);

// The stranger counters the player's usual opening. Only the optional
// anchoring route risks the extra contest; the ordinary path stays open.
const rivals = {
  blade: {
    tell: "「你的剑还追得上么？」青衣人横袖当门。剑风从袖间穿过，足下石阶却向他滑去。",
    answers: ["追斩空袖", "钉剑入阶", "剑光照眼"],
    win: 1,
    reply: "剑入青石。那人退了半步，笑道：「好。灵界洗剑池，候你一剑。」",
  },
  spring: {
    tell: "「借你三分生机。」青衣人合掌，掌心青藤正沿你的根脉汲取婴元。",
    answers: ["枯去旧根", "再催新枝", "以藤缠腕"],
    win: 0,
    reply:
      "枯藤落地，新芽在你身后钻出。「好一场枯荣。灵界万木原，等你来问春。」",
  },
  breath: {
    tell: "「还你。」青衣人背后万山一齐回声。你每送一息，他便送回两息。",
    answers: ["倾力送息", "分神作两声", "屏息听山"],
    win: 2,
    reply: "万籁俱寂。他先开口：「灵界空明谷，尚无人听完第九声。」",
  },
};
export function challenger(s: State) {
  const k = s.journey.main;
  return k && Object.hasOwn(rivals, k)
    ? rivals[k as keyof typeof rivals]
    : undefined;
}
const pairs: SkySite[][] = [
  ["starSea", "skyWall"],
  ["hangingStone", "thunderWell"],
  ["headwater", "lastStep"],
];
export function anchorGate(k: SkySite) {
  return pairs.findIndex((group) => group.includes(k));
}
export function extraAnchor(s: State, i: number) {
  return pairs[i]?.find((k) => s.revisited?.[k] === "imprint");
}
export function skyRescue(s: State, i: number) {
  if (s.version < 145 || i < 0 || i > 2) return;
  const j = s.nascentJourney;
  const spent = j.ending.rounds.filter((r) => r?.skyAid).length;
  if (spent >= 2) return;
  const extra = extraAnchor(s, i);
  // Spend a matching return first, even at the first gate, so the
  // original rescue remains available for a later gate.
  if (extra) return patterns[extra][3] + "回响";
  if (
    spent &&
    !extraAnchor(
      s,
      j.ending.rounds.findIndex((r) => r?.skyAid),
    )
  )
    return;
  if (s.thunderSeal && ["blade", "spring", "breath"][i] === s.thunderSeal)
    return "分神照劫";
  const found = j.skyFinds?.find(
    (k) =>
      k === "lastStep" ||
      [["starSea", "skyWall"], ["hangingStone", "thunderWell"], ["headwater"]][
        i
      ]!.includes(k),
  );
  return found ? patterns[found][3] : undefined;
}
