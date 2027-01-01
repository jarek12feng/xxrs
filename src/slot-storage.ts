import { migrateSave, type State } from "./core";
export type SaveSlot = { format: 1; id: string; savedAt: number; state: State };

export async function accessSlots<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore, done: (value: T) => void) => void,
): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("cultivation-life", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("saves");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return new Promise((resolve, reject) => {
    const tx = db.transaction("saves", mode);
    let result: T;
    tx.oncomplete = () => {
      db.close();
      resolve(result);
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error || new Error("存档操作中止，原档未修改。请刷新后重试。"));
    };
    run(tx.objectStore("saves"), (value) => {
      result = value;
    });
  });
}
export function decodeSlot(value: unknown, expectedId?: string): SaveSlot | null {
  if (!value || typeof value !== "object") return null;
  const v = value as SaveSlot;
  if (
    v.format !== 1 ||
    typeof v.id !== "string" ||
    (expectedId !== undefined && v.id !== expectedId) ||
    !Number.isFinite(v.savedAt)
  )
    return null;
  try {
    const state = migrateSave(v.state);
    return state ? { ...v, state } : null;
  } catch {
    return null;
  }
}
