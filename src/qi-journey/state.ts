import { validTraces, type Trace } from "./traces";
import { freshQiCultivation, type QiCultivation } from '../qi-cultivation/state';
import { qiSites } from "./content";
import { validRival } from "../combat";
import { freshQiNarrative, validQiNarrative, type QiNarrative } from "./narrative-state";
import { freshQiPeople, validQiPeople, type QiPeople } from "./people";
import {
  freshPreparation,
  preparationIds,
  trialSabreName,
  type PreparationProgress,
  type PreparationRoute,
} from "./preparation";
export type QiRoute = "medicine" | "sword" | "array";
export interface QiJourney {
  volume?: import("../first-volume/state").Volume;
  springFind?: import("../turning-point/encounter").SpringChoice;
  vaultFind?: import("../turning-point/encounter").VaultChoice;
  sealUse?: import("../turning-point/borrow").SealUse;
  originRoad?: import("../origin-road/window").OriginRoad;
  shadows?: import("../field-signs/shadow-record").ShadowRecord;
  vaultTrail?: import("./vault-trail").VaultTrail;
  breathStone?: import("./breath-stone").BreathStone;
  highWater?: import("./high-water").HighWater;
  traces?: Trace[];
  /** Absent on pre-v67 encounters: finish that battle under its original rules. */
  valleyTrial?: { observed: number; lured: boolean } | null;
  cultivation: QiCultivation;
  narrative: QiNarrative;
  people: QiPeople;
  preparations: PreparationProgress[];
  /** Only a paid crossing can prepare the first trial on that road. */
  orbitSetups?: PreparationRoute[];
  trial: PreparationRoute | null;
  trialProgress: number;
  gates: number;
  node: number;
  route: QiRoute | null;
  essence: boolean;
  vigor: number;
  commissions: string[];
  duel: import("../combat").BattleState & { effect: string; choice?: import("../turning-point/encounter").QiChoice; stoneEntry?: true; readStep?: true } | null;
  last: string;
}
export const freshQiJourney = (): QiJourney => ({
  cultivation: freshQiCultivation(),
  narrative: freshQiNarrative(),
  people: freshQiPeople(),
  preparations: [freshPreparation(), freshPreparation()],
  trial: null,
  trialProgress: 0,
  gates: 0,
  node: 0,
  route: null,
  essence: false,
  vigor: 0,
  commissions: [],
  duel: null,
  last: "",
});
export { qiCap } from "../progression/caps";
export function validQiJourney(
  s: {
    realm: number;
    status: string;
    qiJourney: QiJourney;
    pending: unknown;
    social: { scene: unknown; arena: { duel: unknown } };
    expedition: { duel: unknown };
    foundationJourney: { duel: unknown };
  },
  legacy = false,
  narrativeRequired = false,
  version: number = 157,
) {
  const q = s.qiJourney;
  if (narrativeRequired || q?.narrative !== undefined) {
    if (!validQiNarrative(q?.narrative)) return false;
    const {duel,pursuit}=q.narrative;
    if (duel && !validRival(version,duel,pursuit==="fighting"?"段厉":"",duel.effect)) return false;
    const recovered = q.narrative.pursuit === "reclaimed" || q.narrative.pursuit === "returned";
    if (version < 157 && (recovered || q.narrative.motive === "peak")) return false;
    if (recovered && (s.realm < 1 || q.gates !== 2 || q.narrative.location !== "home")) return false;
    if(q.narrative.phase!=="unknown" && q.gates<1) return false;
    if (q.narrative.location !== "home" && (s.realm !== 0 || s.status !== "alive" || s.pending || s.social.scene || s.social.arena.duel || s.expedition.duel || s.foundationJourney.duel || q.node || q.duel)) return false;
  }
  if (
    !q ||
    (Object.hasOwn(q, "traces") && !validTraces(q.traces)) ||
    !Number.isSafeInteger(q.vigor) ||
    q.vigor < 0 ||
    q.vigor > 200 ||
    !Number.isInteger(q.gates) ||
    q.gates < 0 ||
    q.gates > 2 ||
    !Number.isInteger(q.node) ||
    q.node < 0 ||
    q.node > 3 ||
    ![null, "medicine", "sword", "array"].includes(q.route) ||
    typeof q.essence !== "boolean" ||
    typeof q.last !== "string" ||
    q.last.length > 3000 ||
    !Array.isArray(q.commissions) ||
    q.commissions.some((x) => !["herbs", "healing", "survey"].includes(x)) ||
    new Set(q.commissions).size !== q.commissions.length
  )
    return false;
  if (
    !legacy &&
    (!validQiPeople(q.people) ||
      !Array.isArray(q.preparations) ||
      q.preparations.length !== 2 ||
      q.preparations.some(
        (p) =>
          !p ||
          preparationIds.some(
            (k) => !Number.isInteger(p[k]) || p[k] < 0 || p[k] > 3,
          ),
      ) ||
      (Object.hasOwn(q, "orbitSetups") && (
        !Array.isArray(q.orbitSetups) || !q.orbitSetups.length ||
        new Set(q.orbitSetups).size !== q.orbitSetups.length ||
        q.orbitSetups.some(key => !preparationIds.includes(key) || q.preparations[0]![key] !== 2)
      )) ||
      !(q.trial === null || preparationIds.includes(q.trial)) ||
      (q.trial !== null &&
        (q.node !== 1 ||
          !q.duel ||
          q.gates >= 2 ||
          q.preparations[q.gates]![q.trial] !== 2)))
  )
    return false;
  if (
    (q.node || q.duel) &&
    (s.realm !== 0 ||
      s.status !== "alive" ||
      s.pending ||
      s.social.scene ||
      s.social.arena.duel ||
      s.expedition.duel ||
      s.foundationJourney.duel ||
      q.gates >= 2 ||
      q.essence)
  )
    return false;
  if (q.essence && (q.node !== 0 || q.gates >= 2)) return false;
  if (q.node && !q.route) return false;
  if (q.valleyTrial != null && (
    q.trial !== "medicine" || q.gates !== 1 || !q.duel ||
    !Number.isInteger(q.valleyTrial.observed) || q.valleyTrial.observed < 0 || q.valleyTrial.observed > 2 ||
    typeof q.valleyTrial.lured !== "boolean" || (q.valleyTrial.lured && q.valleyTrial.observed < 1)
  )) return false;
  if (q.duel === null) return q.node !== 1 && q.node !== 3;
  const d = q.duel;
  if (!d || typeof d !== "object") return false;
  const name=q.trial==="wander"?"兕面铜卫":q.trial==="medicine"?(q.gates?"护泉青鳞蟒":"逐香灵貂"):
    q.trial === "sect" ? trialSabreName(q.gates) : qiSites[q.gates]?.enemies[q.node===3?1:0]?.name??"";
  if(!validRival(version,d,name,d.effect,!!q.valleyTrial))return false;
  return (
    [1, 3].includes(q.node) &&
    Number.isSafeInteger(d.hp) &&
    d.hp > 0 &&
    d.hp <= 200 &&
    Number.isSafeInteger(d.enemy) &&
    d.enemy > 0 &&
    d.enemy <= 250 &&
    Number.isInteger(d.turn) &&
    d.turn >= 0 &&
    d.turn < 16 &&
    ["none", "guard", "strike", "discern"].includes(d.effect)
  );
}
