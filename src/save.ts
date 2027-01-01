import { saveFlight, type FlightArchive } from "./demo/flight-archives";
import { SAVE_VERSION } from "./save-version";
import { migrateSave, validState, type State } from "./core";
import { accessSlots } from "./slot-storage";

export class DamagedAutosave extends Error {
  constructor(readonly damagedGeneration: number) {
    super("自动存档损坏。可从「读取进度」找回备份，或选「新的旅程」另存，原档会保留。");
  }
}

// Generation zero uses the original keys. Change the pointer only in the
// transaction that successfully writes a separate pair of snapshots.
const active = "autosave-v1:active";
const prefix = (generation: number) => generation ? `autosave-v1:${generation}:` : "";

function newer(value: unknown) {
  return (
    !!value &&
    typeof value === "object" &&
    "version" in value &&
    typeof value.version === "number" &&
    value.version > SAVE_VERSION
  );
}
function read(value: unknown) {
  try {
    // IndexedDB already returned an isolated structured clone.
    return validState(value) ? value : migrateSave(value);
  } catch {
    return null;
  }
}

type Snapshot = {
  generation: number;
  state: State | null;
  raw: unknown;
  recovered: boolean;
  damaged: boolean;
  future: boolean;
};

function snapshots(store: IDBObjectStore, done: (result: Snapshot) => void) {
  const pointer = store.get(active);
  pointer.onsuccess = () => {
    const generation = pointer.result === undefined ? 0 : pointer.result;
    if (!Number.isSafeInteger(generation) || generation < 0) return store.transaction.abort();
    const key = prefix(generation);
    const current = store.get(key + "current");
    current.onsuccess = () => {
      const raw = current.result;
      const future = newer(raw);
      const state = future ? null : read(raw);
      if (state || future)
        return done({ generation, state, raw, recovered: false, damaged: false, future });
      const previous = store.get(key + "previous");
      previous.onsuccess = () => {
        const future = newer(previous.result);
        const backup = future ? null : read(previous.result);
        done({
          generation, state: backup, raw: previous.result, recovered: !!backup,
          damaged: !backup && (raw !== undefined || previous.result !== undefined || generation > 0),
          future,
        });
      };
    };
  };
}

export async function load(): Promise<{ state: State | null; recovered: boolean }> {
  const result = await accessSlots<Snapshot>("readonly", snapshots);
  if (result.future) throw new Error("这是较新版本的存档，请更新游戏后读取。原档未修改。");
  if (result.damaged) throw new DamagedAutosave(result.generation);
  return { state: result.state, recovered: result.recovered };
}

export async function save(state: State, checkpoint?: State | FlightArchive, damagedGeneration?: number) {
  if (!validState(state)) throw new Error("拒绝写入非法状态");
  return accessSlots<void>("readwrite", (store, done) => {
    snapshots(store, old => {
      const tx = store.transaction;
      // A different tab may already have recovered or started a new journey.
      if (old.future || damagedGeneration !== (old.damaged ? old.generation : undefined))
        return tx.abort();
      const base = old.state;
      if (checkpoint) {
        const expected = "flight" in checkpoint ? checkpoint.before : checkpoint;
        if (!base || JSON.stringify(base) !== JSON.stringify(expected)) return tx.abort();
        if ("flight" in checkpoint) {
          if (saveFlight(store, checkpoint, state) === false) return;
        } else {
          if (base.nascentJourney.ending.snapshot) return tx.abort();
          const id = "archive-knock-" + crypto.randomUUID();
          store.add({ format: 1, id, savedAt: Date.now(), state: base }, "slot:" + id);
        }
      }
      if (base && old.raw && typeof old.raw === "object" && "version" in old.raw &&
          typeof old.raw.version === "number" && Number.isInteger(old.raw.version) &&
          old.raw.version >= 1 && old.raw.version < SAVE_VERSION) {
        const key = `original-v${old.raw.version}`;
        const backup = store.get(key);
        backup.onsuccess = () => {
          if (backup.result === undefined) store.add(old.raw, key);
        };
      }
      if (old.damaged || old.recovered) {
        const generation = old.generation + 1;
        if (!Number.isSafeInteger(generation)) return tx.abort();
        const key = prefix(generation);
        if (base) store.add(old.raw, key + "previous");
        else {
          const previous = store.getKey(key + "previous");
          previous.onsuccess = () => { if (previous.result !== undefined) tx.abort(); };
        }
        store.add(state, key + "current");
        store.put(generation, active);
      } else {
        const key = prefix(old.generation);
        if (base) store.put(old.raw, key + "previous");
        store.put(state, key + "current");
      }
      done();
    });
  });
}
