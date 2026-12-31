import { returningWave, type Move } from "../combat";
import type { State } from "../world";
import { learned, lessons, type Vessel } from "./lessons";
import { strengths } from "./combat";
import { response, weakness } from "./encounter";

type Pivot = { move: Move; name: string };
const signature: Partial<Record<Vessel, Pivot>> = {
  ringing: { move: "strike", name: "裂金断招" },
  frostGlass: { move: "discern", name: "霜鉴照隙" },
  spiritLamp: { move: "guard", name: "灯下定魂" },
  case: { move: "discern", name: "剑匣分光" },
  drum: { move: "strike", name: "沉江破浪" },
  banner: { move: "guard", name: "返魂收魄" },
  jade: { move: "guard", name: "砚镇山河" },
  sky: { move: "strike", name: "破隙遁星" },
};
const verbs = { strike: "反击", guard: "守势", discern: "辨影" };
export function counterPattern(expected: Move, extra?: Pivot) {
  const pattern = [expected];
  const responses =
    extra && expected !== extra.move ? [expected, extra.move] : undefined;
  return {
    pattern,
    responses,
    coreOpen: expected === "strike" || extra?.move === "strike",
  };
}

export function openingText(p: Pivot) {
  return p.name + " · " + verbs[p.move] + "亦可破招";
}
export function signatureHint(tool: Vessel) {
  const art = signature[tool];
  if (!art) return "";
  return (
    "合参并御器，第二合后换" +
    verbs[art.move] +
    "，可在第三合使「" +
    art.name +
    "」破招。"
  );
}

// An alternate response widens the engine's existing response list. The
// ordinary answer is still valid. It neither discloses it nor cancels hazards.
export function pivot(
  s: State,
  foe: string,
  kind: string,
  turn: number,
  previous: string,
): Pivot | undefined {
  if (turn !== 2 || !previous) return;
  const key = s.qiJourney.volume?.mantra;
  if (!key || !learned(s, key)) return;
  const a = lessons[key]!,
    link = strengths(s, key);
  const art = link.armed && link.pair && signature[a.tool];
  if (art && previous !== art.move) return art;
  const match = response(s, foe, kind, key);
  const wave = s.high?.duel?.rival ? undefined : returningWave(foe, turn);
  if (
    wave &&
    previous !== wave.move &&
    (match.local || (match.counters && (link.armed || link.pair)))
  )
    return { name: a.name + "·顺势还潮", move: wave.move };
  if (previous === a.move) return;
  if (match.local) return { name: a.name + "·借地势", move: a.move };
  if (match.counters && (link.armed || link.pair))
    return { name: a.name + "·" + weakness(match.target).name, move: a.move };
}
