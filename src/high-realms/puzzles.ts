import { validTrays } from "../puzzles/scales";
import {
  puzzleBoard,
  validPosition,
  type Puzzle,
  type Board,
} from "../puzzles";
export type { Board };
const single = {
  starSea: {
    kind: "order",
    labels: ["角", "亢", "氐", "房", "心"],
    title: "悬海 · 五宿归位",
  },
  hangingStone: { kind: "numbers", title: "碑阴 · 四篆合一" },
  skyWall: {
    kind: "rings",
    labels: ["天", "地", "人"],
    title: "断层 · 三界同位",
  },
  thunderWell: {
    kind: "jars",
    labels: ["紫", "白", "玄"],
    title: "雷眼 · 分引雷液",
  },
  headwater: {
    kind: "jars",
    labels: ["青", "白", "玄"],
    title: "天河 · 三瓶分潮",
  },
  lastStep: {
    kind: "order",
    labels: ["云梯", "春水", "青木", "晨星", "晚钟"],
    title: "天外 · 回望五景",
  },
  forgeEcho: { kind: "numbers", title: "洞府 · 四火合一" },
  stranger: {
    kind: "order",
    labels: ["心灯", "衣影", "话音", "足印", "门环"],
    title: "残经 · 回看门影",
  },
  starRuins: {
    kind: "rings",
    labels: ["日", "月", "辰"],
    title: "星墟 · 三星相扣",
  },
  palace: { kind: "jars", labels: ["霜", "雪", "冰"], title: "深殿 · 霜痕" },
  shuttle: {
    kind: "rings",
    labels: ["山", "河", "虚"],
    title: "梭门 · 山河定隙",
  },
  inkstone: { kind: "numbers", title: "砚池 · 二十四候" },
  lamp: { kind: "rings", labels: ["剑", "灯", "身"], title: "听松 · 回剑托灯" },
  shed: { kind: "jars", labels: ["寒", "温", "沸"], title: "蜕皮泉 · 调泉" },
  pear: { kind: "numbers", title: "梨园 · 二十四气" },
  ruler: { kind: "jars", labels: ["东", "西", "中"], title: "古渡 · 两岸校尺" },
  snow: {
    kind: "order",
    labels: ["云", "峰", "雪", "月", "松"],
    title: "雪线 · 五影",
  },
  chime: {
    kind: "order",
    labels: ["振袖", "叩钟", "水纹", "回音", "收掌"],
    title: "古渡 · 晚钟",
  },
  undercurrent: {
    kind: "rings",
    labels: ["潮", "月", "星"],
    title: "潮隙 · 三流合图",
  },
} as const satisfies Record<string, Puzzle & { title: string }>;
export const seals = {
  ...single,
  voices: { kind: "voices", title: "两界河 · 一重 · 五念" },
  bridge: { kind: "bridge", title: "两界河 · 二重 · 渡灯" },
  balance: { kind: "balance", title: "天衡 · 一重 · 异石" },
  maze: { kind: "maze", title: "天衡 · 二重 · 步罡" },
  solitaire: { kind: "solitaire", title: "天衡 · 三重 · 归窍" },
  furnace: {
    kind: "rings",
    labels: ["盘", "索", "焰"],
    title: "铸天炉 · 双盘引晶",
  },
  valley: {
    kind: "jars",
    labels: ["寒", "暖", "影"],
    title: "无春 · 蛇影分泉",
  },
  steles: {
    kind: "order",
    labels: ["旗", "人", "山", "石", "星"],
    title: "碑林 · 背风五影",
  },
  trialBank: { kind: "numbers", title: "雷眼 · 水下二十四刻" },
  gate: { kind: "rings", labels: ["剑", "齿", "灯"], title: "界闸 · 剑背托灯" },
} as const satisfies Record<string, Puzzle & { title: string }>;
export type PuzzleKey = keyof typeof seals;
export const puzzleKeys = Object.keys(single) as (keyof typeof single)[];
export const allKeys = Object.keys(seals) as PuzzleKey[];
export interface Draft {
  oldMap?: true;
  bloom?: true;
  review?: { moves: number[]; bloom?: true };
  trays?: number[];
  weights?: number[][];
  key: PuzzleKey;
  seed: number;
  moves: number[];
  failures: number;
  hint: boolean;
}
export function board(d: Draft): Board {
  const spec = seals[d.key];
  const view = puzzleBoard(spec, d);
  view.title = spec.title;
  if (spec.kind === "numbers" && d.key !== "forgeEcho") {
    view.rule =
      "取两枚印相加、相减、相乘或整除，所得放回。每次只留正整数，四印须合成二十四。";
    if (view.verdict)
      view.verdict = view.verdict.replace("炉温停在", "印数停在");
  }
  return view;
}
// A life draws one starting offset. Each place of the same family takes
// a different template, regardless of visit order, retries or reloads.
export function deal(key: PuzzleKey, offset: number) {
  const family = seals[key].kind;
  const i = allKeys.filter((k) => seals[k].kind === family).indexOf(key);
  return offset + i;
}
export function lastAttempt(d: Draft): Draft {
  const prev = { ...d, moves: d.review!.moves };
  if (!d.review!.bloom) delete prev.bloom;
  return prev;
}
export function validDraft(d: Draft, offset: number, version = 187) {
  return (
    !!d &&
    allKeys.includes(d.key) &&
    Number.isSafeInteger(d.failures) &&
    d.failures >= 0 &&
    typeof d.hint === "boolean" &&
    validPosition(seals[d.key], d, version) &&
    (!Object.hasOwn(d, "trays") ||
      (version >= 187 &&
        d.key === "balance" &&
        !!d.trays &&
        validTrays(d.trays))) &&
    (!Object.hasOwn(d, "weights") ||
      (version >= 187 &&
        d.key === "balance" &&
        Array.isArray(d.weights) &&
        d.weights.length > 0 &&
        d.weights.length <= 3 &&
        Array.from(d.weights).every((row) => validTrays(row, true)))) &&
    (!Object.hasOwn(d, "review") ||
      (version >= 187 &&
        d.failures > 0 &&
        !!d.review &&
        (!Object.hasOwn(d.review, "bloom") ||
          (d.review.bloom === true && d.bloom === true)) &&
        validPosition(seals[d.key], lastAttempt(d), version) &&
        !!board(lastAttempt(d)).verdict)) &&
    d.seed === deal(d.key, offset)
  );
}
