import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { SAVE_VERSION } from "../src/save-version";

import "fake-indexeddb/auto";
import { beforeEach, it, expect } from "vitest";

import { save, load } from "../src/save";
beforeEach(async () => {
  await new Promise<void>((resolve) => {
    const r = indexedDB.deleteDatabase("cultivation-life");
    r.onsuccess = () => resolve();
  });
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
