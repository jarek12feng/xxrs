import type { CombatArt, Move } from "../combat";
import { equippedRelicRank } from "../equipment";
import type { State } from "../world";

export type EscortCargo = "tied" | "guarded" | "pursued" | "scattered" | "stopped";
export const cargoTell = "刀尖冲着郁青，靴底却贴着车辙一拧。那人的肩已经越过车轮，篓绳就在他手边。";
export const cargoDelivery = {
  guarded: "车把式摸到你挡刀时按下的那截篓绳，解开结，把满篓药递给等在山门的药童。",
  pursued: "车把式解开篓绳，把满篓药递给药童。“我手还没够着绳，你的剑就把刀挑开了。”",
  stopped: "车把式从完好的篓绳上解下结，把满篓药递给药童。那人倒下时，还差一步才够得着车。",
  scattered: "人和车都到了。车把式在车尾蹲下，把剩下的半篓药分成两小包，一包一包放进药童手里。",
};
export function deliveryScene(cargo: EscortCargo | undefined) {
  if (!cargo || cargo === "tied") return null;
  return {
    image: cargo === "scattered" ? "/art/escort/parcels.webp" : "/art/escort/handoff.webp",
    text: cargoDelivery[cargo],
  };
}
export const cargoBeat = {
  guarded: "你贴住车尾架刀。车把式趁这一息把药篓拖回车板。",
  pursued: "你踏进车辙，两道剑光一先一后。实剑挑开刀背，那人退离车尾，刀没沾身。",
  stopped: "劫药客还没够到篓绳便已倒下。",
  scattered: "郁青侧身避开刀尖，那人顺着车辙抢到车尾。他一把扯脱篓绳，半篓药洒进泥里。",
};
export function cargoResponse(s: State, move: Move, art: CombatArt | undefined, damage: number): Exclude<EscortCargo, "tied"> | undefined {
  const q = s.expedition;
  if (q.cargo !== "tied" || q.duel?.turn !== 0) return;
  if (art === "swordRush" && s.journey.equipped === "sword" && equippedRelicRank(s)) return "pursued";
  if (damage >= q.duel.enemy) return "stopped";
  return move === "guard" ? "guarded" : "scattered";
}
