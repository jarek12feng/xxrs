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
// A lighter stone off both pans still leaves the scale at positive zero.
function tiltOf(side: number, heavy: boolean) {
  return side === 0 ? 0 : heavy ? side : -side;
}
export function balance({ seed, moves }: Position): Board {
  const { id, heavy } = stone(seed);
  const rows = weighings.map((row) => {
    const pan = (side: number) =>
      row.flatMap((x, i) => (x === side ? [stones[i]] : [])).join("");
    const tilt = tiltOf(row[id]!, heavy);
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

export function weighing(seed: number, trays: number[]) {
  const { id, heavy } = stone(seed);
  const value = tiltOf(trays[id]!, heavy);
  const pan = (side: number) =>
    trays.flatMap((t, i) => (t === side ? [stones[i]] : [])).join("");
  return { label: pan(1) + "　" + pan(-1), value, lit: !!value };
}
type ScaleDraft = { seed: number; trays?: number[]; weights?: number[][] };
export function validTrays(trays: number[], settled = false) {
  return (
    Array.isArray(trays) &&
    trays.length === 8 &&
    Array.from(trays).every((n) => [0, 1, -1].includes(n)) &&
    (!settled || (trays.includes(1) && trays.reduce((a, b) => a + b, 0) === 0))
  );
}
export function customScale(
  d: ScaleDraft,
  view: Board,
  add: (
    id: string,
    name: string,
    hint: string,
    fn: () => void,
    blocked?: string,
  ) => unknown,
) {
  if (!d.trays) {
    add("holdScale", "亲手布秤", "另称三回，可随时对照碑上旧秤", () => {
      d.trays = Array(8).fill(0);
    });
    return;
  }
  const trays = d.trays,
    rows = d.weights ?? [];
  view.scale = { trays, count: rows.length };
  view.effect =
    rows.length === 3
      ? "三称已尽。可看碑上的旧秤。"
      : "点星石移到左盘、右盘或取回。两盘枚数相同才可称。";
  view.diagram = {
    kind: "scales",
    cells: rows.map((row) => weighing(d.seed, row)),
  };
  if (rows.length < 3) {
    for (let i = 0; i < 8; i++)
      add("tray" + i, "挪" + stones[i] + "石", "左盘、右盘、取回", () => {
        trays[i] = trays[i] === 0 ? 1 : trays[i] === 1 ? -1 : 0;
      });
    add(
      "weigh",
      "松开秤梁",
      "还可称" + (3 - rows.length) + "次",
      () => {
        (d.weights ??= []).push(trays.slice());
        trays.fill(0);
      },
      validTrays(trays, true) ? "" : "两盘须有等数星石",
    );
  }
  add("oldScale", "对照碑上旧秤", "保留先前称量", () => {
    delete d.trays;
  });
}
