import type { Move } from "../combat";
import type { State } from "../world";
import type { Enemy, Page } from "./page";

// Only committed exchanges are kept. A visit to the stage, an invitation,
// and an unplayed combat preview must never produce a memory of fighting.
const matches = {
  contest: ["叶问苓", "贺崇", "纪闻霜"],
  champion: ["顾沧遥"],
  he: ["贺崇"],
  north: ["贺崇"],
  pledgeBlades: ["贺崇"],
  blindSide: ["贺崇"],
  rematch: ["阮芷"],
};
type Source = keyof typeof matches;
type Stroke = {
  name: string;
  move: Move;
  enemy: string;
  response: Move;
  damage: number;
  incoming: number;
};
export type Footage = Pick<Enemy, "name" | "hp" | "attack" | "realm" | "stage"> & {
  source: Source;
  roll: number;
  age: number;
  form: ReturnType<typeof courtForm>;
  turns: Stroke[];
};
export type Court = { gold?: Footage; north?: Footage };
export const formNames = {
  blade: "听松剑经", spring: "长春诀", breath: "归元息", still: "抱元守神法", clear: "澄息守中",
};
export function courtForm(s: State) {
  return s.conclave.method === "still" ? "still" as const :
    s.outerSea.method === "clear" ? "clear" as const : s.journey.main as Page["main"];
}

function slot(source: Source) {
  return ["contest", "champion", "he"].includes(source) ? "gold" : "north";
}
function priority(source: Source, name: string) {
  if (source === "he" || source === "north" || source === "pledgeBlades" || source === "blindSide") return 3;
  return name === "贺崇" ? 2 : 1;
}

export function rememberCourt({ s, v }: Page, e: Enemy, turn: Stroke) {
  const d = v.duel!;
  const source = d.source as Source;
  if (s.version < 198 || s.social.gender !== "male" || !Object.hasOwn(matches, source) ||
    !matches[source].includes(e.name)) return;
  const k = slot(source);
  const previous = v.court?.[k];
  if (d.turn === 0) {
    if (previous && priority(previous.source, previous.name) > priority(source, e.name)) return;
    (v.court ??= {})[k] = {
      source, roll: d.roll, age: s.age, form: courtForm(s),
      name: e.name, hp: e.hp, attack: e.attack, realm: e.realm, stage: e.stage,
      turns: [turn],
    };
  } else if (previous?.source === source && previous.name === e.name && previous.age === s.age &&
    previous.turns.length === d.turn && d.turn < 12) {
    previous.turns.push(turn);
  }
}

function integer(n: number, max: number, min = 0) {
  return Number.isSafeInteger(n) && n >= min && n <= max;
}
function label(name: string) {
  return typeof name === "string" && name.length > 0 && name.length <= 40 && !/[<>\r\n]/.test(name);
}
function validFootage(s: State, f: Footage, key: string) {
  const moves = ["guard", "strike", "discern"];
  return !!f && typeof f === "object" && Object.keys(f).length === 10 &&
    typeof f.source === "string" && Object.hasOwn(matches, f.source) && slot(f.source) === key && matches[f.source].includes(f.name) &&
    integer(f.age, s.age, 1) && integer(f.roll, 99) && typeof f.form === "string" && Object.hasOwn(formNames, f.form) &&
    integer(f.hp, 600, 300) && integer(f.attack, 60, 30) && integer(f.stage, 3) &&
    (key === "gold" ? f.realm === 2 : !!s.high!.formed && (f.realm === 3 || f.realm === 2 && f.stage === 3)) &&
    Array.isArray(f.turns) && f.turns.length > 0 && f.turns.length <= 12 &&
    f.turns.every(t => !!t && Object.keys(t).length === 6 && label(t.name) && label(t.enemy) &&
      moves.includes(t.move) && moves.includes(t.response) && integer(t.damage, 1e9) && integer(t.incoming, 1e9));
}
export function validCourt(s: State) {
  const v = s.high!;
  if (!Object.hasOwn(v, "court")) return true;
  const c = v.court;
  return !!c && typeof c === "object" && !Array.isArray(c) &&
    Object.keys(c).length > 0 && Object.entries(c).every(([key, f]) => validFootage(s, f, key));
}
