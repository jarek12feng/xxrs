// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { createPinia } from "pinia";
import { beforeAll, expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { moves } from "../src/expedition/content";
import QiNarrativeScene from "../src/qi-journey/QiNarrativeScene.vue";
import { qiNarrativeEnemy, qiNarrativeNext, type QiNarrativeAction } from "../src/qi-journey/narrative";
import { qiError } from "../src/qi-journey/rules";
import { load, save } from "../src/save";
import { createCultivator } from "../tools/cultivator-fixture";
import { storyArrived, storyRoute } from "../src/wayfaring/story-routes";
import { narrativeMapNodes } from "../src/wayfaring/narrative-map";
import { completedStoryRoute } from "../src/wayfaring/completed-routes";
import { foundationStep } from "../tools/foundation-playthrough";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));

let caveArrival: State, cavePrepared: State, caveOpening: State, ambushArrival: State, ambushOpening: State;
let serial = 0;
function send(state: State, action: QiNarrativeAction) {
  const next = dispatch(state, { type: "qiJourney", action, id: `narrative-finish-${++serial}` });
  expect(next, action).not.toBe(state);
  return next;
}

async function flush() {
  for (let i = 0; i < 12; i++) await nextTick();
}

function beforeWinningMove(opening: State) {
  let state = opening;
  for (let i = 0; i < 16; i++) {
    const duel = state.qiJourney.narrative.duel!;
    const {pattern}=qiNarrativeEnemy(state);
    const move = pattern[duel.turn % pattern.length]!;
    const next = send(state, `narrative:${move}`);
    if (!next.qiJourney.narrative.duel) {
      expect(next.qiJourney.narrative.location).toBe(state.qiJourney.narrative.location);
      return { state, move, next };
    }
    expect(next.qiJourney.narrative.duel.turn).toBe(duel.turn + 1);
    state = next;
  }
  throw new Error("Expected a winning narrative round");
}

beforeAll(() => {
  let state = createCultivator("石涧复核", "wood", 42, "insightful");
  for (let i = 0; i < 450 && (qiNarrativeNext(state) !== "cave:depart" || qiError(state, "cave:depart")); i++)
    state = dispatch(state, { ...foundationStep(state), id: `narrative-prepare-${i}` });
  caveArrival = send(state, "cave:depart");
  cavePrepared = (["cave:together", "cave:prepare:array", "cave:mark"] as const).reduce(send, caveArrival);
  caveOpening = send(cavePrepared, "cave:challenge");
  ambushArrival = (["cave:process:separate", "cave:apply", "cave:notes:claim", "cave:return", "ambush:depart"] as const)
    .reduce(send, beforeWinningMove(caveOpening).next);
  ambushOpening = send(ambushArrival, "ambush:fight");
  expect(caveOpening.qiJourney.narrative.duel?.turn).toBe(0);
  expect(ambushOpening.qiJourney.narrative.duel?.turn).toBe(0);
});

it("青嶂截路与药窟分开报价，交札、结伴、擒送或放行沿支路免费回山", () => {
  const home = send(ambushArrival, "ambush:return");
  const trip = storyRoute(home, { type: "qiJourney", action: "ambush:depart" })!;
  expect(trip).toMatchObject({ from: "home", to: "branch", months: 1, error: "" });
  expect(trip.note).toContain("段厉");
  expect(trip.note).not.toContain("窟");
  const branch = send(home, "ambush:depart");
  expect(storyArrived(branch, home, trip)).toBe(true);
  expect(narrativeMapNodes(branch).find(p => p.key === "qi-pass-branch")?.visited).toBe(true);
  const defeated = beforeWinningMove(ambushOpening).next;
  for (const action of ["ambush:yield", "ambush:escort", "ambush:capture", "ambush:release"] as const) {
    const s = action === "ambush:yield" || action === "ambush:escort" ? branch : defeated;
    const plan = storyRoute(s, { type: "qiJourney", action })!;
    expect(plan).toMatchObject({ from: "branch", to: "home", months: 0, error: "" });
    const back = send(s, action);
    expect(storyArrived(back, s, plan)).toBe(true);
    expect([back.month, back.stones, back.herbs]).toEqual([s.month, s.stones, s.herbs]);
    expect(validState(back)).toBe(true);
  }
});

it("药窟和支路伤退可查看已保存的归途，获胜留在现场", () => {
  for (const start of [caveOpening, ambushOpening]) {
    const win = beforeWinningMove(start);
    expect(completedStoryRoute(win.next, win.state)).toBeNull();
    const s = structuredClone(start);
    s.qiJourney.narrative.duel!.hp = 1;
    const move = qiNarrativeEnemy(s).pattern[0] === "strike" ? "discern" : "strike";
    const back = send(s, `narrative:${move}`);
    expect(back.qiJourney.narrative.location).toBe("home");
    expect(completedStoryRoute(back, s)).toMatchObject({
      from: s.qiJourney.narrative.location, to: "home", months: 0, herbs: 0, stones: 0,
    });
  }
});

it("截路时点段厉持刀立绘，弃刀后点头像，两处只打开相应处置", async () => {
  for (const [game, defeated] of [[ambushArrival, false], [beforeWinningMove(ambushOpening).next, true]] as const) {
    const host = document.body.appendChild(document.createElement("div"));
    const onAct = vi.fn();
    const app = createApp(QiNarrativeScene, {game, busy:false, onAct});
    app.mount(host);
    try {
      await flush();
      const actor = host.querySelector<HTMLImageElement>('.scene-actor[data-hotspot="rival"] > img[src="/art/characters/raider.webp"]');
      expect(actor).not.toBeNull();
      expect(host.querySelector('.rival-marker')).toBeNull();
      expect(!!host.querySelector('.disarmed-rival .scene-actor[data-hotspot="rival"]')).toBe(defeated);
      actor!.click();await flush();
      const inspector = host.querySelector('[aria-label="现场操作"]');
      expect(inspector?.textContent).toContain(defeated ? "收下止争回执" : "已练成的护脉法保留");
      expect(host.querySelector('.npc-speech')?.textContent).toContain(defeated ? "刀在地上" : "你把它搁下");
      expect(inspector?.textContent).toContain(defeated ? "擒送护路执事" : "设伏迎战");
      expect(onAct).not.toHaveBeenCalled();
    } finally {
      app.unmount();host.remove();
    }
  }
});

it("药窟的低雾随旧阵收束，只有待试用的药液照亮石案", async () => {
  const won = beforeWinningMove(caveOpening).next;
  const processed = send(won, "cave:process:separate");
  const applied = send(processed, "cave:apply");
  for (const [game, mist, medicine] of [
    [caveArrival, true, false],
    [cavePrepared, true, false],
    [won, false, false],
    [processed, false, true],
    [applied, false, false],
  ] as const) {
    const host = document.body.appendChild(document.createElement("div"));
    const app = createApp(QiNarrativeScene, { game, busy: false });
    app.mount(host);
    try {
      await flush();
      const light = host.querySelector(".cave-atmosphere");
      expect(light?.getAttribute("data-phase")).toBe(game.qiJourney.narrative.phase);
      expect(light?.getAttribute("aria-hidden")).toBe("true");
      expect(!!light?.querySelector(".cave-low-mist")).toBe(mist);
      expect(!!light?.querySelector(".cave-medicine-light")).toBe(medicine);
      expect(host.querySelector(".cave-current")).toBeNull();
      expect(!!host.querySelector('[data-hotspot="table"]')).toBe(!mist);
      expect(host.querySelector(".hotspot-mark")).toBeNull();
      host.querySelector<HTMLButtonElement>('[data-hotspot="companion"]')!.click();
      await flush();
      expect(host.querySelector('.npc-speech')?.textContent).toContain(
        game === caveArrival ? "谁留在外头看绳" : game === cavePrepared ? "你就拽绳" : "阵床不颤了",
      );
    } finally {
      app.unmount();
      host.remove();
    }
  }
});

it("洞内立绳的回执留在当前操作旁，可继续点人物", async () => {
  const before = send(caveArrival, "cave:together");
  const intent = { type: "qiJourney", action: "cave:mark" } as const;
  const after = send(before, intent.action);
  expect(actionReceipt(before, after, intent)?.sceneLocal).toBe(true);
});

it.each([
  ["cave", "win"], ["cave", "loss"], ["cave", "withdraw"],
  ["branch", "win"], ["branch", "loss"], ["branch", "withdraw"],
] as const)("从存档进入 %s 的 %s 结局时保留末招，再打开结算", async (location, outcome) => {
  const opening = location === "cave" ? caveOpening : ambushOpening;
  const winning = outcome === "win" ? beforeWinningMove(opening) : null;
  const state = structuredClone(winning?.state ?? opening);
  const move = winning?.move ?? "strike";
  if (outcome === "loss") {
    const d=state.qiJourney.narrative.duel!;
    Object.assign(d,{hp:1,turn:15});
    if(d.rival){d.rival.history="gg";d.effect="guard";}
  }
  expect(validState(state)).toBe(true);
  const resumed = migrateSave(JSON.parse(JSON.stringify(state)));
  expect(resumed.qiJourney.narrative.duel).toEqual(state.qiJourney.narrative.duel);

  vi.useFakeTimers();
  vi.mocked(load).mockResolvedValue({ state: resumed, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(App).use(createPinia());
  const click = async (label: string, scope: ParentNode = host) => {
    const button = [...scope.querySelectorAll("button")].find(b => b.textContent?.trim().startsWith(label));
    expect(button, label).toBeDefined();
    expect(button!.disabled, label).toBe(false);
    button!.click();
    await flush();
  };

  app.mount(host);
  try {
    await flush();
    await click("继续游戏");
    expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("ready");
    expect(host.querySelector(".cave-atmosphere")).toBeNull();
    const commands = host.querySelector(".combat-commands")!;
    expect(host.querySelector(".auto-toggle")).not.toBeNull();
    if (location === "cave" && outcome === "win") {
      let rejectSave!: (reason: Error) => void;
      vi.mocked(save).mockImplementationOnce(() => new Promise((_, reject) => {
        rejectSave = reject;
      }));
      await click(moves[move], commands);
      expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("ready");
      expect(host.querySelector(".battle-settlement, .cave-actions button")).toBeNull();
      rejectSave(new Error("本次战果写入失败"));
      await flush();
      expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("ready");
      expect(host.querySelector(".battle-settlement, .cave-actions button")).toBeNull();
      vi.mocked(save).mockClear();
    }
    await click(outcome === "withdraw" ? "沿退路撤回" : moves[move], commands);
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
    const saved = vi.mocked(save).mock.calls[0]![0];
    expect(saved.qiJourney.narrative.duel).toBeNull();
    expect(saved.qiJourney.narrative.location).toBe(outcome === "win" ? location : "home");
    expect(host.querySelector(".cave-stage")?.getAttribute("data-place")).toBe(location);
    expect(host.querySelector(".combat-commands")).toBeNull();
    expect(host.querySelector(".cave-actions button")).toBeNull();

    if (outcome !== "withdraw") {
      expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("approach");
      expect(host.querySelector(".feedback-layer")).toBeNull();
      if (outcome === "loss") await click("跳过招式演出");
      else {
        await vi.advanceTimersByTimeAsync(430);
        expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("impact");
        expect(host.querySelector(".combat-enemy .combat-loss")).not.toBeNull();
        await vi.advanceTimersByTimeAsync(570);
      }
    }
    expect(host.querySelector(".combat-field")).toBeNull();
    expect(host.querySelector(".cave-atmosphere")).toBeNull();
    expect(host.querySelector(".cave-stage")?.getAttribute("data-place")).toBe(location);
    const title = { win: "战斗胜利", loss: "战败", withdraw: "主动撤离" }[outcome];
    expect(host.querySelector(".battle-settlement")?.textContent).toContain(title);
    expect(host.querySelector(".battle-next")?.textContent).toContain(outcome === "win" ? location === "cave" ? "药性处置台" : "护路执事" : location === "cave" ? "原准备" : "不再遇到段厉");
    await vi.advanceTimersByTimeAsync(7000);
    const continueButton = host.querySelector<HTMLButtonElement>(".battle-settlement button")!;
    await click(continueButton.textContent!.trim(), host.querySelector(".battle-settlement")!);
    expect(host.querySelector(".battle-settlement")).toBeNull();
    expect(host.querySelector(".cave-stage")?.getAttribute("data-place")).toBe(saved.qiJourney.narrative.location);
    if (outcome === "win") {
      const action = host.querySelector<HTMLButtonElement>(".cave-actions button");
      expect(action?.textContent).toContain(location === "cave" ? "分离燥烈药气" : "擒送护路执事");
      expect(action?.disabled).toBe(false);
    }
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});

it.each([
  ["cave", "分离燥烈药气", "processed"],
  ["branch", "擒送护路执事", "captured"],
] as const)("重载 %s 的胜后存档时可直接接续现场处置", async (location, label, outcome) => {
  const opening = location === "cave" ? caveOpening : ambushOpening;
  const state = migrateSave(JSON.parse(JSON.stringify(beforeWinningMove(opening).next)));
  expect(validState(state)).toBe(true);
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(App).use(createPinia());
  app.mount(host);
  try {
    await flush();
    const resume = [...host.querySelectorAll("button")]
      .find(button => button.textContent?.trim().startsWith("继续游戏"));
    expect(resume?.disabled).toBe(false);
    resume!.click();
    await flush();
    expect(host.querySelector(".cave-stage")?.getAttribute("data-place")).toBe(location);
    expect(host.querySelector(".combat-field, .battle-settlement")).toBeNull();
    expect(save).not.toHaveBeenCalled();
    const action = [...host.querySelectorAll<HTMLButtonElement>(".cave-actions button")]
      .find(button => button.textContent?.trim().startsWith(label));
    expect(action?.disabled, label).toBe(false);
    action!.click();
    await flush();
    expect(save).toHaveBeenCalledTimes(1);
    const saved = vi.mocked(save).mock.calls[0]![0];
    if (location === "branch") {
      const returnMap = host.querySelector(".story-travel");
      expect(returnMap?.textContent).toContain("青嶂支路 → 山门药坪");
      expect(returnMap?.textContent).toContain(saved.qiJourney.narrative.last);
      returnMap!.querySelector<HTMLButtonElement>(".travel-playback-actions button:last-child")!.click();
      await flush();
      expect(host.querySelector(".story-travel")).toBeNull();
      expect(save).toHaveBeenCalledTimes(1);
    }
    expect(location === "cave" ? saved.qiJourney.narrative.phase : saved.qiJourney.narrative.pursuit).toBe(outcome);
    expect([saved.month, saved.stones, saved.herbs, saved.injury])
      .toEqual([state.month, state.stones, state.herbs, state.injury]);
  } finally {
    app.unmount();
    host.remove();
  }
});
