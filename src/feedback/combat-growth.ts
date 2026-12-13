import { activeCombatScale, combatArts, knownCombatArts, moves, type Move, type TurnExchange } from "../combat";
import { combatArtHerbs } from "../combat/arts";
import { gameArtContext, tacticalPreview } from "../combat/game";
import { growthPower } from "../growth-feedback";
import type { State } from "../world";

interface Row {
  label: string;
  before: number;
  after: number;
  good: boolean;
}
export interface CombatGrowth {
  move: string;
  rows: Row[];
  gained: string[];
  lost: string[];
}

// One correctly answered practice exchange. Both loadouts use the
// remaining supplies and the same attack. No chapter preparation or pressure.
function practice(s: State, move: Move, attack: number, herbs: number, power = growthPower(s)) {
  const unit = activeCombatScale(s);
  return tacticalPreview(herbs === s.herbs ? s : { ...s, herbs }, {
    move, power, effect: "",
    encounter: { hp: 10000, attack, pattern: [move] },
    battle: { hp: power.hp, enemy: 10000 * unit, turn: 0, combatScale: unit, enemyScale: unit },
  })!;
}

// Across realms only compare outgoing damage. A scaled enemy's retaliation
// would confound the comparison. The thunder scene keeps just this number.
export function strikeSample(s: State) {
  return practice(s, "strike", 0, s.herbs).damage;
}

export function breakthroughSample(before: number, after: number): CombatGrowth {
  return { move: moves.strike, rows: [{ label: "削势", before, after, good: after > before }], gained: [], lost: [] };
}

function arts(s: State) {
  return knownCombatArts(gameArtContext(s, { previous: "", opponent: "human", tell: "strike" }));
}

function changedRows(a: TurnExchange, b: TurnExchange) {
  const rows: Row[] = [];
  function add(label: string, key: keyof TurnExchange, lower = false) {
    const before = a[key], after = b[key];
    if (before !== after) rows.push({ label, before, after, good: lower ? after < before : after > before });
  }
  add("削势", "damage");
  add("承伤", "incoming", true);
  add("回气", "healing");
  add("耗草", "herbs", true);
  return rows;
}

function trained(s: State, slot: "main" | "support") {
  const id = s.journey[slot];
  return id ? s.growth.training[id] : 0;
}

export function combatGrowth(before: State, after: State): CombatGrowth | undefined {
  if (before.life !== after.life || after.status !== "alive" || before === after) return;
  if (after.realm > before.realm) return breakthroughSample(strikeSample(before), strikeSample(after));

  const a = before.journey, b = after.journey;
  const mainChanged = a.main !== b.main || trained(before,"main") !== trained(after,"main");
  const supportChanged = a.support !== b.support || trained(before,"support") !== trained(after,"support");
  const methodChanged = before.outerSea.method !== after.outerSea.method || before.conclave.method !== after.conclave.method;
  const from = before.treasures, to = after.treasures;
  const equipmentChanged = a.equipped !== b.equipped ||
    (b.equipped && (a.relics[b.equipped] !== b.relics[b.equipped] ||
      before.workshop.temper[b.equipped] !== after.workshop.temper[b.equipped])) ||
    from.equipped.length !== to.equipped.length || to.equipped.some(id => !from.equipped.includes(id) || from.owned[id] !== to.owned[id]) ||
    from.artifacts.length !== to.artifacts.length || to.artifacts.some(id => !from.artifacts.includes(id));
  if (!mainChanged && !supportChanged && !methodChanged && !equipmentChanged) return;

  const oldArts = arts(before), newArts = arts(after);
  const gained = newArts.filter(id => !oldArts.includes(id));
  const lost = oldArts.filter(id => !newArts.includes(id));
  const art = gained[0] ?? lost[0];
  const main = b.main ?? a.main;
  const preferred: Move = art ? combatArts[art].move
    : supportChanged && b.support === "lantern" ? "discern"
    : (mainChanged || methodChanged) && main === "spring" ? "guard"
    : (mainChanged || methodChanged) && main === "breath" ? "discern" : "strike";
  const unit = activeCombatScale(after);
  const oldPower = growthPower(before), newPower = growthPower(after);
  const attack = Math.ceil(Math.max(oldPower.armor, newPower.armor) / unit) + 16;
  const compare = (move: Move) => changedRows(
    practice(before, move, attack, after.herbs, oldPower), practice(after, move, attack, after.herbs, newPower),
  );
  let move = preferred;
  let rows = compare(move);
  for (const other of ["strike", "guard", "discern"] as const) {
    if (rows.length || other === preferred) continue;
    move = other;
    rows = compare(move);
  }
  if (!rows.length && !art) return;
  return {
    move: moves[move], rows,
    gained: gained.map(id => {
      const herbs = combatArtHerbs(id);
      const condition = herbs ? `耗草 ${herbs}` : id === "tideCut" ? "先守势或辨影" : id === "qiWave" ? "先守势" : "";
      return combatArts[id].name + (condition ? `（${condition}）` : "");
    }),
    lost: lost.map(id => combatArts[id].name),
  };
}
