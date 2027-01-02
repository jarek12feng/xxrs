import type { State } from "../world";
import type { Foe } from "./state";
import { readiness } from "../combat/game";
import { opponent } from "./encounters";

// Only v165–167 snapshots use the former vigor units.
const previousMax: Record<Foe, number> = {
  pei: 56,
  gong: 62,
  marten: 62,
  guard: 68,
  copper: 70,
  badger: 68,
  snake: 92,
  yan: 86,
  duan: 102,
  idol: 88,
  lord: 115,
  race: 106,
  spider: 106,
  thief: 95,
  rank: 95,
  banner: 80,
  hunter: 76,
  smith: 96,
  chi: 112,
  caravan: 124,
  rescue: 105,
  heron: 105,
};
export function upgradeVolumeBattle(s: State) {
  const v = s.qiJourney?.volume;
  if (!v || (v.scene !== "duel" && v.scene !== "hill")) return;
  const cap = readiness(s, 1).hp;
  v.hp = Math.max(1, Math.ceil((Math.min(v.hp, 100) * cap) / 100));
  if (v.scene === "duel") {
    const old =
      previousMax[v.foe] + (v.foe === "rank" && v.flags.iron ? 15 : 0);
    v.enemy = Math.ceil((Math.min(v.enemy, old) * opponent(v, s.qiJourney.gates).hp) / old);
  }
}
