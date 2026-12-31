import type { Board, Position, Three } from "./model";
// Each press turns its own ring twice and its clockwise neighbour once.
// The five-position mechanism has a unique solution in 0..4 presses per ring.
export function rings({ seed, moves }: Position, names: Three): Board {
  const need = ringTurns(seed);
  const count = names.map((_, i) => moves.filter((x) => x % 10 === i).length),
    limit = need.reduce((a, b) => a + b, 0);
  const ticks = names.map((_, i) => {
    const prev = (i + 2) % 3;
    return (
      25 +
      2 * (count[i]! - need[i]!) +
      count[prev]! -
      Number(moves.includes(20 + prev)) -
      need[prev]!
    );
  });
  const x = ticks.map((turn) => turn % 5);
  const ok = x.every((y) => y === 0);
  const verdict = ok
    ? ""
    : moves.length >= limit
      ? "星力用尽。" +
        x
          .map((y, i) => (y ? names[i] + "轮还差" + (5 - y) + "刻" : ""))
          .filter(Boolean)
          .join("，") +
        "。"
      : undefined;
  return {
    title: "三星相扣",
    rule: "三轮从零到四，过四归零。拨一轮进两刻，下一轮随进一刻。用尽星力前，让三轮同归零。",
    diagram: {
      kind: "rings",
      cells: x.map((v, i) => ({
        label: names[i]! + v,
        lit: v === 0,
        value: v,
        // Keep the turn across the zero mark, including a reverse step on undo.
        ticks: ticks[i]!,
      })),
    },
    tokens: x.map((v, i) => names[i] + "轮　" + v),
    lines: [
      [...names, names[0]].join(" → "),
      "余 " +
        (limit - moves.length) +
        " 拨　　各轮已拨 " +
        count.join(" · ") +
        " 次",
    ],
    extra:
      verdict === undefined && !moves.some((m) => m >= 20)
        ? names.map((label, i) => ({
            id: 20 + i,
            name: "镇潮印 · " + label + "轮",
            hint: "本轮进二，镇住" + names[(i + 1) % 3] + "轮",
          }))
        : [],
    actions:
      verdict === undefined
        ? names.map((x, id) => ({
            id,
            name: "拨" + x + "轮",
            hint: x + "进二，" + names[(id + 1) % 3] + "进一",
          }))
        : [],
    hint: "拨轮的先后无关。先假定首轮拨几次，依次推后两轮，最后回头验首轮。",
    verdict,
  };
}

export function ringTurns(seed: number) {
  return [
    1 + (seed % 3),
    2 + (Math.floor(seed / 3) % 3),
    2 + (Math.floor(seed / 9) % 3),
  ];
}
