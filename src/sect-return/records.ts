import type { State } from "../world";
import type { Fact } from "../proof-chronicle/content";
import type { ChronicleEntry } from "../proof-chronicle/state";
import { treasures } from "./reward";
import { lastWinter } from "./mentor";
export const hallKeys = [
  "goldWard",
  "soulWard",
  "wenIncense",
  "wenReunion",
  "saveWen",
  "loseWen",
  "judgeInk",
  "cutInk",
  "takeSeat",
  "leadHall",
  "sendGuard",
  "sendSword",
] as const;
export type HallKey = (typeof hallKeys)[number];
export function holds(s: State, fact: Fact) {
  return s.proofChronicle?.entries.some((e) => e.fact === fact) ?? false;
}
export const wardKey = (s: State) => (s.realm === 2 ? "goldWard" : "soulWard");
export function authority(s: State) {
  const seat = holds(s, "takeSeat"),
    head = holds(s, "leadHall");
  const defender = holds(s, "sendGuard"),
    raider = holds(s, "sendSword");
  return {
    seat,
    head,
    defender,
    raider,
    command: seat || s.nascentJourney.war?.side === "house",
    title:
      s.journey.branch === "none"
        ? "护山客卿"
        : s.realm === 3
          ? "镇山真君"
          : head
            ? s.journey.branch === "dan"
              ? "丹堂堂主"
              : "剑院院主"
            : "护山长老",
  };
}
export function validHall(s: State, entries: ChronicleEntry[]) {
  const prior = new Set<Fact>();
  let awarded = false;
  for (const { fact, month, realm } of entries) {
    if (Object.hasOwn(treasures, fact)) {
      if (
        awarded ||
        realm !== 3 ||
        (!prior.has("cutInk") && !prior.has("judgeInk"))
      )
        return false;
      if (
        (fact === "vaultPearl" || fact === "vaultSeal") &&
        (!s.outerSea?.attuned || !s.conclave?.attuned)
      )
        return false;
      awarded = true;
    }
    if (!hallKeys.some((k) => k === fact)) continue;
    if (s.version < 133 || s.social.gender !== "male" || realm < 2)
      return false;
    if (fact === "goldWard" || fact === "soulWard") {
      if (realm !== (fact === "goldWard" ? 2 : 3)) return false;
    } else {
      if (!prior.has(realm === 2 ? "goldWard" : "soulWard")) return false;
      switch (fact) {
        case "wenIncense":
          if (month < lastWinter && !prior.has("loseWen")) return false;
          break;
        case "wenReunion":
          if (realm !== 3 || month >= lastWinter || prior.has("loseWen"))
            return false;
          break;
        case "saveWen":
        case "loseWen":
          if (
            realm !== 2 ||
            month >= lastWinter ||
            prior.has("saveWen") ||
            prior.has("loseWen")
          )
            return false;
          break;
        case "cutInk":
        case "judgeInk":
          if (
            realm !== 3 ||
            !(s.nascentJourney?.growth?.cultivation >= 600) ||
            prior.has("cutInk") ||
            prior.has("judgeInk")
          )
            return false;
          break;
        case "leadHall":
          if (
            !prior.has("takeSeat") ||
            s.journey.branch === "none" ||
            realm !== 2 ||
            !s.conclave.stage
          )
            return false;
          break;
        case "sendGuard":
        case "sendSword":
          if (
            (!prior.has("takeSeat") &&
              s.nascentJourney.war?.side !== "house") ||
            prior.has("sendGuard") ||
            prior.has("sendSword") ||
            prior.has("cutInk") ||
            prior.has("judgeInk")
          )
            return false;
          break;
      }
    }
    prior.add(fact);
  }
  return true;
}
