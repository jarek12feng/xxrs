import type { Position, Board } from "./model";
const stones = "甲乙丙丁戊己庚辛";
const weighings = [
  [0, 0, 1, 1, -1, -1, 1, -1],
  [1, 1, -1, -1, 1, 0, 0, -1],
  [-1, 1, -1, 0, -1, 1, 1, 0],
];
export function stone(seed: number) {
  const id = seed % 8,
    heavy = Math.floor(seed / 8) % 2 === 0;
  return { id, heavy, name: stones[id]! + (heavy ? "重" : "轻") };
}
export function balance({ seed, moves }: Position): Board {
  const { id, heavy } = stone(seed);
  const rows = weighings.map((row) => {
    const pan = (side: number) =>
      row.flatMap((x, i) => (x === side ? [stones[i]] : [])).join("");
    const tilt = row[id]! * (heavy ? 1 : -1);
    return { label: pan(1) + "　" + pan(-1), lit: !!tilt, value: tilt };
  });
  const pick = moves[0],
    side = moves[1];
  return {
    title: "天衡 · 八石",
    rule: "八枚星石仅一枚异重，或轻或重。三杆秤各称过一回，找出异石并断轻重。",
    tokens:
      pick === undefined
        ? []
        : [stones[pick]! + (side === undefined ? "" : side ? "重" : "轻")],
    lines: [],
    diagram: { kind: "scales", cells: rows },
    actions:
      pick === undefined
        ? Array.from(stones, (name, id) => ({
            name: name + "石",
            id,
            hint: "辨轻重",
          }))
        : side === undefined
          ? ["偏轻", "偏重"].map((name, id) => ({ name, id, hint: "合参三秤" }))
          : [],
    hint: "若三秤都不平，异石须三次都在秤上。再看它换边时，低的一边是否也换了。",
    verdict:
      side === undefined
        ? undefined
        : pick === id && !!side === heavy
          ? ""
          : "第" +
            (weighings.findIndex(
              (w) => w[pick!]! * (side ? 1 : -1) !== w[id]! * (heavy ? 1 : -1),
            ) +
              1) +
            "杆秤与你所断不合。",
  };
}
