import type { Position, Board } from "./model";
// A valve toggles its own channel and the adjoining channels. Open or
// closed is a parity, so pressing the same valve twice cancels out.
export function valveMask(seed: number, n: 4 | 6) {
  const goals =
    n === 4 ? [3, 5, 9, 6, 10, 12, 7, 14] : [27, 29, 43, 46, 53, 57, 62, 31];
  return goals[seed % goals.length]!;
}
export function currents(
  { seed, moves, bloom }: Position,
  depth: 4 | 6,
): Board {
  const n = depth;
  const names = "坎离震兑巽艮".slice(0, n);
  const mask = valveMask(seed, depth);
  const x = Array.from(names, (_, i) => !!((mask >> i) & 1));

  const on = x.map((a, i) =>
    Boolean(Number(a) ^ Number(!!x[i - 1]) ^ Number(!!x[i + 1])),
  );
  // A single altered stroke is part of the replay, including undo.
  const links = (code: number) => {
    const i = code % 10;
    if (code >= 20) return [i, i === 0 ? 1 : i - 1];
    if (code >= 10) return [i];
    return [i - 1, i, i + 1].filter((j) => j >= 0 && j < n);
  };
  for (const code of moves) for (const i of links(code)) on[i] = !on[i];
  const limit = (n === 4 ? 3 : 5) + (bloom ? 2 : 0);
  const left = on.flatMap((a, i) => (a ? [names[i]] : []));
  const verdict = !left.length
    ? ""
    : moves.length >= limit
      ? left.join("、") + "仍有回流。"
      : undefined;
  return {
    title: n === 4 ? "泉底 · 四道水闸" : "沉月台 · 六脉锁潮",
    rule: "拨闸会翻转本闸和左右紧邻的水脉，首尾不相连。让亮起的水脉全部熄灭。",
    tokens: ["还可拨 " + (limit - moves.length) + " 次"],
    lines: [],
    diagram: {
      kind: "valves",
      cells: on.map((lit, i) => ({ label: names[i]!, lit })),
    },
    extra:
      verdict === undefined && !moves.some((m) => m >= 10)
        ? [10, 20].flatMap((base) =>
            Array.from(names, (name, i) => ({
              id: base + i,
              name: (base === 10 ? "断流 · " : "镇流 · ") + name,
              hint:
                base === 10
                  ? "只翻" + name + "，两侧不动"
                  : "镇住" +
                    names[i === 0 ? 1 : i - 1] +
                    "，只翻" +
                    links(base + i)
                      .map((j) => names[j])
                      .join("、"),
            })),
          )
        : [],
    actions:
      verdict === undefined
        ? Array.from(names, (name, id) => ({
            id,
            name: "拨" + name + "闸",
            hint: names.slice(Math.max(0, id - 1), id + 2) + "一同翻转",
          }))
        : [],
    hint: "试着先决定第一闸拨不拨。第二闸是最后能改变第一道水脉的地方。",
    verdict,
  };
}
