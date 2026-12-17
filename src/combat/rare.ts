import type { ArtContext } from "./arts";
import type { Move } from "./types";

type Setup = Pick<ArtContext, "previous" | "swordPursuit" | "rare">;

// One bonded relic. Its reaction is part of an equipped art, never a separate cast.
export const rareRelics = {
  lamp: {
    name: "照骨灯",
    move: "guard" as const,
    art: "items/spirit-lantern",
    story: "手指才触到灯座，火光已经穿过掌骨，照出经脉里一缕不断的青气。",
    hint: "辨影后以功法或器物守势，存活时额外回气，至多八点基础气势。",
    ready: (c: Setup) => c.previous === "discern",
  },
  mirror: {
    name: "含霜古鉴",
    move: "discern" as const,
    art: "treasures/mirror",
    story: "镜里落着一场雪。翻到背面，方才刺向你的那一招还缓缓悬着。",
    hint: "守势后以功法或器物辨影，以寒芒反击，额外削去五点基础气势，并将余下承伤的三成转为反击。",
    ready: (c: Setup) => c.previous === "guard",
  },
  bell: {
    name: "裂金铃",
    move: "strike" as const,
    art: "treasures/bell",
    story: "铃心空空。你把它握进掌中，石壁却沿着方才那一道剑痕裂了开来。",
    hint: "守势或辨影后以招式抢攻，削势多两成，未击倒时多承受三点基础伤害。",
    ready: (c: Setup) =>
      ["guard", "discern"].includes(c.previous) && c.swordPursuit !== "bait",
  },
};
export type Rare = keyof typeof rareRelics;
export function resonance(c: Setup, move: Move) {
  return c.rare && rareRelics[c.rare].move === move && rareRelics[c.rare].ready(c) ? c.rare : undefined;
}
