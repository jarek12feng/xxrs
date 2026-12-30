import type { Board, Position, Five } from "./model";
const sequences = [
  [
    [1, 3, 2],
    [1, 0, 1],
    [2, 0, 3],
    [0, 0, 2],
    [0, 3, 4],
    [2, 1, 3],
    [4, 0, 4],
  ],
  [
    [3, 0, 2],
    [1, 4, 3],
    [2, 2, 3],
    [1, 3, 0],
    [2, 0, 4],
    [4, 2, 4],
    [2, 1, 2],
  ],
  [
    [4, 3, 4],
    [0, 2, 1],
    [0, 3, 2],
    [0, 0, 2],
    [4, 1, 4],
    [3, 2, 4],
    [1, 0, 3],
  ],
  [
    [2, 0, 1],
    [2, 3, 4],
    [0, 1, 3],
    [3, 2, 4],
    [4, 2, 3],
    [2, 0, 2],
    [1, 4, 0],
  ],
  [
    [4, 2, 4],
    [1, 0, 2],
    [4, 0, 1],
    [4, 3, 4],
    [2, 2, 3],
    [0, 1, 4],
    [0, 0, 4],
  ],
  [
    [0, 3, 1],
    [2, 0, 1],
    [2, 1, 2],
    [0, 2, 4],
    [3, 2, 3],
    [1, 0, 4],
    [3, 0, 2],
  ],
] as const;
const phrases = ["早于", "紧接在前", "与之相邻", "相隔一位", "至少隔两位"];
// False line in each authored template, before the five names are permuted.
export function traceLine(seed: number) {
  const falseLine = [2, 1, 4, 0, 3, 4][seed % sequences.length];
  const row = seed % 7;
  return (
    "定神珠映出第" +
    (row + 1) +
    "道痕。" +
    (row === falseLine
      ? "刻刀有两重影，是后人添的。"
      : "石屑压在苔下，这一痕为真。")
  );
}
export function order({ seed, moves }: Position, names: Five): Board {
  const ids = [0, 1, 2, 3, 4];
  let n = seed;
  for (let i = 4; i > 0; i--) {
    const j = n % (i + 1);
    n = Math.floor(n / (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  const clues = sequences[seed % sequences.length]!.map(
    ([kind, a, b]) => [kind, ids[a]!, ids[b]!] as const,
  );
  const lines = clues.map(([k, i, j]) =>
    k === 0
      ? names[i] + phrases[k] + names[j]
      : k === 1
        ? names[i] + "紧挨在" + names[j] + "之前"
        : names[i] + "与" + names[j] + (k === 2 ? "相邻" : phrases[k]),
  );
  const tokens = moves.map((i) => names[i]!);
  const actions = ids
    .map((_, id) => ({
      id,
      name: names[id]!,
      hint: "排在第 " + (moves.length + 1) + " 位",
    }))
    .filter((a) => !moves.includes(a.id));
  let verdict;
  if (!actions.length) {
    const lies = clues.flatMap(([k, i, j], x) => {
      const delta = moves.indexOf(j) - moves.indexOf(i),
        d = Math.abs(delta);
      return [delta > 0, delta === 1, d === 1, d === 2, d >= 3][k]
        ? []
        : [x + 1];
    });
    verdict =
      lies.length === 1
        ? ""
        : "第 " + lies.join("、") + " 道刻痕都与你排的次序相悖，假痕只有一道。";
  }
  return {
    title: "五象归位",
    choices: actions.map((a) => ({ id: a.id, label: a.name })),
    rule: "七道刻痕恰有一道是假的。依显现先后排全五象，不能并列。",
    tokens,
    lines,
    actions,
    hint: "先遮去一道刻痕，用余下六道排位。若有矛盾，遮住的那道就是真的。",
    verdict,
  };
}
