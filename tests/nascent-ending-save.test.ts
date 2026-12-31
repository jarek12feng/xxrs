import "fake-indexeddb/auto";
import { beforeEach, expect, it, vi } from "vitest";
import { createPlayerGame, dispatch, type State } from "../src/core";
import { offers } from "../src/first-volume/rules";
import { save, load } from "../src/save";
import { listSlots, readSlot } from "../src/save-slots";

beforeEach(() => new Promise<void>((resolve,reject) => {
  const deletion = indexedDB.deleteDatabase("cultivation-life");
  deletion.onsuccess = () => resolve();
  deletion.onerror = () => reject(deletion.error);
}));

const baseline = () => createPlayerGame("沈行舟", "sword", 127, "perceptive", "male");
function advance(state: State) {
  const action = offers(state).find(choice => !choice.blocked)!.id;
  const step = state.qiJourney.volume!.step;
  const next = dispatch(state, { type: "volume", action, step, id: "advance" });
  expect(next).not.toBe(state);
  return next;
}

it("stores a separate restorable life in the same transaction as the next state", async () => {
  const old = baseline(), inside = advance(old);
  await save(old);
  await save(inside,old);
  const [copy] = await listSlots();
  expect(copy!.id).toMatch(/^archive-knock-/);
  expect(await readSlot(copy!.id)).toEqual(old);
  expect((await load()).state).toEqual(inside);
  await expect(save(inside,old)).rejects.toThrow();
  expect(await listSlots()).toHaveLength(1);
});
it("keeps the original life and creates no partial backup if writing the current save fails", async () => {
  const old = baseline(), next = advance(old);
  await save(old);
  const put = IDBObjectStore.prototype.put;
  const intercepted = vi.spyOn(IDBObjectStore.prototype,"put").mockImplementation(function(this:IDBObjectStore,v,key) {
    const r = put.call(this,v,key);
    if (key === "current") this.transaction.abort();
    return r;
  });
  try { await expect(save(next,old)).rejects.toThrow(); } finally { intercepted.mockRestore(); }
  expect((await load()).state).toEqual(old);
  expect(await listSlots()).toEqual([]);
});
it("can archive the rescued previous generation when the current slot was damaged", async () => {
  const old = baseline();
  await save(old);
  await save(old);
  await new Promise<void>((resolve,reject) => {
    const r = indexedDB.open("cultivation-life",1);
    r.onsuccess = () => {
      const db=r.result, tx=db.transaction("saves","readwrite");
      tx.objectStore("saves").put({broken:true},"current");
      tx.oncomplete=()=>{db.close();resolve();};
      tx.onabort=()=>{db.close();reject(tx.error);};
    };
  });
  const rescued = await load();
  expect(rescued.recovered).toBe(true);
  await save(advance(rescued.state!),rescued.state!);
  expect(await readSlot((await listSlots())[0]!.id)).toEqual(old);
});
