// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import LizhaoPanel from "../src/lizhao/LizhaoPanel.vue";
import NascentPanel from "../src/nascent-soul/NascentPanel.vue";
import NascentJourneyPanel from "../src/nascent-journey/NascentJourneyPanel.vue";
import { startThunder } from "../src/nascent-soul/thunder";
import snow from "../docs/nascent-people-20261120/sparring.json";
import forge from "../docs/wenlan-cloud-forge-20261120/before-forge.json";
import thunder from "../docs/promotion-save-play-20261116/thunder-start.json";
import harbor from "../docs/lizhao-continuation-20261113/normal-save-month2302.json";

let close: (() => void) | undefined;
beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { close?.(); close = undefined; vi.useRealTimers(); });

function field(initial: State) {
  const host = document.body.appendChild(document.createElement("div"));
  const game = shallowRef(initial);
  const actions: Intent[] = [];
  const onAct = (intent: Intent) => {
    actions.push(intent);
    game.value = dispatch(game.value, { ...intent, id: "extended-" + actions.length });
  };
  const app = createApp({ render: () => {
    const props = { game: game.value, busy: false, onAct };
    return initial.lizhao.duel ? h(LizhaoPanel, props) :
      initial.nascentSoul.thunder.battle ? h(NascentPanel, props) : h(NascentJourneyPanel, props);
  } });
  app.mount(host);
  close = () => { app.unmount(); host.remove(); };
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
    expect(button, label).toBeDefined();
    button!.click();
    await nextTick();
  };
  const confirm = async () => {
    const checkbox = host.querySelector<HTMLInputElement>('[aria-label="知晓身陨风险"]')!;
    expect(checkbox.checked).toBe(false);
    checkbox.click();
    await nextTick();
  };
  const plan = async (index: string, id: string) => {
    const select = host.querySelector<HTMLSelectElement>(`[aria-label="起手第${index}招"]`)!;
    select.value = id;
    select.dispatchEvent(new Event("change"));
    await nextTick();
  };
  return { host, click, game, actions, confirm, plan };
}

function star(kind: "sparStar" | "enterStar") {
  return dispatch(migrateSave(forge), { type: "nascentJourney", action: { kind }, id: "to-star" });
}
function lizhao() {
  const s = dispatch(migrateSave(harbor), { type: "lizhao", action: { kind: "enter" }, id: "enter" });
  return dispatch(s, { type: "lizhao", action: { kind: "fight" }, id: "fight" });
}

it.each(["雪廊约剑", "回星石卫", "引雷验法", "离照外层"])("%s 从手动切换到自动后只提交本章真实招式", async name => {
  let s: State;
  if (name === "雪廊约剑") s = migrateSave(snow);
  else if (name === "回星石卫") s = star("sparStar");
  else if (name === "引雷验法") {
    s = migrateSave(thunder);
    startThunder(s, "practice");
  } else {
    s = lizhao();
    s.lizhao.duel!.kind = "outer";
  }
  const { host, click, actions, game } = field(s);
  await click("自动斗法");
  expect(actions).toHaveLength(0);
  expect(host.querySelector(".duel-plan")).toBeTruthy();
  await click("开始斗法");
  await vi.advanceTimersByTimeAsync(240);
  expect(actions).toHaveLength(1);
  expect(actions[0]).toMatchObject({ action: { kind: expect.stringMatching(/^(answerYoung(Guard|Discern|Strike)|starTurn|thunderMove|move)$/) } });
  expect(game.value).not.toBe(s);
  expect(game.value.month).toBe(s.month);
  expect(game.value.herbs).toBe(s.herbs);
  if (name === "雪廊约剑" || name === "回星石卫") expect(validState(game.value)).toBe(true);
});

it("回星正式择盘不代选", () => {
  const { host } = field(star("enterStar"));
  expect(host.querySelector("[data-star-move]")).toBeTruthy();
  expect(host.textContent).not.toContain("自动斗法");
});

it.each(["离照内层", "三重天劫"])("%s 提示生死风险，致命局面不提交招式", async name => {
  const s = name === "离照内层" ? lizhao() : migrateSave(thunder);
  (s.lizhao.duel ?? s.nascentSoul.thunder.battle)!.hp = 1;
  const { host, click, actions, confirm } = field(s);
  await click("自动斗法");
  expect(host.querySelector(".duel-plan")?.textContent).toContain("陨落");
  expect(host.querySelector<HTMLButtonElement>(".decision .primary")?.disabled).toBe(true);
  await confirm();
  await click("开始斗法");
  await vi.advanceTimersByTimeAsync(2000);
  expect(actions).toHaveLength(0);
  expect(host.querySelector(".duel-plan")?.textContent).toContain("无安全招式");
});

it("外礁露出时必须由玩家亲自决定，方案中没有带药离湾", async () => {
  const s = lizhao();
  Object.assign(s.lizhao, { location: "bay", allocation: "seize", pursuit: "confront", response: "ambush" });
  Object.assign(s.lizhao.duel!, { kind: "han", turn: 1, effect: "guard" });
  const { host, click, actions, confirm, plan } = field(s);
  await click("自动斗法");
  await plan("一", "discern");
  await confirm();
  await click("开始斗法");
  await vi.advanceTimersByTimeAsync(2000);
  expect(actions).toHaveLength(1);
  expect(host.textContent).toContain("外礁");
  expect(host.querySelector('option[value="escape-shoal"]')).toBeNull();
  await click("手动斗法");
  expect(host.querySelector('[data-combat-command="escape-shoal"]')).toBeTruthy();
});

it("离照积毒随招变化时继续应变，毒满的招式不得执行", async () => {
  const s = lizhao();
  s.lizhao.duel!.toxin = 94;
  const { actions, click, confirm, game } = field(s);
  await click("自动斗法");
  await confirm();
  await click("开始斗法");
  await vi.advanceTimersByTimeAsync(240);
  expect(actions).toHaveLength(1);
  expect(game.value.status).toBe("alive");
  expect(game.value.lizhao.duel!.toxin).toBeLessThan(100);
  await vi.advanceTimersByTimeAsync(2500);
  expect(actions.length).toBeGreaterThan(1);
});

it("天劫转重不重放第一招，四倍速过场结束后接第二招", async () => {
  const s = migrateSave(thunder);
  s.nascentSoul.thunder.battle!.enemy = 1;
  const { actions, click, game, confirm, plan, host } = field(s);
  await click("自动斗法");
  await plan("一", "strike");
  await plan("二", "discern");
  await confirm();
  await click("开始斗法");
  await click("4×");
  await vi.advanceTimersByTimeAsync(240);
  expect(actions).toHaveLength(1);
  expect(game.value.nascentSoul.thunder.battle?.wave).toBe(1);
  expect(host.querySelector('.duel-plan .meters')?.textContent).toContain('第2重 · 第1合');
  await vi.advanceTimersByTimeAsync(780);
  expect(actions[1], host.textContent ?? "").toMatchObject({ action: { kind: "thunderMove", move: "discern" } });
});

it.each(["石卫", "天劫"])("%s 自动斗法按辨势接灵瓶，保留联动、耗草和真实招式", async place => {
  const s = place === "石卫" ? star("sparStar") : migrateSave(thunder);
  s.qiJourney.traces = ["seedShell"];
  const { host, game, actions, click, plan, confirm } = field(s);
  await click("自动斗法");
  await plan("一", "discern");
  await plan("二", "vialStream");
  const limit = host.querySelector<HTMLSelectElement>('[aria-label="本场灵草上限"]')!;
  limit.value = "1";
  limit.dispatchEvent(new Event("change"));
  await nextTick();
  if (place === "天劫") await confirm();
  await click("开始斗法");
  await click("4×");
  await vi.advanceTimersByTimeAsync(1800);
  expect(actions[1]).toMatchObject({ action: { move: "guard", art: "vialStream" } });
  expect(game.value.herbs).toBe(s.herbs - 1);
  expect(game.value.log.some(item => item.text.includes("枯荣"))).toBe(true);
});
