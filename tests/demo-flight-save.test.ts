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
import { travelQuote } from "../src/wayfaring/rules";
import { demoJourney } from "../tools/demo-journey";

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
function descend(before: State, id: string, action: "cart" | "home" | "pei") {
  const after = dispatch(before, { type: "volume", step: before.qiJourney.volume!.step, action, id });
  expect(after.qiJourney.volume?.scene).toBe("land");
  return after;
}

it("首次御剑前和完成档均可独立读取，同名角色、重飞、手动档互不覆盖", async () => {
  await save(start);
  await writeSlot("manual-1", start);
  await save(finish, flightArchive(start, finish));
  const oldEnd = (await load()).state!;
  expect(await flightDeparture(oldEnd)).toEqual(start);
  await save(start, { before: oldEnd, flight: "return" });
  expect((await load()).state).toEqual(start);
  const again = descend(start, "again", "cart");
  await save(again, flightArchive(start, again));
  const other = demoJourney("spring");
  const otherStart = other.steps.at(-2)!.game;
  const otherEnd = descend(otherStart, "other", "home");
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

it("重开存档后重飞可改落点，只有从空中作出的那次选择能配对", async () => {
  const home = descend(start, "home", "home");
  expect(home.month).toBe(start.month);
  expect(home.qiJourney.volume!.last).toContain("旧晒席");
  expect(flightArchive(steps.at(-3)!.game, home)).toBeUndefined();
  expect(flightArchive(start, { ...home, month: home.month + 1 })).toBeUndefined();
  await save(start);
  await save(home, flightArchive(start, home));
  const arrived = (await load()).state!;
  const sky = (await flightDeparture(arrived))!;
  expect(sky).toEqual(start);
  await save(sky, { before: arrived, flight: "return" });
  const again = descend((await load()).state!, "cart", "cart");
  expect(again.qiJourney.volume!.last).toContain("车轮");
  await save(again, flightArchive(sky, again));
  expect(await readSlot("archive-arrival-home")).toEqual(arrived);
  expect(await flightDeparture(again)).toEqual(start);
  expect(await listSlots()).toHaveLength(4);
});

it("长途行旅仍按出发和抵达分段，陆路中断不会留下起飞档", () => {
  const practiced = structuredClone(start);
  practiced.wayfaring.swordFlight = "practiced";
  const stopped = structuredClone(practiced);
  for (const mode of ["land", "flight"] as const) {
    const { plan, from, to, months } = travelQuote(practiced, "ferry", mode);
    expect(plan).toBeTruthy();
    stopped.wayfaring.trip = { plan: plan!, from, to, mode, total: months, remaining: 0 };
    expect(flightArchive(practiced, stopped)?.flight).toBe(mode === "flight" ? "depart" : undefined);
  }
  const arrived = structuredClone(practiced);
  arrived.month += stopped.wayfaring.trip!.total;
  arrived.age += stopped.wayfaring.trip!.total;
  arrived.wayfaring.swordFlight = "learned";
  expect(flightArchive(stopped, arrived)?.flight).toBe("arrive");
  expect(flightArchive(practiced, arrived)?.flight).toBe("direct");
});

it("保存失败回滚两档，未配对的导入档不猜出发点，落地前及完整版不建档", async () => {
  await save(start);
  expect(flightArchive(steps.at(-3)!.game, start)).toBeUndefined();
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

it("回顾按当前第一卷的出身、筑基年龄和落地回应书写，不套用无名渡行程", () => {
  const story = retrospect(finish, start);
  expect(story.main).toBe("听松剑经");
  expect(story.rows[0]!.text).toContain("船工");
  expect(story.rows[0]!.text).toContain("我想争天下第一");
  const foundation = finish.proofChronicle!.entries.find(e => e.fact === "foundation")!;
  const years = Math.floor((finish.age - finish.month + foundation.month) / 12);
  expect(story.rows.find(r => r.text.includes("筑基"))?.when).toContain(years + " 岁");
  expect(story.rows.at(-1)!.text).toContain("裴逐风");
  const home = retrospect(descend(start, "home", "home"), null);
  expect(home.rows.at(-1)!.text).toContain("旧晒席");
  expect(JSON.stringify(home)).not.toMatch(/无名渡|陆路需|裴逐风/);
  expect(retrospect(descend(start, "cart", "cart"), start).rows.at(-1)!.text).toContain("车轮");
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
    expect(host.querySelector(".hint")?.textContent).toContain("重新选择去处");
    expect(host.querySelector(".demo-place")?.textContent).toBe("御剑归鞘，仙途方启");
    expect(host.querySelector("ol")?.textContent).toContain("裴逐风");
    host.querySelector<HTMLButtonElement>("button.primary")!.click();
    expect(revisit).toHaveBeenCalledWith(start);
  } finally {
    app.unmount();
    host.remove();
  }
});
