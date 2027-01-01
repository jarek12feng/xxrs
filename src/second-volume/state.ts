import { letterStops, type LetterStop } from "./lu-letter";
import { validClaim, type Claim } from "./spring-claim";
import { peiHere, yanHere } from "./peers";
import type { State } from "../world";
import type { BattleState, Move } from "../combat";
import { validReadings, type Readings, validRival, openRival } from "../combat";
import { opponents, type Enemy } from "./opponents";

export const scenes = [
  "peak",
  "spring",
  "oath",
  "ferry",
  "well",
  "division",
  "inherit",
  "trial",
  "seal",
  "forge",
  "fire",
  "commission",
  "market",
  "roads",
  "estate",
  "snow",
  "frontier",
  "ore",
  "chart",
  "outer",
  "pact",
  "escape",
  "inn",
  "invite",
  "threshold",
  "cliff",
  "split",
  "letter",
  "heart",
  "moon",
  "pool",
  "gift",
  "meet",
  "ring",
  "award",
  "medicine",
  "garden",
  "stable",
  "flow",
  "core",
  "ceremony",
  "ascend",
  "crown",
  "river",
  "end",
  "cartRoad",
  "ravine",
  "herbBed",
  "fourth",
  "westGate",
  "stake",
  "tea",
  "father",
  "needle",
  "verdict",
  "oldForge",
  "shoreMap",
] as const;
export type Scene = (typeof scenes)[number];
export const people = {
  he: "贺崇",
  su: "苏婉宁",
  ye: "叶照",
  qin: "秦照晚",
  pei: "裴逐风",
  yan: "严策",
  liu: "柳知微",
  hall: "晴川药行",
};
export type Person = keyof typeof people;
const flags = [
  "measured",
  "closedDebt",
  "alone",
  "snatch",
  "pan",
  "partner",
  "guide",
  "spot",
  "flame",
  "furnace",
  "coal",
  "forged",
  "free",
  "spent",
  "chill",
  "wrist",
  "trace",
  "anchor",
  "plant",
  "scar",
  "late",
  "cave",
  "cut",
  "study",
  "herb",
  "lend",
  "saved",
  "repaid",
  "duel",
  "mirror",
  "root",
  "fast",
  "cured",
  "map",
  "answered",
  "reserve",
  "closed",
  "join",
  "sword",
  "array",
  "bought",
  "ore",
  "before",
  "batch",
  "hand",
  "asked",
  "lost",
  "discount",
  "wind",
  "alloy",
  "record",
  "cartSeen",
  "ravineSeen",
  "dryBed",
  "rootLore",
  "sharedRoot",
  "keptRoot",
  "brokeRoot",
  "yanClaim",
  "duanClosed",
  "metPei",
  "fourth",
  "sever",
  "heldStake",
  "caughtYe",
  "lostStake",
  "sharedTea",
  "sentChart",
  "visitLu",
  "visitWen",
  "sealOutside",
  "askedQin",
  "shoreVisit",
  "judged",
  "suSite",
  "suBrew",
  "tookMap",
  "returnBlade",
  "passWitness",
  "passLost",
  "trueCore",
  "leafProof", "bellProof", "litShrine", "wenCup", "wenMourn", "oldLetter", "readWrit", "diagnosis", "pullRope",
] as const;
export type Mark = (typeof flags)[number];
export type Duel = BattleState & Readings & {
  foe: Enemy;
  source: string;
  effect: Move | "";
  roll: number;
};
export const lodges = ["plain", "blade", "spring", "breath"] as const;
export const routes = ["estate", "snow", "frontier"] as const;
export type Route = (typeof routes)[number];
export interface Second {
  family?: LetterStop;
  claim?: Claim;
  useHerbs?: boolean;
  scene: Scene;
  duel: Duel | null;
  flags: Partial<Record<Mark, true>>;
  cash: Record<Person, number>;
  home: (typeof lodges)[number];
  route: Route;
  mirror: Person | "me" | "none";
  lot: "mirror" | "crystal" | "medicine";
  holder: Person | "none";
  bid: number;
  ceiling: number;
  due: number;
  opened: number;
  losses: number;
  work: number;
  round: number;
  place: number;
  chosen: number;
  wins: number;
  lost: Partial<Record<Enemy, number>>;
}
export function freshSecond(s: State): Second {
  const cash = s.qiJourney.volume!.economy.cash;
  return {
    scene: "peak",
    duel: null,
    flags: {},
    cash: {
      he: 480,
      su: 320,
      ye: 400,
      qin: 340,
      pei: cash.pei,
      yan: cash.yan,
      liu: 720,
      hall: 8000,
    },
    home: "plain",
    route: "estate",
    mirror: "none",
    lot: "mirror",
    holder: "none",
    bid: 0,
    ceiling: 0,
    due: 0,
    opened: s.month,
    losses: 0,
    work: 0,
    round: 0,
    place: 0,
    chosen: 0,
    wins: 0,
    lost: {},
  };
}
export function inSecond(s?: State | null) {
  return (
    !!s?.second &&
    s.status === "alive" &&
    s.second.scene !== "end" &&
    s.qiJourney.volume?.scene === "done"
  );
}
const num = (n: unknown, max = 1e8) =>
  Number.isSafeInteger(n) && Number(n) >= 0 && Number(n) <= max;
export function validSecond(s: State, version: number) {
  if (!Object.hasOwn(s, "second")) return true;
  const v = s.second;
  if (
    !v ||
    version < 169 ||
    (Object.hasOwn(v,"useHerbs") && (version<182 || typeof v.useHerbs!=="boolean")) ||
    !s.qiJourney?.volume ||
    s.realm < 1 ||
    !scenes.includes(v.scene) ||
    !lodges.includes(v.home) ||
    !routes.includes(v.route) ||
    !v.flags ||
    !v.cash ||
    !v.lost ||
    typeof v.flags !== "object" ||
    typeof v.lost !== "object" ||
    typeof v.cash !== "object" ||
    !["mirror", "crystal", "medicine"].includes(v.lot)
  )
    return false;
  if (
    !["he", "su", "none"].includes(v.holder) ||
    !["su", "ye", "none", "me"].includes(v.mirror)
  )
    return false;
  if (
    ![v.bid, v.ceiling, v.due, v.losses, v.work, v.wins].every((x) => num(x)) ||
    !num(v.opened, s.month) ||
    !num(v.place, 4) ||
    !num(v.round, 2) ||
    !num(v.chosen, 4)
  )
    return false;
  if (
    !validClaim(v, version) ||
    Object.keys(v).length !== Object.keys(freshSecond(s)).length + Number(Object.hasOwn(v,"claim")) + Number(Object.hasOwn(v,"family")) + (Object.hasOwn(v, 'useHerbs') ? 1 : 0) ||
    Array.isArray(v.lost) ||
    Array.isArray(v.flags) ||
    Object.keys(v.cash).length !== Object.keys(people).length ||
    Object.keys(people).some((k) => !num(v.cash[k as Person]))
  )
    return false;
  if (
    Object.entries(v.flags).some(
      ([k, x]) => !flags.includes(k as Mark) || x !== true,
    ) ||
    Object.entries(v.lost).some(
      ([k, x]) => !Object.hasOwn(opponents, k) || !num(x),
    )
  )
    return false;
  const f = v.flags,
    old = s.qiJourney.volume.flags;
  // v199 and older have no active detour. Preserve their actual map and letter progress.
  if (version < 200 && (Object.hasOwn(v,"family") || Object.keys(f).some(k=>flags.indexOf(k as Mark)>flags.indexOf("trueCore")))) return false;
  if (Object.hasOwn(v,"family")) {
    if (!v.family || !letterStops.includes(v.family) || v.duel || f.litShrine ||
        (s.high ? v.scene!=="end" || s.high.trip?.place!=="letter" || s.high.duel :
          v.scene!=="core" && v.scene!=="roads" && !(v.scene==="river" && f.answered)) ||
        (v.family==="address" && s.journey?.maps?.sea!==2) ||
        (v.family==="search" || v.family==="address") !== (s.journey?.maps?.sea < 3) ||
        (["echo","home"].includes(v.family) && !f.leafProof && !f.bellProof)) return false;
  }
  if (((f.leafProof || f.bellProof || f.litShrine) && s.journey?.maps?.sea!==3) ||
      (f.litShrine && !f.leafProof && !f.bellProof) ||
      (f.wenCup && f.wenMourn) || (f.pullRope && !f.diagnosis)) return false;
  const visits = ["father", "needle", "verdict", "oldForge", "shoreMap"];
  if (
    version < 170 &&
    (v.duel?.foe === "west" ||
      v.lost.west !== undefined ||
      scenes.indexOf(v.scene) > scenes.indexOf("end") ||
      Object.keys(f).some(
        (k) => flags.indexOf(k as Mark) > flags.indexOf("record"),
      ))
  )
    return false;
  if (
    (f.trueCore && (version<194 || s.realm<2)) ||
    ((f.passWitness || f.passLost || v.duel?.source === "turnWind") &&
      (version < 181 ||
        v.route !== "frontier" ||
        f.array ||
        (v.scene !== "ore" &&
          !s.foundationJourney.growth.routes.frontier.processed) ||
        !s.foundationJourney.won.includes("frontier") ||
        (f.passWitness && f.passLost))) ||
    (f.metPei &&
      (old.studyAway ||
        s.qiJourney.volume.economy.north !== "pei" ||
        (!f.fourth && !f.sever))) ||
    (f.sharedRoot && !s.qiJourney.volume.economy.swallow) ||
    (f.judged && !f.closedDebt) ||
    ((f.visitLu ||
      f.visitWen ||
      f.shoreVisit ||
      f.askedQin ||
      f.sealOutside ||
      f.judged) &&
      (!f.answered || s.realm < 2)) ||
    (v.scene === "tea" && f.sharedTea) ||
    (v.scene === "cartRoad" && f.cartSeen) ||
    (v.scene === "ravine" && f.ravineSeen) ||
    (f.sentChart && !f.sharedTea) ||
    (f.tookMap && !f.shoreVisit) ||
    (f.returnBlade && !f.visitLu) ||
    (f.sealOutside && f.askedQin) ||
    (f.caughtYe && !f.heldStake && !f.lostStake) ||
    (f.heldStake && !f.caughtYe) ||
    ((f.keptRoot || f.brokeRoot) &&
      (!f.sharedRoot || !f.yanClaim || (f.keptRoot && f.brokeRoot))) ||
    (f.fourth && (!f.metPei || f.sever)) ||
    (f.sever && !f.metPei) ||
    (f.heldStake && f.lostStake) ||
    (f.dryBed &&
      (old.weed ||
        old.cut ||
        old.accused ||
        old.lied ||
        s.qiJourney.volume.book !== "lu")) ||
    (f.sharedRoot && (!f.rootLore || old.yanDead)) ||
    (f.sealOutside && !f.hand) ||
    (f.askedQin && !f.hand) ||
    (visits.includes(v.scene) && !f.answered) ||
    (v.scene === "oldForge" && f.hand) ||
    (v.scene === "shoreMap" && f.shoreVisit) ||
    (v.scene === "needle" && f.visitWen) ||
    (v.scene === "father" && f.visitLu) ||
    (v.scene === "verdict" &&
      (f.judged || s.secretPact?.settled || !f.closedDebt)) ||
    (v.scene === "stake" &&
      (!["won", "seized", "retreated"].includes(s.secretPact?.outcome) ||
        f.lostStake ||
        f.heldStake)) ||
    (v.scene === "fourth" && (!peiHere(s) || f.metPei || v.route !== "snow")) ||
    (v.scene === "westGate" &&
      (!f.record ||
        s.foundationJourney.sides.snow.step === 3 ||
        v.route !== "snow")) ||
    (v.scene === "herbBed" &&
      (v.route !== "estate" ||
        f.rootLore ||
        f.lost ||
        !(old.root || s.qiJourney.volume.date || old.yanDead || yanHere(s))))
  )
    return false;
  if (s.realm >= 2 !== ["crown", "river", "end", ...visits].includes(v.scene))
    return false;
  if (v.scene === "end") return v.duel === null;
  if (v.scene === "ascend" ? !s.ascension : !!s.ascension) return false;
  if (
    v.scene === "ceremony" &&
    (!s.social.bonded || s.foundationJourney.bond !== "covenant")
  )
    return false;
  if (
    ["threshold", "cliff", "split", "letter", "heart"].includes(v.scene) &&
    !s.foundationJourney.cliff
  )
    return false;
  if (["pool", "gift"].includes(v.scene) && !s.foundationJourney.moon)
    return false;
  if (v.scene === "market") {
    if (
      (v.lot === "medicine" && v.holder === "none") ||
      v.bid < (v.lot === "medicine" ? 400 : 100) ||
      v.bid % 20 ||
      v.ceiling % 20 ||
      v.bid > v.ceiling
    )
      return false;
  } else if (v.ceiling || v.bid) return false;
  const d = v.duel;
  if (d === null) return true;
  if (
    !d ||
    !Object.hasOwn(opponents, d.foe) ||
    !num(d.turn, 11) ||
    !num(d.roll, 99) ||
    typeof d.source !== "string" ||
    !d.source ||
    d.source.length > 30 ||
    !["", "guard", "strike", "discern"].includes(d.effect) ||
    !d.turn !== (d.effect === "")
  )
    return false;
  const name = opponents[d.foe].name;
  return (
    d.combatScale === 10 &&
    d.enemyScale === 10 &&
    num(d.maxHp, 1e6) &&
    d.maxEnemy === opponents[d.foe].hp * 10 &&
    num(d.hp, d.maxHp) &&
    num(d.enemy, d.maxEnemy) &&
    !!d.hp &&
    !!d.enemy &&
    !!d.rival === !!openRival(version, name).rival &&
    validReadings(d, version) &&
    validRival(version, d, name, d.effect || undefined)
  );
}
