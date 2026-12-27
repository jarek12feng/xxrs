// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { createPinia } from 'pinia';
import App from '../src/App.vue';
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { load, save } from '../src/save';
import NascentJourneyPanel from "../src/nascent-journey/NascentJourneyPanel.vue";
import { peopleCopy } from "../src/nascent-journey/old-acquaintances";
import { litEye, needsEye } from "../src/nascent-journey/star-recovery";
import type { NascentJourneyAction } from "../src/nascent-journey/rules";
import forge from "../docs/wenlan-cloud-forge-20261120/before-forge.json";
import snow from "../docs/nascent-people-20261120/sparring.json";
import snowWon from "../docs/nascent-people-20261120/after-duel.json";
import lamp from '../docs/nascent-completion-20261120/normal-lamp-complete.json';

let serial = 0;
vi.mock('../src/save', () => ({ load: vi.fn(), save: vi.fn() }));
function play(game: State, action: NascentJourneyAction) {
  const next = dispatch(game, { type: "nascentJourney", action, id: "journey-combat-ui-" + ++serial });
  expect(next).not.toBe(game);
  expect(validState(next)).toBe(true);
  return next;
}

function beforeStarFinish(mode: "spar" | "recovery") {
  let game = play(migrateSave(forge), { kind: mode === "spar" ? "sparStar" : "enterStar" });
  const sequence = mode === "spar" ? ["strike", "discern", "guard"] as const : ["discern", "strike", "guard"] as const;
  for (let i = 0; i < 9; i++) {
    const fight = game.nascentJourney.starRecovery!.fight!;
    const action = {
      kind: "starTurn", move: sequence[(mode === "spar" ? fight.turn : fight.step) % 3],
      ...(needsEye(fight) ? { target: litEye(fight) } : {}),
    } as const;
    const after = play(game, action);
    if (!after.nascentJourney.starRecovery!.fight) return { game, action };
    game = after;
  }
  throw new Error("Expected to finish the star encounter");
}

async function field(state: State) {
  const game = shallowRef(migrateSave(JSON.parse(JSON.stringify(state))));
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game: game.value, onAct: ({ action }) => { game.value = play(game.value, action); },
  }) });
  app.mount(host);
  await nextTick();
  return { game, host, close: () => { app.unmount(); host.remove(); } };
}

it.each(["spar", "recovery"] as const)("keeps the final star exchange on screen (%s)", async mode => {
  vi.useFakeTimers();
  const { game, action } = beforeStarFinish(mode);
  const ui = await field(game);
  try {
    if (action.target) {
      ui.host.querySelector<HTMLButtonElement>(`[data-star-eye="${action.target}"]`)!.click();
      await nextTick();
    }
    ui.host.querySelector<HTMLButtonElement>(`[data-star-move="${action.move}"]`)!.click();
    await nextTick();
    expect(ui.game.value.nascentJourney.starRecovery?.fight).toBeUndefined();
    expect(ui.host.querySelector(".star-bridge")?.getAttribute("data-exchange")).toBe(action.move);
    expect(ui.host.querySelector(".battle-settlement, .journey-receipt")).toBeNull();
    expect(ui.host.querySelector("[data-star-move]")).toBeNull();
    const settled = ui.game.value;
    await vi.advanceTimersByTimeAsync(1000);
    const result = ui.host.querySelector(".star-bridge .battle-settlement");
    expect(result?.textContent).toContain(settled.nascentJourney.note);
    await vi.advanceTimersByTimeAsync(8000);
    expect(ui.host.querySelector(".star-bridge .battle-settlement")).toBe(result);
    result!.querySelector("button")!.click();
    await nextTick();
    expect(ui.host.querySelector(".star-bridge")).toBeNull();
    expect(ui.game.value).toBe(settled);
    expect(ui.host.querySelector(".journey-receipt")?.textContent).toContain(ui.game.value.nascentJourney.note);
  } finally {
    ui.close();
    vi.useRealTimers();
  }
});

it.each(["play", "skip"] as const)("keeps the last wooden-sword strike visible after the bout is saved (%s)", async playback => {
  vi.useFakeTimers();
  let game = migrateSave(snow);
  for (const kind of ["endYoungBout", "inviteYoungSword", "answerYoungDiscern", "answerYoungGuard"] as const)
    game = play(game, { kind });
  const ui = await field(game);
  try {
    const label = peopleCopy(game, "answerYoungStrike")[0];
    expect(ui.host.querySelector(".rival-read")?.textContent).toContain("横剑护灯");
    const strike = [...ui.host.querySelectorAll<HTMLButtonElement>(".combat-commands button")]
      .find(button => button.textContent?.trim().startsWith(label))!;
    strike.click();
    await nextTick();
    expect(ui.game.value.nascentJourney.people?.challenge).toBe("won");
    expect(ui.host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("approach");
    expect(ui.host.querySelector(".rival-cast")?.textContent).toContain("桃木剑 · 横剑护灯");
    expect(ui.host.querySelector(".battle-settlement, .journey-receipt")).toBeNull();
    expect(ui.host.querySelector(".combat-commands")).toBeNull();
    const settled = ui.game.value;
    if (playback === "skip") {
      ui.host.querySelector<HTMLButtonElement>(".combat-skip button")!.click();
      await nextTick();
    } else await vi.advanceTimersByTimeAsync(1200);
    const result = ui.host.querySelector('[data-stage="young-sword"] .battle-settlement');
    expect(result?.textContent).toContain(settled.nascentJourney.note);
    result!.querySelector("button")!.click();
    await nextTick();
    expect(ui.host.querySelector(".combat-field")).toBeNull();
    expect(ui.game.value).toBe(settled);
    expect(ui.host.querySelector(".journey-receipt")?.textContent).toContain(ui.game.value.nascentJourney.note);
  } finally {
    ui.close();
    vi.useRealTimers();
  }
});

it("雪廊在接剑前可听邀约，胜后续档仍可和守灯的后辈交谈", async () => {
  for (const [game, line, canAccept] of [
    [play(migrateSave(snow), { kind: "endYoungBout" }), "我又把灯绳系紧了", true],
    [migrateSave(snowWon), "我想教给下一班守灯的人", false],
  ] as const) {
    const ui = await field(game);
    try {
      const loaded = ui.game.value;
      ui.host.querySelector<HTMLButtonElement>('[data-hotspot="young-sword"]')!.click();
      await nextTick();
      expect(ui.host.querySelector(".npc-speech")?.textContent).toContain(line);
      expect(!!ui.host.querySelector('[data-journey-action="inviteYoungSword"]')).toBe(canAccept);
      expect(ui.game.value).toBe(loaded);
    } finally { ui.close(); }
  }
});

it('keeps the withdrawal result and recovered observations on the bridge until leaving the field', async () => {
  let game = play(migrateSave(forge), { kind: 'enterStar' });
  for (const move of ['discern', 'strike', 'guard', 'discern', 'strike', 'guard'] as const) {
    const fight = game.nascentJourney.starRecovery!.fight!;
    game = play(game, { kind: 'starTurn', move, ...(needsEye(fight) ? { target: litEye(fight) } : {}) });
  }
  const ui = await field(game);
  try {
    [...ui.host.querySelectorAll<HTMLButtonElement>('.star-bridge button')]
      .find(button => button.textContent?.includes('舍侧盘急撤'))!.click();
    await nextTick();
    const result = ui.host.querySelector('.star-bridge .battle-settlement');
    expect(result?.textContent).toContain('伤势 +1');
    expect(result?.textContent).toContain('当代观测');
    expect(ui.game.value.nascentJourney.starRecovery?.core).toBe(true);
    expect(ui.game.value.month).toBe(game.month);
  } finally {
    ui.close();
  }
});

it.each(['ascend', 'teach'] as const)('holds the final gate result on the trial ground before continuing to %s', async outcome => {
  vi.useFakeTimers();
  let game = migrateSave(lamp);
  const finish = outcome === 'ascend' ? 'anchorReverse' : 'abandonTrace';
  const setup = outcome === 'ascend' ? ['splitSeam', 'guardRecall'] as const :
    ['splitRush', 'abandonTrace', 'guardRecall', 'abandonTrace', 'anchorGlare'] as const;
  for (const kind of ['returnHome', 'visitFerry', 'visitGate', 'startKnock', ...setup] as const) game = play(game, { kind });
  const ui = await field(game);
  try {
    const ground = ui.host.querySelector('.ending-field')!;
    ui.host.querySelector<HTMLButtonElement>('[data-hotspot="ending-focus"]')!.click();
    await nextTick();
    ui.host.querySelector<HTMLButtonElement>(`[data-journey-action="${finish}"]`)!.click();
    await nextTick();
    expect(ui.game.value.nascentJourney.ending.outcome).toBe(outcome);
    expect(ui.host.querySelector('.ending-field')).toBe(ground);
    expect(ground.classList.contains('star')).toBe(true);
    expect(ground.querySelector('.battle-settlement, .field-receipt')).toBeNull();
    const saved = ui.game.value;
    if (outcome === "ascend") {
      expect(ground.querySelector(".sky-rift.beam")).toBeTruthy();
      const skip = [...ground.querySelectorAll<HTMLButtonElement>("button")].find(button => button.textContent?.includes("略过接引演出"));
      expect(skip).toBeTruthy();
      skip!.click();
      await nextTick();
    } else {
      expect(ground.querySelector(".sky-rift.beam")).toBeNull();
      await vi.advanceTimersByTimeAsync(1000);
    }
    expect(ground.querySelector('.battle-settlement')).toBeNull();
    const result = ground.querySelector('.gate-crossing');
    expect(result?.textContent).not.toContain('无新增收支');
    expect(result?.textContent).toContain(outcome === 'ascend' ? '三关已过' : '天门合拢');
    expect(result?.textContent).toContain('定标');
    result!.querySelector('button')!.click();
    await nextTick();
    expect(ground.classList.contains('star')).toBe(false);
    expect(ui.game.value).toBe(saved);
  } finally {
    ui.close();
    vi.useRealTimers();
  }
});

it.each(["spar", "sword"] as const)("%s 自动跳过时，收招与结算同一拍落下", async kind => {
  vi.useFakeTimers();
  localStorage.clear();
  const s = kind === "spar" ? beforeStarFinish("spar").game : migrateSave(snow);
  if (kind === "sword") s.nascentJourney.people!.duel!.enemy = 1;
  const ui = await field(s);
  try {
    for (const label of ["自动斗法", "开始斗法", "跳至结算"]) {
      const button = [...ui.host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
      expect(button, label).toBeTruthy();
      button!.click();
      await nextTick();
    }
    await vi.advanceTimersByTimeAsync(40);
    expect(ui.host.querySelector(".battle-settlement")).not.toBeNull();
    expect(ui.host.querySelector("[data-finishing-blow]")).toBeNull();
  } finally { ui.close(); vi.useRealTimers(); }
});

it('keeps global navigation closed until confirming a locally held battle', async () => {
  vi.useFakeTimers();
  const { game, action } = beforeStarFinish('spar');
  vi.mocked(load).mockResolvedValue({ state: game, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(App).use(createPinia());
  const flush = async () => { for (let i = 0; i < 12; i++) await nextTick(); };
  app.mount(host);
  try {
    await flush();
    [...host.querySelectorAll('button')].find(button => button.textContent?.includes('继续游戏'))!.click();
    await vi.dynamicImportSettled();
    await flush();
    const strike = host.querySelector<HTMLButtonElement>(`[data-star-move="${action.move}"]`);
    expect(strike).not.toBeNull();
    expect(host.querySelector('.quick-dock')).toBeNull();
    strike!.click();
    await flush();
    expect(host.querySelector('.scene-combat')).not.toBeNull();
    expect(host.querySelector('.quick-dock')).toBeNull();
    await vi.advanceTimersByTimeAsync(1000);
    expect(host.querySelector('.star-bridge .battle-settlement')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flush();
    expect(host.querySelector('.modal')).toBeNull();
    expect(host.querySelector('.quick-dock')).toBeNull();
    host.querySelector<HTMLButtonElement>('.battle-settlement button')!.click();
    await flush();
    expect(host.querySelector('.scene-combat')).toBeNull();
    expect(host.querySelector('.quick-dock')).not.toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});

it('includes a pill spent during the same gate session in the final costs', async () => {
  vi.useFakeTimers();
  let game = migrateSave(lamp);
  game.growth.medicines.spirit = 1;
  for (const kind of ['returnHome', 'visitFerry', 'visitGate', 'startKnock', 'splitSeam'] as const) game = play(game, { kind });
  const ui = await field(game);
  try {
    for (const move of ['guardDraught', 'anchorReverse']) {
      ui.host.querySelector<HTMLButtonElement>('[data-hotspot="ending-focus"]')!.click();
      await nextTick();
      ui.host.querySelector<HTMLButtonElement>(`[data-journey-action="${move}"]`)!.click();
      await nextTick();
    }
    expect(ui.game.value.growth.medicines.spirit).toBe(0);
    expect(ui.game.value.nascentJourney.ending.outcome).toBe('ascend');
    await vi.advanceTimersByTimeAsync(3000);
    expect(ui.host.querySelector('.gate-crossing')?.textContent).toContain('养神丹 −1');
  } finally {
    ui.close();
    vi.useRealTimers();
  }
});
