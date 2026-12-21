import type { State } from "../world";
export const echoTiming = {
  first: { at: 1480, until: 1799, months: 36 },
  reply: { at: 2080, until: 2399, months: 48 },
} as const;
export interface EchoRecord {
  first: "teach" | "listen";
  month: number;
  reply?: "unite" | "temper";
}
export function validEchoRecord(s: State) {
  const line = s.daoLineage!,
    p = line.practice!,
    e = p.echo,
    j = s.nascentJourney;
  if (
    line.form !== "breath" ||
    !j.works?.complete ||
    j.growth.cultivation < echoTiming.first.at ||
    !e ||
    typeof e !== "object" ||
    Array.isArray(e) ||
    !Object.keys(e).every((k) => ["month", "first", "reply"].includes(k)) ||
    (e.first !== "teach" && e.first !== "listen") ||
    !Number.isSafeInteger(e.month) ||
    e.month <
      Math.max(line.temperedAt, line.formedAt, j.gate?.witnessAt ?? 0) +
        echoTiming.first.months ||
    e.month > s.month
  )
    return false;
  if (
    Object.hasOwn(e, "reply") &&
    ((e.reply !== "temper" && e.reply !== "unite") ||
      (e.reply === "temper" && !p.relic) ||
      e.month + echoTiming.reply.months > s.month ||
      j.fullWorks?.phase !== 3 ||
      j.growth.cultivation < echoTiming.reply.at)
  )
    return false;
  return true;
}
