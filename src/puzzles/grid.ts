import { stone } from "./scales";
import type { Board, Position } from "./model";
const cells = Array.from({ length: 16 }, (_, i) => i);
const at = (i: number) => "甲乙丙丁"[i >> 2]! + ((i % 4) + 1);
const oldRoutes = [
  [15, 14, 12, 10, 4, 0, 14],
  [14, 13, 10, 6, 7, 1, 13],
  [13, 12, 8, 14, 6, 2, 12],
  [12, 4, 13, 6, 7, 3, 8],
  [12, 13, 7, 10, 5, 4, 13],
  [13, 9, 14, 6, 2, 5, 9],
  [14, 10, 13, 0, 2, 6, 10],
  [15, 11, 8, 6, 2, 7, 11],
] as const;
// Start, four fixed gates, goal, first steps for heavy and light.
const routes = [
  [15, 2, 6, 10, 8, 0, 11, 14],
  [14, 10, 6, 5, 13, 1, 10, 13],
  [13, 9, 5, 6, 14, 2, 9, 14],
  [12, 1, 5, 9, 11, 3, 8, 13],
  [14, 6, 2, 9, 13, 4, 10, 13],
  [15, 2, 6, 10, 8, 5, 11, 14],
  [14, 10, 1, 0, 4, 6, 10, 13],
  [15, 11, 10, 6, 1, 7, 11, 14],
] as const;
export function firstStep(seed: number, legacy = false) {
  const { id, heavy } = stone(seed);
  return legacy ? oldRoutes[id]![6] : routes[id]![heavy ? 6 : 7];
}
export function maze({ seed, moves, oldMap }: Position): Board {
  const s = stone(seed),
    [start, a, b, c, d, end] = (oldMap ? oldRoutes : routes)[s.id]!,
    first = firstStep(seed, oldMap);
  const gates: number[] = oldMap && !s.heavy ? [d, c, b, a] : [a, b, c, d];
  const path = [start, ...moves],
    x = path.at(-1)!;
  const order = path
    .filter((i) => gates.includes(i))
    .map((i) => gates.indexOf(i) + 1)
    .join("");
  const next = cells.filter(
    (i) =>
      !path.includes(i) &&
      Math.abs((i % 4) - (x % 4)) + Math.abs((i >> 2) - (x >> 2)) === 1,
  );
  const verdict =
    moves.length === 10 || x === end || !next.length
      ? x !== end
        ? "归窍未至，余路已断。"
        : moves.length !== 10
          ? "脚步太快，尚有星力未散。"
          : order !== (s.heavy ? "1234" : "4321")
            ? "石上留下" +
              (order.split("").join("、") || "空白") +
              "。" +
              (s.heavy ? "重石应从一宿顺行。" : "轻石应从四宿逆行。")
            : ""
      : undefined;
  return {
    title: "天衡 · 步罡",
    rule: "十步恰至归窍。只走相邻横竖格，不可重踏。异石重则顺过一至四，轻则逆行。",
    tokens: [
      s.name,
      s.heavy ? "一 → 二 → 三 → 四" : "四 → 三 → 二 → 一",
      "余 " + (10 - moves.length) + " 步",
      "归窍 " + at(end),
    ],
    lines: [],
    diagram: {
      kind: "grid",
      cells: cells.map((i) => ({
        label:
          i === end
            ? "归"
            : i === start
              ? "起"
              : gates.includes(i)
                ? "一二三四"[gates.indexOf(i)]!
                : at(i),
        lit: i === x,
        value: path.indexOf(i),
      })),
    },
    actions:
      verdict === undefined
        ? next.map((id) => ({
            id,
            name: "踏 " + at(id),
            hint:
              id === end
                ? "归窍"
                : gates.includes(id)
                  ? "第 " + (gates.indexOf(id) + 1) + " 宿"
                  : "空位",
          }))
        : [],
    hint:
      moves.length && moves[0] !== first
        ? "起步偏了。回到" + at(start) + "，先踏" + at(first) + "。"
        : "先走 " + at(first) + "。最后一宿和归窍间也得留够步数。",
    verdict,
  };
}
const layouts = [
  [0, 1, 2, 4, 6, 9, 14],
  [0, 1, 2, 4, 5, 10, 12],
  [0, 1, 2, 4, 5, 9, 11],
  [0, 1, 2, 4, 5, 6, 12],
  [0, 1, 2, 3, 5, 6, 12],
  [0, 1, 2, 4, 7, 9, 13],
  [0, 1, 2, 4, 7, 10, 14],
  [0, 1, 2, 3, 5, 6, 15],
];
export function solitaire({ seed, moves }: Position): Board {
  const goal = stone(seed).id;
  const set = new Set(layouts[goal]!);
  for (const m of moves) {
    const a = m >> 4,
      b = m % 16;
    set.delete(a);
    set.delete((a + b) / 2);
    set.add(b);
  }
  const actions = [...set].flatMap((a) =>
    [1, -1, 4, -4].flatMap((d) => {
      const b = a + 2 * d;
      if (
        b < 0 ||
        b > 15 ||
        (Math.abs(d) === 1 && a >> 2 !== b >> 2) ||
        set.has(b) ||
        !set.has(a + d)
      )
        return [];
      return [
        {
          id: a * 16 + b,
          name: at(a) + " → " + at(b),
          hint: "收 " + at(a + d),
        },
      ];
    }),
  );
  return {
    title: "天衡 · 独子归窍",
    rule: "横竖隔一子跃入空格，收去被越过的棋子。只留一子，落在刚才的归窍。",
    tokens: ["归窍 " + at(goal), "余 " + set.size + " 子"],
    lines: [],
    diagram: {
      jump: true,
      kind: "grid",
      cells: cells.map((i) => ({
        label: at(i),
        lit: set.has(i),
        value: i === goal ? 0 : -1,
      })),
    },
    actions,
    hint:
      "第一手可从 " +
      at([0, 0, 0, 0, 1, 0, 0, 1][goal]!) +
      " 起跳。先给归窍留出空位。",
    verdict: actions.length
      ? undefined
      : set.size > 1
        ? "余子已无路可跳。"
        : !set.has(goal)
          ? "独子未落归窍。"
          : "",
  };
}
