import type { Board, Position } from "./model";
const names = "风雷水火土";
// Statements, individual durations, true voices and minimum crossing time.
const sets = [
  [
    [
      [1, 2, 1],
      [0, 4, 1],
      [0, 3, 0],
      [0, 2, 2],
      [2, 3, 1],
    ],
    [12, 6, 11, 9, 14],
    [0, 1],
    64,
  ],
  [
    [
      [3, 4, 0],
      [0, 2, 0],
      [0, 1, 1],
      [1, 4, 1],
      [0, 3, 2],
    ],
    [1, 8, 15, 9, 11],
    [0, 2],
    50,
  ],
  [
    [
      [3, 4, 1],
      [2, 3, 2],
      [1, 3, 0],
      [0, 1, 1],
      [0, 3, 0],
    ],
    [6, 1, 8, 16, 9],
    [0, 3],
    42,
  ],
  [
    [
      [2, 3, 0],
      [2, 4, 0],
      [0, 3, 2],
      [0, 1, 0],
      [0, 2, 1],
    ],
    [10, 16, 3, 8, 13],
    [0, 4],
    56,
  ],
  [
    [
      [1, 2, 1],
      [2, 4, 1],
      [3, 4, 0],
      [0, 4, 1],
      [0, 1, 2],
    ],
    [7, 1, 16, 6, 9],
    [1, 2],
    43,
  ],
  [
    [
      [1, 3, 0],
      [2, 3, 1],
      [0, 1, 2],
      [2, 4, 0],
      [1, 2, 2],
    ],
    [17, 8, 15, 2, 6],
    [1, 3],
    51,
  ],
  [
    [
      [1, 3, 2],
      [0, 3, 0],
      [0, 1, 2],
      [0, 2, 2],
      [1, 2, 1],
    ],
    [5, 13, 17, 8, 14],
    [1, 4],
    64,
  ],
  [
    [
      [1, 2, 0],
      [0, 4, 1],
      [3, 4, 1],
      [0, 2, 1],
      [2, 3, 0],
    ],
    [10, 12, 2, 15, 17],
    [2, 3],
    63,
  ],
  [
    [
      [1, 2, 0],
      [2, 3, 2],
      [0, 4, 1],
      [2, 4, 1],
      [0, 3, 0],
    ],
    [4, 5, 11, 6, 10],
    [2, 4],
    44,
  ],
  [
    [
      [2, 4, 2],
      [0, 4, 0],
      [1, 4, 0],
      [0, 1, 0],
      [2, 3, 1],
    ],
    [3, 8, 14, 11, 13],
    [3, 4],
    55,
  ],
] as const;
export function voiceTrace(seed: number) {
  const [, , pair] = sets[seed % sets.length]!;
  const i = seed % 5;
  return (
    "定神珠照着" +
    names[i] +
    "念。" +
    ((pair as readonly number[]).includes(i)
      ? "水中有它的倒影，这一句是真话。"
      : "水下空无一物，这一句是假话。")
  );
}
export function voices({ seed, moves }: Position): Board {
  const [clues, , pair] = sets[seed % sets.length]!;
  const lines = clues.map(
    ([a, b, count], i) =>
      names[i] +
      "说，" +
      names[a] +
      "与" +
      names[b] +
      ["皆假", "一真一假", "皆真"][count],
  );
  const impossible = clues.findIndex(
    ([a, b, n], i) => n === 2 && a !== i && b !== i,
  );
  const wrong = clues.findIndex(
    ([a, b, n], i) =>
      moves.includes(i) !==
      (Number(moves.includes(a)) + Number(moves.includes(b)) === n),
  );
  return {
    title: "两界 · 分念",
    choices: Array.from(names, (label, id) => ({
      id,
      label: label + "念",
    })).filter((a) => !moves.includes(a.id)),
    rule: "五道分念中恰有两道真念，只说真话。余者句句为假。依次点出两道真念。",
    tokens: moves.map((i) => names[i]! + "念"),
    lines,
    actions:
      moves.length === 2
        ? []
        : Array.from(names, (name, id) => ({
            id,
            name: name + "念",
            hint: "认作真念",
          })).filter((a) => !moves.includes(a.id)),
    hint:
      impossible >= 0
        ? "先听" +
          names[impossible] +
          "念。若它说的“皆真”属实，连它自己就有三真。"
        : "若风念为真，雷、水就都是假。再听雷念怎么说风和土，看能否凑齐两真。",
    verdict:
      moves.length !== 2
        ? undefined
        : pair.every((i) => moves.includes(i))
          ? ""
          : names[wrong] +
            "念被你当成了" +
            (moves.includes(wrong)
              ? "真念，却说了假话。"
              : "假念，说的却是真话。") +
            "再对照第" +
            (wrong + 1) +
            "句。",
  };
}
export function bridge({ seed, moves, bloom }: Position): Board {
  const [, times, [a, b], limit] = sets[seed % sets.length]!;
  const bank = new Set<number>();
  const ids = times.map((_, i) => i);
  let left = limit + (bloom ? 6 : 0);
  for (const i of moves) {
    const x = Math.floor(i / 5),
      y = i % 5;
    left -= Math.max(times[x]!, times[y]!);
    if (x === y) bank.delete(x);
    else {
      bank.add(x);
      bank.add(y);
    }
  }
  const back = moves.length % 2;
  const actions = ids.flatMap((x) =>
    ids.flatMap((y) => {
      if (
        back
          ? x !== y || !bank.has(x)
          : x >= y || bank.has(x) || bank.has(y) || (x === a && y === b)
      )
        return [];
      return [
        {
          id: x * 5 + y,
          name: back ? names[x] + "回" : names[x]! + names[y] + "同渡",
          hint: Math.max(times[x]!, times[y]!) + " 息",
        },
      ];
    }),
  );
  const verdict =
    left < 0
      ? "灯火早熄了 " + -left + " 息。"
      : bank.size === 5
        ? ""
        : !actions.length
          ? "两道真念同岸，已无人可送。"
          : undefined;
  return {
    title: "两界 · 五念一灯",
    rule: "五念共一盏灯。携灯去二回一，同渡耗时取慢者。两真相冲不可同渡，灯灭前全送过岸。",
    tokens: [
      names[a]! + names[b] + "为真",
      left < 0 ? "还差 " + -left + " 息" : "余 " + left + " 息",
      left < 0
        ? "灯火已灭"
        : bank.size === 5
          ? "五念已渡"
          : back
            ? "彼岸还灯"
            : "此岸送灯",
    ],
    lines: [],
    diagram: {
      kind: "ferry",
      away: !!back,
      extinguished: left < 0,
      cells: ids.map((i) => ({
        label: names[i]! + times[i],
        lit: bank.has(i),
      })),
    },
    actions: verdict === undefined ? actions : [],
    hint: "两岸都要留意谁能还灯。最慢两念若能同渡，只用付一次较长的灯时。",
    verdict,
  };
}
