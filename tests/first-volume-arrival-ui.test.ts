// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { dispatch, type Intent, type State } from "../src/core";
import VolumeScene from "../src/first-volume/VolumeScene.vue";
import { offers } from "../src/first-volume/rules";
import { score } from "../src/first-volume/presentation";
import { selection } from "../src/economy/consignments/record";

it("回春散在洞府先说明无伤不能服，拍帖可以直接带去坊市看其他拍品", async () => {
  let home!: State;
  play("blade", 7553, "fair", s => {
    if (s.qiJourney.volume!.scene === "home" && s.qiJourney.gates === 1) home = s;
  });
  for (let seed = 1; seed < 100; seed++) {
    home.birthSeed = seed;
    if (selection(home).includes("qi-healing")) break;
  }
  home.injury = 0;
  const game = shallowRef(home);
  const act = vi.fn(async (intent: Intent) => {
    const before = game.value;
    game.value = dispatch(before, { ...intent, id: "fair-" + before.seen.length });
    return game.value !== before;
  });
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp(() => h(VolumeScene, { game: game.value, busy: false, paused: false, audible: false, act }));
  try {
    app.mount(host);
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeNull());
    const slip = host.querySelector<HTMLDetailsElement>(".auction-slip details")!;
    slip.open = true;
    slip.querySelector<HTMLButtonElement>('[data-wish="qi-healing"]')!.click();
    for (let i=0;i<6;i++) await nextTick();
    expect(slip.querySelector("summary")?.textContent).toContain("没有伤势");
    slip.open = true;
    slip.querySelector<HTMLButtonElement>("[data-go-fair]")!.click();
    for (let i=0;i<6;i++) await nextTick();
    expect(slip.open).toBe(true);
    expect(game.value.qiJourney.volume!.scene).toBe("gear");
    expect(game.value.month).toBe(home.month);
    expect(game.value.stones).toBe(home.stones);
    expect(slip.querySelector("[data-go-fair]")).toBeNull();
    expect(slip.querySelector('[data-order="qi-healing"]')).toBeNull();
    expect(act).toHaveBeenCalledTimes(2);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("丹堂领书、两次收招与陆迟来信前先停在原地，查看下一幕不重复结算", async () => {
  let chosen!: State;
  play("spring", 7553, "cold", s => {
    if (s.qiJourney.volume!.scene === "lamp") chosen = s;
  });
  const game = shallowRef(chosen);
  const act = vi.fn(async (intent: Intent) => {
    const before = game.value;
    game.value = dispatch(before, { ...intent, id: "view-" + before.seen.length });
    return game.value !== before;
  });
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp(() => h(VolumeScene, { game: game.value, busy: false, paused: false, audible: false, act }));
  const field = () => host.querySelector<HTMLElement>(".volume-view")!.dataset.land;
  const actions = () => [...host.querySelectorAll<HTMLButtonElement>(".action-bank [data-step]")];
  async function click(id: string) {
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeNull(), { interval: 10 });
    const button = actions().find(b => b.dataset.step === id);
    expect(button, host.innerText).toBeDefined();
    button!.click();
    for (let i = 0; i < 8; i++) await nextTick();
  }
  try {
    app.mount(host);
    expect(field()).toContain("admission-court");
    expect(actions().map(b => b.dataset.step)).toEqual(["settleIn", "depart", "pass"]);
    expect(host.textContent).not.toContain("应战选式");
    expect(host.querySelector("[data-people]")).toBeNull();
    await click("depart");
    expect(act).not.toHaveBeenCalled();
    expect(field()).toContain("sect-arena");
    await click("fight");
    expect(host.querySelector(".hero-body .duel-ready")).toBeTruthy();
    expect(offers(game.value).find(a=>a.id==="auto")?.motion).toMatch(/strike|guard|discern/);
    await click("run");
    const result = document.querySelector<HTMLDialogElement>("dialog.volume-result");
    expect(result?.open).toBe(true);
    expect(result?.textContent).toContain("撤出交锋");
    const afterRun = game.value;
    result!.querySelector<HTMLButtonElement>("[data-continue]")!.click();
    await vi.waitFor(() => expect(result!.open).toBe(false));
    expect(game.value).toBe(afterRun);
    expect(field()).toContain("sect-arena");
    expect(actions().map(b => b.dataset.step)).toEqual(["pass", "depart"]);
    expect(host.textContent).not.toContain("巩砚");
    await click("depart");
    expect(field()).toContain("mountain-market");
    await click("push");
    await click("run");
    document.querySelector<HTMLButtonElement>("dialog.volume-result [data-continue]")!.click();
    await vi.waitFor(() => expect(document.querySelector("dialog.volume-result[open]")).toBeNull());
    expect(field()).toContain("mountain-market");
    expect(score(game.value, field())?.music).toBe("cart-bells");
    await click("depart");
    expect(field()).toContain("qingzhang");
    await click("save");
    expect(field()).toContain("qingzhang");
    expect(host.textContent).toContain("车轮停稳");
    await click("depart");
    await click("learn");
    expect(host.querySelector('[data-activity="study"]')).not.toBeNull();
    expect(field()).toContain("moon-terrace");
    expect(host.textContent).toContain("长春诀初成");
    expect(score(game.value, field())?.music).toBe("home");
    await click("finish");
    const settled = game.value;
    await click("depart");
    expect(game.value).toBe(settled);
    expect(field()).toContain("infirmary");
    expect(score(game.value, field())?.music).toBe("lamps");
    expect(host.textContent).not.toContain("长春诀初成");
    await click("yes");
    expect(field()).toContain("infirmary");
    expect(host.textContent).toContain("血止住了");
    expect(actions().map(b => b.dataset.step)).toEqual(["depart"]);
    await click("depart");
    expect(field()).toContain("moon-terrace");
    expect(host.textContent).toContain("来访 · 裴逐风");
    const home = game.value;
    host.querySelector<HTMLButtonElement>(".volume-profile")!.click();
    await nextTick();
    await nextTick();
    const sheet = document.querySelector<HTMLDialogElement>("dialog.volume-pack")!;
    expect(sheet.open).toBe(true);
    expect(sheet.innerText).toContain("根骨");
    for (const words of ["功法", "装备", "行囊", "旧事"]) {
      const button = [...sheet.querySelectorAll("nav button")].find(b=>b.textContent?.includes(words))!;
      (button as HTMLButtonElement).click();
      await nextTick();
      if (words === "功法") expect(sheet.innerText).toContain("长春诀");
      if (words === "行囊") expect(sheet.innerText).not.toContain("行迹");
      if (words === "旧事") expect(sheet.innerText).toContain("行迹");
    }
    sheet.querySelector<HTMLButtonElement>("[aria-label=收起]")!.click();
    await nextTick();
    expect(game.value).toBe(home);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "e" }));
    await nextTick();
    expect(sheet.open).toBe(true);
    expect(sheet.querySelector("[aria-pressed=true]")!.textContent).toContain("装备");
    expect(document.activeElement === sheet.querySelector("[aria-pressed=true]")).toBe(true);
    sheet.querySelector<HTMLButtonElement>(".pack-action")!.click();
    for (let i = 0; i < 8; i++) await nextTick();
    expect(sheet.open).toBe(false);
    const store = game.value;
    expect(field()).toContain("mountain-market");
    const cash = store.stones;
    const stocked = { ...store, stones: Math.max(cash, 8) };
    const bought = dispatch(stocked, { type:"volume", action:"grass", id:"shop", step:store.qiJourney.volume!.step });
    expect(bought.qiJourney.volume!.scene).toBe("gear");
    expect(bought.herbs).toBe(store.herbs + 4);
    expect(bought.stones).toBe(stocked.stones - 8);
    expect(bought.qiJourney.volume!.feedback).toContain("草 +4");
    game.value = stocked;
    await nextTick();
    await click("grass");
    expect(field()).toContain("mountain-market");
    expect(host.querySelector(".response")?.textContent).toContain("石 -8");
    expect(host.querySelector(".response")?.textContent).toContain("草 +4");
    expect(host.querySelector(".response")?.textContent).toContain("现有灵草 " + (store.herbs + 4));
    await click("back");
    expect(game.value.month).toBe(home.month);
    await click("work");
    expect(host.querySelector("[data-activity]")).toBeNull();
    expect(host.querySelector(".response")?.textContent).toContain("下山");
    await click("job1");
    expect(host.querySelector(".response")?.textContent).toContain("掘取药根");
    expect(host.querySelector(".response")?.textContent).toContain("石 +2");
    expect(host.querySelector('[data-activity="work"] [data-cell]')).not.toBeNull();
    await click("work");
    let painted!: () => void;
    const loading = new Promise<void>(resolve => { painted = resolve; });
    const decode = vi.spyOn(HTMLImageElement.prototype, "decode").mockReturnValue(loading);
    try {
      await click("pick");
      const field = host.querySelector<HTMLElement>('[data-activity="gather"]')!;
      expect(field.classList.contains("waiting")).toBe(true);
      expect(field.querySelector("[data-cell]")).not.toBeNull();
      const picked = game.value;
      painted();
      await vi.waitFor(() => expect(field.classList.contains("waiting")).toBe(false));
      expect(game.value).toBe(picked);
      field.click();
      await nextTick();
      expect(host.querySelector('[data-activity="gather"]')).toBeNull();
      expect(game.value).toBe(picked);
    } finally {
      painted();
      decode.mockRestore();
    }
    expect(host.querySelector(".response")?.textContent).toContain("循坡采药");
    expect(host.querySelector(".response")?.textContent).toContain("草 +3");

  } finally {
    app.unmount();
    host.remove();
  }
});

it("领工钱后先读结果，洞府未显现前连按确认不会误选修炼", async () => {
  let wage!: State;
  play("blade", 7553, "fair", s => {
    if (s.qiJourney.volume!.scene === "wage") wage ??= s;
  });
  const game = shallowRef(wage);
  const act = vi.fn(async (intent: Intent) => {
    const before = game.value;
    game.value = dispatch(before, { ...intent, id: "wage-" + before.seen.length });
    return game.value !== before;
  });
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp(() => h(VolumeScene, { game: game.value, busy: false, paused: false, audible: false, act }));
  let release!: () => void;
  const loading = new Promise<void>(resolve => { release = resolve; });
  const decode = vi.spyOn(HTMLImageElement.prototype, "decode").mockResolvedValueOnce(undefined).mockReturnValue(loading);
  try {
    app.mount(host);
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeNull());
    host.querySelector<HTMLButtonElement>('[data-step="wage"]')!.click();
    await vi.waitFor(() => expect(document.querySelector("dialog.volume-result[open]")).toBeTruthy());
    expect(host.querySelector(".volume-view[data-receipt]")).toBeTruthy();
    const saved = game.value;
    expect(score(saved, "/scenes/mountain-market.jpg")).toEqual({ music: "homeward-cart", ambient: "market-hum" });
    const confirm = document.querySelector<HTMLButtonElement>("dialog.volume-result [data-continue]")!;
    confirm.click();
    confirm.click();
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeTruthy());
    const learn = host.querySelector<HTMLButtonElement>('[data-step="learn"]')!;
    learn.click();
    expect(act).toHaveBeenCalledTimes(1);
    release();
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeNull());
    expect(host.querySelector(".response")).toBeNull();
    expect(score(saved, "/scenes/moon-terrace.png")?.ambient).toBe("wind-chimes");
    const repeat = new KeyboardEvent("keydown", { key: "Enter", repeat: true, cancelable: true, bubbles: true });
    learn.dispatchEvent(repeat);
    expect(repeat.defaultPrevented).toBe(true);
    expect(game.value).toBe(saved);
  } finally {
    release();
    decode.mockRestore();
    app.unmount();
    host.remove();
  }
});
