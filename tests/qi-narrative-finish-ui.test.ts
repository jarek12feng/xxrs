// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { createPinia } from "pinia";
import { beforeAll, expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { moves } from "../src/expedition/content";
import { qiNarrativeEnemy, qiNarrativeNext, type QiNarrativeAction } from "../src/qi-journey/narrative";
import { qiError } from "../src/qi-journey/rules";
import { load, save } from "../src/save";
import { createCultivator } from "../tools/cultivator-fixture";
import { foundationStep } from "../tools/foundation-playthrough";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));

let caveOpening: State, ambushOpening: State;
let serial = 0;
function send(state: State, action: QiNarrativeAction) {
  const next = dispatch(state, { type: "qiJourney", action, id: `narrative-finish-${++serial}` });
  expect(next, action).not.toBe(state);
  return next;
}

function beforeWinningMove(opening: State) {
  let state = opening;
  for (let i = 0; i < 16; i++) {
    const duel = state.qiJourney.narrative.duel!;
    const move = qiNarrativeEnemy(state).pattern[duel.turn % 3]!;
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
  caveOpening = (["cave:depart", "cave:together", "cave:prepare:array", "cave:mark", "cave:challenge"] as const)
    .reduce(send, state);
  ambushOpening = (["cave:process:separate", "cave:apply", "cave:notes:claim", "cave:return", "ambush:depart", "ambush:fight"] as const)
    .reduce(send, beforeWinningMove(caveOpening).next);
  expect(caveOpening.qiJourney.narrative.duel?.turn).toBe(0);
  expect(ambushOpening.qiJourney.narrative.duel?.turn).toBe(0);
});

it.each([
  ["cave", "win"], ["cave", "loss"], ["cave", "withdraw"],
  ["branch", "win"], ["branch", "loss"], ["branch", "withdraw"],
] as const)("从存档进入 %s 的 %s 结局时保留末招，再打开结算", async (location, outcome) => {
  const opening = location === "cave" ? caveOpening : ambushOpening;
  const winning = outcome === "win" ? beforeWinningMove(opening) : null;
  const state = structuredClone(winning?.state ?? opening);
  const move = winning?.move ?? "strike";
  if (outcome === "loss") Object.assign(state.qiJourney.narrative.duel!, { hp: 1, turn: 15 });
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
    for (let i = 0; i < 12; i++) await nextTick();
  };

  app.mount(host);
  try {
    for (let i = 0; i < 12; i++) await nextTick();
    await click("继续游戏");
    expect(host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("ready");
    const commands = host.querySelector(".combat-commands")!;
    await click(outcome === "withdraw" ? "沿退路撤回" : moves[move], commands);
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
    const saved = vi.mocked(save).mock.calls[0]![0];
    expect(saved.qiJourney.narrative.duel).toBeNull();
    expect(saved.qiJourney.narrative.location).toBe(outcome === "win" ? location : "home");
    expect(host.querySelector(".cave-stage")?.getAttribute("data-place")).toBe(location);
    expect(host.querySelector(".combat-commands")).toBeNull();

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
    expect(host.querySelector(".cave-stage")?.getAttribute("data-place")).toBe(location);
    const title = { win: "战斗胜利", loss: "战败", withdraw: "主动撤离" }[outcome];
    expect(host.querySelector(".battle-settlement")?.textContent).toContain(title);
    expect(host.querySelector(".battle-next")?.textContent).toContain(outcome === "win" ? location === "cave" ? "药性处置台" : "护路执事" : location === "cave" ? "原准备" : "不再遇到段厉");
    await vi.advanceTimersByTimeAsync(7000);
    const continueButton = host.querySelector<HTMLButtonElement>(".battle-settlement button")!;
    await click(continueButton.textContent!.trim(), host.querySelector(".battle-settlement")!);
    expect(host.querySelector(".battle-settlement")).toBeNull();
    expect(host.querySelector(".cave-stage")?.getAttribute("data-place")).toBe(saved.qiJourney.narrative.location);
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
