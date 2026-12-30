import { combatTools } from "../equipment/effects";
import { equipmentCatalog } from "../equipment/catalog";
import type { State } from "../world";
import type { Puzzle } from "./model";
import { valveMask } from "./currents";
import { firstStep } from "./grid";
import { ringTurns } from "./rings";

// An intervention enters real moves. It cannot erase a stake, refill
// the move allowance or deliver a verdict. The ordinary undo still works.
const pours = [
  [6, 1],
  [7, 3],
  [7, 6],
  [6, 1],
  [6, 7],
  [7, 3],
  [6, 1],
  [6, 7],
];
const fires = [
  [2, 0, 1],
  [0, 3, 2],
  [1, 2, 3],
  [1, 2, 2],
  [2, 1, 1],
  [1, 2, 3],
  [0, 2, 2],
  [0, 1, 0],
  [2, 0, 3],
  [2, 0, 1],
  [2, 1, 3],
  [1, 3, 2],
  [0, 1, 0],
  [0, 1, 0],
];
const title = { blade: "听松剑经", spring: "长春诀", breath: "归元息" };
function affinity(spec: Puzzle, main: string) {
  switch (spec.kind) {
    case "rings":
    case "maze":
      return main === "breath";
    case "jars":
    case "numbers":
      return main === "spring";
    case "valves":
      return main === "blade";
  }
  return false;
}
function implement(s: State, k: Puzzle["kind"]) {
  return combatTools(s).find((tool) => {
    switch (k) {
      case "rings":
      case "maze":
      case "order":
      case "voices":
        return ["mirror", "spiritPearl"].includes(tool);
      case "jars":
      case "valves":
      case "bridge":
        return ["tideSeal", "cord", "vial"].includes(tool);
      case "numbers":
      case "solitaire":
        return ["tideBlade", "sword"].includes(tool);
      case "balance":
        return tool === "bell" || tool === "tideSeal";
    }
  });
}
export function insight(s: State, spec: Puzzle) {
  const tool = implement(s, spec.kind);
  if (tool) return equipmentCatalog[tool].name;
  const main = s.journey.main;
  if (!main) return;
  if (
    (main === "blade" && ["solitaire", "order"].includes(spec.kind)) ||
    (main === "spring" && ["bridge", "voices"].includes(spec.kind)) ||
    (main === "breath" && spec.kind === "balance")
  )
    return title[main];
}
export function opening(s: State, spec: Puzzle, seed: number, oldMap = false) {
  const tool = implement(s, spec.kind),
    main = s.journey.main;
  const art =
    main === "blade" || main === "spring" || main === "breath"
      ? title[main]
      : undefined;
  const by = tool
    ? equipmentCatalog[tool].name
    : main && affinity(spec, main)
      ? art
      : undefined;
  if (!by) return;
  switch (spec.kind) {
    case "valves": {
      const mask = valveMask(seed, spec.depth);
      const index = tool ? 31 - Math.clz32(mask) : Math.log2(mask & -mask);
      return {
        by,
        moves: [index],
        text: tool ? "牵动末流" : "破开首闸",
        echo: "水声骤低。相邻的闸也随之一翻。",
      };
    }
    case "rings": {
      const moves = ringTurns(seed).flatMap((count, i) =>
        Array<number>(count).fill(i),
      );
      return {
        by,
        moves: moves.slice(0, tool ? 2 : 1),
        text: "循回声转镜",
        echo: "轮缘相扣，余音传入下一轮。",
      };
    }
    case "maze":
      return {
        by,
        moves: [firstStep(seed, oldMap)],
        text: "照出第一步",
        echo: "一步落定。身后那块星石沉了下去。",
      };
    case "jars":
      return {
        by,
        moves: pours[seed % pours.length]!.slice(0, tool ? 2 : 1),
        text: "引潮开脉",
        echo: "水线停在瓶颈。余下的水得另寻去处。",
      };
    case "numbers":
      return {
        by,
        moves: fires[seed % fires.length]!.slice(0, tool ? 3 : 2),
        text: tool ? "以剑合第一对" : "拢住两股生火",
        echo: tool
          ? "两缕火在剑上并作一处。"
          : "两缕气机彼此相引。用什么火候，由你来定。",
      };
  }
}
export function aidPuzzle(
  s: State,
  spec: Puzzle,
  d: { seed: number; moves: number[]; oldMap?: true },
  add: (id: string, text: string, hint: string, fn: () => void) => unknown,
) {
  if (d.moves.length) return;
  const route = opening(s, spec, d.seed, d.oldMap);
  if (!route) return;
  add(
    "guideSeal",
    route.by + " · " + route.text,
    "代行开头" + route.moves.length + "步，照扣步数，可退回",
    () => {
      d.moves.push(...route.moves);
      s.qiJourney.volume!.cue =
        spec.kind === "jars" || spec.kind === "valves"
          ? "water-drop"
          : "discern";
      s.qiJourney.volume!.last = route.echo;
    },
  );
}
