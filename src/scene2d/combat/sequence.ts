import { refinedTool } from "../../sect-return/reward";
import { createPlayback } from "../../presentation/actor-action/playback";
import { ascendantTrigger, type Ascendant, type CombatArt } from "../../combat";
/** Presentation snapshots must come from successfully saved domain state. */
export interface CombatSnapshot {
  playerCast?: import("../../combat/technique-move").TechniqueCast;
  enemyCast?: import("../../combat/technique-move").TechniqueCast;
  rival?: import("../../combat/rivals").RivalCastData;
  id: string;
  turn: number;
  player: number;
  playerMax?: number;
  enemy: number;
  enemyMax?: number;
  enemyName: string;
  /** Confirmed by the encounter when there is more than one valid answer. */
  answered?: boolean;
  burst?: boolean;
  technique?: string;
  realmLead?: number;
  enemyImage?: string;
  /** Response to the incoming move, captured before the turn advances. */
  tell?: import("../../combat").Move;
  /** Current opponent has switched to a last-stand technique. */
  desperate?: boolean;
  /** Field actions have their own movement but still update the combat baseline. */
  fieldwork?: boolean;
  effect: string;
  activeRelic?: Ascendant;
  playedArt?: CombatArt;
  artMove?: CombatSnapshot["tell"];
}
export type CombatPhase = "approach" | "strike" | "impact" | "return";
export interface CombatBeat {
  phase: CombatPhase;
  /** Freeze the speed for this exchange, including when control changes mid-animation. */
  scale?: number;
  impactMs: number;
  phaseMs: number;
  previousPlayer: number;
  relic?: Ascendant;
  snapshot: CombatSnapshot;
  incomingCast?: CombatSnapshot["enemyCast"];
  incomingRival?: CombatSnapshot["rival"];
  incomingTell?: CombatSnapshot["tell"];
  incomingDesperate?: boolean;
  previousEffect: string;
  playerLost: number;
  enemyLost: number;
}

export function realmCastArt(realm = 0, art?: CombatArt) {
  if (realm >= 2 && (art === "tideCut" || art === "sealAnchor" || art === "pearlReflect" ||
      art === "qiWave" || art === "springBind" || art === "windSnare")) return art;
}

function phaseDurations(snapshot: Pick<CombatSnapshot, "player" | "enemy" | "technique">, wide = false, quick = false, relic?: Ascendant): readonly number[] {
  if (snapshot.player > 0 && snapshot.enemy > 0) {
    const tool = refinedTool(snapshot.technique);
    if (tool === "tideSeal") return [360, 620, 460, 240];
    if (tool === "spiritPearl") return [310, 520, 430, 230];
    if (wide) return [260, 280, 520, 260];
    if (relic) return [185, 295, 405, 195];
    if (quick) return [110, 180, 220, 130];
  }
  return [180, 240, 300, 220];
}

/** Keep a committed terminal snapshot visible for the same phases as the field. */
export function combatExchangeDuration(snapshot: Pick<CombatSnapshot, "player" | "enemy" | "technique">, realm: number, art?: CombatArt) {
  return phaseDurations(snapshot, !!realmCastArt(realm, art)).reduce((total, duration) => total + duration, 0);
}

export function combatExchange(
  before: CombatSnapshot | null,
  after: CombatSnapshot | null,
) {
  if (
    !before ||
    !after ||
    before.id !== after.id ||
    after.turn !== before.turn + 1
  )
    return null;
  const move = after.artMove ?? after.effect;
  const relic = after.activeRelic;
  return {
    relic: relic && (move === "strike" || move === "guard" || move === "discern") &&
      ascendantTrigger(relic, before.effect, move) ? relic : undefined,
    // Older scenes only provide current vigor. Retain a witnessed opening, never
    // guess the maximum from an intermediate save or carry it across a reset.
    snapshot: { ...after, playerMax: after.playerMax ?? before.playerMax ?? (before.turn === 0 ? before.player : undefined) },
    incomingCast: before.enemyCast ?? before.rival?.cast,
    incomingRival: before.rival,
    incomingTell: before.tell,
    incomingDesperate: before.desperate,
    previousEffect: before.effect,
    previousPlayer: before.player,
    playerLost: Math.max(0, before.player - after.player),
    enemyLost: Math.max(0, before.enemy - after.enemy),
  };
}
export function createCombatSequence<T>(options: {
  initial: CombatSnapshot | null;
  schedule: (ms: number, callback: () => void) => T;
  cancel: (timer: T) => void;
  reduced: () => boolean;
  wideCast?: () => boolean;
  quick?: () => boolean;
  rate?: () => number;
  show: (beat: CombatBeat | null) => void;
}) {
  let baseline = options.initial ? { ...options.initial } : null;
  let disposed = false;
  const player = createPlayback<CombatBeat, T>({
    schedule: options.schedule, cancel: options.cancel, reduced: options.reduced,
    show: options.show, end: () => options.show(null),
  });
  function stop() { player.stop(); }
  return {
    stop,
    sync(next: CombatSnapshot | null) {
      if (disposed) return;
      const changed = baseline?.id !== next?.id || baseline?.turn !== next?.turn ||
        baseline?.player !== next?.player || baseline?.enemy !== next?.enemy;
      // Selecting a move can change the pose before saving. Keep the last
      // committed setup and tell until this exchange has actually advanced.
      if (!changed) return;
      const exchange = combatExchange(baseline, next);
      baseline = exchange?.snapshot ?? (next ? { ...next } : null);
      if (!exchange || next?.fieldwork) { stop(); return; }
      const phases: readonly CombatPhase[] = ['approach', 'strike', 'impact', 'return'];
      const rate = options.rate?.() ?? 1;
      if (!rate) { stop(); return; }
      const durations = phaseDurations(exchange.snapshot, options.wideCast?.(), options.quick?.(), exchange.relic)
        .map(ms => ms / rate);
      player.play(phases.map((phase, index) => ({
        durationMs: durations[index]!, value: { ...exchange, phase, scale: 1 / rate, phaseMs: durations[index]!, impactMs: durations[2]! + durations[3]! },
      })));
    },
    dispose() { if (!disposed) { disposed = true; player.dispose(); } },
  };
}
