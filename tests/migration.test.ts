import {combatValidationState} from "../src/combat";
import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { SAVE_VERSION } from "../src/save-version";
import { legacyEquipment } from "./legacy-equipment";
import "fake-indexeddb/auto";
import { beforeEach, it, expect } from "vitest";
import { createGame as legacyGame } from "../src/legacy-v1";
import { createGame as v2Game } from "../src/legacy-v2";
import { createGame as v3Game } from "../src/chapter";
import { createGame as v4Game } from "../src/legacy-v4";
import { dispatch, migrateSave } from "../src/core";
import { save, load } from "../src/save";
beforeEach(async () => {
  await new Promise<void>((resolve) => {
    const r = indexedDB.deleteDatabase("cultivation-life");
    r.onsuccess = () => resolve();
  });
});
it("keeps original-v5 intact on the first scene-aware save", async () => {
  const { adventure: _, ...state } = createGame("旧人", "wood");
  const old = { ...state, version: 5 };
  await raw("current", old);
  const migrated = (await load()).state!;
  expect(migrated.adventure.step).toBe("invitation");
  expect(await raw("current")).toEqual(old);
  await save(migrated);
  expect(await raw("original-v5")).toEqual(old);
});
it("preserves original-v8 before writing the new letter chapter", async () => {
  const current = createGame("旧旅人", "wood");
  const { mist: _, ...adventure } = current.adventure;
  const old = { ...current, version: 8, adventure };
  await raw("current", old);
  const migrated = (await load()).state!;
  expect(migrated.version).toBe(SAVE_VERSION);
  expect(migrated.adventure.mist.stage).toBe("dormant");
  expect(await raw("current")).toEqual(old);
  await save(migrated);
  expect(await raw("original-v8")).toEqual(old);
  expect((await load()).state).toEqual(migrated);
});
it("backs up original-v7 before persisting environmental discoveries", async () => {
  const current = createGame("旧旅人", "wood");
  const { discoveries: _, lastApproach: __, ...road } = current.adventure.road;
  const old = {
    ...current,
    version: 7,
    adventure: { ...current.adventure, road },
  };
  await raw("current", old);
  const migrated = (await load()).state!;
  expect(migrated.version).toBe(SAVE_VERSION);
  expect(migrated.adventure.road.discoveries).toEqual([]);
  expect(await raw("current")).toEqual(old);
  await save(migrated);
  expect(await raw("original-v7")).toEqual(old);
  expect((await load()).state).toEqual(migrated);
});
it("keeps original-v6 intact before saving the new road chapter", async () => {
  const current = createGame("旧旅人", "wood");
  const { road: _, ...adventure } = current.adventure;
  const old = { ...current, version: 6, adventure };
  await raw("current", old);
  const migrated = (await load()).state!;
  expect(migrated.version).toBe(SAVE_VERSION);
  expect(migrated.adventure.step).toBe(old.adventure.step);
  expect(await raw("current")).toEqual(old);
  await save(migrated);
  expect(await raw("original-v6")).toEqual(old);
});
it("preserves the original v4 save while migrating social data", async () => {
  const old = v4Game("旧世", "wood", 3);
  await raw("current", old);
  const upgraded = (await load()).state!;
  expect(upgraded.version).toBe(SAVE_VERSION);
  expect(upgraded.social.gender).toBeNull();
  expect(await raw("current")).toEqual(old);
  await save(upgraded);
  expect(await raw("original-v4")).toEqual(old);
});
async function raw(key: string, value?: unknown) {
  return new Promise<unknown>((resolve, reject) => {
    const r = indexedDB.open("cultivation-life", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("saves");
    r.onsuccess = () => {
      const db = r.result,
        tx = db.transaction(
          "saves",
          value === undefined ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("saves");
      const q = value === undefined ? store.get(key) : store.put(value, key);
      tx.oncomplete = () => {
        db.close();
        resolve(q.result);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
it("does not rewrite v1 on read; permanently preserves original when starting chapter", async () => {
  const old = legacyGame("旧人", "spirit", 42);
  await raw("current", old);
  const loaded = (await load()).state!;
  expect(loaded.status).toBe("legacy");
  expect(await raw("current")).toEqual(old);
  expect(await raw("original-v1")).toBeUndefined();
  const next = dispatch(loaded, {
    id: "start",
    type: "beginChapter",
    path: "wood",
  });
  await save(next);
  await save(
    dispatch(next, {
      id: "work",
      type: "advance",
      activity: "work",
      months: 1,
    }),
  );
  expect(await raw("original-v1")).toEqual(old);
  expect((await load()).state?.archive).toEqual(old);
});
it("refuses future saves instead of silently loading older previous snapshot", async () => {
  await raw("previous", createGame("甲", "wood"));
  const future = { version: SAVE_VERSION + 1, important: "keep" };
  await raw("current", future);
  await expect(load()).rejects.toThrow("较新");
  await expect(save(createGame("乙", "sword"))).rejects.toThrow();
  expect(await raw("current")).toEqual(future);
});
it("reports unrecoverable corruption without modifying raw data", async () => {
  const broken = { version: 2, broken: true };
  await raw("current", broken);
  await expect(load()).rejects.toThrow("损坏");
  expect(await raw("current")).toEqual(broken);
});
it("rejects invalid writes before touching the database", async () => {
  const valid = createGame("甲", "wood");
  await save(valid);
  await expect(save({ ...valid, qi: -1 })).rejects.toThrow("非法");
  expect(await raw("current")).toEqual(valid);
});

it("upgrades v2 without resetting progress and preserves its first original snapshot", async () => {
  const old = v2Game("筑基旧人", "sword", 88);
  old.month = 2;
  old.age += 2;
  old.qi = 28;
  await raw("current", old);
  const upgraded = (await load()).state!;
  expect(upgraded.version).toBe(SAVE_VERSION);
  expect(upgraded.qi).toBe(28);
  expect(upgraded.seed).toBe(88);
  expect(await raw("current")).toEqual(old);
  await save(upgraded);
  await save(
    dispatch(upgraded, {
      id: "after-upgrade",
      type: "advance",
      activity: "work",
      months: 1,
    }),
  );
  expect(await raw("original-v2")).toEqual(old);
  expect((await load()).state?.pending?.kind).toBe("meeting");
});

it("preserves original v3 and reloads v4 world and queued work exactly", async () => {
  const old = v3Game("旧档", "wood", 89);
  await raw("current", old);
  let s = (await load()).state!;
  s = dispatch(s, {
    id: "queue",
    type: "enqueue",
    action: "work",
    repeat: 6,
  });
  s = dispatch(s, { id: "tick", type: "queueTick" });
  await save(s);
  expect(await raw("original-v3")).toEqual(old);
  expect((await load()).state).toEqual(s);
  expect(s.journey.queue[0].remaining).toBe(5);
  await save(dispatch(s, { id: "second", type: "queueTick" }));
  expect(await raw("original-v3")).toEqual(old);
});

it("preserves original-v9 before recording a different road solution", async () => {
  const current = createGame("守路人", "wood");
  const { solution: _, prepared: __, ...road } = current.adventure.road;
  const old = {
    ...current,
    version: 9,
    adventure: { ...current.adventure, road },
  };
  await raw("current", old);
  const migrated = (await load()).state!;
  expect(migrated.version).toBe(SAVE_VERSION);
  expect(migrated.adventure.road.solution).toBe("none");
  expect(await raw("current")).toEqual(old);
  await save(migrated);
  expect(await raw("original-v9")).toEqual(old);
  await save(migrated);
  expect(await raw("original-v9")).toEqual(old);
  expect((await load()).state).toEqual(migrated);
});

it("keeps v10 original intact, resumes an unfinished rescue and preserves manual slots", async () => {
  const { rescueChoice: _, ...adventure } = createGame(
    "旧旅人",
    "wood",
    417,
  ).adventure;
  const old = { ...createGame("旧旅人", "wood", 417), version: 10, adventure };
  await raw("current", old);
  await raw("slot:manual-1", {
    format: 1,
    id: "manual-1",
    savedAt: 1,
    state: old,
  });
  const { readSlot } = await import("../src/save-slots");
  const state = (await load()).state!;
  expect(state.adventure.rescueChoice).toBe("none");
  expect(state.seed).toBe(417);
  expect(await readSlot("manual-1")).toEqual(state);
  expect(await raw("current")).toEqual(old);
  await save(state);
  await save(
    dispatch(state, { id: "inspect", type: "adventure", action: "inspect" }),
  );
  expect(await raw("original-v10")).toEqual(old);
  expect(((await raw("slot:manual-1")) as { state: unknown }).state).toEqual(
    old,
  );
});

it("backs up v11 before adding adventure checkpoints", async () => {
  const { expedition: _, ...rest } = createGame("旧关旅人", "wood", 81);
  const old = { ...rest, version: 11 };
  await raw("current", old);
  const state = (await load()).state!;
  expect(state.version).toBe(SAVE_VERSION);
  expect(state.expedition.accepted).toBe(false);
  expect(await raw("current")).toEqual(old);
  await save(state);
  await save(state);
  expect(await raw("original-v11")).toEqual(old);
});

it("restores an unfinished expedition turn from IndexedDB", async () => {
  const { expeditionSession } = await import("../tools/expedition-simulation");
  const p = expeditionSession();
  p.prepare();
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  Object.assign(p.state,combatValidationState(p.state));
  p.send({ type: "expedition", action: "guard" });
  await save(p.state);
  const restored = (await load()).state!;
  expect(restored).toEqual(p.state);
  expect(restored.expedition.duel?.turn).toBe(1);
});
it("preserves original-v12 before writing growth inventory", async () => {
  const { growth: _, ...rest } = createGame("旧修士", "sword");
  const old = { ...rest, version: 12 };
  await raw("current", old);
  const migrated = (await load()).state!;
  expect(await raw("current")).toEqual(old);
  expect(migrated.growth.medicines.healing).toBe(0);
  await save(migrated);
  expect(await raw("original-v12")).toEqual(old);
  expect((await load()).state).toEqual(migrated);
});
it("backs up v13 before persisting six-round combat without changing the original", async () => {
  const old = { ...createGame("旧旅人", "wood", 42), version: 13 };
  await raw("current", old);
  const state = (await load()).state!;
  expect(state.version).toBe(SAVE_VERSION);
  expect(await raw("current")).toEqual(old);
  await save(state);
  expect(await raw("original-v13")).toEqual(old);
  expect(await raw("previous")).toEqual(old);
});

it("preserves original-v14 once, does not invent origin sightings, and rejects future overwrite", async () => {
  const current = createGame("旧友", "wood");
  const { origins: _, ...social } = current.social;
  const old = { ...current, version: 14, social };
  await raw("current", old);
  const n = (await load()).state!;
  expect(n.version).toBe(SAVE_VERSION);
  expect(n.social.origins).toEqual([]);
  expect(await raw("current")).toEqual(old);
  await save(n);
  await save(n);
  expect(await raw("original-v14")).toEqual(old);
  const future = { ...n, version: 999 };
  await raw("current", future);
  await expect(load()).rejects.toThrow("较新版本");
  await expect(save(n)).rejects.toThrow();
  expect(await raw("current")).toEqual(future);
});
it("preserves original-v16 before adding foundation progression without fabricating achievements", async () => {
  const { foundationJourney: _, ...rest } = createGame("筑基新程", "wood", 42);
  const old = { ...rest, version: 16 };
  await raw("current", old);
  const n = (await load()).state!;
  expect(n.version).toBe(SAVE_VERSION);
  expect(n.foundationJourney.board.wins).toEqual([]);
  await save(n);
  expect(await raw("original-v16")).toEqual(old);
  expect((await load()).state).toEqual(n);
});

it("preserves original-v31 before introducing travel and keeps future saves untouched", async () => {
  const current=createGame("行路旧档","wood");
  const {wayfaring:_,...previous}=current;
  const old={...previous,treasures:legacyEquipment(current),version:31};
  await raw("current",old);
  const upgraded=(await load()).state!;
  expect(upgraded.version).toBe(SAVE_VERSION);
  expect(upgraded.wayfaring).toEqual({swordFlight:"none",trip:null,passage:null,last:""});
  expect(await raw("current")).toEqual(old);
  await save(upgraded);
  expect(await raw("original-v31")).toEqual(old);
  expect((await load()).state).toEqual(upgraded);
  const future={...upgraded,version:999};
  await raw("current",future);
  await expect(save(upgraded)).rejects.toThrow();
  expect(await raw("current")).toEqual(future);
});
it("backs up v32 before adding resumable sea passage",async()=>{
 const s=createGame('航程迁移','wood');const {passage:_,...wayfaring}=s.wayfaring;
 const old={...s,treasures:legacyEquipment(s),version:32,wayfaring};await raw('current',old);
 const upgraded=(await load()).state!;expect(upgraded.version).toBe(SAVE_VERSION);expect(upgraded.wayfaring.passage).toBeNull();
 await save(upgraded);expect(await raw('original-v32')).toEqual(old);
});
it('backs up v33 before saving departure snapshots and preserves its original only once',async()=>{
 const old={...createGame('行程快照','wood'),treasures:legacyEquipment(createGame('行程快照','wood')),version:33};await raw('current',old);
 const upgraded=(await load()).state!;
 expect(upgraded.version).toBe(SAVE_VERSION);expect(await raw('current')).toEqual(old);
 await save(upgraded);await save(upgraded);
 expect(await raw('original-v33')).toEqual(old);
 expect((await load()).state).toEqual(upgraded);
});

it("backs up actual v34 before storing spirit growth and multi-equipment; current corruption never downgrades", async () => {
  const s=createGame("御器旧档","wood");
  const {spirit:_,...medicines}=s.growth.medicines;
  const old={...s,version:34,treasures:legacyEquipment(s),growth:{...s.growth,medicines}};
  await raw("current",old);
  const n=(await load()).state!;
  expect(n.version).toBe(SAVE_VERSION);expect(n.treasures.equipped).toEqual([]);
  expect(n.growth.medicines.spirit).toBe(0);
  expect(await raw("current")).toEqual(old);
  await save(n);await save(n);
  expect(await raw("original-v34")).toEqual(old);
  expect((await load()).state).toEqual(n);
  expect(()=>migrateSave({...n,treasures:{...n.treasures,equipped:null}})).toThrow();
});

it("preserves a v67 original and its previously supported stranded-work repair", async () => {
  const state = createGame("旧人", "wood");
  const old = { ...state, version: 67, shortLoops: { ...state.shortLoops, work: { def: "removed", step: 0, strain: 0 } } };
  await raw("current", old);
  const migrated = (await load()).state!;
  expect(migrated.version).toBe(SAVE_VERSION);
  expect(migrated.shortLoops.work).toBeNull();
  expect(migrated.lizhao.harborReturn).toBeUndefined();
  expect(await raw("current")).toEqual(old);
  await save(migrated);
  expect(await raw("original-v67")).toEqual(old);
});
