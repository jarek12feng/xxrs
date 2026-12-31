import type { Board, Position, Three } from "./model";
// Each seven-pour route differs. The third value is the middle
// bottle on a valid route after pour four, for the optional clue.
const jars = [
  [[4, 5, 9], [4, 3, 2], 5],
  [[4, 9, 11], [1, 9, 1], 1],
  [[4, 10, 13], [4, 7, 2], 3],
  [[3, 10, 13], [3, 9, 1], 6],
  [[4, 7, 10], [2, 7, 1], 2],
  [[7, 4, 11], [1, 4, 6], 1],
  [[9, 4, 12], [9, 1, 2], 4],
  [[10, 4, 11], [5, 4, 2], 0],
] as const;
export function water({ seed, moves, bloom }: Position, labels: Three): Board {
  const [cap, goal, middle] = jars[seed % jars.length]!,
    x = [0, 0, cap[2]] as number[];

  const flow = (id: number) => {
    const from = Math.floor(id / 3),
      to = id % 3;
    return {
      from,
      to,
      amount: from === to ? 0 : Math.min(x[from]!, cap[to]! - x[to]!),
    };
  };
  for (const i of moves) {
    const { from, to, amount } = flow(i);
    x[from]! -= amount;
    x[to]! += amount;
  }
  const limit = bloom ? 8 : 7;
  const ok = goal.every((y, i) => x[i] === y);
  const verdict = ok
    ? ""
    : moves.length >= limit
      ? "水势已竭。" +
        goal
          .map((y, i) =>
            x[i] === y
              ? ""
              : labels[i] +
                "瓶" +
                (x[i]! > y ? "多" : "少") +
                Math.abs(x[i]! - y) +
                "滴",
          )
          .filter(Boolean)
          .join("，") +
        "。"
      : undefined;
  const actions =
    verdict === undefined
      ? Array.from({ length: 9 }, (_, id) => ({ id, ...flow(id) }))
          .filter((a) => a.amount)
          .map(({ from, to, amount, id }) => ({
            name: labels[from] + " → " + labels[to],
            hint: "移 " + amount + " 滴",
            id,
          }))
      : [];
  return {
    title: "三瓶分潮",
    rule:
      "只可互倾，每次倒尽或倒满。" +
      (bloom ? "八" : "七") +
      "次之内让三瓶各得所需，不可添水弃水。",
    diagram: {
      kind: "water",
      cells: x.map((v, i) => ({
        label: labels[i] + "瓶 " + v + "/" + cap[i],
        lit: !!v,
        value: v / cap[i]!,
        target: goal[i]! / cap[i]!,
      })),
    },
    tokens: x.map((v, i) => labels[i] + "瓶 " + v + "/" + cap[i]),
    lines: [
      "所需　" + goal.map((v, i) => labels[i] + " " + v + " 滴").join("　　"),
      "已倾 " + moves.length + " / " + limit + " 次",
    ],
    actions,
    hint:
      "有一路，第四倾后" +
      labels[1] +
      "瓶" +
      (middle ? "恰有 " + middle + " 滴。" : "恰好倒空。"),
    verdict,
  };
}
