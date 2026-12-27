import type { CombatArt, Move } from "../combat";
import { equippedRelicRank } from "../equipment";
import type { State } from "../world";
import { rivalIntent } from "../combat/rivals";
import { encounters } from "./content";

export type EscortCargo = "tied" | "guarded" | "pursued" | "scattered" | "stopped";
export const cargoTell = "刀尖冲着护账的人，靴底却贴着车辙一拧。那人的肩已经越过车轮，篓绳就在他手边。";
export const cargoDelivery = {
  guarded: "车把式摸到你挡刀时按下的那截篓绳，解开结，把满篓药递给等在山门的药童。",
  pursued: "车把式解开篓绳，把满篓药递给药童。“我手还没够着绳，你的剑就把刀挑开了。”",
  stopped: "车把式从完好的篓绳上解下结，把满篓药递给药童。那人倒下时，还差一步才够得着车。",
  scattered: "车把式把剩下的半篓药分成两小包，交到药童手里。",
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
    speech: "放心，石头垫着车轮呢。你缓口气，能走了再招呼我。",
    observation: "车轮下垫着一块石头，篓绳重新系在车板上。",
  };
  if (q.accepted) return {
    speech: "我把着辕，你替我盯紧车尾。站稳了喊一嗓子，我好起车！",
    observation: "药篓已经系牢，篓绳在车尾打了两道结，车轮还停在原处。",
  };
  return {
    speech: "我还当他要砍人，谁知一错身就奔车尾去了！下趟能不能劳你跟一程？",
    observation: "车板上搁着一只竹篓，长长的篓绳从车辕绕到后轮旁。",
  };
}
export const cargoBeat = {
  guarded: "你贴住车尾架刀。车把式趁这一息把药篓拖回车板。",
  pursued: "你踏进车辙，两道剑光一先一后。实剑挑开刀背，那人退离车尾，刀没沾身。",
  stopped: "劫药客还没够到篓绳便已倒下。",
  scattered: "护账的人侧身避开刀尖，劫药客顺着车辙抢到车尾。他一把扯脱篓绳，半篓药洒进泥里。",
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
    tell: "他又向车上探手，目光却落在账页的朱印上。护住书脊可借力反推，也能抢攻。",
    label: "护页反推", damage: 3, incoming: -2, note: "你合掌压住账页，借他探手之力将他推回车外。",
  },
};
// The cargo and last exchange are both persisted. Do not infer a move from legacy prose.
export function escortOpening(q: State["expedition"]) {
  if (q.cleared !== 0 || q.duel?.turn !== 1 || q.cargo !== "scattered") return;
  // An immediate pursuit catches the raider in midair and recovers the
  // point deflected by the opening guard. Legacy fights had no such guard.
  if (q.effect === "strike") return {
    ...openings.strike, move: "strike" as const,
    damage: openings.strike.damage + (q.duel.rival ? 1 : 0),
  };
  if (q.effect === "discern") return { ...openings.discern, move: "guard" as const };
}

// Leave the cart tutorial and its follow-up intact before the raider adapts.
export function escortTellMove(q: State["expedition"]): Move {
  const d=q.duel!, e=encounters[q.cleared]!;
  if (!q.cleared && d.turn>=2 && d.rival) {
    const plan=rivalIntent(d,e.foe,d.maxEnemy??e.hp);
    if(plan)return plan.skill.response;
  }
  return e.pattern[d.turn%e.pattern.length]!;
}

// Use the same opening and follow-up windows for combat and impact sounds.
// The saved stance is needed for the next turn even if this response missed.
export function escortResponsesAt(q: State["expedition"]): Move[] | undefined {
  if (q.cleared !== 0 || !q.duel) return;
  if (q.cargo === "tied" && !q.duel.turn) return ["guard", "discern"];
  if (escortOpening(q)?.move === "guard") return ["guard", "strike"];
  return [escortTellMove(q)];
}
