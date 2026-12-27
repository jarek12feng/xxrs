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
import { lizhaoGoal, lizhaoQuote, runLizhao } from "../src/lizhao/rules";
import { dispatch, type Intent } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { recordFact } from "../src/proof-chronicle/rules";
import { lizhaoOptions } from "../src/lizhao/view";
import { openLotus } from "../src/lizhao/lotus";

it.each([false,true])("池边争莲 · 有无苏婉宁都能亲手下潜、封药和离池 %s", async su => {
  const s = lizhaoFixture("spring");
  Object.assign(s.lizhao,{location:"inner",route:"cooperate",preparation:"ward",outerCleared:true,cleared:true,reagent:2});
  if (su) {
    Object.assign(s.social,{met:true,metMonth:5});
    Object.assign(s.goldenStory,{companionGoldenAt:1100,companionConfirmedAt:1101});
  }
  openLotus(s);
  const game = shallowRef(s);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({render:()=>h(LizhaoPanel,{game:game.value,busy:false,onAct:(intent:Intent)=>{
    if(intent.type==="lizhao") game.value=runLizhao(game.value,intent.action,"step"+game.value.lizhao.lotus?.phase,lizhaoTick);
  }})});
  app.mount(host);
  try {
    expect(!!host.querySelector('.scene-actor[data-hotspot="lotus"]')).toBe(su);
    host.querySelector<HTMLButtonElement>('[data-hotspot="lotus"]')!.click();
    await nextTick();
    expect(host.textContent).toContain("一莲两途");
    if (su) expect(host.querySelector('[data-speaker="lotus"]')).toBeTruthy();
    for(const label of ["潜取第二朵","护潮符贴壁避潮","长春诀托住莲根"]) {
      const button = [...host.querySelectorAll("button")].find(b=>b.textContent?.includes(label));
      expect(button,label).toBeTruthy();
      button!.click();
      await nextTick();
    }
    expect(host.querySelector(".lotus-exchange")?.textContent).toContain("各取一朵");
    expect(game.value.lizhao.lotus?.phase).toBe("both");
    expect(game.value.month).toBe(s.month);
    host.querySelector<HTMLButtonElement>('[data-hotspot="path"]')!.click();
    await nextTick();
    expect(host.textContent).toContain("进入旧丹室");
  } finally { app.unmount(); host.remove(); }
});

it.each([
  ["harbor", "外海古渡航路", "返回外海古渡", "6月", "away"],
  ["outer", "分潮石道 · 回离照港", "沿石道回港", "不耗年月", "harbor"],
  ["inner", "药池退路 · 回离照港", "沿石道回港", "不耗年月", "harbor"],
] as const)("在%s重看出口不动身，确认才到目的地", async (location, label, depart, cost, destination) => {
  const initial = lizhaoFixture();
  Object.assign(initial.lizhao, { location, route: "cooperate", preparation: "ward", outerCleared: location === "inner" });
  const game = shallowRef(initial);
  const busy = shallowRef(false);
  const host = document.body.appendChild(document.createElement("div"));
  const act = vi.fn((intent: Intent) => {
    if (intent.type === "lizhao") {
      game.value = runLizhao(game.value, intent.action, "leave-lizhao-site", lizhaoTick);
    }
  });
  const app = createApp({ render: () => h(LizhaoPanel, { game: game.value, busy: busy.value, onAct: act }) });
  app.mount(host);
  try {
    const exit = host.querySelector<HTMLButtonElement>('button[data-hotspot="exit"]')!;
    expect(exit.textContent).toContain(label);
    exit.click();
    await nextTick();
    const inspector = () => host.querySelector<HTMLElement>('[aria-label="现场操作"]')!;
    expect(inspector().textContent).toContain(cost);
    expect(inspector().textContent).toContain(destination === "away" ? "外海古渡" : "离照港");
    expect(act).not.toHaveBeenCalled();
    const confirm = () => [...inspector().querySelectorAll("button")].find(b => b.textContent?.includes(depart))!;
    busy.value = true;
    await nextTick();
    expect(confirm().disabled).toBe(true);
    busy.value = false;
    if (location === "harbor") {
      game.value = { ...initial, limit: initial.age + 6 };
      await nextTick();
      expect(confirm().disabled).toBe(true);
      expect(inspector().textContent).toContain("余寿不足以完成此次行动");
      game.value = initial;
    }
    await nextTick();
    confirm().click();
    expect(game.value.lizhao.location).toBe(destination);
    expect(game.value.month - initial.month).toBe(location === "harbor" ? 6 : 0);
    expect(game.value.stones).toBe(initial.stones);
    expect(game.value.herbs).toBe(initial.herbs);
    expect(game.value.lizhao.outerCleared).toBe(initial.lizhao.outerCleared);
  } finally { app.unmount(); host.remove(); }
});

it.each([0, 6])("扣药后在原地交代接应、加价与实际伤势，初始伤势 %i", async injury => {
  const initial = lizhaoFixture();
  Object.assign(initial.lizhao, { location: "chamber", outerCleared: true, cleared: true, recipeVerified: true, reagent: 2 });
  initial.injury = injury;
  recordFact(initial, "keeping");
  const game = shallowRef(initial);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(LizhaoPanel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: "take-reserved-lizhao-herbs" }); },
  }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="friends"]')!.click();
    await nextTick();
    const choices = host.querySelector('.allocation-choices')!;
    const buttons = [...choices.querySelectorAll('button')];
    expect(buttons).toHaveLength(3);
    expect(choices.textContent).toContain(injury === 6 ? "伤势已达上限" : "违誓伤势 +1");
    buttons[2]!.click();
    await nextTick();
    expect(game.value.lizhao).toMatchObject({ allocation: "seize", pursuit: "rumor", reagent: 3 });
    expect(game.value.month).toBe(initial.month);
    expect(game.value.injury).toBe(injury === 6 ? 6 : 1);
    const result = host.querySelector('[aria-label="分药结果"]');
    expect(result?.textContent).toContain('撤了私船接应');
    expect(result?.textContent).toContain('加收8 中品灵石');
    expect(result?.textContent).toContain(injury === 6 ? "伤势已达上限" : "伤势 +1");
    expect(host.textContent).toContain("先循归港航路回去");
    expect(actionReceipt(initial, game.value, { type: "lizhao", action: { kind: "allocate", allocation: "seize" } })?.sceneLocal).toBe(true);
    const returned = structuredClone(game.value);
    returned.lizhao.location = "harbor";
    returned.itemGrowth.golden.heard = true;
    expect(lizhaoGoal(returned)).toContain("去问药船修士");
    const rumor = { type: "lizhao", action: { kind: "rumor" }, id: "lizhao-harbor-rumor" } as const;
    const warned = dispatch(returned, rumor);
    expect(lizhaoGoal(warned)).toContain("北侧旧航道");
    expect(actionReceipt(returned, warned, rumor)?.sceneLocal).toBe(true);
  } finally { app.unmount(); host.remove(); }
});

it("旧丹炉先给实物线索与成本，合槽后在炉旁说明失手缘由", async () => {
  const s = lizhaoFixture();
  Object.assign(s.lizhao, { location: "chamber", cleared: true, outerCleared: true });
  const game = shallowRef(s);
  let serial = 0;
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(LizhaoPanel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => {
      if (intent.type === "lizhao") game.value = runLizhao(game.value, intent.action, `assay-ui-${++serial}`, lizhaoTick);
    },
  }) });
  const click = async (label: string) => {
    const button = [...host.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.trim() === label);
    expect(button?.disabled).toBe(false);
    button!.click();
    await nextTick();
  };
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="furnace"]')!.click();
    await nextTick();
    await click("备普通灵草试炉");
    expect(host.querySelector(".assay-observation")?.textContent).toContain("两道药液还缠在槽口");
    const bind = [...host.querySelectorAll(".lizhao-choice")].find(row => row.textContent?.startsWith("合槽收药"));
    expect(bind?.textContent).toContain("1月");
    expect(bind?.textContent).not.toMatch(/将失稳|药理验成/);
    await click("合槽收药");
    expect(host.querySelector('.assay-observation [role="status"] > p')?.textContent).toContain("两股还缠在一起的药液");
    expect(host.querySelector(".past-response")?.textContent ?? "").not.toContain("浑涡");
    await click("分槽缓炼");
    await click("合槽收药");
    expect(game.value.lizhao.recipeVerified).toBe(true);
  } finally { app.unmount(); host.remove(); }
});

it("药池炉蟾从本体向主角喷出毒沫，播出上一合招式，收招清除", async () => {
  vi.useFakeTimers();
  const s = lizhaoFixture("blade");
  Object.assign(s.lizhao, { location: "inner", route: "cooperate", preparation: "ward", outerCleared: true });
  const game = shallowRef(runLizhao(s, {kind:"fight"}, "pool-fight", lizhaoTick));
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(LizhaoPanel, {
    game: game.value, busy: false,
    onAct(intent: Intent) {
      if (intent.type === "lizhao") game.value = runLizhao(game.value, intent.action, "pool-turn", lizhaoTick);
    },
  }) });
  app.mount(host);
  try {
    expect(game.value.lizhao.duel?.rival).toBeTruthy();
    host.querySelector<HTMLButtonElement>('[data-combat-command="guard"]')!.click();
    await nextTick();
    await vi.advanceTimersByTimeAsync(320);
    const cast = host.querySelector('.rival-cast[data-motion="venom"]');
    expect(cast?.textContent).toContain("鼓腹吞毒");
    expect(cast?.querySelectorAll(".blow circle").length).toBeGreaterThan(0);
    await vi.advanceTimersByTimeAsync(220);
    expect(host.querySelector(".impact-readout.foe")).not.toBeNull();
    await vi.advanceTimersByTimeAsync(1200);
    expect(host.querySelector(".creature-cast")).toBeNull();
  } finally {
    app.unmount(); host.remove(); vi.clearAllTimers(); vi.useRealTimers();
  }
});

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

it("分潮阵枢闭合时抢攻，反冲当场可见，精确推演留在选择之外", async () => {
  const s = lizhaoFixture();
  s.lizhao.location = "outer";
  s.lizhao.duel = { kind: "outer", hp: 120, enemy: 360, turn: 0, effect: "", toxin: 0 };
  const game = shallowRef(s);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(LizhaoPanel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => {
      if (intent.type === "lizhao") game.value = runLizhao(game.value, intent.action, "closed-tide-strike", lizhaoTick);
    },
  }) });
  app.mount(host);
  try {
    expect(host.querySelector(".combat-tell")?.textContent).toContain("石瓣的边沿仍紧紧扣在一起");
    host.querySelector<HTMLButtonElement>('[data-combat-command="strike"]')!.click();
    await nextTick();
    expect(host.querySelector(".lizhao-contact")?.textContent).toContain("黑沫顺着反冲扑回你腕间");
    expect(host.querySelector(".combat-commands")?.textContent).not.toContain("承伤");
    expect(host.querySelector(".combat-reference details")?.textContent).toContain("承伤");
  } finally { app.unmount(); }
});

it.each([
  { kind: "outer", location: "outer", outcome: "win", foe: "分潮阵眼" },
  { kind: "outer", location: "outer", outcome: "loss", foe: "分潮阵眼" },
  { kind: "inner", location: "inner", outcome: "win", foe: "吞毒炉蟾" },
  { kind: "inner", location: "inner", outcome: "death", foe: "吞毒炉蟾" },
  { kind: "inner", location: "inner", outcome: "poison", foe: "吞毒炉蟾" },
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
    await vi.advanceTimersByTimeAsync(350);
    expect(!!host.querySelector("[data-finishing-blow]")).toBe(outcome === "win" && kind !== "outer");
    await vi.advanceTimersByTimeAsync(430);
    expect(finishing).toEqual([true, false]);
    expect(host.querySelector(feedback)).toBeNull();
    expect(game.value).toBe(settled);
  } finally {
    app.unmount(); host.remove(); vi.clearAllTimers(); vi.useRealTimers();
  }
});

it("内层炉蟾伏地、出招、受击都面向左侧主角，收势保持方向", async () => {
  vi.useFakeTimers();
  const s = lizhaoFixture();
  s.lizhao.location = "inner";
  s.lizhao.duel = { kind: "inner", hp: 120, enemy: 420, turn: 0, effect: "", toxin: 0 };
  const state = shallowRef(s);
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({render: () => h(LizhaoPanel, {game: state.value, busy: false})});
  app.mount(host);
  const check = (phase?: string) => {
    const img = host.querySelector<HTMLImageElement>(".lizhao-enemy img")!;
    expect(img.getAttribute("src")).toBe("/art/bestiary/furnace.webp");
    expect(img.style.transform).toBe("scaleX(1)");
    if (phase) expect(img.parentElement?.classList.contains(phase)).toBe(true);
    expect((host.querySelector(".lizhao-enemy") as HTMLElement).style.transform).toBe("");
  };
  try {
    check();
    state.value = {...s, lizhao: {...s.lizhao, duel: {...s.lizhao.duel!, turn: 1, enemy: 390, effect: "strike"}}};
    await nextTick();
    await vi.advanceTimersByTimeAsync(180);
    check("advancing");
    await vi.advanceTimersByTimeAsync(240);
    check("hit");
    await vi.advanceTimersByTimeAsync(520);
    check();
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
    await click("药船修士");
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
    const previous = state.value.lizhao.duel!;
    const move = chooseLizhaoMove(state.value);
    await click(
      { guard: "守势护丹", strike: "破枢反击", discern: "辨影排毒" }[move],
    );
    expect(state.value.lizhao.duel?.turn).toBe(1);
    expect(host.querySelector('.tide-array[data-cast]')).toBeNull();
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector('.tide-array[data-cast]')).toBeTruthy();
    expect(host.querySelector(".impact-readout")).toBeNull();
    await vi.advanceTimersByTimeAsync(280);
    const current = state.value.lizhao.duel!;
    expect(host.querySelector(".impact-readout.foe")?.textContent).toContain(String(previous.enemy - current.enemy));
    if (current.toxin !== previous.toxin)
      expect(host.querySelector(".impact-readout.self")?.textContent).toContain(String(Math.abs(current.toxin - previous.toxin)));
    const saved = JSON.stringify(state.value);
    window.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
    await nextTick();
    expect(host.querySelector('.tide-array[data-cast]')).toBeNull();
    expect(host.querySelector(".impact-readout")).toBeNull();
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
  s.lizhao.allocation = 'seize';
  s.lizhao.cleared = true;
  s.lizhao.recipeVerified = true;
  const host = document.createElement('div');
  const app = createApp({render:()=>h(LizhaoPanel,{game:s,busy:false})});
  app.mount(host);
  try {
    const person = host.querySelector<HTMLButtonElement>('.lizhao-enemy [data-hotspot="opponent"]');
    expect(person).toBeTruthy();
    person!.click(); await nextTick();
    expect(await readDialogue(host)).toContain('我认栽');
    expect(host.querySelector('.npc-speech')?.textContent).toContain('我点了头，没人逼我');
    const rows = [...host.querySelectorAll('.compact-choices .lizhao-choice')];
    expect(rows).toHaveLength(4);
    expect(rows[0]?.textContent).toContain('18 中品');
    expect(rows[3]?.textContent).toContain('私人接应断绝');
    const choices = [['negotiate', 24], ['expose', 24], ['spare', 32], ['kill', 32]] as const;
    for (const [index, [kind, rate]] of choices.entries()) {
      const option = lizhaoOptions(s).find(row => row.action.kind === kind)!;
      expect(rows[index]?.textContent).toContain(`${rate} 中品灵石`);
      const settled = runLizhao(s, option.action, `bay-price-${kind}`, lizhaoTick);
      if (kind === "negotiate") {
        expect(settled.lizhao.last).toContain("18 中品灵石");
        expect(settled.lizhao.last).not.toContain("1800");
      }
      expect(lizhaoQuote(settled, { kind:'resupply' }).stones).toBe(rate * 100);
    }
  } finally {app.unmount();}
});
it.each([
  ["cooperate", "绳头我系在岸上了"],
  ["independent", "暗槽露头不过一瞬"],
] as const)("离照港药船修士按 %s 分支开口，附近入口使用短标签", async (route, line) => {
  const s = lizhaoFixture();
  s.lizhao.location = "harbor";
  s.lizhao.route = route;
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({ render: () => h(LizhaoPanel, { game: s, busy: false }) });
  app.mount(host);
  try {
    const person = host.querySelector<HTMLButtonElement>('[data-hotspot="friends"]');
    expect(person?.getAttribute('aria-label')).toBe('药船修士');
    expect(person?.querySelector('img')).not.toBeNull();
    expect(person?.querySelector('.hotspot-mark')).toBeNull();
    for (const id of ['supplies', 'path']) {
      expect(host.querySelector(`[data-hotspot="${id}"]`)?.closest('nav, .narrative-overview')).toBeTruthy();
      expect(host.querySelector(`[data-hotspot="${id}"] .hotspot-mark`)).toBeNull();
    }
    person!.click();
    await nextTick();
    expect(await readDialogue(host)).toContain(line);
    expect(host.querySelector('img[src="/art/scene-people/lizhao-apothecary-v1.webp"]')).toBeTruthy();
  } finally { app.unmount(); host.remove(); }
});
