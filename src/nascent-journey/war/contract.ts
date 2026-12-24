import { formatStones } from "../../economy/stones";
import { monthlyWorkIncome } from "../../preparation-rates";
import type { State } from "../../world";
import { siteProof } from "./discoveries";
import { frontAt, spoils, type WarMove } from "./record";

// Each counterparty needs a different substitute for the resource they relinquish.
const projects = {
  valley: [16, "引地火另暖北麓三圃"],
  furnace: [12, "另开冰窑，封住炉裂"],
  steles: [12, "重立星台，续上断碑"],
  trialBank: [20, "为照霜门布设引雷阵"],
  gate: [24, "为两宗重筑界桩"],
} as const;

export function contract(s: State, move: WarMove) {
  const j = s.nascentJourney, w = j.war;
  const site = frontAt(j.location);
  let months = 0, reason = "";
  if (w && site && move === "tradeSite") {
    const [base, work] = projects[site];
    const proof = siteProof(j, site);
    const broker = w.side === "wander";
    months = base / (broker ? 2 : 1) / (proof ? 2 : 1);
    reason = work + "。" + (broker ? "客牌抵半。" : "") +
      (proof ? "以此地亲证代勘阵，余款减半。" : "若先取得此地亲证，阵资减半。");
  } else if (w && move === "shareSiege") {
    const helped = w.scout !== undefined;
    months = Math.max(0, 5 - spoils(w).length) * (helped ? 1 : 2);
    reason = "每处宝地可接一座阵脚。" + (helped ? "阿砚引青旗来援，阵资减半。" : "") +
      (!months ? "五阵相连，不必另购阵材。" : "");
  }
  const stones = months * monthlyWorkIncome({ realm: 3 });
  return { stones, text: reason + (stones ? "阵资 " + formatStones(stones) + "灵石。" : "") };
}
