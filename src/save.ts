import { saveFlight, type FlightArchive } from "./demo/flight-archives";
import { SAVE_VERSION } from './save-version';
import { migrateSave, repairShortLoopSave, validState, type State } from "./core";
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("cultivation-life", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("saves");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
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
    // IndexedDB already returned an isolated structured clone. Current saves need
    // validation, not a second migration clone. Older versions still migrate.
    const state = validState(value) ? value : migrateSave(value);
    return repairShortLoopSave(state);
  } catch {
    return null;
  }
}
export async function load(): Promise<{
  state: State | null;
  recovered: boolean;
}> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("saves"),
      store = tx.objectStore("saves"),
      a = store.get("current"),
      b = store.get("previous");
    tx.oncomplete = () => {
      db.close();
      if (newer(a.result)) {
        reject(new Error("这是较新版本的存档，请更新游戏后读取。原档未修改。"));
        return;
      }
      const current = read(a.result);
      const previous = current ? null : read(b.result);
      if (current) resolve({ state: current, recovered: false });
      else if (previous) resolve({ state: previous, recovered: true });
      else if (a.result || b.result)
        reject(new Error("存档损坏，已停止自动写入。请导入有效备份。"));
      else resolve({ state: null, recovered: false });
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}
export async function save(state: State, checkpoint?: State | FlightArchive) {
  if (!validState(state)) throw new Error("拒绝写入非法状态");
  const db = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("saves", "readwrite"),
      store = tx.objectStore("saves"),
      old = store.get("current");
    old.onsuccess = () => {
      if (newer(old.result)) {
        tx.abort();
        return;
      }
      const recognized = read(old.result);
      if (checkpoint) {
        // Commit the named slots and the next state together, including after recovery.
        const archive = (base: State | null) => {
          const expected = "flight" in checkpoint ? checkpoint.before : checkpoint;
          if (!base || JSON.stringify(base) !== JSON.stringify(expected)) { tx.abort(); return false; }
          if ("flight" in checkpoint) return saveFlight(store, checkpoint, state);
          if (base.nascentJourney.ending.snapshot) { tx.abort(); return false; }
          const id = "archive-knock-" + crypto.randomUUID();
          store.add({format:1, id, savedAt:Date.now(), state:base}, "slot:" + id);
        };
        if (recognized) {
          if (archive(recognized) === false) return;
        } else {
          const previous = store.get("previous");
          previous.onsuccess = () => archive(read(previous.result));
        }
      }
      if (recognized) store.put(old.result, "previous");
      if (
        Number.isInteger(old.result?.version) && old.result.version >= 1 && old.result.version < SAVE_VERSION &&
        recognized
      ) {
        const key = `original-v${old.result.version}`;
        const backup = store.get(key);
        backup.onsuccess = () => {
          if (!backup.result) store.put(old.result, key);
        };
      }
      store.put(structuredClone(state), "current");
    };
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error || new Error("存档事务已中止，原档未修改。"));
    };
  });
}
