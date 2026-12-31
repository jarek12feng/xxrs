import type { State } from "../world";
import type { Site } from "../wayfaring/volume-atlas";
import { chambers, learned, lessons, type Chamber } from "./lessons";

export const inner: Record<Chamber, string> = {
  twinRiver: "riverLamp",
  heavenScale: "scale",
  inkstone: "jade",
  starRuins: "plate",
  undercurrent: "marrow",
  palace: "frost",
  shuttle: "sky",
  starSea: "star",
  hangingStone: "stone",
  skyWall: "bone",
  thunderWell: "lightning",
  headwater: "source",
  lastStep: "step",
};
export function trailNotes(s: State, site: Site) {
  const key = site === "outer" ? "array" : site;
  const room = Object.hasOwn(chambers, key);
  const passed = room && !!s.high?.routes?.[key]?.path;
  const prize = room ? inner[key as Chamber] : undefined;
  const k = prize && passed ? prize : key;
  const a = lessons[k]!;
  if (!a || learned(s, k)) return [];
  const partner = lessons[a.pair]!;
  return [
    (room ? (passed ? "正门" : "旁室") : "可悟") +
      "「" +
      a.name +
      "」· " +
      a.gift +
      (learned(s, a.pair)
        ? "，可合参已有的「" + partner.name + "」。"
        : "，与" + partner.site + "所悟相合。") +
      (prize && !passed ? " 正门另传「" + lessons[prize]!.name + "」。" : ""),
  ];
}

// Let the player plan the next breakthrough before committing the pill or calling lightning.
export function visibleLead(s: State, k: string) {
  return lessons[k]!.realm <= s.realm ||
    k === ["founding", "golden", "clearSky"][s.realm];
}

// Old leads remain readable, including alternatives foreclosed by a choice.
// Never advertise a lost rubbing as a reason to make another journey.
export function missed(s: State, k: string) {
  if (learned(s, k)) return "";
  if (k === "founding" && s.realm >= 1) return "筑基已成，未留下完整的三息心诀。";
  if (k === "golden" && s.realm >= 2) return "金丹已成，未留下无漏丹纹。";
  if (k === "flight" && s.realm >= 1) {
    const v = s.qiJourney.volume;
    if (v?.scene === "flight" && v.flags.core) return "";
    return "初御剑时未能复原阵枢。";
  }
  const h = s.high,
    marks = h?.marks ?? [];
  const has = (m: string) => marks.includes(m);
  const room = Object.hasOwn(chambers, k);
  const path = h?.routes?.[k]?.path;
  const completed = room && learned(s, inner[k as Chamber]);
  if (room && path === "late")
    return completed ? "拓片已失，正门已过。" : "拓片已失，正门仍可另取传承。";
  if (completed) return "正门已过，未取旁室拓片。";
  if ((k === "scale" || k === "heavenScale") && has("scaleLost"))
    return "剑图已归阙行舟。";
  if ((k === "riverLamp" || k === "twinRiver") && has("riverLost"))
    return "归灯诀已归纪闻霜。";
  if ((k === "plate" || k === "twins" || k === "starRuins") && has("lostPlate"))
    return "双盘已坠。";
  if (k === "twins" && has("starPlate")) return "主盘已收，侧盘已失。";
  if (k === "frost" && has("frostWitness")) return "当时留了针痕，未留霜法。";
  if (k === "frostProof" && has("frostTrade"))
    return "当时留了霜页，未留针痕。";
  if (k === "forgeEcho" && (has("cooled") || has("cracked")))
    return "炉火已熄，修器只能消去反震。";
  if (k === "stranger" && has("shadowLost")) return "残经已经易主。";
  if (k === "clearSky" && s.nascentSoul.failures)
    return "初渡失手，仍可渡雷结婴。";
  if (k === "lotus" && has("lotusLost")) return "已错过首采。";
  if (k === "mirror" && s.second && s.second.mirror !== "none")
    return "照隙镜已由他人拍下。";
  if (
    ["bladeHome", "herbHome", "windHome"].includes(k) &&
    s.second?.home &&
    s.second.home !== "plain"
  )
    return "已在别处安家。";
  if (
    (k === "river" && learned(s, "basket")) ||
    (k === "basket" && learned(s, "river"))
  )
    return "渡口那一刻，你已做了选择。";
  if (["spring", "well", "sluice", "moon", "shell"].includes(k)) {
    const id =
      k === "moon" ? "pool" : (k as "spring" | "well" | "sluice" | "shell");
    if (s.qiJourney.volume?.shallows?.[id]?.result === "lost")
      return "当时未能解开水阵。";
  }
  if (
    s.realm > lessons[k]!.realm &&
    ![
      "inkstone",
      "jade",
      "marrow",
      "undercurrent",
      "echoBell",
      "echoMirror",
      "echoLamp",
      "banner",
      "drum",
      "swordCase",
      "blade",
    ].includes(k)
  )
    return "旧事已过，未得此式。";
  return "";
}
