import { secondBeat } from "./second-beat";
import type { State } from "../world";
import type { CombatArt, Move } from "../combat";
import { vaultBeat } from "./vault-bell";
import type { BattleBeat } from "./content";
import { frostOpening, struckWeir } from "./spring-weir";

const beats = {
  cutWater: {
    tell: "水帘被剑锋分开，蛇首悬在半空。横剑可截住这一扑，追剑却要迎上横扫的长尾。",
    responses: ["strike"],
  },
  drawRoots: {
    tell: "根须缠上手腕。掌心一收，岸边的藤网就能拦住扑来的青蟒。",
    responses: ["guard"],
  },
  trappedTail: {
    tell: "你卸开横扫，蛇尾砸进石缝。青蟒昂首吐息，颈下鳞甲张开，腹下只剩一道浅水。",
    responses: ["strike"],
    adjustments: {
      strike: { phase: "power", damage: 4, armor: 5, note: "借扫尾的回劲逼近鳞缝，伤害 +4、护甲 +5。" },
    },
  },
  bronzeSweep: {
    tell: "铜卫举臂横扫。臂缘刮起碎石，方才的枢点已被两片铜甲遮住。",
    responses: ["guard"],
    adjustments: {
      discern: { phase: "power", damage: -10, note: "铜甲已合，劲力打在甲面，伤害 −10。" },
      guard: { phase: "power", armor: 3, note: "顺着铜臂卸力，碎石从袖底滚过，护甲 +3。" },
    },
  },
  shallows: {
    tell: "你引着一线水光掠过浅滩。青蟒追出深水，颈下白鳞擦上石沿，长尾却已横扫过来。",
    responses: ["strike", "guard"],
    adjustments: {
      strike: { phase: "exchange", damage: 10, incoming: 4, note: "趁青蟒搁浅直取白鳞，伤害 +10，未击退时多承伤 4。" },
      guard: { phase: "power", armor: 7, note: "你顺着回水沉身，把蛇尾卸在浅滩上。" },
    },
  },
  exposed: {
    tell: "岩獾撞得翻身露腹，四爪朝天，背甲还压在石头上。",
    responses: ["strike"],
    adjustments: { strike: { phase: "power", damage: 4, note: "岩獾露腹，反击直中软处，伤害 +4。" } },
  },
  turnBack: {
    tell: "岩獾贴地折返，背甲仍紧。石后窜出两道红影，只有一道带起草屑。",
    responses: ["discern"],
  },
  flank: {
    tell: "青蟒的七寸就在眼前，粗尾也已扫到腰间。",
    responses: ["guard", "strike"],
    adjustments: {
      strike: { phase: "exchange", damage: 4, incoming: 7, note: "抢攻七寸，伤害 +4，未击退时多承伤 7。" },
    },
  },
  coil: {
    tell: "青蟒缠住脚踝，你刚一前倾，便被拖向深水。",
    responses: ["guard"],
    adjustments: { strike: { phase: "power", armor: -4, note: "缠足时强攻，收势不及，多承伤 4。" } },
  },
  shed: {
    tell: "你刚才击中的地方浮起一片白鳞。水上蛇首一动不动，脚边却有一串水泡逆流而来。",
    responses: ["discern"],
    adjustments: {
      discern: { phase: "power", note: "你循着水泡侧身，蟒牙咬碎了脚边的浮石。" },
      strike: { phase: "power", note: "劲气只擦过背鳞，蟒牙已从脚边探出。" },
    },
  },
} as const satisfies Record<string, BattleBeat>;

// Only the stance actually carried out of the water survives the crossing.
// The first exchange replaces it. No text or action history is consulted.
export function springOpening({ qiJourney: q, journey }: State) {
  const d = q.duel;
  if (q.gates || q.trial || !q.cultivation.middle || q.node !== 3 || d?.turn !== 0 || d.combatScale === undefined) return;
  if (d.effect === "guard") {
    if (journey.main === "spring") return "drawRoots";
    if (journey.main === "breath") return "holdBreath";
  }
  if (d.effect === "strike" && d.maxEnemy && d.enemy < d.maxEnemy && journey.main === "blade")
    return "cutWater";
}

export function springIntercept(s: State, move: Move, art?: CombatArt) {
  switch (springOpening(s)) {
    case "cutWater":
      if (move === "strike" && !art) return "剑脊抵住蛇吻，青蟒扑了个空。";
      break;
    case "drawRoots":
      if (move === "guard" && !art) return "你收掌牵根，藤网兜住蛇首，未再动用灵草。";
      break;
    case "holdBreath":
      if (move === "discern" && art === "qiWave") return "气刃循沙入水，截住了水底的暗袭。";
  }
}

// As with the guard carried by 听流蓄息, this is the actual move made in the water.
// A later discern in the duel must not recreate the opening.
export function ledToShallows(s: State) {
  const q = s.qiJourney;
  return !q.gates && !q.trial && q.cultivation.middle && q.node === 3 &&
    q.duel?.turn === 0 && q.duel.effect === "discern";
}

// The usual third beat exposes the throat. Striking on the preceding sweep
// makes the python dive instead. Guarding with medicine keeps the old opening.
export function trappedTail({ qiJourney: q }: State) {
  return !q.gates && !q.trial && q.node === 3 && q.route !== "medicine" &&
    q.duel?.turn === 2 && q.duel.effect === "guard";
}

export function pythonDives({ qiJourney: q }: State) {
  return !q.gates && !q.trial && q.node === 3 && q.duel?.turn === 2 && q.duel.effect === "strike";
}

// Only use the committed previous move. A missed opening must survive save/load.
export function springBeat(s: State, identity: string, pattern: readonly Move[]): BattleBeat | undefined {
  const q = s.qiJourney, d = q.duel;
  if (!q.gates && q.trial === "wander" && identity === "outer-bronze-guard" && d && d.turn % pattern.length === 1)
    return beats.bronzeSweep;
  const opening = springOpening(s);
  if (identity === "spring-python" && (opening === "cutWater" || opening === "drawRoots")) return beats[opening];
  if (identity === "spring-python" && trappedTail(s)) return beats.trappedTail;
  if (identity === "spring-python" && ledToShallows(s)) return beats.shallows;
  if (identity === "spring-python" && struckWeir(s)) return frostOpening;
  if (identity === "spring-python" && pythonDives(s)) return beats.shed;
  if (q.gates || q.trial || !d?.turn || d.effect === "none") return;
  if (q.node === 1 && identity === "redback-badger" && d.turn % pattern.length === 1)
    return d.effect === "guard" ? beats.exposed : beats.turnBack;
  // Later sweeps can follow the medicine feint instead of a reflection.
  if (q.node === 3 && identity === "spring-python" && d.turn === 1 && !medicineOpening(s, identity))
    return d.effect === "discern" ? beats.flank : beats.coil;
}

// The same visible opening drives enemy intent, preview and settlement.
export function medicineOpening(s: State, identity: string) {
  const q = s.qiJourney;
  return !q.trial && identity === "spring-python" && q.route === "medicine" && q.duel?.effect === "guard" && springOpening(s) !== "drawRoots";
}
export function qiTacticalCue(s: State, identity: string) {
  if (identity !== "spring-python" || s.qiJourney.trial) return "";
  const opening = springOpening(s);
  if (opening === "cutWater" || opening === "drawRoots") return beats[opening].tell;
  if (opening === "holdBreath") return "已听清水底来势，首合能细算气势。以归元气刃截断暗袭。";
  if (pythonDives(s)) return "蛇信没再吐出来。你一挪脚，水泡也拐了个弯。";
  if (struckWeir(s)) return "寒泉只涌这一回。霜花正从蛇颈剥落，水里的白痕也在散。";
  if (ledToShallows(s)) return "青蟒腹下的水刚没过碎石，已藏不住身形。它的长尾还在深潭里。";
  if (medicineOpening(s, identity))
    return "护身药气引得青蟒偏头，颈下鳞缝已露。蛇尾擦过石沿，力道轻了几分。";
  return s.qiJourney.route === "medicine"
    ? "行前护身药仍有余气：守住一合便能诱它偏头，下合露出鳞缝；无需另耗药引。"
    : "青蟒循水游动。可以追着鳞缝抢攻，也可辨清倒影，保留气势应对下一扑。";
}
export function qiBeat(s: State, identity: string, pattern: readonly Move[]) {
  return secondBeat(s, identity) ?? vaultBeat(s, identity) ?? springBeat(s, identity, pattern);
}
export function qiExpectedMove(s: State, identity: string, pattern: readonly Move[]) {
  return medicineOpening(s, identity) ? "strike"
    : qiBeat(s, identity, pattern)?.responses[0] ?? pattern[s.qiJourney.duel!.turn % pattern.length]!;
}
