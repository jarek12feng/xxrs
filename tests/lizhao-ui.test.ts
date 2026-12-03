// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import LizhaoPanel from "../src/lizhao/LizhaoPanel.vue";
import {
  lizhaoFixture,
  lizhaoTick,
  chooseLizhaoMove,
} from "../tools/lizhao-fixture";
import { runLizhao } from "../src/lizhao/rules";
import type { Intent } from "../src/core";

it("外层分潮阵眼跟随真实潮势，受击反馈可略过", async () => {
  vi.useFakeTimers();
  const s = lizhaoFixture();
  s.lizhao.location = "outer";
  s.lizhao.duel = { kind: "outer", hp: 120, enemy: 360, turn: 0, effect: "", toxin: 0 };
  const game = shallowRef(s);
  let serial = 0;
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(LizhaoPanel, {
    game: game.value,
    busy: false,
    onAct: (intent: Intent) => {
      if (intent.type === "lizhao") game.value = runLizhao(game.value, intent.action, `tide-array-impact-${++serial}`, lizhaoTick);
    },
  }) });
  app.mount(host);
  const array = () => host.querySelector<HTMLElement>(".tide-array");
  const click = async (name: string) => {
    const button = [...host.querySelectorAll<HTMLButtonElement>(".combat-commands button")]
      .find(button => button.textContent?.includes(name));
    expect(button?.disabled).toBe(false);
    button!.click();
    await nextTick();
  };
  try {
    expect(array()?.getAttribute("data-tide")).toBe("discern");
    expect(array()?.getAttribute("data-cast")).toBeNull();
    expect(array()?.querySelectorAll("i")).toHaveLength(0);
    await click("辨影排毒");
    expect(game.value.lizhao.duel?.turn).toBe(1);
    expect(array()?.getAttribute("data-tide")).toBe("guard");
    expect(array()?.getAttribute("data-opening")).toBe("true");
    await vi.advanceTimersByTimeAsync(180);
    expect(array()?.getAttribute("data-cast")).toBe("discern");
    expect(host.querySelector(".lizhao-exchange")).toBeNull();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(array()?.getAttribute("data-cast")).toBeNull();
    await click("破枢反击");
    await vi.advanceTimersByTimeAsync(420);
    expect(array()?.getAttribute("data-impact")).toBe("true");
    expect(array()?.getAttribute("data-tide")).toBe("strike");
    await vi.advanceTimersByTimeAsync(520);
    expect(array()?.getAttribute("data-impact")).toBeNull();
  } finally {
    app.unmount(); host.remove(); vi.clearAllTimers(); vi.useRealTimers();
  }
});

it.each([
  { kind: "outer", location: "outer", outcome: "win", foe: "分潮阵眼" },
  { kind: "outer", location: "outer", outcome: "loss", foe: "分潮阵眼" },
  { kind: "inner", location: "inner", outcome: "win", foe: "药池守炉傀儡" },
  { kind: "inner", location: "inner", outcome: "death", foe: "药池守炉傀儡" },
  { kind: "inner", location: "inner", outcome: "poison", foe: "药池守炉傀儡" },
  { kind: "han", location: "bay", outcome: "win", foe: "韩砺舟 · 金丹后期" },
  { kind: "han", location: "bay", outcome: "death", foe: "韩砺舟 · 金丹后期" },
] as const)("$location $outcome 的最后一招仍在原战场收势", async ({ kind, location, outcome, foe }) => {
  vi.useFakeTimers();
  const checkpoint = lizhaoFixture();
  checkpoint.lizhao = {
    ...checkpoint.lizhao, location, route: "independent", preparation: "purify",
    outerCleared: kind !== "outer", pursuit: kind === "han" ? "confront" : "none",
    duel: { kind, hp: outcome === "win" || outcome === "poison" ? 120 : 1, enemy: outcome === "win" ? 1 : 300,
      turn: 1, effect: "guard", toxin: outcome === "poison" ? 95 : 0 },
  };
  const game = shallowRef(JSON.parse(JSON.stringify(checkpoint)) as typeof checkpoint);
  const finishing: boolean[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(LizhaoPanel, {
    game: game.value, busy: false,
    onFinishing: (active: boolean) => finishing.push(active),
    onAct: (intent: Intent) => {
      if (intent.type === "lizhao") game.value = runLizhao(game.value, intent.action, "last-lizhao-exchange", lizhaoTick);
    },
  }) });
  app.mount(host);
  try {
    const feedback = kind === "outer" ? '.tide-array[data-cast="strike"]' : '.lizhao-exchange.strike';
    expect(host.querySelector(feedback)).toBeNull();
    expect(finishing).not.toContain(true);
    const strike = [...host.querySelectorAll<HTMLButtonElement>('.combat-commands button')]
      .find(button => button.textContent?.includes(kind === "han" ? "趁隙反击" : "破枢反击"))!;
    expect(strike.disabled).toBe(false);
    strike.click();
    await nextTick();
    expect(game.value.lizhao.duel).toBeNull();
    expect(game.value.status).toBe(outcome === "death" || outcome === "poison" ? "dead" : "alive");
    if (outcome === "poison") expect(game.value.result).toContain("潮毒攻入经脉");
    expect(game.value.lizhao.recovery).toBe(outcome === "loss");
    expect(game.value.month).toBe(checkpoint.month);
    expect(finishing).toEqual([true]);
    expect(host.querySelector(".lizhao-stage")?.getAttribute("data-stage")).toBe(`lizhao-${location}`);
    expect(host.querySelector('.combat-commands')).toBeNull();
    expect(host.textContent).toContain(foe);
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector(feedback)).not.toBeNull();
    const settled = game.value;
    await vi.advanceTimersByTimeAsync(780);
    expect(finishing).toEqual([true, false]);
    expect(host.querySelector(feedback)).toBeNull();
    expect(game.value).toBe(settled);
  } finally {
    app.unmount(); host.remove(); vi.clearAllTimers(); vi.useRealTimers();
  }
});

it("内层傀儡站立、出招、受击都面向左侧主角，收势保持方向", async () => {
  vi.useFakeTimers();
  const s = lizhaoFixture();
  s.lizhao.location = "inner";
  s.lizhao.duel = { kind: "inner", hp: 120, enemy: 420, turn: 0, effect: "", toxin: 0 };
  const state = shallowRef(s);
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({render: () => h(LizhaoPanel, {game: state.value, busy: false})});
  app.mount(host);
  const check = (file: string) => {
    const img = host.querySelector<HTMLImageElement>(".lizhao-enemy img")!;
    expect(img.getAttribute("src")).toBe(`/art/characters/${file}.webp`);
    expect(img.style.transform).toBe("scaleX(-1)");
    expect((host.querySelector(".lizhao-enemy") as HTMLElement).style.transform).toBe("");
  };
  try {
    check("golem");
    state.value = {...s, lizhao: {...s.lizhao, duel: {...s.lizhao.duel!, turn: 1, enemy: 390, effect: "strike"}}};
    await nextTick();
    await vi.advanceTimersByTimeAsync(180);
    check("golem-attack");
    await vi.advanceTimersByTimeAsync(240);
    check("golem-hurt");
    await vi.advanceTimersByTimeAsync(520);
    check("golem");
  } finally {app.unmount(); host.remove(); vi.clearAllTimers(); vi.useRealTimers();}
});
it("热点只读，现场命令结算准备与战斗，刷新后从保存战况继续", async () => {
  vi.useFakeTimers();
  const state = shallowRef(lizhaoFixture());
  state.value = runLizhao(state.value, { kind: "visit" }, "visit", lizhaoTick);
  const host = document.createElement("div");
  document.body.append(host);
  let serial = 0;
  const app = createApp({
    render: () =>
      h(LizhaoPanel, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          if (intent.type === "lizhao")
            state.value = runLizhao(
              state.value,
              intent.action,
              `ui-${++serial}`,
              lizhaoTick,
            );
        },
      }),
  });
  app.mount(host);
  const click = async (label: string) => {
    const b = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes(label) || b.getAttribute('aria-label') === label,
    );
    expect(b, label).toBeTruthy();
    expect(b!.disabled).toBe(false);
    b!.click();
    await nextTick();
  };
  try {
    const before = JSON.stringify(state.value);
    await click("药船修士与分药台");
    expect(JSON.stringify(state.value)).toBe(before);
    await click("独立勘探");
    await click("药囊与静养处");
    await click("准备净药囊");
    expect(state.value.lizhao.preparation).toBe("purify");
    await click("前方道路");
    await click("踏上分潮石道");
    await click("前方道路");
    await click("应对分潮禁阵");
    expect(host.querySelector(".combat-bar")).toBeTruthy();
    expect(host.textContent).toContain("积毒");
    expect(host.textContent).toContain("材料与已开道路保留");
    const move = chooseLizhaoMove(state.value);
    await click(
      { guard: "守势护丹", strike: "破枢反击", discern: "辨影排毒" }[move],
    );
    expect(state.value.lizhao.duel?.turn).toBe(1);
    expect(host.querySelector('.tide-array[data-cast]')).toBeNull();
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector('.tide-array[data-cast]')).toBeTruthy();
    const saved = JSON.stringify(state.value);
    window.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
    await nextTick();
    expect(host.querySelector('.tide-array[data-cast]')).toBeNull();
    expect(JSON.stringify(state.value)).toBe(saved);
    state.value = JSON.parse(JSON.stringify(state.value));
    await nextTick();
    expect(host.textContent).toContain("第 2 合");
    expect(host.querySelector('.tide-array[data-cast]')).toBeNull();
    await click("撤回港口");
    expect(state.value.lizhao.location).toBe("harbor");
    expect(host.querySelector(".combat-bar")).toBeNull();
  } finally {
    app.unmount();
    host.remove();
    vi.clearAllTimers();
    vi.useRealTimers();
  }
});

it("在伏潮湾直接点持刀者，打开韩砺舟的处置", async () => {
  const s = lizhaoFixture();
  s.lizhao.location = 'bay';
  s.lizhao.pursuit = 'defeated';
  const host = document.createElement('div');
  const app = createApp({render:()=>h(LizhaoPanel,{game:s,busy:false})});
  app.mount(host);
  try {
    const person = host.querySelector<HTMLButtonElement>('.lizhao-enemy [data-hotspot="opponent"]');
    expect(person).toBeTruthy();
    person!.click(); await nextTick();
    expect(await readDialogue(host)).toContain('我输了');
  } finally {app.unmount();}
});
it("药船修士在合作后仍留在港口，可继续查看行前叮嘱", async () => {
  const s = lizhaoFixture();
  s.lizhao.location = "harbor";
  s.lizhao.route = "cooperate";
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({ render: () => h(LizhaoPanel, { game: s, busy: false }) });
  app.mount(host);
  try {
    const person = host.querySelector<HTMLButtonElement>('[data-hotspot="friends"]');
    expect(person).toBeTruthy();
    person!.click();
    await nextTick();
    expect(await readDialogue(host)).toContain("潮毒最会趁人逞强");
    expect(host.querySelector('img[src="/art/scene-people/lizhao-apothecary-v1.webp"]')).toBeTruthy();
  } finally { app.unmount(); host.remove(); }
});
