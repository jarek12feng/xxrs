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
it("另开旅程后可续读，两份无法识别的原档始终留在原位，重复开局不能顶掉新进度", async () => {
  const broken = { version: 2, broken: true };
  await raw("current", broken);
  await raw("previous", "无法读取");
  await expect(load()).rejects.toMatchObject({ damagedGeneration: 0 });
  const first = createGame("新程", "wood");
  await expect(save(first)).rejects.toThrow();
  await save(first, undefined, 0);
  expect((await load()).state).toEqual(first);
  await expect(save(createGame("另一页", "wood"), undefined, 0)).rejects.toThrow();
  const next = { ...first, stones: first.stones + 1 };
  await save(next);
  expect((await load()).state).toEqual(next);
  expect(await raw("current")).toEqual(broken);
  expect(await raw("previous")).toBe("无法读取");
});
it("另开旅程时重新检查可恢复的备份和未来版本", async () => {
  await raw("current", { broken: true });
  const next = createGame("新程", "wood");
  await raw("previous", next);
  await expect(save(next, undefined, 0)).rejects.toThrow();
  expect((await load()).recovered).toBe(true);
  await raw("previous", { version: SAVE_VERSION + 1 });
  await expect(load()).rejects.toThrow("较新");
  await expect(save(next, undefined, 0)).rejects.toThrow();
  expect(await raw("current")).toEqual({ broken: true });
});
it("另存位置已被占用时整笔回滚，旧自动档仍可检查", async () => {
  await raw("current", { broken: true });
  await raw("autosave-v1:1:previous", "保留");
  await expect(save(createGame("新程", "wood"), undefined, 0)).rejects.toThrow();
  expect(await raw("autosave-v1:active")).toBeUndefined();
  expect(await raw("autosave-v1:1:current")).toBeUndefined();
  expect(await raw("autosave-v1:1:previous")).toBe("保留");
  await expect(load()).rejects.toMatchObject({ damagedGeneration: 0 });
});
it("新旅程再次损坏时沿用自己的上一份自动档", async () => {
  await raw("current", { broken: true });
  const first = createGame("新程", "wood");
  await save(first, undefined, 0);
  const second = { ...first, stones: first.stones + 1 };
  await save(second);
  await raw("autosave-v1:1:current", { broken: true });
  expect(await load()).toEqual({ state: first, recovered: true });
  await save(second);
  expect((await load()).state).toEqual(second);
  expect(await raw("autosave-v1:1:current")).toEqual({ broken: true });
  expect(await raw("current")).toEqual({ broken: true });
});
it("rejects invalid writes before touching the database", async () => {
  const valid = createGame("甲", "wood");
  await save(valid);
  await expect(save({ ...valid, qi: -1 })).rejects.toThrow("非法");
  expect(await raw("current")).toEqual(valid);
});
