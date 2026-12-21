import type { Move } from "../combat";
import { spiritReadiness } from "../spirit";
import type { State } from "../world";

const arts = {
  root: { name: "识草引根", block: 6, text: "辨影后转守迎重击，最多减伤 6。若也能趁隙反击，普通守势不耗草、不回春。" },
  edge: { name: "听风辨隙", block: 3, text: "守后趁隙反击，最多减伤 3。" },
  cut: { name: "听风截势", block: 0, text: "剑意 8 · 守后趁隙反击，按对手的基础攻击减伤。" },
  interrupt: { name: "听风断招", block: 0, text: "剑意 12 · 辨影后遇到只能稳守的重击，也可反击减伤，不计破招。" },
  brace: { name: "沉肩", block: 4, text: "根骨 8 · 反击后转守迎重击，最多减伤 4。" },
  study: { name: "识虚", block: 4, text: "悟性 8 · 守后辨清虚招，最多减伤 4。" },
  sense: { name: "追影", block: 3, text: "有效神识 8 · 反击后辨清虚招，最多减伤 3。" },
  counter: { name: "避锋", block: 0, text: "有效神识 12 · 辨影后趁隙反击，避开抢攻引来的额外回击。" },
} as const;

function swordArt(mastery: number) {
  return mastery >= 8 ? arts.cut : arts.edge;
}

/** A carried stance from entering the water is not a committed guard. */
export function heardAfterGuard(s: State) {
  const { duel, trial, gates, node } = s.qiJourney;
  return s.path === "sword" && !trial && (!gates || node === 3) &&
    !!duel?.turn && duel.effect === "guard";
}

export function qiOriginHints(s: State): string[] {
  const lines: string[] = s.path === "wood"
    ? ["入道后可采药。"+arts.root.text]
    : ["在淬脉泉和内府深处，守后一合可听清各招得失。"+swordArt(s.mastery).text, s.mastery < 8 ? arts.cut.text : arts.interrupt.text];
  if (s.root >= 8) lines.push(arts.brace.text);
  if (s.wisdom >= 8) lines.push(arts.study.text);
  lines.push(arts.sense.text);
  if (spiritReadiness(s).effectiveSense >= 8) lines.push(arts.counter.text);
  return lines;
}

// Only committed battle moves open these responses. The stance carried in
// from a crossing is already rewarded by the crossing's own opening.
export function qiOriginTactic(
  s: State, move: Move, responses: readonly Move[], attack: number, counter: number,
) {
  const d = s.qiJourney.duel;
  if (!d?.turn || d.combatScale === undefined || d.effect === move) return;
  const previous = d.effect;
  const correct = responses.includes(move);
  const response = () => {
    if (!correct) {
      if (s.path === "sword" && s.mastery >= 12 && previous === "discern" &&
          move === "strike" && responses.length === 1 && responses[0] === "guard")
        return arts.interrupt;
      return;
    }
    if (move === "guard") {
      if (s.path === "wood" && previous === "discern") return arts.root;
      if (s.root >= 8 && previous === "strike") return arts.brace;
    }
    if (move === "strike") {
      if (s.path === "sword" && previous === "guard") return swordArt(s.mastery);
      if (previous === "discern" && counter > 0 && spiritReadiness(s).effectiveSense >= 12) return arts.counter;
    }
    if (move === "discern") {
      if (s.wisdom >= 8 && previous === "guard") return arts.study;
      if (previous === "strike" && spiritReadiness(s).effectiveSense >= 8) return arts.sense;
    }
  };
  const technique = response();
  if (!technique) return;
  const interrupted = technique === arts.counter;
  const block = interrupted ? counter : technique.block || attack;
  const source = technique === arts.root ? "少时所长·识草"
    : technique === arts.brace ? "根骨" : technique === arts.study ? "悟性"
    : technique === arts.sense || technique === arts.counter ? "神识" : "少时所长·听风";
  const reserveHerbs = technique === arts.root && responses.includes("strike");
  return {
    name: technique.name,
    reserveHerbs,
    interrupted,
    adjustment: {
      phase: "exchange" as const, damage: 0, incoming: -block,
      note: `${source} · ${technique.name}，${interrupted ? "避开额外回击" : "卸力"}，最多减伤 ${block}。`,
    },
  };
}
