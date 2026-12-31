import type { State } from "../world";

export type Site = [id: string, label: string, art: string, x: number, y: number, alternatives?: string[]];

const relic = "/art/golden-artifact/";
const landscape = "/art/nascent-journey/";
const marrow = {
  estate: ["药心", "ginseng-heart"],
  snow: ["寒髓晶", "frost-marrow"],
  frontier: ["归元阵髓", "wind-jade"],
} as const;

// Presence only. The current page supplies every action, cost and deadline.
export function fieldTreasures(s: State): Site[] {
  const h = s.high;
  if (!h) {
    const v = s.second!;
    if (v.scene === "meet" || v.scene === "ring")
      return [["reclaimFire", "罗砺的赤葫", relic + "fire-gourd", 51, 54]];
    if (v.scene === v.route || v.scene === "ore") {
      const [name, art] = marrow[v.route];
      if (v.scene === "ore") {
        if (v.flags.passWitness || (v.route === "estate" && v.flags.lost)) return [];
        return [["take", name, relic + art, 51, 54, ["cold", "turnWind", "keep"]]];
      }
      // Broken remnants cannot still look like an intact treasure.
      if (!v.flags.lost)
        return [["claim", name, relic + art, 51, 55, ["relicScout", "scout"]]];
    }
    return [];
  }
  switch (h.scene) {
    case "auction":
    case "bid":
      return [[h.scene === "bid" ? "raise" : "bid", "引雷铜骨", relic + "thunder-bone", 51, 53]];
    case "prize":
      return [
        ["prizeArt", "凝神原卷", "/art/outer-sea/manual", 49, 53],
        ["tideScript", "潮眼莲芽", relic + "tide-shoot", 74, 53, ["prizeRoot"]],
      ];
    case "champion":
      return [["champion", "争潮眼", relic + "tide-shoot", 51, 53]];
    case "refill":
      if (h.marks.includes("plantGift"))
        return [["rootBrew", "药床留种", relic + "tide-shoot", 50, 56]];
      break;
    case "pearl":
      return [["inherit", "定神珠", relic + "spirit-pearl", 66, 52, ["still"]]];
    case "he":
      return [["recoverMarrow", "御珠探钟底", relic + "spirit-pearl", 51, 54]];
    case "lands":
      return [
        ["forgeLand", "铸天炉", landscape + "forge-terrace", 41, 51],
        ["valley", "无春药谷", landscape + "springless-valley", 62, 57],
        ["stele", "无字碑林", landscape + "star-steles", 83, 51],
      ];
    case "keys":
    case "forgeLand":
      return [["star", "界源晶", relic + "realm-crystal", h.scene === "keys" ? 67 : 51, 54, ["temperForCrystal"]]];
    case "late":
      if (s.journey.main === "blade" && h.marks.includes("iron"))
        return [["weaveGate", "以晶承震", relic + "realm-crystal", 68, 53]];
  }
  return [];
}
