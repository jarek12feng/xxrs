import { createCultivator as createGame } from "../tools/cultivator-fixture";
import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { dispatch } from "../src/core";
import { save, load } from "../src/save";
beforeEach(async () => {
  await new Promise<void>((resolve, reject) => {
    const r = indexedDB.deleteDatabase("cultivation-life");
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  });
});
describe("save snapshots", () => {
  it("restores the exact state and RNG after reload", async () => {
    const a = dispatch(createGame("存档", "wood", 87), {
      id: "tick",
      type: "advance",
      activity: "work",
      months: 12,
    });
    await save(a);
    expect(await load()).toEqual({ state: a, recovered: false });
  });
  it("keeps the last snapshot and reports an aborted write even when requests are pending", async () => {
    const before = createGame("行功存档", "wood", 87);
    const after = dispatch(before, { id: "work", type: "advance", activity: "work", months: 1 });
    await save(before);
    const put = IDBObjectStore.prototype.put;
    const stub = vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(function (this: IDBObjectStore, value, key) {
      const request = put.call(this, value, key);
      if (key === "current") this.transaction.abort();
      return request;
    });
    try {
      await expect(save(after)).rejects.toThrow("原档未修改");
    } finally {
      stub.mockRestore();
    }
    expect((await load()).state).toEqual(before);
    await save(after);
    expect((await load()).state).toEqual(after);
  });
  it("falls back to the previous snapshot if current is corrupt", async () => {
    const a = createGame("备份", "wood");
    await save(a);
    await save(
      dispatch(a, { id: "tick", type: "advance", activity: "work", months: 1 }),
    );
    await new Promise<void>((resolve, reject) => {
      const r = indexedDB.open("cultivation-life", 1);
      r.onsuccess = () => {
        const db = r.result,
          tx = db.transaction("saves", "readwrite");
        tx.objectStore("saves").put({ broken: true }, "current");
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
    });
    expect(await load()).toEqual({ state: a, recovered: true });
  });
  it("starts empty without fabricating a save", async () => {
    expect(await load()).toEqual({ state: null, recovered: false });
  });
});
it("persists and resumes the new companion adventure without replaying rewards", async () => {
  const { mistCheckpoint } = await import("../tools/mist-checkpoint");
  let state = mistCheckpoint(42,"wood","female");
  state = dispatch(state, {
    id: "together",
    type: "companionship",
    action: "start",
  });
  state = dispatch(state, {
    id: "survey",
    type: "companionship",
    action: "insight",
  });
  await save(state);
  const restored = (await load()).state!;
  expect(restored).toEqual(state);
  expect(
    dispatch(restored, {
      id: "survey-again",
      type: "companionship",
      action: "insight",
    }),
  ).toBe(restored);
  const next = dispatch(restored, {
    id: "route",
    type: "companionship",
    action: "backup",
  });
  await save(next);
  expect((await load()).state?.companionship.stage).toBe("trial");
});

it('persists a live auction and preserves its next bid and opponent budget', async () => {
  let state=createGame('拍卖存档','wood',83);state.month=12;state.age=204;state.story.stage='waiting';state.qi=120;state.stones=200;
  Object.assign(state.adventure,{step:'done',clue:true,method:'medicine',ready:true,attempts:1,rescueChoice:'supplies'});state.adventure.road.stage='market';state.adventure.road.thanked=true;
  for(const [id,action] of [
    ['catalog',{kind:'catalog',venue:'market'}],
    ['budget',{kind:'budget',value:100}],
    ['enter',{kind:'enter'}],
    ['bid',{kind:'bid'}],
  ] as const) state=dispatch(state,{id,type:'treasure',action});
  await save(state);
  const restored=(await load()).state!;
  expect(restored).toEqual(state);
  expect(dispatch(restored,{id:'bid',type:'treasure',action:{kind:'bid'}})).toBe(restored);
  expect(dispatch(restored,{id:'next-bid',type:'treasure',action:{kind:'bid'}})).toEqual(dispatch(state,{id:'next-bid',type:'treasure',action:{kind:'bid'}}));
});
it('loaded current snapshots are isolated from the database and future versions stay protected', async()=>{
  const a=createGame('隔离','wood',42);await save(a);
  const first=(await load()).state!;first.stones=999;
  expect((await load()).state).toEqual(a);
  await new Promise<void>((resolve,reject)=>{
    const r=indexedDB.open('cultivation-life',1);
    r.onsuccess=()=>{const db=r.result,tx=db.transaction('saves','readwrite');
      tx.objectStore('saves').put({...a,version:a.version+1},'current');
      tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};
    };
  });
  await expect(load()).rejects.toThrow('较新版本');
  await expect(save(a)).rejects.toThrow();
  await expect(load()).rejects.toThrow('较新版本');
});
