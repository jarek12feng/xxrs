import { wield } from "../insights/combat";
import type { State } from "../world";
import type { CombatAdjustment } from "../combat/types";
import { combatTools } from "../equipment/effects";
import { learned, rubbed } from "../insights/lessons";
import {
  highVessel,
  pulseSkill,
  practiced,
  carriedArt,
  tempered,
  soulForms,
  upperGate,
} from "./trial-preparation";

const skyForms = [
  "hangingStone",
  "starSea",
  "skyWall",
  "headwater",
  "thunderWell",
  "lastStep",
  "stone",
  "star",
  "bone",
  "source",
  "lightning",
  "step",
  "plate",
  "twins",
  "scale",
  "sky",
  "rootFruit",
  "recoverGate",
  "thunderScale",
  "thunder",
  "starbook",
  "heavenScale",
  "starRuins",
  "shuttle",
  "stranger",
  "chime",
  "lamp",
  "shed",
  "shadowPeak",
  "pear",
  "gate",
  ...soulForms,
];

export function skyArts(s: State) {
  return skyForms.filter((k) => learned(s, k));
}

// An existing artifact can be tempered by the inscription matching it.
// An expired or merely visited chamber cannot confer an inscription.
export function skyVessel(s: State) {
  if (!highVessel(s)) return;
  const relic = s.treasures.ascendant?.active;
  if (relic) return relic === "sky" ? "太虚梭" : "山河砚";
  if (s.estate?.forge?.active) return "本命契器";
  const has = (m: string) => s.high!.marks.includes(m);
  if (has("twinPlate")) return "回星双盘";
  if (has("sky-skyWall")) return "界骨";
  if (has("sky-thunderWell")) return "雷脊";
  if (has("sky-starSea")) return "倒星";
  if (has("sky-headwater")) return "源水";
  if (has("sky-lastStep")) return "归乡锚";
  const tools = combatTools(s);
  if (
    tools.includes("spiritPearl") &&
    ["hangingStone", "starSea", "skyWall"].some((k) => rubbed(s, k))
  )
    return "定神珠";
  // The moss inscription can bind a second inheritance to an older
  // weapon: furnace fire to the blade, or frost from the palace to the seal.
  const moss = rubbed(s, "hangingStone");
  if (
    tools.includes("tideBlade") &&
    ((moss && has("flame")) ||
      ["heavenScale", "starRuins"].some((k) => rubbed(s, k)))
  )
    return "潮纹剑";
  if (
    tools.includes("tideSeal") &&
    ((moss && has("frostPage")) || rubbed(s, "headwater"))
  )
    return "镇潮印";
}

function hasSkyArt(s: State) {
  const k = s.qiJourney.volume!.mantra;
  return !!k && skyForms.includes(k) && learned(s, k);
}

export const skyNeed = "定神珠可合碑下苔篆，或去界外双峰取界骨";
export function skyShortage(s: State) {
  if (!highVessel(s)) return "未御法宝";
  if (!skyVessel(s)) return "法宝未承界力";
  if (!hasSkyArt(s)) return "未携元婴秘法";
  return "";
}

type Ward = Extract<CombatAdjustment, { phase: "exchange" }>;
function resist(gear: boolean, art: boolean, recoil: number): Ward | undefined {
  if (gear && art) return;
  return {
    phase: "exchange",
    damage: 0,
    penetration: !gear && !art ? 0.12 : !gear ? 0.22 : 0.32,
    incoming: !gear && !art ? recoil * 2 : recoil,
    note:
      !gear && !art
        ? "器弱法浅·阵力倒灌"
        : !gear
          ? "器力不支·阵势未破"
          : "缺破阵秘法·余劲倒灌",
  };
}

export function sacrificed(s: State) {
  return (
    !!s.high?.spentTool &&
    s.high.marks.includes("forceStorm") &&
    !s.high.marks.includes("toolFixed")
  );
}

// A matching inscription still needs a correctly aimed counter.
export function trialBuild(s: State, key: string) {
  const resistance = trialResistance(s, key);
  const art = carriedArt(s, s.realm);
  const resonance =
    !resistance &&
    [
      "seals",
      "test",
      "domain",
      "fourth",
      "testSky",
      "split",
      "protect",
      "mark",
    ].includes(key) &&
    art &&
    wield(s, art.tool)
      ? art.name
      : "";
  return { resistance, resonance };
}

// Evaluated once per combat page, for every move including a correctly
// targeted counter. The common combat engine resolves it before a kill.
export function trialResistance(s: State, key: string): Ward | undefined {
  const trained = practiced(s);
  if (s.realm === 1) {
    if (key !== "pulse" && key !== "flow") return;
    return resist(tempered(s), !pulseSkill(s, key === "flow"), 12);
  }
  if (!s.high) return;
  if (key === "seals" || key === "testSky") {
    const soul = key === "testSky";
    const gate = upperGate(s, soul);
    const prepared =
      !gate ||
      gate.gear ||
      gate.forms.includes(s.qiJourney.volume!.mantra ?? "");
    return resist(
      highVessel(s),
      prepared && !!(trained || carriedArt(s, s.realm)),
      soul ? 28 : 18,
    );
  }
  if (["split", "protect", "mark"].includes(key))
    return resist(!!skyVessel(s), hasSkyArt(s), 32);
  if (key === "domain" || key === "fourth") {
    // A practiced school can adapt a carried golden form using a technique
    // won in the three lands. Carrying a nascent form works independently.
    const art =
      carriedArt(s, 3) ||
      (trained && carriedArt(s, 2) && skyForms.some((k) => learned(s, k)));
    return resist(highVessel(s), !!art, 26);
  }
  if (["test", "storm1", "storm2", "storm3"].includes(key)) {
    const burning = key !== "test" && sacrificed(s);
    const art =
      carriedArt(s, 2) || (trained && (burning || !upperGate(s, false)));
    // A thunder wave has a short health bar. A failed channel must
    // also overcome the healing and counters gained from reading it.
    return resist(highVessel(s) || burning, !!art, key === "test" ? 18 : 48);
  }
}
