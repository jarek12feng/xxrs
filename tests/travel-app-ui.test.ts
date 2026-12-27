// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import { readFileSync } from "node:fs";
import App from "../src/App.vue";
import { load, save } from "../src/save";
import { foundationMapCheckpoint } from "../tools/foundation-sites-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { condensationCheckpoint } from "../tools/golden-core-checkpoint";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { narrativeMapNodes } from "../src/wayfaring/narrative-map";
import { assemblyArrival } from "../src/conclave/arrival";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { innerFeedbackCheckpoint } from "../docs/late-inner-feedback-20261118/checkpoint";
import { lizhaoQuote, type LizhaoAction } from "../src/lizhao/rules";
import { createCultivator } from "../tools/cultivator-fixture";
import { openingRun } from "../tools/opening-pace";
import { dispatch, migrateSave, validState, type State } from "../src/core";
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("../src/scene2d/renderer", () => ({
  mountStage: () => ({ destroy() {}, stop() {}, sync() {} }),
}));
let app: VueApp;
const flush = async () => {
  for (let i = 0; i < 12; i++) await nextTick();
  await vi.dynamicImportSettled();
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

it.each([
  { label: "雇伴同行", action: { kind: "respond", response: "company" }, destination: "伏潮湾", outcome: "同船作证" },
  { label: "先赴浅礁设伏", action: { kind: "respond", response: "ambush" }, destination: "伏潮湾", outcome: "回潮礁位" },
  { label: "绕北侧旧航道", action: { kind: "bypass" }, destination: "离照港", outcome: "韩砺舟在伏潮湾扑了个空" },
] satisfies { label: string; action: LizhaoAction; destination: string; outcome: string }[])("$label按原报价保存后播放行舟并保留落地反馈", async ({ label, action, destination, outcome }) => {
  const s = innerFeedbackCheckpoint("han");
  const quote = lizhaoQuote(s, action);
  await mount(s);
  await click("药船修士");
  await click(label);
  expect(save).not.toHaveBeenCalled();
  expect(document.querySelector(".story-travel")?.textContent).not.toMatch(/路程 0 里|里程见行程/);
  if (action.kind === "bypass")
    expect(document.querySelector(".story-travel h2")?.textContent).toContain("离照港 往返 北侧旧航道");
  await click("动身前往");
  expect(save).toHaveBeenCalledOnce();
  const atDestination = vi.mocked(save).mock.calls[0]![0];
  expect(atDestination.month - s.month).toBe(quote.months);
  expect(s.stones - atDestination.stones).toBe(quote.stones);
  const bay = narrativeMapNodes(atDestination).find(site => site.key === "fuchao-bay")!;
  expect(bay.visited).toBe(action.kind === "respond");
  expect(bay.current).toBe(action.kind === "respond");
  expect(bay.image).toBe("/art/review-fixes/fuchao-bay.webp");
  expect(bay.condition).toContain(action.kind === "respond" ? "韩砺舟" : "北侧旧航道");
  expect(validState(atDestination)).toBe(true);
  expect(document.querySelector('.river-flight[data-mode="sail"][data-phase="arrived"] .flight-caption')?.textContent).toContain(outcome);
  await click(`步入${destination}`);
  expect(document.querySelector(".story-travel")).toBeNull();

  if (action.kind !== "respond") return;
  if (action.response === "ambush") {
    await click("韩砺舟 · 人族修士");
    await click("应战韩砺舟");
    const beforeRetreat = vi.mocked(save).mock.calls.at(-1)![0];
    expect(beforeRetreat.lizhao.duel?.kind).toBe("han");
    expect(button("撤回港口").textContent).toContain("不耗年月、不加伤");
    await click("撤回港口");
    expect(document.querySelector(".story-travel")).toBeNull();
    await click("查看归途");
    expect(document.querySelector('.river-flight[data-mode="sail"] .flight-caption')?.textContent).toContain("不新增伤势与材料损失");
    const afterRetreat = vi.mocked(save).mock.calls.at(-1)![0];
    expect(afterRetreat).toMatchObject({ month: beforeRetreat.month, injury: beforeRetreat.injury,
      herbs: beforeRetreat.herbs, lizhao: { location: "harbor", pursuit: "warned", duel: null } });
    await click("步入离照港");
    expect(save).toHaveBeenCalledTimes(3);
    return;
  }
  await click("归港航路");
  await click("循退路回港");
  expect(save).toHaveBeenCalledTimes(2);
  const returned = vi.mocked(save).mock.calls[1]![0];
  expect(returned).toMatchObject({ month: atDestination.month, injury: atDestination.injury,
    stones: atDestination.stones, herbs: atDestination.herbs, lizhao: {
      location: "harbor", pursuit: "warned", reagent: atDestination.lizhao.reagent,
    } });
  expect(document.querySelector('.river-flight[data-mode="sail"] .flight-caption')?.textContent).toContain("不新增伤势与材料损失");
  await click("步入离照港");
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(save).toHaveBeenCalledTimes(2);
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
  const player = document.querySelector<HTMLElement>(".foundation-player")!;
  expect(player.style.left).toBe("82%");
  expect(player.style.top).toBe("88%");
  expect(save).toHaveBeenCalledOnce();
});

it("备妥归潮行装后打开航图，紧凑回执不再盖住动身按钮", async () => {
  const s = conclaveCheckpoint();
  s.month = s.outerSea.notice! + 600;
  s.outerSea.reminded = true;
  s.conclave = { ...s.conclave, location: "court", introduced: true, wins: 2, route: "shelter" };
  s.stones = 2400;
  s.herbs = 8;
  expect(validState(s)).toBe(true);
  await mount(s);
  await click("归潮秘境入口");
  await click("筹备归潮行装");
  expect(document.querySelector(".receipt-dock")?.textContent).toContain("行装已备");
  await click("归潮秘境入口");
  await click("循已知路线入归潮秘境");
  expect(document.querySelector(".receipt-dock")).toBeNull();
  await click("动身前往");
  expect(vi.mocked(save).mock.lastCall?.[0]).toMatchObject({
    month: s.month + 8,
    conclave: { location: "vault" },
  });
});

it.each(["首赴","重访"])("减弱动态下从洞府赴诸宗会，%s只结算一次海路并落地", async visit => {
  const s = structuredClone(conclaveCheckpoint());
  if (visit === "重访") {
    s.log.unshift({kind:"major",month:s.month,text:assemblyArrival});
    s.log=s.log.slice(0,180);
  }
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
  if (visit === "首赴") {
    expect(document.querySelector('.river-flight')).toBeNull();
    // 减弱动态效果下首赴直接落地，既不放专场也不再补一次行舟。
    expect(saved.log.some(entry=>entry.text===assemblyArrival)).toBe(true);
    expect(document.querySelector('[data-cinema]')).toBeNull();
  } else {
    expect(document.querySelector('[data-cinema]')).toBeNull();
    expect(document.querySelectorAll('.river-flight[data-mode="sail"]')).toHaveLength(1);
    await click("步入诸宗会谷");
  }
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(document.querySelector(".story-scenes")?.getAttribute("data-chapter")).toBe("conclave");
  expect(save).toHaveBeenCalledOnce();
});

it("照玄遗府归山时地图保留至御剑抵达，退出不再消费月份", async () => {
  const s = migrateSave(JSON.parse(readFileSync("docs/zhaoxuan-crossing-20261120/before-entry.json", "utf8")));
  s.wayfaring.swordFlight = "learned";
  expect(validState(s)).toBe(true);
  await mount(s);
  document.querySelector<HTMLButtonElement>('[data-hotspot="leave"]')!.click();
  await flush();
  await click("展开行旅地图");
  const destination = document.querySelector<HTMLSelectElement>(".travel-map select")!;
  destination.value = "home";
  destination.dispatchEvent(new Event("change", { bubbles: true }));
  await flush();
  await click("动身前往");
  const saved = vi.mocked(save).mock.calls[0]![0];
  expect(saved.secretPact.site).toBe("away");
  expect(saved.foundationJourney.location).toBe("home");
  expect(document.querySelector('.travel-map .river-flight[data-mode="flight"]')).not.toBeNull();
  await click("步入听松行前居");
  expect(document.querySelector(".travel-map")).toBeNull();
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

it("洞府回到缺药的坊市时直达分拣，不代接差事", async () => {
  await mount(openingRun("spring", false).commission);
  await click("洞府修行");
  const link = document.querySelector<HTMLButtonElement>(".cultivation-summary .opening-outing");
  expect(link?.textContent).toContain("分拣");
  link!.click();
  await flush();
  expect(document.querySelector(".loop-job h4")?.textContent).toContain("分拣潮药");
  expect(save).not.toHaveBeenCalled();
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
  expect(document.querySelector(".road-panel")?.textContent).toContain("茶棚边有人摊开了一张图");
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


it("从无名渡游戏内导回另一快照，按该档重新定位传承室", async () => {
  const player = journeyPlayer();
  player.act({ kind: "travel", destination: "ferry" });
  player.fight("well");
  const older = player.state;
  player.act({ kind: "sister" });
  expect(player.state.foundationJourney.sister).toBe("promised");
  await mount(player.state);
  await click("回无名渡码头");
  expect(document.querySelector('.story-scenes [aria-label="无名渡"]')).not.toBeNull();

  const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
  Object.defineProperty(input, "files", { value: [new File([JSON.stringify(older)], "角色.json")] });
  vi.stubGlobal("confirm", () => true);
  try {
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    await flush();
    expect(vi.mocked(save).mock.calls[0]?.[0].foundationJourney.sister).toBe("none");
    expect(document.querySelector('.story-scenes [aria-label="沉井传承室"]')).not.toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("青嶂关护送中途赴约，答复后显示已耗年月、未扣补给和重新筹备的费用", async () => {
  const { expeditionSession } = await import("../tools/expedition-simulation");
  const p = expeditionSession();
  p.send({ type: "road", action: "pass" });
  p.send({ type: "expedition", action: "accept" });
  const initial = p.state;
  expect(initial.month).toBe(2);
  await mount(initial);
  await click("药车与行装");
  expect(document.querySelector(".expedition-panel")?.textContent).toContain("首胜谢礼");
  expect(document.querySelector(".expedition-panel")?.textContent).toContain("归元灵瓶");
  await click("护送药车，动身迎战");
  const map = () => document.querySelector(".story-travel");
  expect(map()?.querySelector("h2")?.textContent).toContain("青嶂关 → 山道护送");
  expect(map()?.querySelector(".passage-report")).toBeNull();
  await click("动身前往");
  const interrupted = vi.mocked(save).mock.calls.at(-1)![0];
  expect(interrupted).toMatchObject({
    month: 3, stones: initial.stones, pending: { kind: "meeting" },
    expedition: { duel: null, attempts: 0 },
  });
  await click("买药相助，约定同行");
  const report = map()?.querySelector(".passage-report")?.textContent;
  expect(report).toContain("筹备已用一月，未扣补给灵石");
  expect(report).toContain("再次动身须另备一月");
  expect(report).toContain("另为陆迟买药，花去灵石 8 下品");
  expect(map()?.textContent).toContain("再耗 1 月");
  expect(map()?.textContent).toContain("灵石 2 下品");
  expect(vi.mocked(save).mock.calls.at(-1)![0].stones).toBe(initial.stones - 8);
  await click("重新动身");
  expect(map()).toBeNull();
  const arrived = vi.mocked(save).mock.calls.at(-1)![0];
  expect(arrived).toMatchObject({
    month: 4, stones: initial.stones - 8 - 2,
    expedition: { duel: { turn: 0 }, attempts: 1 },
  });
  expect(validState(arrived)).toBe(true);
  await click("撤回整备");
  expect(document.querySelector(".battle-settlement")?.textContent).toContain("回青嶂关检查伤势与补给");
});
