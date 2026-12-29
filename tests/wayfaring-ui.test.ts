// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import { travelPlaybackDuration } from "../src/wayfaring/playback";
import TravelMap from "../src/wayfaring/TravelMap.vue";
import StoryTravelMap from "../src/wayfaring/StoryTravelMap.vue";
import { storyRoute } from "../src/wayfaring/story-routes";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import PathTraveler from "../src/presentation/movement/PathTraveler.vue";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { dispatch, type Intent } from "../src/core";
let cleanup = () => {};
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function frames() {
  vi.stubGlobal("Image", class { onload?:()=>void; onerror?:()=>void; set src(_:string){queueMicrotask(()=>this.onload?.());} });
  const queue = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    queue.set(++id, cb);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (n: number) => queue.delete(n));
  vi.spyOn(window, "matchMedia").mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
  return {
    queue,
    tick: (t: number) => {
      const jobs = [...queue.values()];
      queue.clear();
      jobs.forEach((cb) => cb(t));
    },
  };
}
it("preview and failed save leave state and actor unchanged; only settled arrival plays the itinerary", async () => {
  const raf = frames(),
    game = shallowRef(journeyCheckpoint("male", false, "wood", "spring")),
    before = structuredClone(game.value),
    close = vi.fn(),
    commands: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () =>
      h(TravelMap, {
        game: game.value,
        busy: false,
        destination: "ferry",
        onClose: close,
        onAct: (i: Intent) => commands.push(i),
      }),
  });
  app.mount(host);
  cleanup = () => {
    app.unmount();
    host.remove();
  };
  await nextTick();
  expect(host.textContent).toContain("3600 里");
  expect(host.textContent).toContain("3 月");
  const actor = () =>
    host.querySelector(".path-traveler")!.getAttribute("transform");
  const origin = actor();
  const button = [...host.querySelectorAll("button")].find(
    (b) => b.textContent === "动身前往",
  )!;
  button.click();
  await nextTick();
  expect(commands).toHaveLength(1);
  expect(game.value).toEqual(before);
  expect(raf.queue.size).toBe(0);
  expect(actor()).toBe(origin);
  game.value = dispatch(game.value, { ...commands[0], id: "saved" });
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(host.querySelector('.river-flight')).toBeNull();
  expect(actor()).toBe(origin);
  expect(host.textContent).toContain('你沿着石梁承重的那一侧过了河');
  expect(raf.queue.size).toBe(1);
  const began = performance.now();
  raf.tick(began + 1000);
  await nextTick();
  expect(actor()).not.toBe(origin);
  expect(host.textContent).toContain('沿路前行');
  raf.tick(began + travelPlaybackDuration(3600, 'land', game.value.realm) + 1000);
  await nextTick();
  expect(host.textContent).toContain('行程已抵达');
  expect(host.textContent).not.toContain('进入无名渡');
  expect(close).toHaveBeenCalledOnce();
  expect(host.querySelector(':scope > .travel-map > footer .travel-playback-actions')).not.toBeNull();
  expect(host.querySelector('.travel-layout aside .travel-playback-actions')).toBeNull();
  expect(raf.queue.size).toBe(0);
  expect(commands).toHaveLength(1);
});
it("末月收到内比传讯，剩余零月的步行只在续行保存后完成", async () => {
  frames();
  const start = journeyCheckpoint("male", false, "wood", "spring");
  start.journey.branch = "dan";
  Object.assign(start.sectContest, {
    source: "return", edition: 1, announced: start.month - 117,
    stage: "invited", starts: start.month + 3, reminded: false,
  });
  const game = shallowRef(dispatch(start, {
    id: "depart", type: "foundationJourney",
    action: { kind: "travel", destination: "ferry", mode: "land" },
  }));
  expect(game.value.wayfaring.trip?.remaining).toBe(0);
  const send = vi.fn();
  const host = document.createElement("div");
  const busy = shallowRef(false), close = vi.fn();
  const app = createApp({ render: () => h(TravelMap, {
    game: game.value, busy: busy.value, quoted: true, destination: "ferry", onAct: send, onClose: close,
  }) });
  app.mount(host);
  cleanup = () => app.unmount();
  expect(send).not.toHaveBeenCalled();
  host.querySelector<HTMLButtonElement>(".depart")!.click();
  await nextTick();
  expect(host.textContent).not.toContain("已抵达");
  busy.value = true;
  game.value = dispatch(game.value, { ...send.mock.calls[0]![0], id: "resume" });
  await nextTick();
  expect(game.value.month).toBe(start.month + 3);
  expect(host.textContent).toContain("行程已抵达");
  expect(host.textContent).not.toContain("暂停演出");
  expect(close).not.toHaveBeenCalled();
  busy.value = false;
  await nextTick();
  expect(close).toHaveBeenCalledOnce();
  expect(send).toHaveBeenCalledOnce();
});
it("shows story travel cost beside the departure button and keeps arrival actions in the footer", async () => {
  frames();
  const game = journeyCheckpoint();
  const route = storyRoute(game, { type: "road", action: "market" });
  expect(route).not.toBeNull();
  const arrived = shallowRef(false);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(StoryTravelMap, {
    game, route: { ...route!, stones: 6, mode: "walk" }, arrived: arrived.value, busy: false,
  }) });
  app.mount(host);
  cleanup = () => app.unmount();
  const footer = host.querySelector("footer")!;
  expect(footer.textContent).toContain("灵石 6");
  expect(footer.querySelector(".depart")).not.toBeNull();
  expect(host.querySelector("aside")?.textContent).not.toContain("抵达时结算");
  arrived.value = true; await nextTick();
  expect(footer.querySelector(".travel-playback-actions")?.textContent).toContain("跳过演出");
});
it("关闭途中路图后可从场景标题区续行，且不会重复预告已收到的会讯", async () => {
  const game = journeyCheckpoint("male", false, "wood", "spring");
  game.journey.branch = "dan";
  Object.assign(game.sectContest, {
    source: "return", edition: 1, stage: "invited",
    announced: game.month - 119, starts: game.month + 1, reminded: false,
  });
  const stopped = dispatch(game, {
    id: "meet-on-road", type: "foundationJourney",
    action: { kind: "travel", destination: "ferry", mode: "land" },
  });
  expect(stopped.wayfaring.trip?.remaining).toBe(2);
  const host = document.createElement("div");
  const app = createApp(FoundationPanel, { game: stopped, busy: false });
  app.mount(host);
  cleanup = () => app.unmount();
  expect(host.querySelector(".where")?.textContent).toContain("已从听松行前居动身，正往无名渡去");
  expect(host.textContent).not.toContain("途中将收到内比传讯");
  [...host.querySelectorAll<HTMLButtonElement>(".travel-map header button")]
    .find(button => button.textContent?.trim() === "收起地图")!.click();
  await nextTick();
  expect(host.querySelector(".travel-map")).toBeNull();
  const resume = [...host.querySelectorAll<HTMLButtonElement>(".narrative-heading button")]
    .find(button => button.textContent?.trim() === "展开途中路图");
  expect(resume).toBeDefined();
  resume!.click();
  await nextTick();
  expect(host.querySelector(".where")?.textContent).toContain("已从听松行前居动身，正往无名渡去");
});

it("generic playback pauses, resumes and releases its frame and visibility listener", async () => {
  const raf = frames(),
    finished = vi.fn(),
    remove = vi.spyOn(document, "removeEventListener");
  const host = document.body.appendChild(document.createElement("div"));
  const instance = shallowRef<InstanceType<typeof PathTraveler> | null>(null);
  const app = createApp({
    render: () =>
      h("svg", [
        h(PathTraveler, {
          ref: instance,
          points: [
            { x: 0, y: 0 },
            { x: 100, y: 0 },
          ],
          mode: "flight",
          image: "/hero.webp",
          playing: true,
          duration: 1000,
          onFinished: finished,
        }),
      ]),
  });
  app.mount(host);
  cleanup = () => {
    host.remove();
  };
  await nextTick();
  raf.tick(1);
  raf.tick(501);
  expect(host.querySelector("g")!.getAttribute("transform")).not.toContain(
    "100",
  );
  instance.value!.pause();
  expect(raf.queue.size).toBe(0);
  instance.value!.pause();
  expect(raf.queue.size).toBe(1);
  instance.value!.finish();
  await nextTick();
  expect(finished).toHaveBeenCalledTimes(1);
  expect(raf.queue.size).toBe(0);
  app.unmount();
  expect(remove).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
  expect(raf.queue.size).toBe(0);
});
it("reduced motion arrives without scheduling an animation", async () => {
  const raf = frames();
  vi.spyOn(window, "matchMedia").mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
  const done = vi.fn(),
    host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () =>
      h("svg", [
        h(PathTraveler, {
          points: [
            { x: 0, y: 0 },
            { x: 20, y: 10 },
          ],
          mode: "walk",
          image: "/hero.webp",
          playing: true,
          onFinished: done,
        }),
      ]),
  });
  app.mount(host);
  cleanup = () => {
    app.unmount();
    host.remove();
  };
  await nextTick();
  expect(raf.queue.size).toBe(0);
  expect(done).toHaveBeenCalledTimes(1);
  expect(host.querySelector("g")!.getAttribute("transform")).toBe(
    "translate(20 10)",
  );
});
it("keyboard destination selection only previews; Escape closes without reaching global shortcuts", async () => {
  frames();
  const game = dispatch(journeyCheckpoint("male", false, "wood", "spring"), {id:"learn-inland",type:"foundationJourney",action:{kind:"travel",destination:"ferry"}});
  const act = vi.fn(),
    close = vi.fn(),
    globalKey = vi.fn();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () =>
      h(TravelMap, { game, busy: false, onAct: act, onClose: close }),
  });
  app.mount(host);
  window.addEventListener("keydown", globalKey);
  cleanup = () => {
    app.unmount();
    host.remove();
    window.removeEventListener("keydown", globalKey);
  };
  const site = host.querySelector('[role="button"][aria-label="雪线旧门"]')!;
  site.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    }),
  );
  await nextTick();
  expect(site.getAttribute("aria-pressed")).toBe("true");
  expect(host.querySelector("select")!.value).toBe("snow");
  expect(act).not.toHaveBeenCalled();
  site.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(close).toHaveBeenCalledOnce();
  expect(globalKey).not.toHaveBeenCalled();
});
it("the shared clock advances loaded walk frames and flight takes off and lands without another timer", async () => {
  const raf = frames(),
    host = document.body.appendChild(document.createElement("div"));
  const routePoints = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
  ];
  const mode = shallowRef<"walk" | "flight">("walk"),
    instance = shallowRef<InstanceType<typeof PathTraveler> | null>(null);
  const app = createApp({
    render: () =>
      h("svg", [
        h(PathTraveler, {
          ref: instance,
          points: routePoints,
          image: "/still.webp",
          walkSheet: "/walk.png",
          mode: mode.value,
          playing: true,
          duration: 1000,
        }),
      ]),
  });
  app.mount(host);
  cleanup = () => {
    app.unmount();
    host.remove();
  };
  await nextTick();
  const sheet = host.querySelector("svg svg image")!;
  sheet.dispatchEvent(new Event("load"));
  await nextTick();
  const crop = host.querySelector("svg svg")!;
  const first = crop.getAttribute("viewBox");
  raf.tick(1);
  raf.tick(301);
  await nextTick();
  expect(crop.getAttribute("viewBox")).not.toBe(first);
  instance.value!.pause();
  expect(raf.queue.size).toBe(0);
  mode.value = "flight";
  await nextTick();
  expect(
    host.querySelector(".path-traveler > g")!.getAttribute("transform"),
  ).toBe("translate(0 -18)");
  instance.value!.finish();
  await nextTick();
  expect(
    host.querySelector(".path-traveler > g")!.getAttribute("transform"),
  ).toBe("translate(0 0)");
  expect(raf.queue.size).toBe(0);
});

it.each([
  { months: 0, skip: false },
  { months: 1, skip: false },
  { months: 0, skip: true },
])('近郊步行 $months 月，跳过 $skip，付费及免费都只关闭一次', async ({ months, skip }) => {
  const { default: StoryTravelMap } = await import('../src/wayfaring/StoryTravelMap.vue');
  const raf = frames(), closed = vi.fn(), depart = vi.fn();
  const game = journeyCheckpoint('male', false, 'wood', 'spring');
  const route = { domain: 'opening' as const, intent: {type:'adventure' as const, action:'depart' as const}, from:'a',to:'b',title:'近郊',sites:[{id:'a',name:'起点',x:0,y:0},{id:'b',name:'终点',x:100,y:100}],path:['a','b'],distance:15,months,stones:0,herbs:0,error:'',note:'',mode:'walk' as const,startProgress:0 };
  const host=document.body.appendChild(document.createElement('div'));
  const app=createApp(StoryTravelMap,{game,route,busy:false,arrived:true,onClose:closed,onDepart:depart});
  app.mount(host);cleanup=()=>{app.unmount();host.remove()};
  await new Promise(resolve=>setTimeout(resolve,0));
  const began = performance.now();
  raf.tick(began + 3000);
  await nextTick();
  await nextTick();
  expect(closed).not.toHaveBeenCalled();
  expect(host.textContent).toContain('暂停演出');
  if (skip) {
    const enter = [...host.querySelectorAll('button')].find(b => b.textContent === '跳过演出');
    enter!.click();
  } else {
    raf.tick(began + 5300);
    await nextTick();
    await nextTick();
    expect(host.textContent).not.toContain('暂停演出');
  }
  await nextTick();
  expect(closed).toHaveBeenCalledOnce();
  expect(depart).not.toHaveBeenCalled();
});

it("已标价的路牌遇到会讯时先展示提醒，由玩家决定是否动身", async () => {
  frames();
  const game = journeyCheckpoint();
  game.journey.branch = "dan";
  Object.assign(game.sectContest, {
    source: "return", edition: 1, announced: game.month - 117,
    stage: "invited", starts: game.month + 3, reminded: false,
  });
  const send = vi.fn();
  const host = document.createElement("div");
  const app = createApp(TravelMap, { game, busy: false, destination: "ferry", quoted: true, onAct: send });
  app.mount(host);
  cleanup = () => app.unmount();
  expect(send).not.toHaveBeenCalled();
  expect(host.querySelector("footer [role=status]")?.textContent).toContain("内比传讯");
  host.querySelector<HTMLButtonElement>(".depart")!.click();
  expect(send).toHaveBeenCalledOnce();
});
