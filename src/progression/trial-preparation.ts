import type { State } from "../world";
import { combatTools } from "../equipment/effects";
import { learned, lessons, rubbed } from "../insights/lessons";

// Check before spending travel money, medicine or a gate offering. Battles
// already in progress (including older saves) keep their original stakes.
export function stoneGate(s: State) {
  const b = s.qiJourney.volume!;
  if (!b.flags.hunter && b.shallows?.spring?.result !== "won")
    return "缺辨隙之法 · 去谋生接猎户悬赏，或解淬脉泉四闸";
  if (!combatTools(s).length) return "石掌震脉 · 去坊市铸剑、瓶或御使钟、索";
  return "";
}

export function tempered(s: State) {
  const j = s.journey;
  return (
    !!(j.equipped && j.relics[j.equipped] >= 2) ||
    s.treasures.equipped.some((k) => s.treasures.owned[k] >= 2) ||
    !!s.treasures.rare?.bonded
  );
}

export function carriedArt(s: State, realm: number) {
  const key = s.qiJourney.volume?.mantra;
  return key && learned(s, key) && lessons[key]!.realm >= realm
    ? lessons[key]
    : undefined;
}

export function practiced(s: State) {
  return !!s.journey.main && s.growth.training[s.journey.main] >= 2;
}

export function pulseSkill(s: State, flow: boolean) {
  if (!pulseArt(s) && !(flow && learned(s, "steady")))
    return "缺导脉之法 · 入雪岭取寒髓，或探药谷护参根";
  return practiced(s) || carriedArt(s, 1)
    ? ""
    : "行功不稳 · 研修本脉至二阶，或携筑基秘法";
}

export function pulseGate(s: State, flow = false) {
  if (!tempered(s)) return "灵器难承逆脉 · 去矿洞取髓重铸，或御使奇宝";
  return pulseSkill(s, flow);
}

function guardedRoot(s: State) {
  const f = s.second!.flags;
  return (
    f.keptRoot || (f.root && s.foundationJourney.won.includes("salamander"))
  );
}

// The same preparation controls the cue before entering and the exchange.
export function pulseCombo(s: State) {
  const { main, equipped, relics } = s.journey;
  if (!equipped || relics[equipped] < 2) return;
  const f = s.second!.flags;
  if (main === "blade" && f.chill && equipped === "sword")
    return {
      move: "strike",
      damage: 9,
      incoming: -3,
      name: "寒髓贯锋",
      hint: "换攻破招，寒髓随剑破脉",
    };
  if (main === "spring" && guardedRoot(s) && equipped === "vial")
    return {
      move: "guard",
      damage: 3,
      incoming: -9,
      name: "灵瓶养根",
      hint: "转守破招，瓶中参根护脉",
    };
  if (main === "breath" && (f.array || f.passWitness))
    return {
      move: "discern",
      damage: 6,
      incoming: -6,
      name: "回风引阵",
      hint: "转辨破招，借器引回风还击",
    };
}

export function pulseArt(s: State) {
  const f = s.second!.flags;
  if (f.study) return "折潮诀";
  if (s.secretPact.manual) return "照玄护脉";
  if (s.qiJourney.volume!.shallows?.pool?.result === "won") return "沉月六闸";
  if (f.passWitness || f.array) return "回风阵心";
  if (f.chill) return "寒髓剑意";
  if (guardedRoot(s)) return "参根续脉";
  return "";
}

// These are the spoils of optional contests, not mere visits. The player
// can carry one into the trial or seek a different legacy on the road.
export const soulForms = [
  "forgeLand",
  "valley",
  "stele",
  "recoverFire",
  "recoverVein",
  "recoverMap",
  "recoverBolt",
];

export function trialForms(s: State, soul: boolean) {
  const candidates = soul
    ? soulForms
    : ["wick", "bell", "blade", "lotus", "shell", "echoLamp"];
  return candidates.filter((id) => learned(s, id));
}

export function highVessel(s: State) {
  return !!(
    s.treasures.ascendant?.active ||
    s.estate?.forge?.active ||
    s.treasures.rare?.bonded ||
    combatTools(s).some(
      (k) => k === "tideBlade" || k === "spiritPearl" || k === "tideSeal",
    )
  );
}

export function upperGate(s: State, soul: boolean) {
  const h = s.high!,
    has = (key: string) => h.marks.includes(key);
  const relic = s.treasures.ascendant?.active;
  if (!highVessel(s))
    return {
      gear: true,
      forms: [],
      need: "须御法宝 · 行装御定神珠，或游历山河砚池降服砚灵",
    };
  if (!soul) {
    if (
      relic ||
      ["etched", "frostPage", "riverTaken", "riverShared", "innerJade"].some(
        has,
      ) ||
      ["twinRiver", "inkstone", "palace", "undercurrent"].some((k) =>
        rubbed(s, k),
      )
    )
      return;
    return {
      gear: false,
      forms: trialForms(s, soul),
      need: "缺破印之法 · 游历寻「霜花开在潮底」入霜根下取拓，或降服山河砚灵",
    };
  }
  if (
    relic === "sky" ||
    [
      "shadowTaken",
      "shadowShared",
      "scaleTaken",
      "scaleShared",
      "twinPlate",
    ].some(has) ||
    h.marks.some(
      (k) =>
        k.startsWith("sky-") ||
        (k.startsWith("lesson-") && k !== "lesson-ruler"),
    ) ||
    [
      "heavenScale",
      "shuttle",
      "starRuins",
      "starSea",
      "hangingStone",
      "skyWall",
      "thunderWell",
      "headwater",
      "lastStep",
    ].some((k) => rubbed(s, k))
  )
    return;
  return {
    gear: false,
    forms: trialForms(s, soul),
    need: "缺渡界之法 · 游历寻「剑图缺了一角」入悬阶剑室取拓，或追索门外残经",
  };
}
