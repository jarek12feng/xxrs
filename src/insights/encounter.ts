import { tripSite } from "../wayfaring/volume-atlas";
import type { State } from "../world";
import type { Move, CombatAdjustment } from "../combat";
import { learned, lessons, type Gift } from "./lessons";

// Only the identity of the opponent and the current site are public here.
// Never base a suggestion on the next roll or the currently concealed move.
const threats = {
  armor: ["破甲", "反刺", "截势"],
  illusion: ["照影", "分影", "追斩"],
  tide: ["卸潮", "卸力", "借劲"],
  attrition: ["护元", "护脉", "回气"],
  sacrifice: ["截劫", "留命", "舍身"],
} as const satisfies Record<string, readonly [string, Gift, Gift]>;
type Threat = keyof typeof threats;
const foes: Record<Threat, string[]> = {
  armor:
    "idol lord copper gate guard crab jadeGuard champion stone joinGuard soloGuard seals disk forgeLand".split(
      " ",
    ),
  illusion:
    "marten spider thief well trial mirror mark inverted split stranger shadow star ye cliff wind frontier".split(
      " ",
    ),
  tide: "snake heron moon shell pulse flow domain wake gateflow jade frost escape fourth".split(
    " ",
  ),
  attrition:
    "rescue caravan estate wood blood protect testSky pool dew marrow extend".split(
      " ",
    ),
  sacrifice:
    "fire seal snow ambush bell test storm1 storm2 storm3 sky etch spine twin threshold bone".split(
      " ",
    ),
};
const byFoe = new Map(
  Object.entries(foes).flatMap(([k, list]) =>
    list.map((id) => [id, k as Threat] as const),
  ),
);
export function threat(id: string, kind?: string) {
  return (
    byFoe.get(id) ??
    (kind === "beast" ? "armor" : kind === "array" ? "illusion" : "tide")
  );
}
export function weakness(id: Threat) {
  const [name, a, b] = threats[id];
  return { name, gifts: [a, b] as Gift[], hint: name + " · " + a + "或" + b };
}

// The local proof must have been earned. A place name alone never grants a form.
const early: Record<string, string[]> = {
  snake: ["spring", "roots"],
  duan: ["sluice", "cave"],
  race: ["river", "basket", "shrine"],
  idol: ["vault", "home"],
  lord: ["vault", "home"],
  heron: ["roots", "spring"],
  guard: ["shrine"],
  copper: ["shrine"],
  hunter: ["hill"],
};
const middle: Record<string, string[]> = {
  well: ["well", "ferry"],
  trial: ["well", "ring"],
  moon: ["moon", "probe", "mirror"],
  estate: ["herbHome", "roots"],
  snow: ["bladeHome", "rank"],
  frontier: ["windHome", "sluice"],
  fire: ["forge", "ore"],
  seal: ["wrist", "cliff"],
  escape: ["array", "nail"],
  gateflow: ["array", "probe"],
  pulse: ["garden", "heart"],
  flow: ["steady", "flow"],
  wood: ["garden"],
  final: ["wrist", "array"],
};
const late: Record<string, string[]> = {
  crab: ["shell"],
  shell: ["shell", "drift"],
  ambush: ["ford", "assembly"],
  bell: ["pearl", "letter"],
  seals: ["golden", "lotus"],
  test: ["seals"],
  storm1: ["seals", "lotus"],
  storm2: ["wick", "echoLamp"],
  storm3: ["seals", "golden"],
  domain: ["domain", "valley", "forgeLand", "stele"],
  fourth: ["ridge", "recoverMap"],
  split: ["stone", "starbook", "scale", "sky"],
  testSky: ["star", "twins"],
  protect: ["gate", "source", "riverLamp"],
  mark: ["step", "chime", "bone", "lightning"],
};
export function sources(s: State, foe: string) {
  const site = s.high?.trip?.place;
  if (site && site !== "paths") return [tripSite(site)];
  const table = s.realm === 0 ? early : s.realm === 1 ? middle : late;
  return Object.hasOwn(table, foe) ? table[foe]! : [];
}
// The corridor and the two foundation checks teach preparation. A correct
// single stance can still trigger the form, but cannot claim the two-step bonus.
export function requiresSequence(realm: number, foe: string) {
  return realm === 0
    ? foe === "idol" || foe === "lord"
    : realm === 1 && (foe === "trial" || foe === "pulse");
}

export function response(
  s: State,
  foe: string,
  kind: string | undefined,
  key: string,
) {
  const target = threat(foe, kind);
  const local = sources(s, foe).includes(key);
  return {
    local,
    target,
    counters: weakness(target).gifts.includes(lessons[key]!.gift),
  };
}

type Shift = Extract<CombatAdjustment, { phase: "exchange" }>;
type Clash = {
  turn: number;
  hp: number;
  maxHp?: number;
  enemy: number;
  maxEnemy?: number;
};
export function foundationEcho(
  s: State,
  d: Clash,
  previous: string,
  move: Move,
  correct: boolean,
): Shift | undefined {
  if (!correct || !s.realm) return;
  if (d.turn === 2 && previous !== move && learned(s, "founding"))
    return {
      phase: "exchange",
      damage: 0,
      incoming: -3,
      recovery: d.hp < (d.maxHp ?? d.hp) ? 3 : 0,
      note: "三息归元·换气护脉",
    };
  if (d.turn === 1 && previous !== move && learned(s, "golden"))
    return {
      phase: "exchange",
      damage: 4,
      incoming: -5,
      note: "无漏金身·封住反震",
    };
  if (d.turn === 3 && previous !== move && learned(s, "clearSky"))
    return {
      phase: "exchange",
      damage: 19,
      incoming: -8,
      note: "劫后开天·借雷还击",
    };
}
export const lasting: Record<string, string> = {
  founding: "第三合换招破敌，自会护脉回气。",
  golden: "第二合换招破敌，丹纹护体，反震伤敌。",
  clearSky: "第四合换招破敌，借雷卸劲还击。",
};

// The first return at each site can be answered with its own rubbing,
// before the matching vessel has agreed to be wielded.
export function resonance(
  effect: Shift,
  match: ReturnType<typeof response>,
  realm: number,
  d: Clash,
  clean: boolean,
  paired: boolean,
  armed: boolean,
) {
  const scale = [1, 1, 2, 3][realm] ?? 1;
  if (match.local && (d.turn < 3 || clean)) {
    effect.damage += (clean ? 18 : 8) * scale;
    effect.incoming -= (clean ? 13 : 7) * scale;
    effect.note += "·就地破法";
  }
  if (!match.counters || (!clean && d.turn > 2)) return;
  const boost = scale * (armed && paired ? 2 : 1);
  switch (match.target) {
    case "armor":
      effect.damage += 7 * boost;
      break;
    case "illusion":
      effect.damage += 4 * boost;
      effect.incoming -= 3 * boost;
      break;
    case "tide":
      effect.incoming -= 7 * boost;
      break;
    case "attrition":
      effect.incoming -= 3 * boost;
      effect.recovery = (effect.recovery ?? 0) + 4 * boost;
      break;
    case "sacrifice":
      effect.damage += (d.hp * 2 <= (d.maxHp ?? d.hp) ? 13 : 6) * boost;
      break;
  }
  effect.note += "·" + weakness(match.target).name;
}
