import { realmPrice } from "../economy/realm";
import { formatStones } from "../economy/stones";
import { origins } from "../origin";
import { spiritReadiness } from "../spirit/profile";
import type { State } from "../world";

export const foundationFiring = { craft: 6, commission: 3 } as const;

// As in the chapter quotes, these fees use the current tier's units until settlement.
const services = {
  1: {
    brew: { months: 3, fee: 16, woodMonths: 1, wisdomSaving: 4, commissionMonths: 1, commissionFee: 40 },
    site: { months: 3, fee: 12, swordMonths: 1, rootSaving: 4, senseSaving: 2, sense: 18, rentMonths: 1, rentFee: 32 },
  },
  2: {
    brew: { months: 6, fee: 18, woodMonths: 2, wisdomSaving: 6, commissionMonths: 2, commissionFee: 48 },
    site: { months: 12, fee: 24, swordMonths: 4, rootSaving: 8, senseSaving: 4, sense: 30, rentMonths: 3, rentFee: 36 },
  },
} as const;
type Tier = keyof typeof services;

function saving(tier: Tier, fee: number) {
  return formatStones(realmPrice(fee, tier), "speech");
}

export function breakthroughBrew(s: State, tier: Tier, method: "self" | "commission") {
  const p = services[tier].brew;
  const faster = s.path === "wood" ? p.woodMonths : 0;
  const months = p.months - faster;
  if (method === "commission") return {
    months: p.commissionMonths,
    stones: p.commissionFee,
    benefit: `丹师合炉，比自炼快${months - p.commissionMonths}个月`,
  };
  const discount = s.wisdom >= 8 ? p.wisdomSaving : 0;
  const benefit = [
    faster && `${origins.wood.name}识草，少守炉${faster}个月`,
    discount && `悟性高，省炉火钱${saving(tier, discount)}`,
  ].filter(Boolean).join(" · ");
  return { months, stones: p.fee - discount, benefit };
}

export function breakthroughSite(s: State, tier: Tier, rent: boolean) {
  const p = services[tier].site;
  const faster = s.path === "sword" ? p.swordMonths : 0;
  const months = p.months - faster;
  if (rent) return {
    months: p.rentMonths,
    stones: p.rentFee,
    benefit: `现成灵地，比自行修复快${months - p.rentMonths}个月`,
  };
  const root = s.root >= 8 ? p.rootSaving : 0;
  const sense = s.aptitude === "perceptive" || spiritReadiness(s).effectiveSense >= p.sense ? p.senseSaving : 0;
  const benefit = [
    faster && `${origins.sword.name}听风，校阵快${faster}个月`,
    root && `根骨强健，自搬阵石省${saving(tier, root)}`,
    sense && `${s.aptitude === "perceptive" ? "灵台清明" : "神识辨阵"}，省${saving(tier, sense)}`,
  ].filter(Boolean).join(" · ");
  return { months, stones: p.fee - root - sense, benefit };
}
