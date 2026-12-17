import { isChainArt, ascendants, combatArts, knownCombatArts, rareRelics, type CombatArt, type TurnExchange } from "../combat";
import { gameArtContext } from "../combat/game";
import type { State } from "../world";
import { gearNames, unarmed } from "./gear-power";

export interface GearImpact {
  names: string[];
  pact?: string;
  total: TurnExchange;
  high?: { name: string; delta: TurnExchange };
  bond?: { name: string; delta: TurnExchange };
}

function add(old: TurnExchange | undefined, actual: TurnExchange, control: TurnExchange): TurnExchange {
  const amount = (key: keyof TurnExchange) => (old?.[key] ?? 0) + actual[key] - control[key];
  return {
    damage: amount("damage"),
    incoming: amount("incoming"),
    healing: amount("healing"),
    herbs: amount("herbs"),
  };
}

// Each comparison starts at the committed turn's *original* HP, supplies, telegraph and seed.
// Remove all implements for the total. For the subset remove only the pact, retaining the art.
export function gearImpact(
  before: State,
  actual: TurnExchange,
  art: CombatArt | undefined,
  resolve: (state: State, basic: boolean) => TurnExchange | null | undefined,
  previous?: GearImpact,
): GearImpact | undefined {
  const names = previous?.names ?? gearNames(before);
  const id = before.treasures.rare?.bonded;
  if (!names.length && !id) return previous;
  const bare = unarmed(before);
  const basic =
    !!art && !isChainArt(art) &&
    !knownCombatArts(
      gameArtContext(bare, {
        previous: "",
        tell: combatArts[art].move,
        opponent: "human",
      }),
    ).includes(art);
  const control = resolve(bare, basic);
  if (!control) return previous;
  let bond = previous?.bond;
  if (id && art && rareRelics[id].move === combatArts[art].move) {
    const plain = resolve({ ...before, treasures: { ...before.treasures, rare: undefined } }, false);
    if (plain) {
      const delta = add(bond?.delta, actual, plain);
      bond = Object.values(delta).some(Boolean) ? { name: rareRelics[id].name, delta } : undefined;
    }
  }
  const active = before.treasures.ascendant?.active;
  let high = previous?.high;
  if (active) {
    const plain = resolve({ ...before, treasures: { ...before.treasures, ascendant: undefined } }, false);
    if (plain) high = { name: ascendants[active].name, delta: add(high?.delta, actual, plain) };
  }
  return { names, high, pact: id ? rareRelics[id].name : undefined, total: add(previous?.total, actual, control), bond };
}

export function impactText(d: TurnExchange) {
  const change = (label: string, n: number) => (n ? label + (n > 0 ? " +" : " −") + Math.abs(n) : "");
  return (
    [change("削势", d.damage), change("承伤", d.incoming), change("回气", d.healing), change("耗草", d.herbs)]
      .filter(Boolean)
      .join(" · ") || "无净变化"
  );
}
