// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import forge from "../docs/wenlan-cloud-forge-20261120/before-forge.json";
import StarBridge from "../src/nascent-journey/StarBridge.vue";
import {
  litEye,
  starExchange,
  starTell,
  type StarAction,
} from "../src/nascent-journey/star-recovery";
import {
  oppositeEye,
  returnLine,
  returningTide,
} from "../src/nascent-journey/star-return";

let serial = 0;
const fight = (s: State) => s.nascentJourney.starRecovery!.fight!;
function play(s: State, action: StarAction) {
  const cmd = {
    type: "nascentJourney",
    action,
    id: "turn-tide-" + ++serial,
  } as const;
  const n = dispatch(s, cmd);
  expect(n).not.toBe(s);
  expect(validState(n)).toBe(true);
  expect(dispatch(n, cmd)).toBe(n);
  expect(dispatch(migrateSave(structuredClone(s)), cmd)).toEqual(n);
  return migrateSave(structuredClone(n));
}
function fourthTurn() {
  let s = play(migrateSave(forge), { kind: "enterStar" });
  for (const move of ["discern", "strike", "guard"] as const)
    s = play(s, { kind: "starTurn", move });
  return s;
}
function catchRope(s: State) {
  return {
    kind: "starTurn",
    move: "guard",
    target: oppositeEye(fight(s).tide),
    catchLine: true,
  } as const;
}
it("归舟末押逆引两盘，另付归索后三合卸力。读档换盘改招，原路仍能安全收取主副两盘", () => {
  const s = fourthTurn();
  const line = returnLine(s, fight(s))!;
  expect(line).toMatchObject({ cost: 16, title: "循归舟末押" });
  const initial = fight(s).tide,
    other = oppositeEye(initial);
  const a = catchRope(s);
  const quote = starExchange(s, fight(s), a);
  const caught = play(s, a);
  expect(fight(caught)).toMatchObject({
    turn: 4,
    step: 4,
    tide: other,
    stability: fight(s).stability - 17,
    hp: quote.afterHit + quote.guardHeal,
  });
  expect(quote.correct).toBe(true);
  expect(quote.relieved).toBe(6);
  expect(returningTide(caught, fight(caught))).toBe(true);
  expect(starTell(fight(caught), caught)).toContain("水珠");
  expect(litEye(fight(caught))).toBe(initial);
  const miss = play(caught, {
    kind: "starTurn",
    move: "strike",
    target: initial,
  });
  expect(fight(miss).step).toBe(4);
  expect(miss.nascentJourney.note).toContain("空环");
  const beyond = play(caught, {
    kind: "starTurn",
    move: "discern",
    target: initial,
  });
  expect(starTell(fight(beyond), beyond)).toContain("铜销");
  const done = play(beyond, {
    kind: "starTurn",
    move: "strike",
    target: other,
  });
  let normal = s;
  for (const move of ["discern", "strike", "guard"] as const)
    normal = play(normal, {
      kind: "starTurn",
      move,
      target: litEye(fight(normal)),
    });
  expect(fight(normal).stability - fight(done).stability).toBe(16);
  expect(fight(normal).hp).toBeLessThan(fight(done).hp);
  expect(done.herbs).toBe(normal.herbs);
  for (const game of [normal, done]) {
    let returned = play(game, { kind: "starSide" });
    for (const move of ["discern", "strike", "guard"] as const)
      returned = play(returned, { kind: "starTurn", move });
    expect(returned.nascentJourney.starRecovery).toEqual({
      core: true,
      side: true,
    });
    expect([returned.month, returned.seed, returned.injury]).toEqual([
      s.month,
      s.seed,
      s.injury,
    ]);
  }
});

it("没有回声不虚构印记。阮芷灯结、贺崇同拓与封桥的余索不同，不能在演武或别的阵步冒用", () => {
  const s = fourthTurn(),
    j = s.nascentJourney,
    a = catchRope(s);
  const blocked = (game: State, action: StarAction) =>
    expect(
      dispatch(game, {
        type: "nascentJourney",
        action,
        id: "blocked-old-rope",
      }),
    ).toBe(game);
  blocked(play(migrateSave(forge), { kind: "sparStar" }), a);
  blocked(s, { ...a, catchLine: "yes" as unknown as true });
  blocked(s, { kind: "leaveStar", catchLine: true });
  blocked(play(s, a), a);
  const miss = play(s, { ...a, target: fight(s).tide });
  expect(fight(miss)).toMatchObject({
    step: 3,
    tide: fight(s).tide,
    stability: fight(s).stability - 16,
  });
  expect(fight(play(miss, a)).step).toBe(4);
  const low = structuredClone(s);
  fight(low).stability = 17;
  blocked(low, a);
  expect(
    fight(
      play(low, { kind: "starTurn", move: "discern", target: fight(low).tide }),
    ).step,
  ).toBe(4);
  j.boat.inscription = false;
  expect(returnLine(s, fight(s))).toBeUndefined();
  blocked(s, a);
  j.boat.blade = true;
  expect(returnLine(s, fight(s))?.title).toContain("残刃");
  j.ruan = { opened: 0, end: "ally" };
  expect(returnLine(s, fight(s))?.cost).toBe(10);
  delete j.ruan;
  j.fourth = {
    invitation: "oath",
    accepted: 0,
    tie: "captain",
    tide: "hold",
    end: "share",
  };
  expect(returnLine(s, fight(s))?.cost).toBe(8);
  j.fourth.tide = "seize";
  j.fourth.end = "apart";
  expect(returnLine(s, fight(s))?.cost).toBe(20);
});

it("现场先看回索再决定，切换会撤销旧落点，不会在出招前写入存档", async () => {
  const s = fourthTurn(),
    original = structuredClone(s);
  const host = document.createElement("div"),
    sent: StarAction[] = [];
  const app = createApp({
    render: () =>
      h(StarBridge, {
        game: s,
        busy: false,
        onAct: ({ action }) => sent.push(action),
      }),
  });
  app.mount(host);
  const click = async (selector: string) => {
    host.querySelector<HTMLButtonElement>(selector)!.click();
    await nextTick();
  };
  try {
    await click('[data-star-eye="far"]');
    await click(".old-line button");
    expect(host.querySelector(".tell")?.textContent).toContain("实绳");
    expect(
      host.querySelector('[data-star-move="guard"]')?.hasAttribute("disabled"),
    ).toBe(true);
    await click(".old-line button");
    expect(host.querySelector(".tell")?.textContent).toContain("逆水");
    await click(".old-line button");
    await click('[data-star-eye="near"]');
    expect(sent).toEqual([]);
    expect(s).toEqual(original);
    await click('[data-star-move="guard"]');
    expect(sent).toEqual([{ ...catchRope(s), order: "rest" }]);
  } finally {
    app.unmount();
  }
});
