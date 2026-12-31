import type { State } from "../world";
import type { Shallows } from "./shallows";
import { gateLegacy, keeperLegacy } from "../high-realms/relic-weave";

const currents = {
  spring: ["倒泉锁尾", "惊蟒抢攻"],
  sluice: ["倒流卸刀", "碎石惊刀"],
  well: ["三镜挡潮", "暗涌倒灌"],
  pool: ["锁潮钉影", "惊虺抢攻"],
  shell: ["暗流掀甲", "碎瓶飞石"],
};

interface Sign {
  kind: keyof typeof currents | "backlash" | "keeper" | "split" | "protect" | "thunder" | "mark";
  name: string;
  turn: number;
  left?: number;
  thunder?: boolean;
}

function current(water: Shallows | undefined, site: keyof typeof currents, turn: number): Sign | undefined {
  const result = water?.[site]?.result;
  if (!result || result === "trying") return;
  const lost = result === "lost";
  const left = (lost || site === "sluice" ? 1 : 2) - turn;
  if (left > 0) return {
    kind: lost ? "backlash" : site,
    name: currents[site][Number(lost)],
    left,
    turn,
  };
}

// The current exchange, never the previous log line or the next hidden attack.
export function battleSign(s: State): Sign | undefined {
  const water = s.qiJourney.volume?.shallows;
  if (s.high) {
    const d = s.high.duel;
    if (!d) return;
    const { source, turn } = d;
    if (source === "crab") return current(water, "shell", turn);
    const keeper = keeperLegacy(s, turn);
    if (keeper) return { kind: "keeper", name: keeper.name, turn, left: turn === 2 ? 1 : 2 - turn };
    if (source !== "split" && source !== "protect" && source !== "mark") return;
    const has = (site: string) => s.high!.marks.includes("sky-" + site);
    const thunder = source !== "split" && has("thunderWell");
    const gift = gateLegacy(s, source, turn);
    if (gift) return {
      kind: source === "mark" && !has("starSea") ? "thunder" : source,
      name: gift.name, left: turn === 2 ? 1 : 2 - turn, turn, thunder: gift.thunder,
    };
    if (source === "split" && has("skyWall"))
      return { kind: source, name: "界骨卸震", turn };
    if (source === "protect") {
      if (has("headwater")) return { kind: source, name: "源水护脉", turn };
      if (thunder) return { kind: "thunder", name: "守势可卸雷", turn, thunder };
    }
    return;
  }
  if (s.second) {
    const d = s.second.duel;
    if (d?.foe === "well") return current(water, "well", d.turn);
    if (d?.foe === "moon") return current(water, "pool", d.turn);
    return;
  }
  const v = s.qiJourney.volume;
  if (v?.scene !== "duel") return;
  if (v.foe === "snake") return current(water, "spring", v.turn);
  if (v.foe === "duan") return current(water, "sluice", v.turn);
}
