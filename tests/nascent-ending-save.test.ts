import "fake-indexeddb/auto";
import { beforeEach, expect, it, vi } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { save, load } from "../src/save";
import { listSlots, readSlot } from "../src/save-slots";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import normal from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import { SAVE_VERSION } from "../src/save-version";

beforeEach(() => new Promise<void>((resolve,reject) => {
  const deletion = indexedDB.deleteDatabase("cultivation-life");
  deletion.onsuccess = () => resolve();
  deletion.onerror = () => reject(deletion.error);
}));

function action(state:State, kind:NascentJourneyMove) {
  const next = dispatch(state,{type:"nascentJourney",action:{kind},id:"formal-"+kind});
  expect(next, kind).not.toBe(state);
  return next;
}
function beforeDoor() {
  return action(action(action(migrateSave(normal),"returnHome"),"visitFerry"),"visitGate");
}
it("migrates the original lamp chronicle without inventing a final decision", () => {
  const original = structuredClone(normal);
  const s = migrateSave(original);
  expect(s.version).toBe(SAVE_VERSION);
  expect(s.nascentJourney).toMatchObject({...normal.nascentJourney,ending:{outcome:"none",snapshot:null, rounds:[]}});
  expect([s.month,s.stones,s.seed]).toEqual([normal.month,normal.stones,normal.seed]);
  expect(original).toEqual(normal);
  for(const version of [74,75]) expect(()=>migrateSave({...s,version})).toThrow();
  expect(validState(s)).toBe(true);
});
it("stores a separate restorable pre-gate life in the same transaction as the frozen first round", async () => {
  const old = beforeDoor(), inside = action(old,"startKnock");
  await save(old);
  await save(inside,old);
  const [copy] = await listSlots();
  expect(copy!.id).toMatch(/^archive-knock-/);
  expect(await readSlot(copy!.id)).toEqual(old);
  expect((await load()).state).toEqual(inside);
  await expect(save(inside,old)).rejects.toThrow();
  expect(await listSlots()).toHaveLength(1);
});
it("keeps the original life and creates no partial backup if writing the door save fails", async () => {
  const old = beforeDoor(), next = action(old,"startKnock");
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
it("can enter from the rescued previous generation when the current slot was damaged", async () => {
  const old = beforeDoor();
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
  await save(action(rescued.state!,"startKnock"),rescued.state!);
  expect(await readSlot((await listSlots())[0]!.id)).toEqual(old);
});
