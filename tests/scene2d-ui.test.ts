import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect, vi } from "vitest";
const renderer = vi.hoisted(() => ({
  move: vi.fn(),
  walkTo: vi.fn(),
  nudge: vi.fn(),
  stop: vi.fn(),
  skipWalk: vi.fn(),
  skipPerformance: vi.fn(),
  destroy: vi.fn(),
  settle: vi.fn(),
  sync: vi.fn(),
  mount: vi.fn(),
}));
vi.mock("../src/scene2d/renderer", () => ({
  mountStage: (...args: unknown[]) => {
    renderer.mount(...args);
    return renderer;
  },
}));
import OpeningScene from "../src/scene2d/OpeningScene.vue";
import { pharmacyPoint, bellPosition } from "../src/scene2d/apothecary-bell";
import { shrineGateArea, shrineGateCenter, shrineHerbsArea } from "../src/scene2d/shrine-props";
import { dispatch, migrateSave, type Intent } from "../src/core";
const flush = async () => {
  for (let i = 0; i < 8; i++) await nextTick();
};
it.each([[1280, 720], [1920, 1080], [390, 844]])(
  "lines up the bell and shrine targets with their artwork at %i×%i",
  (width, height) => {
    const bell = bellPosition(width, height);
    const seed = pharmacyPoint(width, height, "seed");
    expect(seed.x).toBeGreaterThan(bell.x);
    expect(seed.y).toBeGreaterThan(bell.y);
    expect(seed.y).toBeLessThan(height / 2);
    const gate = shrineGateCenter(width, height);
    const doorway = shrineGateArea(width, height);
    expect(gate.x).toBeGreaterThan(doorway.left);
    expect(gate.x).toBeLessThan(doorway.left + doorway.width);
    expect(gate.y).toBeGreaterThan(doorway.top);
    expect(gate.y).toBeLessThan(doorway.top + doorway.height);
    const herbs = shrineHerbsArea(width, height, { x: 64, y: 76 });
    expect(herbs.width).toBeGreaterThanOrEqual(44);
    expect(herbs.left + herbs.width / 2).toBeCloseTo(width * .64);
    expect(herbs.top).toBeLessThan(height * .76);
  },
);
it('等查篓存档成功后少年才走近，失败时不触发陆迟看布', async () => {
  vi.clearAllMocks();
  const game = shallowRef(createGame('初遇','wood',42));
  game.value = dispatch(game.value,{type:'adventure',action:'enter',id:'arrive'});
  const act = vi.fn();
  const host = document.createElement('div');
  const app = createApp({ render: () => h(OpeningScene,{game:game.value,busy:false,onAct:act}) });
  app.mount(host);
  try {
    await vi.waitFor(() => expect(renderer.mount).toHaveBeenCalledOnce());
    host.querySelector<HTMLButtonElement>('[data-object="basket"]')!.click();
    await flush();
    expect(act).toHaveBeenCalledWith({type:'adventure',action:'inspect'});
    expect(renderer.move).not.toHaveBeenCalled();
    expect(renderer.sync).not.toHaveBeenCalledWith(expect.objectContaining({basketSearched:true}));
    game.value = dispatch(game.value,{type:'adventure',action:'inspect',id:'reveal'});
    await flush();
    expect(renderer.move).toHaveBeenCalledWith(31,76);
    expect(renderer.sync).toHaveBeenCalledWith(expect.objectContaining({basketSearched:true}));
    expect(act).toHaveBeenCalledOnce();
  } finally { app.unmount(); }
});

it('opening speech can be read without a command and asking produces ordered turns only after saved response', async () => {
  const game = shallowRef(createGame('初遇', 'wood', 42));
  game.value = dispatch(game.value, { type: 'adventure', action: 'enter', id: 'dialogue-enter' });
  const host = document.createElement('div');
  let serial = 0;
  const act = vi.fn((intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: `dialogue-ask-${++serial}` }); });
  const app = createApp({ render: () => h(OpeningScene, { game: game.value, busy: false, onAct: act }) });
  app.mount(host); await flush();
  try {
    const person = host.querySelector<HTMLButtonElement>('[data-object="luchi"]')!;
    expect(person.querySelector('.object-dot')).toBeNull();
    expect(host.querySelector('[data-object="basket"] img')).not.toBeNull();
    expect(person.getAttribute('aria-label')).toBe('陆迟');
    await new Promise(resolve => setTimeout(resolve, 0));
    const ready = renderer.mount.mock.calls.at(-1)![2] as (boxes: Record<string, object>) => void;
    ready({ luchi: { left: '55%', top: '42%', width: '10%', height: '30%' } });
    await flush();
    expect([person.style.left, person.style.top, person.style.width, person.style.height])
      .toEqual(['55%', '42%', '10%', '30%']);
    person.click(); await flush();
    const before = JSON.stringify(game.value);
    expect(await readDialogue(host)).toContain('这铃');
    expect(act).not.toHaveBeenCalled();
    expect(JSON.stringify(game.value)).toBe(before);
    host.querySelector<HTMLButtonElement>('[aria-label="问起铃声 · 询问陆迟 · 听他讲经过"]')!.click(); await flush();
    expect(act).toHaveBeenCalledOnce();
    host.querySelector<HTMLButtonElement>('.spoken-line')!.click(); await flush();
    expect(host.querySelector('.spoken-visible')!.textContent).toContain('我爹说');
    expect(host.querySelector('.spoken-visible')!.textContent).not.toContain('还当是他回来了');
    const saved = JSON.stringify(game.value);
    expect(await readDialogue(host)).toContain('还当是他回来了');
    expect(host.querySelector('.immediate-response')).toBeNull();
    expect(host.querySelector('.conversation-actions')?.textContent).toContain('揭开篓口的湿布');
    expect(host.querySelector('.conversation-actions')?.textContent).not.toContain('问起铃声');
    expect(JSON.stringify(game.value)).toBe(saved);
    host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click(); await flush();
    host.querySelector<HTMLButtonElement>('[data-object="luchi"]')!.click(); await flush();
    expect(await readDialogue(host)).toContain('还当是他回来了');
    expect(act).toHaveBeenCalledOnce();
    expect(JSON.stringify(game.value)).toBe(saved);
  } finally { app.unmount(); }
});

it("shows the missed tracks and broken cord signal at the shrine on arrival and reload", async () => {
  const game = shallowRef(createGame("雾林", "wood", 42));
  const act = (intent: Intent) => {
    game.value = dispatch(game.value, { ...intent, id: `mist-path-${game.value.seen.length}` });
  };
  for (const action of ["inspect", "depart", "guide", "prepare", "depart"] as const) {
    act({ type: "adventure", action });
  }
  const host = document.createElement("div");
  const mount = () => createApp({ render: () => h(OpeningScene, { game: game.value, busy: false, onAct: act }) });
  const arrived = mount();
  arrived.mount(host);
  const visibleFailure = () => {
    const status = host.querySelector('.scene-objective [role="status"]');
    expect(status?.textContent).toContain("同一个缺角的左鞋印");
    expect(status?.textContent).toContain("横在跟前的松针也还在原处");
    expect(status?.textContent).toContain("没等到第二下");
    expect(host.querySelector(".opening-receipt")).toBeNull();
  };
  try {
    await flush();
    host.querySelector<HTMLButtonElement>('[data-object="prints"]')!.click();
    await flush();
    expect(host.querySelector(".observation")?.textContent).toContain("一根松针");
    host.querySelector<HTMLButtonElement>('[aria-label="沿脚印上坡 · 沿着脚印往坡上走"]')!.click();
    await flush();
    visibleFailure();
  } finally { arrived.unmount(); }

  game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
  renderer.mount.mockClear();
  const resumed = mount();
  resumed.mount(host);
  try {
    await flush();
    visibleFailure();
    expect(game.value.adventure.ready).toBe(false);
    expect(game.value.month).toBe(0);
    await vi.waitFor(() => expect(renderer.mount.mock.calls.at(-1)?.[2]).toBeTypeOf("function"));
    const bounds = {left:"17%",top:"36%",width:"6%",height:"30%"};
    const report = renderer.mount.mock.calls.at(-1)![2] as (b: { exit: typeof bounds }) => void;
    report({exit:bounds});
    await flush();
    const lu = host.querySelector<HTMLButtonElement>('[aria-label="陆迟 · 外阶归绳"]')!;
    expect(lu.classList.contains("person-body")).toBe(true);
    expect(lu.classList.contains("exit")).toBe(false);
    expect(lu.style.left).toBe("17%");
    lu.click();
    await flush();
    const choice = (label: string) => [...host.querySelectorAll<HTMLButtonElement>(".object-actions button")]
      .find(b => b.textContent?.includes(label));
    expect(choice("撤回药庐")).toBeDefined();
    choice("一把拉紧")!.click();
    await flush();
    expect(game.value.adventure.ready).toBe(false);
    expect(choice("去看阵门")).toBeUndefined();
    choice("轻扯两下")!.click();
    await flush();
    expect(game.value.adventure.ready).toBe(true);
    const recovered = game.value;
    choice("去看阵门")!.click();
    await flush();
    expect(choice("合力救人")?.textContent).toContain("无需交锋");
    expect(choice("亲自抵阵")?.textContent).toContain("12 合内破阵");
    expect(game.value).toBe(recovered);
  } finally { resumed.unmount(); }
});

it.each(["medicine", "ward", "guide"] as const)("药庐备妥 %s 后可直接入林，离开对话可重选", async method => {
  const game = shallowRef(createGame("问路", "wood", 42));
  function act(intent: Intent) {
    game.value = dispatch(game.value, { ...intent, id: "lesson-" + game.value.seen.length });
  }
  for (const action of ["inspect", "depart", method] as const) act({type:"adventure", action});
  const host = document.createElement("div");
  const app = createApp({render: () => h(OpeningScene, { game:game.value, busy:false, onAct:act })});
  app.mount(host);
  try {
    const click = async (selector: string) => {
      host.querySelector<HTMLButtonElement>(selector)!.click();
      await flush();
    };
    await click(method === "guide" ? '[data-object="luchi"]' : '[data-object="medicine"]');
    await readDialogue(host);
    await click('.pharmacy-talk .object-actions button:has(small)');
    if (game.value.adventure.method !== method) throw Error("准备动作应排在换法之前");
    await readDialogue(host);
    expect(host.querySelector(".pharmacy-talk .object-actions")?.textContent).toBe("去雾林找人");
    await click(".pharmacy-talk .object-actions button");
    expect(game.value.adventure.step).toBe("forest");
  } finally { app.unmount(); }
});

it("药庐换法前说清取舍，选陆迟收起先前的经过，仍可重读", async () => {
  let game = createGame("药师", "wood", 42);
  for (const action of ["inspect", "depart", "medicine", "prepare"] as const)
    game = dispatch(game, { type:"adventure", action, id:action });
  const host = document.createElement("div");
  const app = createApp({ render: () => h(OpeningScene, { game, busy:false }) });
  app.mount(host);
  try {
    const toggle = host.querySelector<HTMLButtonElement>(".opening-receipt button")!;
    toggle.click();
    await flush();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    host.querySelector<HTMLButtonElement>('[data-object="luchi"]')!.click();
    await flush();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(host.querySelector(".rope-talk .object-actions")?.textContent).toContain("替换避瘴药，需重新准备");
    expect(host.querySelector(".rope-talk .object-actions")?.textContent).toContain("神识 +1");
    toggle.click();
    await flush();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(host.querySelector(".rope-talk button[aria-label*=同行]")).not.toBeNull();
  } finally { app.unmount(); }
});

it("observation is read-only, persistence failure leaves the gate unchanged, locks stop commands, and unmount releases renderer", async () => {
  let s = createGame("现场", "wood", 42);
  for (const action of [
    "inspect",
    "depart",
    "medicine",
    "prepare",
    "depart",
    "trail",
  ] as const)
    s = dispatch(s, { type: "adventure", action, id: action + s.seen.length });
  const state = shallowRef(s),
    busy = shallowRef(false),
    host = document.createElement("div");
  let intent: Intent | undefined;
  const app = createApp({
    render: () =>
      h(OpeningScene, {
        game: state.value,
        busy: busy.value,
        onAct: (x: Intent) => {
          intent = x;
        },
      }),
  });
  app.mount(host);
  await flush();
  const click = (text: string) => {
    const b = [...host.querySelectorAll("button")].find(
      (b) =>
        b.textContent?.includes(text) ||
        b.getAttribute("aria-label")?.includes(text),
    );
    expect(b).toBeDefined();
    b!.click();
  };
  try {
    expect(host.querySelector(".scene-notes")).toBeNull();
    click("沿途见闻与现场详情");
    await flush();
    expect(host.querySelector(".scene-notes")).not.toBeNull();
    click("收起见闻");
    await flush();
    expect(host.querySelector(".scene-notes")).toBeNull();
    click("崩裂的阵门");
    await flush();
    expect(intent).toBeUndefined();
    expect(state.value).toBe(s);
    click("以药草安抚");
    await flush();
    expect(intent).toEqual({ type: "adventure", action: "challenge" });
    // Parent deliberately withholds the new state as on save rejection.
    expect(host.textContent).toContain("崩裂的阵门");
    expect(host.textContent).not.toContain("药工已脱险");
    expect(renderer.mount).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ prepared: true, rescued: false, method: "medicine" }), expect.any(Function));
    expect(renderer.sync).not.toHaveBeenCalledWith(expect.objectContaining({ rescued: true }));
    busy.value = true;
    await flush();
    expect(
      [...host.querySelectorAll(".object-actions button")].every(
        (b) => (b as HTMLButtonElement).disabled,
      ),
    ).toBe(true);
    busy.value = false;
    state.value = dispatch(s, { ...intent!, id: "saved" });
    await flush();
    expect(host.textContent).toContain("药工已脱险");
    expect(renderer.sync).toHaveBeenLastCalledWith({ prepared: true, rescued: true, method: "medicine", hideSceneProps: false, firstBreath: false });
    expect(host.textContent).toContain("山下伤者需等下一队送药");
    expect(state.value.month).toBe(0);
    const result = host.querySelector<HTMLElement>(".settled-response")!;
    expect(result.style.display).toBe("none");
    click("刚才发生的事");
    await flush();
    expect(result.style.display).not.toBe("none");
    expect(result.textContent).toBe(state.value.adventure.result);
    // Escape also closes scene UI after focus has left the scene (e.g. a closed inventory).
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", cancelable: true }),
    );
    await flush();
    expect(host.querySelector(".object-actions")).toBeNull();
  } finally {
    app.unmount();
  }
  expect(renderer.destroy).toHaveBeenCalled();
});

it("ground and keyboard movement never dispatch rules, locked input stops movement, and field controls remain usable", async () => {
  vi.clearAllMocks();
  const state=createGame("走路", "wood",42), before=JSON.stringify(state);
  const busy=shallowRef(false), act=vi.fn();
  const host=document.body.appendChild(document.createElement('div'));
  const app=createApp({render:()=>h(OpeningScene,{game:state,busy:busy.value,onAct:act})});
  app.mount(host);await flush();await new Promise(resolve=>setTimeout(resolve,0));await flush();
  try {
    const ground=host.querySelector<HTMLElement>('.stage-world')!;
    vi.spyOn(ground,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:1000,height:700,right:1000,bottom:700,x:0,y:0,toJSON:()=>({})});
    ground.dispatchEvent(new PointerEvent('pointerdown',{clientX:700,clientY:560,button:0,bubbles:true}));
    expect(renderer.walkTo).toHaveBeenCalledWith(70,80);
    window.dispatchEvent(new KeyboardEvent('keydown',{key:'d',cancelable:true}));
    expect(renderer.nudge).toHaveBeenCalledWith(5,0);
    expect(act).not.toHaveBeenCalled();expect(JSON.stringify(state)).toBe(before);
    busy.value=true;await flush();expect(renderer.stop).toHaveBeenCalled();
    renderer.walkTo.mockClear();renderer.nudge.mockClear();
    ground.dispatchEvent(new PointerEvent('pointerdown',{clientX:400,clientY:550,button:0,bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keydown',{key:'d',cancelable:true}));
    expect(renderer.walkTo).not.toHaveBeenCalled();expect(renderer.nudge).not.toHaveBeenCalled();
  } finally {app.unmount();host.remove();}
});

it("温药只在原景传授火候，缩放后也不生成第二座炉", async () => {
  vi.clearAllMocks();
  let resize!: () => void;
  vi.stubGlobal("ResizeObserver", class {
    constructor(private callback: () => void) {}
    observe(element: Element) {
      if (element.classList.contains('stage-canvas')) resize = this.callback;
    }
    disconnect() {}
  });
  const state = createGame("药童", "wood", 42);
  state.adventure.step = 'apothecary';
  state.adventure.method = 'medicine';
  const host = document.createElement('div');
  const app = createApp({ render: () => h(OpeningScene, {game: state, busy: false}) });
  app.mount(host);
  await vi.waitFor(() => expect(renderer.mount).toHaveBeenCalledOnce());
  try {
    const config = renderer.mount.mock.calls.at(-1)![1] as {onPerformance:(caption:string)=>void};
    expect(host.querySelector('[data-object="ward"]')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-object="medicine"]')!.click();
    await flush();
    expect(host.querySelector('.pharmacy-talk .conversation-actions')?.textContent).toContain("文火温药");
    config.onPerformance('温药');
    await flush();
    expect(host.querySelector('.medicine-stove')).toBeNull();
    expect(host.querySelector('.performance-caption')?.textContent).toContain('文火');
    expect(host.textContent).not.toContain('跳过演出');
    vi.useFakeTimers();
    Object.defineProperty(host.querySelector('.stage-canvas')!, 'clientWidth', {value:1280});
    resize();
    await vi.advanceTimersByTimeAsync(200);
    expect(renderer.destroy).not.toHaveBeenCalled();
    expect(host.querySelector('.medicine-stove')).toBeNull();
    expect(host.querySelector('.performance-caption')?.textContent).toContain('文火');
    config.onPerformance('封装');
    await flush();
    expect(host.querySelector('.performance-caption')?.textContent).toContain("扎紧袋口");
    config.onPerformance('');
    await flush();
    await vi.advanceTimersByTimeAsync(200);
    expect(renderer.destroy).toHaveBeenCalledOnce();
    expect(host.querySelector('.medicine-stove')).toBeNull();
  } finally { app.unmount(); vi.useRealTimers(); vi.unstubAllGlobals(); }
});

it("skipping a scene performance restores controls without emitting another game command", async () => {
  vi.clearAllMocks();
  const state=createGame("演出", "wood",42), act=vi.fn();
  const host=document.createElement('div');
  const app=createApp({render:()=>h(OpeningScene,{game:state,busy:false,onAct:act})});
  app.mount(host);await flush();await new Promise(resolve=>setTimeout(resolve,0));await flush();
  try {
    const config=renderer.mount.mock.calls.at(-1)![1] as {onPerformance:(caption:string)=>void};
    config.onPerformance('接应药工');await flush();
    expect((host.querySelector('.stage-interaction') as HTMLElement).style.display).toBe('none');
    renderer.skipPerformance.mockImplementationOnce(()=>config.onPerformance(''));
    expect(host.querySelector('.performance-caption button')).toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await flush();
    expect(renderer.skipPerformance).toHaveBeenCalledOnce();
    expect(host.querySelector('.performance-caption')).toBeNull();
    expect((host.querySelector('.stage-interaction') as HTMLElement).style.display).not.toBe('none');
    expect(act).not.toHaveBeenCalled();
  } finally {app.unmount();}
});

it("walking stays quiet with the interaction panel open or closed", async () => {
  vi.clearAllMocks();
  const state = createGame("走近", "wood", 42), act = vi.fn();
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(OpeningScene, { game: state, busy: false, onAct: act }),
  });
  app.mount(host);
  await flush();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await flush();
  try {
    const config = renderer.mount.mock.calls.at(-1)![1] as {
      onMotion: (moving: boolean) => void;
    };
    const object = host.querySelector<HTMLButtonElement>('[data-object="luchi"]')!;
    object.click();
    config.onMotion(true);
    await flush();
    const panel = host.querySelector(".stage-interaction")!;
    expect(panel.classList.contains("conversation-dock")).toBe(true);
    expect(host.textContent).not.toContain("略过走近");
    config.onMotion(false);
    await flush();
    expect(panel.querySelector(".interaction-status")).toBeNull();
    [...host.querySelectorAll<HTMLButtonElement>(".interaction-title .leave-conversation")].at(-1)!.click();
    await flush();
    expect(host.querySelector(".stage-interaction")?.classList.contains("conversation-dock")).toBe(false);
    config.onMotion(true);
    await flush();
    expect(host.textContent).not.toContain("略过走近");
    expect(host.querySelector(".stage-help")).toBeNull();
    expect(act).not.toHaveBeenCalled();
  } finally {
    app.unmount();
    host.remove();
  }
});

it("初察水纹有短音，重复点按不重叠，不提交游戏命令", async () => {
  const game = createGame("听雨", "wood", 42), sound = vi.fn(), act = vi.fn();
  const host = document.createElement("div");
  const app = createApp({render:()=>h(OpeningScene,{game,busy:false,onSound:sound,onAct:act})});
  app.mount(host);
  try {
    await flush();
    const wake = host.querySelector<HTMLButtonElement>('[data-object="wake"]')!;
    wake.click();
    wake.click();
    await flush();
    expect(sound).toHaveBeenCalledExactlyOnceWith("water-drop");
    expect(act).not.toHaveBeenCalled();
  } finally { app.unmount(); }
});
