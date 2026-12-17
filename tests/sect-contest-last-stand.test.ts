// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { beforeAll, expect, it } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { moves, type Move } from "../src/combat";
import {
  contestLastContact,
  contestPressure,
} from "../src/sect-contest/last-stand";
import {
  contestArtContext,
  contestRound,
  type ContestAction,
} from "../src/sect-contest/rules";
import Scene from "../src/sect-contest/SectContestScene.vue";

const bouts: State[] = [];
function play(s: State, action: ContestAction) {
  return dispatch(s, {
    type: "sectContest",
    action,
    id:
      "surge-" +
      s.sectContest.results.length +
      action.kind +
      (s.sectContest.duel?.turn ?? ""),
  });
}
beforeAll(() => {
  let game = play(contestCheckpoint(true), { kind: "enter" });
  for (let i = 0; i < 3; i++) {
    const battle = play(game, { kind: "fight" });
    bouts.push(battle);
    game = play(battle, { kind: "withdraw" });
  }
});

function brink(index: number, previous: Move) {
  const s = structuredClone(bouts[index]!);
  const d = s.sectContest.duel!;
  d.turn = 3;
  d.effect = previous;
  d.enemy = Math.floor(d.maxEnemy! * 0.35);
  return s;
}

it.each([
  [0, "guard", "discern", "转腰扫掌"],
  [0, "strike", "guard", "两道掌风"],
  [0, "discern", "strike", "肋下"],
  [2, "guard", "strike", "剑锷"],
  [2, "strike", "discern", "松枝"],
  [2, "discern", "guard", "眉心"],
] as const)(
  "对手序号 %i 的台沿变招跟随上合 %s，推演与落招一致",
  (index, previous, response, clue) => {
    const s = brink(index, previous);
    const pressure = contestPressure(s.sectContest)!;
    expect(pressure).toMatchObject({ response, desperate: true });
    expect(pressure.sign).toContain(clue);
    expect(contestArtContext(s)?.tell).toBe(response);
    const accurate = contestRound(s, response)!;
    const repeat = contestRound(s, previous)!;
    expect(accurate.exchange.correct).toBe(true);
    expect(repeat.exchange.correct).toBe(false);
    expect(accurate.exchange.feedback).toEqual(pressure.broken);
    expect(repeat.exchange.feedback).toEqual(pressure.miss);
    const saved = migrateSave(JSON.parse(JSON.stringify(s)));
    expect(contestPressure(saved.sectContest)).toEqual(pressure);
    const next = play(saved, { kind: "move", move: response });
    expect(next).toEqual(play(s, { kind: "move", move: response }));
    expect(validState(next)).toBe(true);
    expect(next.sectContest.last).toContain(pressure.broken);
    expect(next.month).toBe(s.month);
    expect(next.herbs).toBe(accurate.remainingHerbs);
    if (accurate.outcome === "ongoing") {
      expect(next.sectContest.duel).toMatchObject({
        ...accurate.battle,
        effect: response,
      });
      expect(contestLastContact(next.sectContest)).toBe(pressure.broken);
    } else {
      expect(next.sectContest.results.at(-1)).toBe(accurate.outcome);
    }
    s.sectContest.duel!.enemy++;
    expect(contestPressure(s.sectContest)?.desperate).toBe(false);
  },
);

it("同样接住正面一剑时，台边破招有额外削势、卸劲；温序照常换气", () => {
  const s = brink(2, "discern");
  const low = contestRound(s, "guard")!;
  s.sectContest.duel!.enemy++;
  const early = contestRound(s, "guard")!;
  expect(low.exchange.correct && early.exchange.correct).toBe(true);
  expect(low.damage).toBeGreaterThan(early.damage);
  expect(low.incoming).toBeLessThanOrEqual(early.incoming);
  expect(contestPressure(brink(1, "guard").sectContest)?.desperate).toBe(false);
});

it("守后可用截势断流截断正面掌风，虚掌不会误判为打断", () => {
  const s = brink(0, "guard");
  expect(contestRound(s, "strike", "releaseEdge")?.exchange.correct).toBe(
    false,
  );
  s.sectContest.duel!.enemy++;
  const interrupt = contestRound(s, "strike", "releaseEdge")!;
  expect(interrupt.exchange).toMatchObject({
    correct: true,
    feedback: expect.stringContaining("来势已断"),
  });
  expect(contestRound(s, "strike")?.exchange.correct).toBe(false);
  expect(
    play(s, { kind: "move", move: "strike", art: "releaseEdge" }).sectContest
      .last,
  ).toContain("来势已断");
});

it("自动和手动都显示变招的现场预兆，读档保留真正错过的剑招", async () => {
  const state = shallowRef(brink(2, "strike"));
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(Scene, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          state.value = dispatch(state.value, { ...intent, id: "late-sword" });
        },
      }),
  });
  app.mount(host);
  const click = async (label: string) => {
    [...host.querySelectorAll("button")]
      .find((el) => el.textContent?.includes(label))!
      .click();
    await nextTick();
  };
  try {
    const before = contestPressure(state.value.sectContest)!;
    expect(host.querySelector(".tell")?.textContent).toBe(before.sign);
    await click(moves.guard);
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    await nextTick();
    expect(host.querySelector(".contest-miss")?.textContent).toBe(before.miss);
    const next = contestPressure(state.value.sectContest)!;
    expect(host.querySelector(".tell")?.textContent).toBe(next.sign);
    await click("自动斗法");
    expect(host.querySelector("small[role=status]")?.textContent).toBe(
      next.sign,
    );
  } finally {
    app.unmount();
  }
});
