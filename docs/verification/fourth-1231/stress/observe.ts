import {
  dispatch as command,
  validState,
  type State,
} from "../../../../src/core";
export {
  createPlayerGame,
  validState,
  migrateSave,
} from "../../../../src/core";

const fresh = () => ({
  steps: 0,
  months: [0],
  fights: 0,
  turns: 0,
  losses: [0, 0, 0, 0],
  streak: 0,
  maxStreak: 0,
  failures: [] as string[],
  stonesUsed: 0,
  herbsUsed: 0,
  balance: Infinity,
  last: undefined as State | undefined,
});
export let track = fresh();
export function reset() {
  track = fresh();
}
function losses(s: State) {
  return (
    (s.qiJourney.volume?.loss ?? 0) +
    (s.second?.losses ?? 0) +
    (s.high?.losses ?? 0)
  );
}
export function dispatch(s: State, c: Parameters<typeof command>[1]) {
  if (!track.steps && (s.age !== 168 || s.month !== 0))
    throw Error("Unexpected start " + [s.age, s.month]);
  if (s.status !== "alive") throw Error("Route continued after " + s.status);
  const n = command(s, c);
  if (n === s || !validState(n))
    throw Error("Invalid command or state " + c.id);
  if (
    n.age !== 168 + n.month ||
    n.month < s.month ||
    Math.min(n.stones, n.herbs, n.pills) < 0
  )
    throw Error("Time or inventory " + c.id);
  track.steps++;
  track.stonesUsed += Math.max(0, s.stones - n.stones);
  track.herbsUsed += Math.max(0, s.herbs - n.herbs);
  if (s.high) track.balance = Math.min(track.balance, n.stones);
  if (n.realm !== s.realm) track.months.push(n.month);
  const q = s.qiJourney.volume!;
  const duel =
    s.high?.duel ?? s.second?.duel ?? (q.scene === "duel" ? q : null);
  if (duel) {
    if (c.type !== "volume" || c.action !== "auto")
      throw Error("Manual duel " + c.id);
    track.turns++;
    if (!duel.turn) track.fights++;
    const lost = losses(n) - losses(s);
    if (lost) {
      track.losses[s.realm]++;
      track.failures.push(s.high?.duel?.source ?? s.second?.duel?.foe ?? q.foe);
      track.maxStreak = Math.max(track.maxStreak, ++track.streak);
    } else if (
      !n.high?.duel?.turn &&
      !n.second?.duel?.turn &&
      !(n.qiJourney.volume?.scene === "duel" && n.qiJourney.volume.turn)
    )
      track.streak = 0;
  }
  track.last = n;
  return n;
}
