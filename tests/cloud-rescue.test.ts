// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { cloudAid, cloudRescue } from "../src/secret-pact/cloud-rescue";
import { storyRoute } from "../src/wayfaring/story-routes";
import GoldenCorePanel from "../src/golden-core/GoldenCorePanel.vue";
import prior from "../docs/zhaoxuan-crossing-20261120/golden-core.json";

function gate(patch: Partial<State["secretPact"]> = {}) {
  const state = dispatch(migrateSave(prior), {
    type: "goldenStory",
    action: { kind: "direction", choice: "independent" },
    id: "ask-route",
  });
  Object.assign(state.secretPact, patch);
  if (["seized", "won"].includes(state.secretPact.outcome))
    state.foundationJourney.won.push("pactRival");
  expect(validState(state)).toBe(true);
  return state;
}

it.each([
  ["yield", "wind", "提药箱", "绷得笔直"],
  ["exchange", "case", "咱俩还算合得来", "红结"],
] as const)(
  "照玄 %s 按贺崇落手处分工，抵达才交药，旧约只能兑现一次",
  (outcome, rescue, spoken, cue) => {
    const initial = gate({ outcome, manual: outcome === "exchange" });
    const priorState = structuredClone(initial);
    expect(cloudRescue(initial)?.person.speech).toContain(spoken);
    expect(cloudRescue(initial)?.sign).toContain(cue);
    const intent = {
      type: "goldenCore",
      action: { kind: "farShoreBySteps", rescue },
    } as const;
    expect(storyRoute(initial, intent)).toMatchObject({
      months: 1,
      mode: "walk",
      error: "",
    });
    expect(initial).toEqual(priorState);
    const crossed = dispatch(initial, { ...intent, id: "by-steps" });
    expect(crossed.goldenCore).toMatchObject({
      cloudSteps: true,
      farShore: true,
    });
    expect(crossed.goldenCore.last).toContain("回春散");
    expect(crossed.secretPact.supplies).toBe(true);
    expect(crossed.growth.medicines.healing).toBe(
      initial.growth.medicines.healing + 2,
    );
    expect(crossed.stones).toBe(initial.stones + 240);
    expect(crossed.month).toBe(initial.month + 1);
    expect(crossed.seed).toBe(initial.seed);
    expect(migrateSave(structuredClone(crossed))).toEqual(crossed);
    expect(dispatch(crossed, { ...intent, id: "repeat" })).toBe(crossed);
    const already = gate({ ...initial.secretPact, supplies: true });
    const next = dispatch(already, { ...intent, id: "paid" });
    expect(next.growth.medicines.healing).toBe(
      already.growth.medicines.healing,
    );
    expect(next.goldenCore.last).not.toContain("回春散");
  },
);

it.each([
  ["seized", "player", false, "你抢了玉简"],
  ["won", "rival", false, "从我剑下夺回"],
  ["won", "rival", true, "止争"],
  ["seized", "player", true, "止争"],
  ["retreated", "player", false, "先抢"],
  ["retreated", "rival", false, "要讨玉简"],
  ["left", "none", false, "没取简"],
] as const)(
  "照玄 %s，先动手 %s，止争 %s 时救药不抹旧账",
  (outcome, aggressor, settled, speech) => {
    const initial = gate({
      outcome,
      aggressor,
      settled,
      manual: outcome === "won" || outcome === "seized",
      pursuit: settled ? "closed" : aggressor === "none" ? "none" : "pending",
    });
    const scene = cloudRescue(initial)!;
    expect(scene.person.speech).toContain(speech);
    const next = dispatch(initial, {
      type: "goldenCore",
      action: {
        kind: "farShoreBySteps",
        rescue: scene.lifting ? "wind" : "case",
      },
      id: "help",
    });
    expect(next.goldenCore.cloudSteps).toBe(true);
    expect(next.secretPact).toEqual(initial.secretPact);
    expect(next.growth.medicines).toEqual(initial.growth.medicines);
    expect(validState(next)).toBe(true);
  },
);

it("断潮崖救腕和贺崇取得镜心分别改变他护药的手法", () => {
  const s = gate({ outcome: "exchange", manual: true });
  expect(cloudAid(s, "wind")?.steps).toBe(false);
  s.foundationJourney.cliff = { turns: ["he"] };
  expect(cloudAid(s, "wind")?.steps).toBe(true);
  s.foundationJourney.moon = { sent: s.month - 6 };
  expect(cloudRescue(s)?.sign).toContain("镜心");
  expect(cloudAid(s, "case")?.steps).toBe(true);
});

it("接错可飞过云壁，不能凭空领药或冒领石阶；后期、不曾遇见、未问路的角色不显示贺崇", () => {
  const s = gate();
  expect(cloudRescue(migrateSave(prior))).toBeUndefined();
  expect(cloudRescue({ ...s, realm: 3 })).toBeUndefined();
  expect(
    cloudRescue({ ...s, secretPact: { ...s.secretPact, trial: "none" } }),
  ).toBeUndefined();
  const command = {
    type: "goldenCore",
    action: { kind: "farShoreBySteps", rescue: "case" },
    id: "forge",
  } as const;
  expect(dispatch(s, command)).toBe(s);
  const missed = dispatch(s, {
    type: "goldenCore",
    action: { kind: "farShore", rescue: "case" },
    id: "fly",
  });
  expect(missed.goldenCore.farShore).toBe(true);
  expect(missed.goldenCore.cloudSteps).toBeUndefined();
  expect(missed.goldenCore.last).toContain("捞住箱耳");
  expect(missed.secretPact).toEqual(s.secretPact);
  expect(validState(missed)).toBe(true);
  expect(cloudRescue(missed)).toBeUndefined();
});

it("从吊箱或本人听到旧事，不接应仍可独自越壁，选定接应手法后再确认动身", async () => {
  const game = gate();
  const sent: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(GoldenCorePanel, { game, busy: false, onAct: (i) => sent.push(i) }),
  });
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(
      (b) => b.dataset.hotspot === label || b.textContent?.includes(label),
    );
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await nextTick();
  };
  app.mount(host);
  try {
    await click("cloud-case");
    expect(host.querySelector(".cloud-aid")?.textContent).toContain("横风");
    await click("让他先走");
    expect(host.querySelector(".scene-choice")?.textContent).toContain(
      "独自越过云壁",
    );
    await click("he-chong");
    await click("压住崖缝");
    expect(sent).toEqual([]);
    await click("沿阶送药");
    expect(sent).toEqual([
      {
        type: "goldenCore",
        action: { kind: "farShoreBySteps", rescue: "wind" },
      },
    ]);
  } finally {
    app.unmount();
  }
});
