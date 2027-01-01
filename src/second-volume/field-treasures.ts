import type { State } from "../world";
import { artifactIds } from "../equipment/control";
import { equipmentCatalog } from "../equipment/catalog";
import { canBestow } from "../high-realms/bequest";
import { tools, unawakenedSeal } from "../threshold/items";
import { appraiseWithMirror, holdsMirror } from "./mirror";

export type Site = [id: string, label: string, art: string, x: number, y: number, alternatives?: string[]];

const relic = "/art/golden-artifact/";
const mirror = "/art/treasures/mirror";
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
    if (v.scene === "market") {
      const bids = ["up80", "pass"];
      if (v.lot === "mirror") return [["up20", "照隙镜", mirror, 51, 51, bids]];
      if (v.lot === "medicine" && appraiseWithMirror(s))
        return [["up20", "镜中双蕊", mirror, 51, 51, bids]];
    }
    if (v.scene === "threshold" && holdsMirror(s))
      return [[v.flags.mirror ? "amendSeal" : "probe", "照隙镜", mirror, 51, 51]];
    if (v.scene === "inherit") return [
      ["blade", "剑意", "", 51, 53],
      ["spring", "生息", "", 67, 42],
      ["breath", "归元", "", 83, 53],
    ];
    if (v.scene === "pact")
      return [["yield", "照玄玉简", "/art/secret-pact/zhaoxuan-jade-slip", 39, 57,
        ["trade", "defend", "steal", "leave"]]];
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
    case "forgeRace":
      return [["enter", "离照潮碑", "/art/secret-realms/tide-stone", 54, 64]];
    case "seal":
      return [["seal", "镇潮印", "/art/" + unawakenedSeal, 53, 52], ["manual", "澄息篇", "manual-breath", 78, 52]];
    case "forge":
    case "imprint":
      if (s.outerSea.seal && !s.outerSea.attuned)
        return [["temper", "温养镇潮印", "/art/" + unawakenedSeal, 51, 51]];
      break;
    case "oldHall": {
      const gift = artifactIds.find(id => id === h.homeward?.relic);
      if (gift)
        return [["road-hallRead", "入藏 · " + equipmentCatalog[gift].name, "/art/" + tools[gift], 62, 51, ["road-hallDoor"]]];
      const offer = h.homeward?.offer;
      if (offer && canBestow(s, offer))
        return [["bestow", "传下" + equipmentCatalog[offer].name, "/art/" + tools[offer], 59, 51, ["keepRelic"]]];
      const available = artifactIds.filter(id => canBestow(s, id));
      return [
        ["passArt", "演法台", "manual-breath", 41, 51, ["finishBook"]],
        ...available.map((id, i): Site => [
          "offer-" + id, equipmentCatalog[id].name, "/art/" + tools[id], 56 + i * 15, 51,
        ]),
      ];
    }
    case "question":
      return [
        ["proof", "火中账页", "", 54, 54, ["copyInk"]],
        ["blade", "逆水刀意", "", 76, 48],
      ];
    case "stele":
      return [["raceMap", "碑阴原图", "route-map", 51, 52, ["readWithSu", "trace"]]];
    case "oldBlade":
      return [["handSword", "旧剑阵", "sword", 50, 50, ["leaveSword"]]];
    case "keys":
      if (h.power >= 1200)
        return [["star", "界源晶", relic + "realm-crystal", 67, 54, ["temperForCrystal"]]];
      return [["grow", "凝神入定", "", 50, 54, ["fast"]]];
    case "middle":
      return [["grow", "凝神入定", "", 69, 52, ["fast"]]];
    case "windLetter":
      return [["openLetter", "梨花旧帖", "family-letter", 52, 47]];
    case "crossing":
      return [["lendLamp", "北台回灯", "spirit-lantern", 51, 52]];
    case "beyond":
      return [["ascend", "天门第一阶", "", 87, 44, ["teach"]]];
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
    case "forgeLand":
      return [["star", "界源晶", relic + "realm-crystal", 51, 54, ["temperForCrystal"]]];
    case "late":
      if (s.journey.main === "blade" && h.marks.includes("iron"))
        return [["weaveGate", "以晶承震", relic + "realm-crystal", 68, 53]];
  }
  return [];
}
