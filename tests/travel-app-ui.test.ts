// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import { readFileSync } from "node:fs";
import App from "../src/App.vue";
import { load, save } from "../src/save";
import { foundationMapCheckpoint } from "../tools/foundation-sites-checkpoint";
import { condensationCheckpoint } from "../tools/golden-core-checkpoint";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, migrateSave, validState, type State } from "../src/core";
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("../src/scene2d/renderer", () => ({
  mountStage: () => ({ destroy() {}, stop() {}, sync() {} }),
}));
let app: VueApp;
const flush = async () => {
  for (let i = 0; i < 12; i++) await nextTick();
};
const button = (label: string) => {
  const found = [
    ...document.querySelectorAll<HTMLButtonElement>("button"),
  ].find(
    (b) =>
      b.textContent?.includes(label) || b.getAttribute("aria-label") === label,
  );
  if (!found) throw Error("Missing " + label);
  return found;
};
const click = async (label: string) => {
  button(label).click();
  await flush();
};
async function mount(s: State) {
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  await click("当前冒险");
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(save).mockReset().mockResolvedValue();
  vi.spyOn(window, "matchMedia").mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
});
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});
it("real App saves departure once, withholds arrival on failed storage, and Esc never opens system menu", async () => {
  await mount(foundationMapCheckpoint());
  document.querySelector<HTMLButtonElement>('[data-hotspot="road"]')!.click();
  await flush();
  const destination = [
    ...document.querySelectorAll<HTMLButtonElement>(".destination-list button"),
  ].find((b) => b.textContent?.includes("晴川药庄"))!;
  destination.click();
  await flush();
  expect(document.querySelector(".travel-map")).not.toBeNull();
  expect(save).not.toHaveBeenCalled();
  vi.mocked(save).mockRejectedValueOnce(Error("旅行存储故障"));
  await click("动身前往");
  expect(document.body.textContent).toContain("旅行存储故障");
  expect(document.querySelector(".travel-map h2")!.textContent).not.toContain(
    "已抵达",
  );
  let resolve!: () => void;
  vi.mocked(save).mockImplementationOnce(
    () => new Promise<void>((r) => (resolve = r)),
  );
  button("动身前往").click();
  button("动身前往").click();
  await flush();
  expect(save).toHaveBeenCalledTimes(2);
  resolve();
  await flush();
  expect(document.querySelector(".travel-map")!.textContent).toMatch(/已抵达|沿路前行/);
  const saved = vi.mocked(save).mock.calls.at(-1)![0];
  expect(validState(saved)).toBe(true);
  expect(saved.foundationJourney.location).toBe("estate");
  document
    .querySelector(".travel-map")!
    .dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
  await flush();
  expect(document.querySelector(".travel-map")).toBeNull();
  expect(document.querySelector("[role=dialog]")).toBeNull();
  expect(document.body.textContent).toContain("晴川药庄");
});
it("real App sea exit opens a quote, persists through its public command and returns to the destination scene", async () => {
  const s = outerSeaCheckpoint();
  s.stones = 1200;
  await mount(s);
  document.querySelector<HTMLButtonElement>('[data-hotspot="path"]')!.click();
  await flush();
  await click("循海路前往外海古渡");
  expect(save).not.toHaveBeenCalled();
  expect(document.querySelector(".story-travel")!.textContent).toContain(
    "54,000",
  );
  expect(document.querySelector(".story-travel h2")?.textContent).toContain("云外石台 → 外海古渡");
  await click("动身前往");
  expect(save).toHaveBeenCalledOnce();
  const saved = vi.mocked(save).mock.calls[0]![0];
  expect(saved.outerSea.location).toBe("ferry");
  expect(saved.month - s.month).toBe(6);
  expect(validState(saved)).toBe(true);
  expect(document.querySelector('.river-flight[data-mode="sail"]')).not.toBeNull();
  // The committed journey is the arrival presentation: an ordinary receipt
  // must neither cover the landing controls nor reappear after entering town.
  expect(document.querySelector(".feedback-layer")).toBeNull();
  expect(document.querySelector(".receipt-dock")).toBeNull();
  await click("步入外海古渡");
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(document.querySelector(".outer-sea")!.textContent).toContain(
    "外海古渡",
  );
  expect(document.querySelector(".feedback-layer")).toBeNull();
  expect(document.querySelector(".receipt-dock")).toBeNull();
  expect(save).toHaveBeenCalledOnce();
});

it.each([
  { chapter: "凝丹筹备", hotspot: "chamber", label: "回听松行前居筹备", from: "snow", months: 2 },
  { chapter: "宗门邀约", hotspot: "host", label: "回山赴约", from: "ferry", months: 1 },
] as const)("$chapter 归山按空路结算，并在存档成功后播放御剑演出", async ({ chapter, hotspot, label, from, months }) => {
  const backup = from === "snow"
    ? migrateSave(JSON.parse(readFileSync("docs/playtest-20261113/normal-save-month583.json", "utf8")))
    : contestCheckpoint(true);
  const trained = dispatch(backup, {
    type: "wayfaring",
    action: { kind: "study" },
    id: "test-train-flight",
  });
  const atDestination = dispatch(trained, {
    type: "foundationJourney",
    action: { kind: "travel", destination: from, mode: "flight" },
    id: "test-fly-outbound",
  });
  expect(atDestination.foundationJourney.location).toBe(from);
  expect(atDestination.wayfaring.swordFlight).toBe("learned");

  await mount(atDestination);
  await click(chapter);
  document.querySelector<HTMLButtonElement>(`[data-hotspot="${hotspot}"]`)!.click();
  await flush();
  await click(label);

  expect(save).not.toHaveBeenCalled();
  expect(document.querySelector(".story-travel")?.textContent).toContain("御剑");
  expect(document.querySelector(".story-travel")?.textContent).toContain(`${months} 月`);
  expect(document.querySelector(".story-travel .river-flight")).toBeNull();

  let finishSave!: () => void;
  vi.mocked(save).mockImplementationOnce(() => new Promise<void>(resolve => { finishSave = resolve; }));
  await click("动身前往");
  expect(save).toHaveBeenCalledOnce();
  expect(document.querySelector(".story-travel .river-flight")).toBeNull();
  finishSave();
  await flush();
  const saved = vi.mocked(save).mock.calls[0]![0];
  expect(saved.foundationJourney.location).toBe("home");
  expect(saved.wayfaring.last).toContain("御剑抵达听松行前居");
  expect(saved.month - atDestination.month).toBe(months);
  expect(validState(saved)).toBe(true);
  expect(document.querySelectorAll('.river-flight[data-mode="flight"]')).toHaveLength(1);
  await click("步入听松行前居");
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(document.querySelector(".story-scenes")?.getAttribute("data-chapter")).toBe("foundation");
  expect(save).toHaveBeenCalledOnce();
});

it("洞府修行的诸宗会赴约入口按海路结算并播放行舟", async () => {
  const s = conclaveCheckpoint();
  s.month = s.outerSea.notice! + 600;
  s.outerSea.reminded = true;
  expect(validState(s)).toBe(true);
  await mount(s);
  await click("洞府修行");
  await click("蒲团 · 打坐修行");
  await click("循道友来信，赴诸宗会谷");
  expect(save).not.toHaveBeenCalled();
  expect(document.querySelector(".story-travel")?.textContent).toContain("循潮行舟");

  await click("动身前往");
  expect(save).toHaveBeenCalledOnce();
  const saved = vi.mocked(save).mock.calls[0]![0];
  expect(saved.conclave.location).toBe("court");
  expect(saved.month - s.month).toBe(2);
  expect(document.querySelectorAll('.river-flight[data-mode="sail"]')).toHaveLength(1);
  await click("步入诸宗会谷");
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(document.querySelector(".story-scenes")?.getAttribute("data-chapter")).toBe("conclave");
  expect(save).toHaveBeenCalledOnce();
});

it("洞府修行的周天目标可从行前居御剑去古道，抵达后仍须亲自贯通", async () => {
  const backup = migrateSave(
    JSON.parse(readFileSync("docs/pact-continuation-20261113/normal-save-month978.json", "utf8")),
  );
  const home = dispatch(backup, {
    type: "foundationJourney",
    action: { kind: "travel", destination: "home", mode: "land" },
    id: "test-prepare-at-home",
  });
  const trained = dispatch(home, { type: "wayfaring", action: { kind: "study" }, id: "test-train-sword" });
  trained.foundationJourney.cultivation = 500;
  expect(validState(trained)).toBe(true);
  await mount(trained);
  await click("洞府修行");
  await click("蒲团 · 打坐修行");
  await click("前往云外古道");
  expect(save).not.toHaveBeenCalled();
  expect(document.querySelector(".story-travel")?.textContent).toContain("御剑");
  await click("动身前往");
  expect(save).toHaveBeenCalledOnce();
  const saved = vi.mocked(save).mock.calls[0]![0];
  expect(saved.foundationJourney.location).toBe("frontier");
  expect(saved.foundationJourney.condensation).toBe(false);
  expect(saved.month - trained.month).toBe(2);
  expect(document.querySelectorAll('.river-flight[data-mode="flight"]')).toHaveLength(1);
  await click("步入云外古道");
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(save).toHaveBeenCalledOnce();
});

it("初入仙途指引下山去坊市时播放短途行走，且不推进年月", async () => {
  vi.mocked(window.matchMedia).mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
  const s = createCultivator("坊市问路", "wood");
  s.adventure.step = "done";
  s.adventure.road.thanked = true;
  s.journey.learning.book = true;
  s.qiJourney.narrative.initiation.admission = "deferred";
  await mount(s);
  await click("洞府修行");
  await click("案几 · 修行与杂务");
  await click("循缺角航图去坊市");
  expect(save).toHaveBeenCalledOnce();
  const saved = vi.mocked(save).mock.calls[0]![0];
  expect(saved.adventure.road.stage).toBe("market");
  expect(saved.month).toBe(s.month);
  expect(document.querySelector(".story-travel")?.textContent).toContain("沿路行走");
  expect(document.querySelector(".story-travel .path-traveler")).not.toBeNull();
  await click("进入山下坊市");
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(save).toHaveBeenCalledOnce();
});

it("从标题导入另一份已归山的存档，直接继续该档，不播放药圃返程", async () => {
  const chamber = condensationCheckpoint();
  const garden = structuredClone(chamber);
  Object.assign(garden.goldenCore, {
    expedition: "path", route: "share", duel: { hp: 1, enemy: 100, turn: 0, effect: "" },
  });
  expect(validState(garden)).toBe(true);
  vi.mocked(load).mockResolvedValue({ state: garden, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
  Object.defineProperty(input, "files", { value: [new File([JSON.stringify(chamber)], "角色.json")] });
  vi.stubGlobal("confirm", () => true);
  try {
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    await flush();
    expect(document.querySelector('[aria-label="剧情旅行"]')).toBeNull();
    await click("继续游戏");
    expect(document.querySelector('[aria-label="剧情旅行"]')).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});
