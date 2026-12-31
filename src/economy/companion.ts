import type { Companion } from "../combat/companion-relic";
import type { State } from "../world";
import { account } from "./holdings";

export const forgeMonths = 6;

export function forgeBlock(s: State, id: Companion) {
  if ((s.high?.wins ?? 0) < 2) return "结丹后须有两场胜绩";
  if (s.estate?.forge?.owned.includes(id)) return "此器已入囊";
  return "";
}

export function receiveCompanion(s: State, id: Companion, bindIfFree: boolean) {
  const blocked = forgeBlock(s, id);
  if (blocked) throw Error(blocked);
  const forge = (account(s).forge ??= { owned: [], active: null, charge: 0 });
  forge.owned.push(id);
  if (bindIfFree && !forge.active && !s.treasures.rare?.bonded)
    forge.active = id;
}
