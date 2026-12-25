// Bundle from the repository root. Use legal four-action prefixes and identical
// turn-five resources to isolate the effect of remembering earlier fights.
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
  createGame,
  dispatch,
  validState,
  type State,
} from "../../../src/core";
import { combatArts, type CombatArt, type Move } from "../../../src/combat";
import { flank } from "../../../src/combat/flank";
import { fieldRead } from "../../../src/field-signs/battle-read";
import { conclaveRound } from "../../../src/conclave/rules";

const ids = ["guard", "strike", "discern", ...Object.keys(combatArts)] as (
  Move | CombatArt
)[];
function action(id: Move | CombatArt) {
  const art = Object.hasOwn(combatArts, id) ? (id as CombatArt) : undefined;
  return {
    kind: "move" as const,
    move: art ? combatArts[art].move : (id as Move),
    art,
  };
}
function play(s: State, id: Move | CombatArt) {
  const d = s.conclave.duel!;
  const n = dispatch(s, {
    id: "prefix-" + d.turn,
    type: "conclave",
    action: action(id),
  });
  if (n === s || !n.conclave.duel) return;
  assert.ok(validState(n));
  return n;
}
function dominated(s: State, gap: Move) {
  const base = conclaveRound(s, gap)!;
  return ids.some((id) => {
    if (id === gap) return false;
    const { move, art } = action(id);
    const alt = conclaveRound(s, move, true, art);
    if (!alt || alt.outcome === "loss" || alt.herbs > base.herbs) return false;
    const hp = alt.battle.hp - base.battle.hp,
      hit = base.battle.enemy - alt.battle.enemy;
    return hp >= 0 && hit >= 0 && (hp > 0 || hit > 0 || alt.herbs < base.herbs);
  });
}
const totals = {
  starts: 0,
  windows: 0,
  lures: 0,
  old: 0,
  current: 0,
  lureOld: 0,
  lureCurrent: 0,
};
function observe(s: State) {
  const d = s.conclave.duel!;
  const field = d.kind === "contest" ? "duel" : "vault";
  const t = flank(d, field);
  if (!t) return;
  const prior = {
    ...s,
    conclave: { ...s.conclave, duel: { ...d, flanks: true as const } },
  };
  const old = Number(dominated(prior, t.gap));
  const current = Number(dominated(s, t.gap));
  totals.windows++;
  totals.old += old;
  totals.current += current;
  if (fieldRead(s, d, field)?.phase === "lure") {
    totals.lures++;
    totals.lureOld += old;
    totals.lureCurrent += current;
  }
}
function branch(s: State) {
  totals.starts++;
  for (const a of ids) {
    const x = play(s, a);
    if (!x) continue;
    for (const b of ids) {
      if (a === b) continue;
      const y = play(x, b);
      if (!y) continue;
      for (const c of ids) {
        if (c === a || c === b) continue;
        const z = play(y, c);
        if (!z) continue;
        const v = play(z, a);
        if (v) observe(v);
      }
    }
  }
}
for (const [m, name, path, seed, talent] of [
  ["blade", "沈行舟", "sword", 127, "perceptive"],
  ["spring", "林知远", "wood", 277, "sturdy"],
  ["breath", "江望舒", "wood", 541, "insightful"],
] as const) {
  let s = createGame(name, path, seed, talent, "male");
  const lines = readFileSync(
    "docs/verification/diversity-1224/" + m + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .map((row) => JSON.parse(row));
  // The historical sword route now finishes the duel before its last entry.
  if (m === "blade")
    for (const [i, ch] of [..."sgsss"].entries())
      lines[432 + i].intent.action.move = ch === "s" ? "strike" : "guard";
  for (const [i, { intent: c, id }] of lines.entries()) {
    if (
      c.type === "conclave" &&
      c.action.kind === "move" &&
      !s.conclave.duel &&
      ((m === "blade" && i === 446) || (m === "breath" && i === 408))
    )
      continue;
    if (
      s.conclave?.duel?.turn === 0 &&
      c.type === "conclave" &&
      c.action.kind === "move"
    )
      branch(s);
    const n = dispatch(s, { ...c, id });
    assert.ok(n !== s && validState(n), m + " " + i);
    s = n;
    if (s.conclave?.depth === 2) break;
  }
  assert.equal(s.conclave.depth, 2);
  console.log(m, JSON.stringify(totals));
}
