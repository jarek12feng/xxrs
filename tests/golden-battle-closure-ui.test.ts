// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, nextTick } from "vue";
import { createPinia } from "pinia";
import { expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { combatArts } from "../src/combat";
import { conclaveCalendar } from "../src/conclave/calendar";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { seaExchange, seaFoe } from "../src/outer-sea/rules";
import { load, save } from "../src/save";
import { isChainArt } from "../src/combat";
import { tournamentMove } from "../tools/conclave-tournament-policy";
import { observeTide, outerSeaCheckpoint, seaPlayer } from "../tools/outer-sea-checkpoint";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));

const moves = { guard: "守势", strike: "反击", discern: "辨影" };

async function flush() {
  for (let i = 0; i < 12; i++) await nextTick();
  await vi.dynamicImportSettled();
}

async function inApp(state: State, verify: (host: HTMLElement, click: (label: string, scope?: ParentNode) => Promise<void>) => Promise<void>) {
  vi.useFakeTimers();
  vi.mocked(save).mockClear().mockResolvedValue();
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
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
    await verify(host, click);
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
}

function seaOpening() {
  const player = seaPlayer(outerSeaCheckpoint());
  player.work(40);
  player.herbs(16);
  player.send({ type: "outerSea", action: { kind: "sail" } });
  player.send({ type: "outerSea", action: { kind: "meet" } });
  observeTide(player.send);
  player.send({ type: "outerSea", action: { kind: "pact", pact: "share" } });
  for (const kind of ["prepare", "enter", "fight"] as const)
    player.send({ type: "outerSea", action: { kind } });
  expect(player.state.outerSea.duel?.turn).toBe(0);
  return player;
}

function seaDecidingTurn() {
  const player = seaOpening();
  for (let turn = 0; turn < 16; turn++) {
    const state = player.state;
    const duel = state.outerSea.duel!;
    const move = seaFoe(duel.depth).pattern[duel.turn % 3]!;
    const action = { type: "outerSea", action: { kind: "move", move } } as const;
    const next = dispatch(state, { ...action, id: "predict-sea-close" });
    if (!next.outerSea.duel) {
      expect(next.outerSea.cleared).toBe(1);
      return { state, move };
    }
    player.send(action);
  }
  throw Error("Outer ruin never reached its finishing exchange");
}

function mostDangerousMove(state: State) {
  const danger = (move: keyof typeof moves) => {
    const exchange = seaExchange(state, move)!;
    return exchange.incoming - exchange.healing;
  };
  const choices = Object.keys(moves) as (keyof typeof moves)[];
  return choices.sort((a, b) => danger(b) - danger(a))[0]!;
}

it("外府可自动出招，跳至结算只记落地伤害", async () => {
  const {state} = seaDecidingTurn();
  await inApp(state, async (host, click) => {
    await click("自动斗法");
    await click("开始斗法");
    await click("跳至结算");
    await vi.advanceTimersByTimeAsync(1500);
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(save).mock.calls[0]![0].outerSea.cleared).toBe(1);
    expect(host.querySelector(".battle-contribution")?.textContent).toContain("削势 " + state.outerSea.duel!.enemy);
  });
});

it("退潮外府胜后先完成最后一招，再查看归途", async () => {
  const { state, move } = seaDecidingTurn();
  await inApp(state, async (host, click) => {
    await click(moves[move], host.querySelector(".combat-commands")!);
    const saved = vi.mocked(save).mock.calls.at(-1)![0];
    expect(saved.status).toBe("alive");
    expect(saved.outerSea.cleared).toBe(1);
    expect(saved.injury).toBe(state.injury);
    expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("approach");
    expect(host.querySelector(".narrative-heading h2")?.textContent).toContain("退潮遗迹");
    expect(host.querySelector(".feedback-layer, [aria-label='剧情旅行']")).toBeNull();
    await vi.advanceTimersByTimeAsync(1000);
    expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("ready");
    expect(host.querySelector(".narrative-heading h2")?.textContent).toContain("退潮遗迹");
    expect(host.querySelector(".battle-settlement h3")?.textContent).toContain("战斗胜利");
    await click("查看归途");
    expect(host.querySelector('[aria-label="剧情旅行"]')).not.toBeNull();
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
  });
});

it("十六合耗尽而双方仍有气势时，青木缚形完整播完收手", async () => {
  const state = seaOpening().state;
  // Keep a valid near-timeout boundary with vigor on both sides.
  state.outerSea.duel!.turn = 15;
  state.outerSea.duel!.effect = "guard";
  state.outerSea.duel!.cadence="guard.strike.discern.strike.guard";
  state.outerSea.duel!.rival!.history = "sg";
  expect(validState(state)).toBe(true);
  const art = "springBind";
  const exchange = seaExchange(state, "guard", art)!;
  expect(exchange.damage).toBeLessThan(state.outerSea.duel!.enemy);
  expect(exchange.incoming - exchange.healing).toBeLessThan(state.outerSea.duel!.hp);
  await inApp(state, async (host, click) => {
    await click("功法与御器", host.querySelector(".combat-tabs")!);
    await click(combatArts[art].name, host.querySelector(".combat-commands")!);
    const saved = vi.mocked(save).mock.calls.at(-1)![0];
    expect(saved.outerSea.duel).toBeNull();
    expect(saved.outerSea.cleared).toBe(0);
    expect(saved.status).toBe("alive");
    expect(saved.injury).toBe(state.injury + 2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(host.querySelector(".realm-cast")?.getAttribute("data-phase")).toBe("impact");
    expect(host.querySelector(".feedback-layer, [aria-label='剧情旅行']")).toBeNull();
    await vi.advanceTimersByTimeAsync(320);
    expect(host.querySelector(".realm-cast")).toBeNull();
    await click("查看归途");
    expect(host.querySelector('[aria-label="剧情旅行"]')).not.toBeNull();
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
  });
});

it("退潮内府先播放致命一合，再显示陨落结果", async () => {
  const first = seaDecidingTurn();
  const player = seaPlayer(first.state);
  player.send({ type: "outerSea", action: { kind: "move", move: first.move } });
  player.send({ type: "outerSea", action: { kind: "reward", reward: "seal" } });
  while (player.state.outerSea.cultivation < 60)
    player.send({ type: "advance", activity: "cultivate", months: 12 });
  player.work(12);
  player.herbs(6);
  for (const kind of ["attune", "prepare", "enter", "fight"] as const)
    player.send({ type: "outerSea", action: { kind } });
  expect(player.state.outerSea.duel?.depth).toBe(2);
  for (let turn = 0; turn < 16; turn++) {
    const state = player.state;
    const move = mostDangerousMove(state);
    const action = { type: "outerSea", action: { kind: "move", move } } as const;
    const next = dispatch(state, { ...action, id: "predict-lethal-sea-close" });
    if (next.status === "dead") {
      await inApp(state, async (host, click) => {
        await click("自动斗法");
        const risk = host.querySelector<HTMLInputElement>('[aria-label="知晓身陨风险"]')!;
        expect(risk.checked).toBe(false);
        expect(host.querySelector<HTMLButtonElement>(".duel-plan button.primary")?.disabled).toBe(true);
        expect(host.querySelector(".duel-plan")?.textContent).toContain("陨落");
        await click("手动斗法");
        expect(save).not.toHaveBeenCalled();
        await click(moves[move], host.querySelector(".combat-commands")!);
        expect(vi.mocked(save).mock.calls.at(-1)![0].death?.cause).toBe("sea");
        expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("approach");
        expect(host.querySelector(".feedback-layer, .death-scene")).toBeNull();
        await vi.advanceTimersByTimeAsync(1000);
        expect(host.querySelector(".feedback-layer, .death-scene")).not.toBeNull();
        expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
      });
      return;
    }
    expect(next.outerSea.duel).not.toBeNull();
    player.send(action);
  }
  throw Error("Inner ruin never reached its lethal exchange");
});

it("诸宗大比夺魁回执在第三轮最后一招之后展开", async () => {
  let state = migrateSave(JSON.parse(readFileSync("docs/lizhao-continuation-20261113/normal-save-month2921.json", "utf8")));
  let serial = 0;
  const send = (intent: Intent) => {
    const next = dispatch(state, { ...intent, id: `champion-close-${++serial}` });
    expect(next).not.toBe(state);
    expect(validState(next)).toBe(true);
    state = next;
  };
  const start = conclaveCalendar(state).next!.openAt;
  while (state.month < start)
    send({ type: "advance", activity: "work", months: Math.min(12, start - state.month) });
  while (state.herbs < 24) send({ type: "supplies" });
  send({ type: "conclave", action: { kind: "visit" } });
  send({ type: "conclave", action: { kind: "training", style: "ward" } });
  for (let round = 0; round < 3; round++) {
    send({ type: "conclave", action: { kind: "tournament" } });
    for (let turn = 0; state.conclave.duel && turn < 18; turn++) {
      const action = tournamentMove(state);
      if (action.kind !== "move") throw Error("Expected a player-selected combat move");
      const intent = { type: "conclave", action } as const;
      const next = dispatch(state, { ...intent, id: "predict-tournament-close" });
      if (next.conclave.tournament.result === "champion") {
        await inApp(state, async (host, click) => {
          expect(host.querySelector(".auto-toggle")).not.toBeNull();
          if (action.art) await click(isChainArt(action.art) ? "接招" : "功法与御器", host.querySelector(".combat-tabs")!);
          await click(action.art ? combatArts[action.art].name : moves[action.move], host.querySelector(".combat-commands")!);
          expect(vi.mocked(save).mock.calls.at(-1)![0].conclave.tournament.result).toBe("champion");
          expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("approach");
          expect(host.querySelector(".feedback-layer")).toBeNull();
          await click("跳过", host.querySelector(".combat-field")!);
          expect(host.querySelector(".feedback-layer")).not.toBeNull();
          expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
        });
        return;
      }
      send(intent);
    }
  }
  throw Error("Tournament never reached the champion's finishing exchange");
});
