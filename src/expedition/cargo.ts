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
export function roadsideCargo(q: State["expedition"]) {
  if (q.cleared === 1) return {
    speech: q.cargo === "scattered" ? "剩的药刚分作两包，药童都接住了。你也歇歇脚。" : q.cargo && q.cargo !== "tied" ? "满篓药已经交给药童了。你也歇歇脚。" : "车已经停稳了。你也歇歇脚。",
    observation: q.cargo === "scattered" ? "松开的篓绳垂在车板旁，板缝里落着几截药根。" : "药车停在山门边，车把上绕着解下的篓绳。",
  };
  if (q.effect === "loss") return {
    speech: "车轮我垫住了。你先喘口气，要再走时叫我。",
    observation: "车轮下垫着一块石头，篓绳重新系在车板上。",
  };
  if (q.accepted) return {
    speech: "我扶车辕，你照看车尾。等你招呼，我再起车。",
    observation: "药篓已经系牢，篓绳在车尾打了两道结，车轮还停在原处。",
  };
  return {
    speech: "我看他冲着人来的，谁知道他擦着车身就过去了。下一趟，你肯跟车走一程么？",
    observation: "车板上搁着一只竹篓，长长的篓绳从车辕绕到后轮旁。",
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

const openings = {
  strike: {
    tell: "他被逼到车轴边，正要翻身越过去。趁他悬空再攻，若没拦住，便要硬挨一记。",
    label: "追身截击", damage: 16, incoming: 2, note: "你抢进车轴一侧，截住他的去路。",
  },
  discern: {
    tell: "他又向郁青探手，目光却落在账页的朱印上。护住书脊可借力反推，也能抢攻。",
    label: "护页反推", damage: 3, incoming: -2, note: "你合掌压住账页，借他探手之力将他推回车外。",
  },
};
// The cargo and last exchange are both persisted. Do not infer a move from legacy prose.
export function escortOpening(q: State["expedition"]) {
  if (q.cleared !== 0 || q.duel?.turn !== 1 || q.cargo !== "scattered") return;
  if (q.effect === "strike") return { ...openings.strike, move: "strike" as const };
  if (q.effect === "discern") return { ...openings.discern, move: "guard" as const };
}
