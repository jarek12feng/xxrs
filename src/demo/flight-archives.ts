import type { State } from "../core";
import { accessSlots, decodeSlot } from "../slot-storage";

const departure = "archive-flight-";
const arrival = "archive-arrival-";

export type FlightArchive = { before: State; flight: "depart" | "arrive" | "direct" | "return" };

export function hasArrived(game: State) {
  return game.status === "alive" && game.realm === 1 && game.wayfaring.swordFlight === "learned";
}

// 筑基后第一次落剑由玩家在空中选定去处。落地只推进卷内一步，不扣月。
function firstDescent(before: State, after: State) {
  const from = before.qiJourney.volume, to = after.qiJourney.volume;
  return from?.scene === "flight" && to?.scene === "land" &&
    before.realm === 1 && before.status === "alive" && before.wayfaring.swordFlight === "none" &&
    !before.wayfaring.trip && !after.wayfaring.trip && hasArrived(after) &&
    to.step === from.step + 1 && before.month === after.month && before.age === after.age;
}

export function flightStep(before: State, after: State): FlightArchive["flight"] | undefined {
  if (firstDescent(before, after)) return "direct";
  if (before.wayfaring.swordFlight !== "practiced") return;
  if (hasArrived(after)) return before.wayfaring.trip ? "arrive" : "direct";
  if (!before.wayfaring.trip && after.wayfaring.trip?.mode === "flight" &&
      after.realm === 1 && after.status === "alive") return "depart";
}

function add(store: IDBObjectStore, id: string, state: State) {
  store.add({ format: 1, id, savedAt: Date.now(), state }, "slot:" + id);
}

// The command that left the ground stays in seen through interruptions and reloads.
// Read keys only, then validate the two slots, even when several lives share a name.
function pair(store: IDBObjectStore, end: State, done: (start: State | null) => void) {
  const endId = arrival + end.seen.at(-1);
  const finish = store.get("slot:" + endId);
  finish.onsuccess = () => {
    const saved = decodeSlot(finish.result, endId);
    if (!saved || JSON.stringify(saved.state) !== JSON.stringify(end)) return done(null);
    const prefix = "slot:" + departure;
    const keys = store.getAllKeys(IDBKeyRange.bound(prefix, prefix + "\uffff"));
    keys.onsuccess = () => {
      const starts = new Set(keys.result);
      let i = end.seen.length - 1;
      while (i >= 0 && !starts.has(prefix + end.seen[i])) i--;
      if (i < 0) return done(null);
      const id = departure + end.seen[i];
      const request = store.get("slot:" + id);
      request.onsuccess = () => {
        const start = decodeSlot(request.result, id)?.state;
        if (!start || start.wayfaring.trip ||
            start.name !== end.name || start.life !== end.life || start.realm !== 1 ||
            start.status !== "alive" ||
            start.age - start.month !== end.age - end.month ||
            !end.seen.slice(0, i).every((value, index) => start.seen.at(index - i) === value))
          return done(null);
        if (firstDescent(start, end)) return done(i === end.seen.length - 1 ? start : null);
        if (start.wayfaring.swordFlight !== "practiced" || start.month >= end.month) return done(null);
        done(start);
      };
    };
  };
}

export function flightDeparture(end: State) {
  if (!hasArrived(end)) return Promise.resolve(null);
  return accessSlots<State | null>("readonly", (store, done) => pair(store, end, done));
}

export function saveFlight(store: IDBObjectStore, action: FlightArchive, next: State) {
  if (action.flight === "return") {
    pair(store, action.before, start => {
      if (!start || JSON.stringify(start) !== JSON.stringify(next)) store.transaction.abort();
    });
    return;
  }
  const id = next.seen.at(-1);
  if (!id || flightStep(action.before, next) !== action.flight) {
    store.transaction.abort();
    return false;
  }
  if (action.flight !== "arrive") add(store, departure + id, action.before);
  if (action.flight !== "depart") add(store, arrival + id, next);
}
