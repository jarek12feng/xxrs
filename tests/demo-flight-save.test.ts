// @vitest-environment happy-dom
import { createApp, h, shallowRef } from "vue";
import DemoEnding from "../src/demo/DemoEnding.vue";
import "fake-indexeddb/auto";
import { beforeEach, expect, it, vi } from "vitest";
import { dispatch, type State } from "../src/core";
import { save, load } from "../src/save";
import { listSlots, readSlot, writeSlot } from "../src/save-slots";
import { flightArchive } from "../src/demo/scope";
import { flightDeparture } from "../src/demo/flight-archives";
import { retrospect } from "../src/demo/retrospect";
import { demoJourney } from "../tools/demo-journey";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";

const build = vi.hoisted(() => ({ edition: "demo" }));
vi.mock("../src/feedback/build", () => ({ build }));

beforeEach(async () => {
  build.edition = "demo";
  await new Promise<void>((resolve, reject) => {
    const deletion = indexedDB.deleteDatabase("cultivation-life");
    deletion.onsuccess = () => resolve();
    deletion.onerror = () => reject(deletion.error);
  });
});

const { steps, finish } = demoJourney("blade");
const start = steps.at(-2)!.game;
const landOrFly = (before: State, id: string, mode: "land" | "flight" = "flight") =>
  dispatch(before, { type: "foundationJourney", id, action: { kind: "travel", destination: "ferry", mode } });

it("首次御剑前和完成档均可独立读取，同名角色、重飞、手动档互不覆盖", async () => {
  await save(start);
  await writeSlot("manual-1", start);
  await save(finish, flightArchive(start, finish));
  const oldEnd = (await load()).state!;
  expect(await flightDeparture(oldEnd)).toEqual(start);
  await save(start, { before: oldEnd, flight: "return" });
  expect((await load()).state).toEqual(start);
  const again = landOrFly(start, "again");
  await save(again, flightArchive(start, again));
  const other = demoJourney("spring");
  const otherStart = other.steps.at(-2)!.game;
  const otherEnd = landOrFly(otherStart, "other");
  await save(otherStart);
  await save(otherEnd, flightArchive(otherStart, otherEnd));
  expect(await listSlots()).toHaveLength(7);
  expect(await readSlot("manual-1")).toEqual(start);
  expect(await readSlot("archive-arrival-again")).toEqual(again);
  expect(await flightDeparture(await readSlot("archive-arrival-" + finish.seen.at(-1)))).toEqual(start);
  expect(await flightDeparture(otherEnd)).toEqual(otherStart);
  await expect(save(start, { before: oldEnd, flight: "return" })).rejects.toThrow();
  await expect(save(start, { before: otherEnd, flight: "return" })).rejects.toThrow();
  expect((await load()).state).toEqual(otherEnd);
});

it("首程受邀约打断，重载后抵达仍返回真正出发前", async () => {
  const s = journeyCheckpoint("male", false, "wood", "spring");
  s.wayfaring.swordFlight = "practiced";
  s.journey.branch = "dan";
  Object.assign(s.sectContest, {source:"return",edition:1,announced:s.month-119,stage:"invited",starts:s.month+1,reminded:false});
  await save(s);
  const paused = landOrFly(s,"pause");
  expect(paused.wayfaring.trip?.remaining).toBe(0);
  await save(paused, flightArchive(s, paused));
  expect(await readSlot("archive-flight-pause")).toEqual(s);
  const reloaded = (await load()).state!;
  const arrived = landOrFly(reloaded,"resume");
  expect(arrived.wayfaring.swordFlight).toBe("learned");
  await save(arrived, flightArchive(reloaded, arrived));
  expect(await flightDeparture(arrived)).toEqual(s);
  expect(await listSlots()).toHaveLength(2);
});

it("保存失败回滚两档，未配对的导入档不猜出发点，陆路及完整版不建档", async () => {
  await save(start);
  expect(flightArchive(start, landOrFly(start, "walk", "land"))).toBeUndefined();
  expect(await flightDeparture(finish)).toBeNull();
  const add = IDBObjectStore.prototype.add;
  const spy = vi.spyOn(IDBObjectStore.prototype, "add").mockImplementation(function(this:IDBObjectStore,value,key) {
    const req = add.call(this,value,key);
    if (String(key).startsWith("slot:archive-arrival-")) this.transaction.abort();
    return req;
  });
  try { await expect(save(finish, flightArchive(start, finish))).rejects.toThrow(); }
  finally { spy.mockRestore(); }
  expect((await load()).state).toEqual(start);
  expect(await listSlots()).toEqual([]);
  build.edition = "full";
  expect(flightArchive(start, finish)).toBeUndefined();
});

it("回顾按存档年龄、选择和实际用时书写，不替旧档补写", () => {
  const story = retrospect(finish,start);
  expect(story.main).toBe("听松剑经");
  expect(story.rows.some(row => row.text.includes("药队"))).toBe(true);
  expect(retrospect(demoJourney("spring").finish, null).rows.some(row => row.text.includes("护泉青蟒"))).toBe(true);
  expect(retrospect(demoJourney("breath").finish, null).rows.some(row => row.text.includes("铜卫"))).toBe(true);
  expect(story.rows[0]!.text).toContain("想看看百年后的天地");
  expect(story.rows.at(-1)!.text).toMatch(/无名渡.*3 个月.*1 个月/);
  expect(story.rows.find(r => r.text.includes("筑基"))?.when).toContain(Math.floor((finish.age - finish.month + finish.proofChronicle!.entries.find(e => e.fact === "foundation")!.month) / 12) + " 岁");
  expect(story.rows.some(r => r.text.includes("留在山中"))).toBe(true);
  const other = structuredClone(finish);
  other.age += 24;
  other.qiJourney.narrative.motive = "quiet";
  other.proofChronicle = {entries:[{fact:"returnHome",month:22,realm:0}],homeReturnAt:25};
  const old = retrospect(other,null);
  expect(old.rows[0]!.when).not.toEqual(story.rows[0]!.when);
  expect(JSON.stringify(old)).toContain("晒药");
  expect(JSON.stringify(old)).not.toMatch(/留在山中|阿禾绣歪|首次御剑|想看看百年后的天地/);
  expect(retrospect({...other, proofChronicle:undefined},null).rows.some(r=>r.text.includes("晒药"))).toBe(false);
});

it("只有配对的完成档才可从结尾重返起飞点", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const revisit = vi.fn();
  const key = shallowRef(0);
  const app = createApp({ render: () => h(DemoEnding, {
    key: key.value, game: finish, outcome: "arrived", notice: "", onRevisit: revisit,
  }) });
  app.mount(host);
  try {
    await listSlots();
    expect(host.querySelector("button.primary")).toBeNull();
    await save(start);
    await save(finish, flightArchive(start,finish));
    key.value++;
    await vi.waitFor(() => expect(host.querySelector("button.primary")?.textContent).toContain("重返御剑前"));
    host.querySelector<HTMLButtonElement>("button.primary")!.click();
    expect(revisit).toHaveBeenCalledWith(start);
  } finally {
    app.unmount();
    host.remove();
  }
});
