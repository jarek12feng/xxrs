import type { State } from "../world";
import type { Board, Position, Puzzle } from "./model";
import { puzzleBoard } from "./index";
import { combatTools } from "../equipment/effects";
import { voiceTrace } from "./echoes";
import { traceLine } from "./order";

interface Trial extends Position {
  moves: number[];
}
type Add = (
  id: string,
  name: string,
  hint: string,
  fn: () => void,
  blocked?: string,
) => unknown;
export function altered(s: State, view: Board) {
  if (!view.extra?.length) return [];
  const seal = combatTools(s).includes("tideSeal");
  return view.extra.filter((a) =>
    a.id >= 20 ? seal : s.journey.main === "blade",
  );
}
export function trace(s: State, spec: Puzzle, p: Position, view: Board) {
  const tool = combatTools(s).includes("spiritPearl");
  if (tool && spec.kind === "voices") view.effect = voiceTrace(p.seed);
  if (tool && spec.kind === "order") view.effect = traceLine(p.seed);
  if (p.bloom) view.effect = "莲叶还浮在阵眼。此阵已续过一回。";
  view.extra = altered(s, view);
  if (
    s.journey.main !== "breath" ||
    !["rings", "water", "valves", "grid"].includes(view.diagram?.kind ?? "") ||
    view.diagram?.jump
  )
    return;
  view.preview = view.actions.map((a) => {
    const next = puzzleBoard(spec, { ...p, moves: [...p.moves, a.id] });
    const cells = next.diagram!.cells;
    if (spec.kind === "maze")
      return (
        a.name +
        "后，" +
        (next.actions.length
          ? "可往" + next.actions.map((x) => x.name.slice(2)).join("、")
          : "阵路到此为止")
      );
    if (spec.kind === "valves") {
      const left = cells
        .filter((x) => x.lit)
        .map((x) => x.label)
        .join("、");
      return a.name + "后，" + (left ? left + "仍有回流" : "水脉全暗");
    }
    return a.name + "后，" + cells.map((x) => x.label).join(" · ");
  });
}
export function intervene(
  s: State,
  spec: Puzzle,
  d: Trial,
  view: Board,
  add: Add,
) {
  const b = s.qiJourney.volume!;
  for (const a of altered(s, view))
    add("alter" + a.id, a.name, a.hint + " · 占一拨，本阵一次", () => {
      d.moves.push(a.id);
      b.cue = a.id >= 20 ? "water-drop" : "sword-passing";
      b.last =
        a.id >= 20
          ? "镇潮印压住余波。" + a.hint + "。"
          : "剑锋切断支流。" + a.hint + "。";
    });
  const kind = spec.kind;
  const bonus =
    kind === "jars"
      ? "多倾一次"
      : kind === "valves"
        ? "多拨两次"
        : kind === "bridge"
          ? "添六息灯火"
          : "";
  if (!bonus || s.journey.main !== "spring" || d.bloom || !d.moves.length)
    return;
  const next = puzzleBoard(spec, { ...d, bloom: true });
  if (view.verdict === "" || (!next.actions.length && next.verdict !== ""))
    return;
  add(
    "reviveSeal",
    "长春诀 · 续阵",
    "耗一株灵草，" + bonus + " · 一阵一次，收手不返",
    () => {
      s.herbs--;
      d.bloom = true;
      b.cue = "water-drop";
      b.last =
        "你把一株灵草揉进阵眼。" +
        (kind === "bridge"
          ? "灯芯复燃，河上的人影又清晰了。"
          : "枯藤探入石缝，灵流重新接通。");
    },
    s.herbs < 1 ? "缺一株灵草" : "",
  );
}
