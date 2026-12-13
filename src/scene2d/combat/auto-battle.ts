import { techniqueCombatProfile } from "../../techniques";
import type { State } from "../../core";

export function autoBattleContext(s: State, key: string, previous: string, heavy: boolean, herbs = s.herbs) {
  if (s.pending || s.status !== 'alive') return;
  const profile = techniqueCombatProfile(s);
  return { key, previous, heavy, herbs, main: profile.mainActive ? profile.main : null };
}
