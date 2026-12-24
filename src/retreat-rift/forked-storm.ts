import type { State } from "../world";
import type { Run } from "./encounter";

export function liveStorm(s: State) {
  return (
    s.realm === 3 &&
    s.version >= 140 &&
    (s.rift?.phase !== "active" || s.rift.rules === 5 || s.rift.rules === 6 || s.rift.rules === 7 || s.rift.rules === 8)
  );
}

// Both paths are visible. Their order and the strike point come from the
// existing encounter, so inspecting the field and retrying draw nothing.
const signs = {
  guard: "云墙下压",
  strike: "雷心裸露",
  discern: "重影分身",
};
const turns = { guard: "discern", discern: "strike", strike: "guard" } as const;
export function counterMove(previous: string) {
  return previous === "guard" || previous === "strike"
    ? turns[previous]
    : turns.discern;
}
export function forkedStorm(r: Run) {
  if (!r.forked || r.battle.turn % 2 === 0 || r.outcome !== "ongoing") return;
  const beat = r.battle.turn >> 1;
  const bits = r.enemy.shift >>> (4 + beat * 3);
  const first = counterMove(r.previous);
  const second = bits & 1 ? turns[first] : turns[turns[first]];
  const right = !!(bits & 2);
  return {
    move: right ? second : first,
    right,
    leftMove: first,
    leftSign: signs[first],
    rightSign: signs[second],
    trace: right ? "左边石粉未动，右边石缝迸火" : "左边石缝迸火，右边石粉未动",
  };
}

// Personal breath and the pupil's one-use loan are separate. A cast spends
// the player's own breath first, including a miss and a repeated cast.
export function waveCut(r: Run) {
  return r.heldBreath && r.imprint !== "qiWave" && !!forkedStorm(r) && !r.plan;
}
