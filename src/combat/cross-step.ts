import type { Move } from "./types";
import type { Adversary } from "./counterplay";

// The opponent can read a return after two beats. Timing a response
// to the enemy's actual tell always takes priority.
export function coveredBeat(history?: string) {
  if (!history) return;
  if (history.length === 1) return history;
  const tail = history.slice(-3);
  if (tail.length === 2) return tail[0];
  if (tail[0] === tail[2]) return tail[1];
}

// Only the most recent uninterrupted sequence of basics is visible.
// A technique clears it. A mixed sequence must become regular again.
export function loopBeat(history?: string) {
  if (!history || history.length < 3) return;
  for (let i = 2; i < history.length; i++)
    if (history[i] !== history[i - 2]) return;
  return history.at(-2);
}

// After two distinct basics an opponent covers the return to the first.
// Finishing with the third can instead open a school-specific response.
export function crossStep(
  history: string | undefined,
  move: Move,
  main: string | null | undefined,
  foe: Adversary,
  correct: boolean,
  damage: number,
  incoming: number,
  hp: number,
  max: number,
  exposedOpening = false,
  attack = 0,
) {
  if (!history || foe === "mentor" || foe === "spar") return;
  // Qi opponents anticipate a disciple's signature follow-up. A tell
  // still takes precedence, even if the player repeats that exact move.
  const signature =
    main === "blade"
      ? "strike"
      : main === "spring"
        ? "guard"
        : main === "breath"
          ? "discern"
          : undefined;
  const pair = history.slice(-2);
  const loop = loopBeat(history) === move[0];
  // Guarding while tracing a formation is a legitimate non-attacking setup.

  if (
    !correct &&
    loop &&
    !(
      foe === "array" &&
      pair.includes("d") &&
      pair.includes("g") &&
      !exposedOpening
    )
  ) {
    const name =
      foe === "array"
        ? "阵枢逆转"
        : foe === "beast"
          ? "侧身伏击"
          : foe === "tide"
            ? "回潮截路"
            : "封住来路";
    return {
      name,
      trap: true,
      damage: 1,
      incoming: Math.max(
        incoming,
        Math.ceil(attack * 1.95),
        exposedOpening ? 24 : 13,
      ),
      healing: 0,
      text: name + "，你连走旧路，被截在半途。",
    };
  }
  if (!correct && exposedOpening && coveredBeat(history) === move[0]) {
    const name =
      foe === "array" ? "石甲合缝" : foe === "beast" ? "侧身伏击" : "封住来路";
    return {
      name,
      trap: true,
      damage: 1,
      incoming: Math.max(24, incoming),
      healing: 0,
      text: name + "，旧招失准，落进埋伏。",
    };
  }
  if (
    !correct &&
    ((history.length === 1 &&
      (pair === move[0] || (exposedOpening && move === signature))) ||
      (!(foe === "array" && pair.includes("d")) &&
        history.split("").every((c, i) => c === history[i % 2]) &&
        pair[0] === move[0] &&
        pair[1] !== move[0]))
  ) {
    const warning =
      foe === "array"
        ? "阵眼逆转"
        : foe === "beast"
          ? "回身截扑"
          : foe === "tide"
            ? "回潮截路"
            : "封住回招";
    return {
      name: warning,
      trap: true,
      damage: 1,
      incoming: Math.max(13, incoming),
      healing: 0,
      text: warning + "，招势被截。",
    };
  }
  if (history.length < 2 || correct || new Set(pair + move[0]).size !== 3)
    return;
  if (main === "blade" && move === "strike") {
    return {
      name: "破围剑",
      trap: false,
      damage: damage + Math.ceil(damage / 2),
      incoming: incoming + 6,
      healing: 0,
      text: "破围剑抢入中门，未能击溃便会露出侧身。",
    };
  }
  if (main === "spring" && move === "guard" && hp > Math.max(1, incoming)) {
    return {
      name: "还生根",
      block: true,
      trap: false,
      damage,
      incoming: 0,
      healing: Math.min(Math.ceil(max / 5), Math.max(0, max - hp)),
      text: "还生根化去攻势，余劲沿根脉回流。",
    };
  }
  if (main === "breath" && move === "discern") {
    const force = Math.ceil(incoming * 0.8);
    return {
      name: "移星诀",
      trap: false,
      damage: damage + force,
      incoming: incoming - force,
      healing: 0,
      text: "移星诀牵动来势，八分力道原路送还。",
    };
  }
}
