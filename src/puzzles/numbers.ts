import type { Board, Position } from "./model";
const recipes = [
  [[2, 2, 5, 9], "12 × 2"],
  [[2, 2, 8, 9], "18 ＋ 6"],
  [[2, 4, 4, 11], "12 × 2"],
  [[2, 5, 6, 9], "15 ＋ 9"],
  [[2, 6, 7, 11], "12 × 2"],
  [[2, 8, 8, 11], "12 × 2"],
  [[2, 9, 11, 11], "22 ＋ 2"],
  [[3, 3, 3, 7], "6 × 4"],
  [[3, 3, 6, 6], "8 × 3"],
  [[3, 4, 7, 8], "16 ＋ 8"],
  [[3, 5, 10, 10], "8 × 3"],
  [[3, 8, 8, 10], "72 ÷ 3"],
  [[4, 4, 4, 7], "8 × 3"],
  [[4, 4, 7, 10], "8 × 3"],
] as const;
export function numbers({ seed, moves }: Position): Board {
  const [start, last] = recipes[seed % recipes.length]!;
  let pool: number[] = [...start],
    selected: number[] = [];
  const lines: string[] = [];
  const signs = ["＋", "－", "×", "÷"];
  function results() {
    const a = pool[selected[0]!]!,
      b = pool[selected[1]!]!;
    return [a + b, a - b, a * b, a / b];
  }
  for (const i of moves) {
    if (selected.length < 2) {
      selected.push(i);
      continue;
    }
    const value = results()[i]!;
    lines.push(
      pool[selected[0]!]! +
        " " +
        signs[i] +
        " " +
        pool[selected[1]!]! +
        " ＝ " +
        value,
    );
    pool = pool.filter((_, j) => !selected.includes(j));
    pool.push(value);
    selected = [];
  }
  const actions =
    pool.length === 1
      ? []
      : selected.length === 2
        ? results()
            .map((value, id) => ({
              value,
              id,
              name: signs[id]! + "　得 " + value,
              hint: "合为一枚",
            }))
            .filter((a) => a.value > 0 && Number.isInteger(a.value))
        : pool
            .map((x, id) => ({
              id,
              name: "取 " + x,
              hint: selected.length ? "作后数" : "作前数",
            }))
            .filter((a) => !selected.includes(a.id));
  return {
    flames:true,
    title: "四火合一",
    rule: "两两取火，相加、相减、相乘或整除，所得放回。每次只留正整数，四火须合成二十四。",
    tokens: pool.map(
      (x, i) =>
        (selected[0] === i ? "先 · " : selected[1] === i ? "后 · " : "") + x,
    ),
    lines,
    actions,
    hint: "从末手倒推。有一种解法，最后一步是 " + last + "。",
    verdict:
      pool.length > 1
        ? undefined
        : pool[0] === 24
          ? ""
          : "炉温停在 " +
            pool[0] +
            "，差了 " +
            Math.abs(pool[0]! - 24) +
            " 分。",
  };
}
