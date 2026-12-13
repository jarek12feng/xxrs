import type { State } from "../world";
import { getMedicine } from "../medicines";
import { products } from "../workshop/catalog";
import { preparationOutcome } from "../workshop/preparation";
import type { WorkshopOrder } from "../workshop/rules";
import { temperInfo } from "../workshop/state";
import { rewardArt } from "../presentation/art";

export interface ItemYield {
  kind: "medicine" | "relic";
  art: string;
  tier?: number;
  label: string;
  title: string;
  amount: string;
  use: string;
}

export const prizeArt: Readonly<Record<string, string>> = {
  ...rewardArt, 护脉丹: "ward", 凝露芝心: "material-2",
};

function medicine(label: string, art: string, before: number, after: number, use: string, source: string): ItemYield {
  const unit = label === "回春散" ? "份" : "枚";
  return {
    kind: "medicine", art, label, title: source,
    amount: `${label} +${after - before} ${unit} · 现有 ${after} ${unit}`, use,
  };
}

/** Use the settled inventory only. A warm furnace and a failed batch both give zero pills. */
export function breakthroughYield(before: State, after: State): ItemYield | undefined {
  if (before.life !== after.life || after.status !== "alive") return;
  if (after.pills > before.pills)
    return medicine("筑基丹", "pills", before.pills, after.pills, getMedicine("foundation").hint, "丹药入囊");
  if (after.goldenCore.pills > before.goldenCore.pills)
    return medicine("凝丹丹药", "pills", before.goldenCore.pills, after.goldenCore.pills, getMedicine("goldenCore").hint, "丹药入囊");
  if (after.nascentSoul.pills > before.nascentSoul.pills)
    return medicine("化婴丹", "clarity", before.nascentSoul.pills, after.nascentSoul.pills,
      "正式叩问元婴时服用，每次消耗一枚。", "丹药入囊");
}

export function workshopYield(before: State, after: State, order: WorkshopOrder): ItemYield | undefined {
  if (before.life !== after.life || after.status !== "alive" || after.pending || order.method === "buy") return;
  const source = order.method === "commission" ? "委托" : "自行";
  const id = "relic" in order ? order.relic : order.product;
  if (id === "sword" || id === "vial") {
    // The first relic has a dedicated presentation, including its equip action.
    if (!before.journey.relics.sword && !before.journey.relics.vial) return;
    const past = before.journey.relics[id], tier = after.journey.relics[id];
    const status = after.journey.equipped === id ? "已出战。" : "装配为主器后生效。";
    const relic = { kind: "relic" as const, label: products[id].name, art: id, tier };
    if ("relic" in order) {
      const old = temperInfo(before.workshop, id), active = temperInfo(after.workshop, id);
      if (active === old || after.workshop.temper[id] !== order.temper) return;
      return { ...relic, title: source + "刻纹", amount: old.name + " → " + active.name, use: status + active.hint };
    }
    if (tier <= past) return;
    return {
      ...relic, title: source + (past ? "精炼" : "炼器"),
      amount: past ? `${past} 阶 → ${tier} 阶` : `${relic.label} · ${tier} 阶入袋`,
      use: status + (id === "sword" ? "交锋时增强伤敌招式，可使追风连剑。" : "交锋时减轻承伤，可耗灵草使灵瓶回流。"),
    };
  }
  if (id === "iron") return;
  const previous = preparationOutcome(before, order), current = preparationOutcome(after, order);
  if (typeof previous !== "number" || typeof current !== "number" || current <= previous) return;
  return medicine(products[id].name, id === "foundation" ? "pills" : id, previous, current, products[id].hint, source + "炼成");
}
