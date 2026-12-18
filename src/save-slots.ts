import { accessSlots, decodeSlot, type SaveSlot } from "./slot-storage";
import { validState, type State } from "./core";
export type { SaveSlot } from "./slot-storage";
const prefix = "slot:";
export async function listSlots() {
  return accessSlots<{ id: string; slot: SaveSlot | null }[]>(
    "readonly",
    (store, done) => {
      const items: { id: string; slot: SaveSlot | null }[] = [];
      const r = store.openCursor();
      r.onsuccess = () => {
        const c = r.result;
        if (!c) {
          done(items);
          return;
        }
        if (typeof c.key === "string" && c.key.startsWith(prefix))
          items.push({
            id: c.key.slice(prefix.length),
            slot: decodeSlot(c.value, c.key.slice(prefix.length)),
          });
        c.continue();
      };
    },
  );
}
export async function writeSlot(id: string, state: State) {
  if (!validState(state) || !/^(manual-[123]|archive-[\w-]+)$/.test(id))
    throw new Error("无效的存档");
  return accessSlots<boolean>("readwrite", (store, done) => {
    const r = store.get(prefix + id);
    r.onsuccess = () => {
      if (r.result !== undefined && !decodeSlot(r.result, id)) {
        store.transaction.abort();
        return;
      }
      store.put(
        { format: 1, id, savedAt: Date.now(), state: structuredClone(state) },
        prefix + id,
      );
      done(true);
    };
  });
}
export async function readSlot(id: string) {
  const slot = await accessSlots<SaveSlot | null>("readonly", (store, done) => {
    const r = store.get(prefix + id);
    r.onsuccess = () => done(decodeSlot(r.result, id));
  });
  if (!slot) throw new Error("无法识别或已损坏的存档，原文件已保留");
  return slot.state;
}
