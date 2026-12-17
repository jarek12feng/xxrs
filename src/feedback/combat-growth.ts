import { activeCombatScale, combatArts, rareRelics, type Rare, knownCombatArts, moves, type Move, type TurnExchange, combatArtHerbs } from "../combat";
import { bondTrial } from "./gear-power";
import { gameArtContext, tacticalPreview } from "../combat/game";
import { canInterceptRetreat } from "../foundation-journey/sword-pursuit";
import { growthPower } from "../growth-feedback";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";

interface Row {
  label: string;
  before: number;
  after: number;
  good: boolean;
}
interface Trial {
  move: string;
  rows: Row[];
}
export interface CombatGrowth extends Trial {
  other?: Trial[];
  tactic?: string;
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

// An engraving can improve one response at the expense of another. Keep both
// exchanges, with the useful response first even when restoring the old pattern.
function engravingTrials(compare: (move: Move) => Row[]) {
  const trials = (["discern", "guard", "strike"] as const)
    .map(move => ({ move, rows: compare(move) }))
    .filter(trial => trial.rows.length);
  const best = trials.find(trial => trial.rows.some(row => row.good)) ?? trials[0];
  return best && {
    ...best,
    other: trials.filter(t => t !== best).map(t => ({ move: moves[t.move], rows: t.rows })),
  };
}

export function bondGrowth(s: State, id: Rare, removing = false): CombatGrowth {
  const trial = bondTrial(s, id);
  const name = rareRelics[id].name;
  const change = removing ? { gained: [], lost: [name] } : { gained: [name], lost: [] };
  if (!trial.plain) return { move: name, rows: [], ...change, tactic: trial.reason };
  const { move, plain, bonded } = trial;
  return { move, rows: removing ? changedRows(bonded, plain) : changedRows(plain, bonded), ...change };
}

export function combatGrowth(before: State, after: State): CombatGrowth | undefined {
  if (before.life !== after.life || after.status !== "alive" || before === after) return;
  if (after.realm > before.realm) return breakthroughSample(strikeSample(before), strikeSample(after));

  const a = before.journey, b = after.journey;
  const mainChanged = a.main !== b.main || trained(before,"main") !== trained(after,"main");
  const supportChanged = a.support !== b.support || trained(before,"support") !== trained(after,"support");
  const methodChanged = before.outerSea.method !== after.outerSea.method || before.conclave.method !== after.conclave.method;
  const from = before.treasures, to = after.treasures;
  const oldBond = from.rare?.bonded, bond = to.rare?.bonded;
  if (bond && oldBond !== bond) {
    const trial = bondGrowth(after, bond);
    if (oldBond) trial.lost.push(rareRelics[oldBond].name);
    return trial;
  }
  if (oldBond && !bond) return bondGrowth(after, oldBond, true);
  const temperChanged = b.equipped && before.workshop.temper[b.equipped] !== after.workshop.temper[b.equipped];
  const golden = before.itemGrowth.golden, upgraded = after.itemGrowth.golden;
  const equipmentChanged = from.ascendant?.active !== to.ascendant?.active || a.equipped !== b.equipped ||
    (b.equipped && (a.relics[b.equipped] !== b.relics[b.equipped] ||
      before.itemGrowth.reforged[b.equipped] !== after.itemGrowth.reforged[b.equipped] || temperChanged)) ||
    (golden.seal !== upgraded.seal && to.artifacts.includes("tideSeal")) ||
    (golden.pearl !== upgraded.pearl && to.artifacts.includes("spiritPearl")) ||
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
    : (mainChanged || methodChanged) && main === "breath" ? "discern"
    : b.equipped === "vial" && equipmentChanged ? "guard" : "strike";
  const unit = activeCombatScale(after);
  const oldPower = growthPower(before), newPower = growthPower(after);
  const attack = Math.ceil(Math.max(oldPower.armor, newPower.armor) / unit) + 16;
  const compare = (move: Move) => changedRows(
    practice(before, move, attack, after.herbs, oldPower), practice(after, move, attack, after.herbs, newPower),
  );
  const engraving = temperChanged ? engravingTrials(compare) : undefined;
  let move = engraving?.move ?? preferred;
  let rows = engraving?.rows ?? compare(move);
  for (const other of ["strike", "guard", "discern"] as const) {
    if (rows.length || other === preferred) continue;
    move = other;
    rows = compare(move);
  }
  if (!rows.length && !art) return;
  const tactic = after.realm === 1 && mainChanged && b.main === "blade" &&
    !canInterceptRetreat(before) && canInterceptRetreat(after)
    ? "周雁回、玄鳞螈真退时，追风连剑可截断反击。"
    : move === "guard" && !after.herbs && b.main === "spring" && techniqueCombatProfile(after).mainActive
      ? "无草，长春诀守势不能回气。" : undefined;
  return {
    move: moves[move], rows, tactic, other: engraving?.other,
    gained: gained.map(id => {
      const herbs = combatArtHerbs(id);
      const condition = herbs ? `耗草 ${herbs}` : id === "tideCut" ? "先守势或辨影" : id === "qiWave" ? "先守势" : "";
      return combatArts[id].name + (condition ? `（${condition}）` : "");
    }),
    lost: lost.map(id => combatArts[id].name),
  };
}
