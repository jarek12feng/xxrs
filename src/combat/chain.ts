import type { ArtContext } from "./arts";
import type { BattleState } from "./types";

// Only a live exchange supplies this window. No charges or clocks to persist.
export type ChainWindow = Required<Pick<BattleState, "hp" | "maxHp" | "turn">>;
export function chainWindow(
  { hp, maxHp, turn }: BattleState,
  fallback?: number,
): ChainWindow {
  return { hp, maxHp: maxHp ?? fallback ?? hp, turn };
}

export const chainArts = {
  drawEdge: { name: "引锋入鞘", move: "discern", medium: "spell" },
  bankEdge: { name: "藏锋守势", move: "guard", medium: "ward" },
  releaseEdge: { name: "截势断流", move: "strike", medium: "sword" },
  offerBlood: { name: "以伤换势", move: "strike", medium: "sword" },
  shedForce: { name: "卸去追劲", move: "guard", medium: "ward" },
  backlash: { name: "背水一斩", move: "strike", medium: "sword" },
} as const;
export type ChainArt = keyof typeof chainArts;
export const chainHints: Record<ChainArt, string> = {
  drawEdge: "起手收锋，少伤敌也少受创。下合可藏锋守势，或以伤换势。",
  bankEdge: "辨后藏锋，卸去大半来势，攻势减半。下合可截势断流。",
  releaseEdge: "守后反斩，能截重击，也能追破绽。遇虚影会露隙。",
  offerBlood: "弃守强攻，若敌未倒，反扑更重。先辨再攻可少受些伤。",
  shedForce: "攻后撤步，舍去大半攻势卸劲，虚招难卸。下合可截势断流。",
  backlash: "攻后气势余三成以内，孤注一掷。未能斩尽，极易被反杀。",
};

export function isChainArt(id: string): id is ChainArt {
  return typeof id === "string" && Object.hasOwn(chainArts, id);
}

export function chainChoices({
  chain,
  previous,
}: Pick<ArtContext, "chain" | "previous">): ChainArt[] {
  if (
    !chain ||
    !(chain.hp > 0 && chain.maxHp > 0) ||
    !Number.isSafeInteger(chain.turn) ||
    chain.turn < 0
  )
    return [];
  switch (previous) {
    case "discern":
      return ["bankEdge", "offerBlood"];
    case "guard":
      return ["releaseEdge"];
    case "strike":
      return chain.hp * 10 <= chain.maxHp * 3
        ? ["shedForce", "backlash"]
        : ["shedForce"];
    default:
      return !previous || previous === "none" ? ["drawEdge", "offerBlood"] : [];
  }
}

// Give the player the tell and the risk, never the result of reading it.
export function chainHint(c: ArtContext, art: ChainArt) {
  if (art === "shedForce" && c.opponent === "human")
    return "攻后撤步转守。对方若用虚招追步，退得越急，空门越大。";
  if (art === "shedForce" && c.opponent === "beast")
    return "攻后撤步转守。若能引它扑重，借错身之机还它一击。";
  if (
    art === "offerBlood" &&
    c.opponent === "array" &&
    c.previous === "discern"
  )
    return "循阵隙强攻。若阵势正合拢，强闯会招来更重的反震。";
  return chainHints[art];
}

export function chainHit(
  c: ArtContext,
  art: ChainArt,
  damage: number,
  incoming: number,
) {
  const exchange = (
    attack: number,
    risk: number,
    extra: number,
    text: string,
  ) => ({
    damage: Math.floor(damage * attack),
    incoming: Math.floor(Math.max(0, incoming) * risk) + extra,
    text,
  });
  switch (art) {
    case "drawEdge":
      return exchange(0.6, 0.65, 0, "收锋试出虚实，进可换伤，退可藏锋。");
    case "bankEdge":
      return exchange(0.5, 0.35, 0, "顺着看清的来路卸劲，锋芒已藏在守势里。");
    case "releaseEdge":
      if (c.tell === "discern")
        return exchange(0.85, 1, 5, "一斩只擦过残影，虚影从肘下欺入。");
      return c.tell === "guard"
        ? exchange(1.2, 0.5, 0, "借上合守势横斩，截去一半重压。")
        : exchange(1.3, 1, 0, "守中反斩，锋芒追进空隙。");
    case "offerBlood":
      if (
        c.previous === "discern" &&
        c.opponent === "array" &&
        c.tell === "guard"
      )
        return exchange(1.5, 1, 12, "剑锋楔进将合的阵隙，反震直透手腕。");
      return c.previous === "discern"
        ? exchange(1.4, 1, 4, "循着辨明的来路抢入，侧身让过要害。")
        : exchange(1.4, 1, 10, "中门大开，抢在来势之前斩出。");
    case "shedForce":
      if (c.opponent === "human" && c.tell === "discern")
        return exchange(0.35, 1, 3, "对方早等着你撤步，晃过虚招便贴身追来。");
      if (c.opponent === "beast" && c.tell === "guard")
        return exchange(0.65, 0.3, 0, "它扑得太急，错身时侧腹正撞上回锋。");
      return c.tell === "discern"
        ? exchange(0.35, 0.85, 0, "撤步却甩不脱虚影。")
        : exchange(0.35, 0.3, 0, "借前冲之力侧身撤步，转守待发。");
    case "backlash":
      return exchange(1.75, 1.5, 8, "一口余气尽数压上锋刃，再无回护。");
  }
}

export function chainLabel(options: readonly { id: string }[]) {
  const has = (id: string) => options.some((o) => o.id === id);
  if (has("backlash")) return "背水";
  if (has("releaseEdge")) return "守后";
  if (has("bankEdge")) return "辨后";
  return has("shedForce") ? "攻后" : "起手";
}
