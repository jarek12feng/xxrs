// Tactical exchanges use base combat units. Herb costs are inventory counts.
export const tacticalEffects = {
  spring: { healing: 7, damagePenalty: 2, herbs: 1 },
  blade: { damage: 8, incoming: 2 },
  breath: { damage: 2, arrayDamage: 7, protection: 2 },
  support: { guard: 2, lantern: 3 },
  ward: { clear: 4, still: 6 },
  array: { counter: 10, exposedDamage: 6, exposedProtection: 2 },
  correct: { damage: 6, protection: 5, mistakePenalty: 3 },
} as const;

// The six-turn trial board uses its own fixed-unit formula in every realm.
export const arenaSpring = { healing: 6, herbs: 1 } as const;
