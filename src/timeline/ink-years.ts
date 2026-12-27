import type { State } from "../world";
import { lifeAt, lives, type Life } from "./cultivators";

// The investigation can catch up with the killers early. Otherwise the
// coroner has sealed the file by year 90. Never re-date a settled case.
export function inkYears(s: State) {
  const entries = s.proofChronicle?.entries;
  const blood = entries?.find(
    (e) => e.fact === "bloodEdge" || e.fact === "bloodInk" || e.fact === "bloodHand",
  );
  const vault = entries?.find(
    (e) => e.fact === "judgeInk" || e.fact === "cutInk" || e.fact === "inkGrave",
  );
  const when = blood?.month ?? s.month;
  const incident = Math.min(when, 90 * 12);
  return {
    blood,
    vault,
    verdict: entries?.find(e => e.fact === "inkMaster" || e.fact === "inkSpare")?.fact,
    incident,
    archived: when > incident,
    bladeEcho: when >= lives.xiao.end,
    sealEcho: (vault?.month ?? s.month) >= lives.qiao.end,
  };
}
export function verdictLife(life: Life, month: number, killed: boolean) {
  const at = lifeAt(life, month, killed ? { month, cause: "伏诛" } : undefined);
  return killed
    ? at
    : { ...at, label: "判牍所记 · " + at.label + " · 经脉已废，此后无确讯" };
}
