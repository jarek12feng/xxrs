import { counter } from "../docs/verification/counter";
import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";

const at: Record<string, State> = {};
const actions = (s: State) =>
  highView(s)
    .list.filter((a) => !a.blocked)
    .map((a) => a.id);
function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, {
      type: "volume",
      step,
      id: "payoff-" + step,
      action,
    });
    expect(n, [s.high!.scene, action, actions(s)].join("/")).not.toBe(s);
    expect(validState(n)).toBe(true);
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  return s;
}
function finish(s: State) {
  while (s.high!.duel) s = act(s, counter(highView(s).list));
  return s;
}
beforeAll(() => {
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      const v = s.high!;
      if (!v.duel && !v.trip && v.scene === "late") at.late = s;
      else if (!v.duel) at[v.scene] ??= s;
    },

  );
}, 30000);

it.each([
  ["blade", "force", "分剑刻界", ["iron", "flame"]],
  ["spring", "mind", "分念生界", ["crystal", "joined"]],
  ["breath", "earth", "引脉定界", ["atlas", "sharp"]],
] as const)("%s 首度试界可凭旧物施本门术，仍须过关，改道不再免费", (main, path, title, proof) => {
  let s = at.late!;
  if (main !== "blade") {
    const spring = main === "spring";
    run(main, spring ? 33041 : 63211, spring ? "late" : "friend", (state) => {
      if (state.high!.scene === "late" && state.high!.destiny === "none") s = state;
    });
  }
  expect(s.journey.main).toBe(main);
  const missing = structuredClone(s);
  missing.high!.marks = missing.high!.marks.filter(m => !proof.some(k => k === m));
  expect(actions(missing)).not.toContain("weaveGate");
  const art = highView(s).list.find(a => a.id === "weaveGate")!;
  expect(art.text).toContain(title);
  const n = act(s, "weaveGate");
  expect(n.month - s.month).toBe(24);
  expect(n.stones).toBe(s.stones);
  expect(n.high).toMatchObject({ scene: "half", destiny: path, power: 1800 });
  expect(act(n, "testSky").high!.duel).toBeTruthy();
  expect(actions(act(n, "change"))).not.toContain("weaveGate");
}, 30000);

it("归潮失药，丹成后期可御珠取回一瓶，不能改写此前烧图的后果", () => {
  const s = at.he!;
  expect(s.high!.marks).toContain("suLoss");
  expect(s.nascentSoul.marrow).toBe(0);
  expect(actions(s)).toContain("recoverMarrow");
  const off = act(s, "gearspiritPearl");
  expect(actions(off)).not.toContain("recoverMarrow");
  const n = act(s, "recoverMarrow");
  expect(n.high!.scene).toBe("wick");
  expect(n.high!.marks).toContain("suLoss");
  expect(n.high!.marks).not.toContain("suAid");
  expect(n.high!.marks).not.toContain("heBook");
  expect(n.nascentSoul).toMatchObject({ marrow: 1, marrowClaimed: true });
  expect([n.stones, n.month]).toEqual([s.stones, s.month]);
  expect(actions(n)).not.toContain("recoverMarrow");
  expect(actions(n)).not.toContain("he");
});

it("从另一岸绕走、已封首瓶，均不能凭空捞出第二瓶", () => {
  for (const bell of [act(at.mirror!, "outside"), act(at.rescue!, "first")]) {
    let s = bell;
    for (let i = 0; i < 4 && s.high!.scene === "bell"; i++) {
      if (s.injury) s = act(s, "rest");
      if (i) s = act(s, "work4", "focus");
      s = finish(act(s, "bell"));
    }
    expect(s.high!.scene).toBe("bed");
    const shrine = act(s, "shore");
    expect(shrine.high!.scene).toBe("he");
    expect(actions(shrine)).not.toContain("recoverMarrow");
  }
});

function merge(s: State) {
  return act(
    s,
    "join",
    "grow",
    "recall",
    "leaveSword",
    "cut",
    "admit",
    "friend",
  );
}

it("主动分火保留星火，不能再拿当年让出的原晶", () => {
  const n = merge(act(at.forgeLand!, "co"));
  expect(n.high!.marks).toContain("flame");
  expect(n.high!.marks).not.toContain("iron");
  expect(actions(n)).not.toContain("star");
});

it("天炉失晶，合念后可再接阙行舟旧剑", () => {
  const first = act(at.forgeLand!, "star");
  let lost = first;
  while (lost.high!.duel) lost = act(lost, "guard");
  expect(lost.high!.marks).toContain("ashMark");
  expect(actions(lost)).not.toContain("star");
  const s = merge(lost);
  expect(s.high!.power).toBe(600);
  expect(actions(s)).toContain("star");
  const again = act(s, "star");
  expect(again.high!.duel!.name).toBe("阙行舟");
  expect(again.high!.duel!.maxEnemy).toBe(first.high!.duel!.maxEnemy);
  expect(highView(first).frame.tell).not.toContain("境界压制");
  expect(highView(again).frame.tell).toContain("境界压制");
  const withdrawn = act(again, "withdraw");
  expect(withdrawn.high!.marks).not.toContain("iron");
  expect(actions(withdrawn)).toContain("star");
  const n = finish(again);
  expect(finish(act(s, "star"))).toEqual(n);
  expect(n.high!.marks).toContain("iron");
  expect(n.high!.marks).not.toContain("flame");
  expect(n.high!.council?.seats.furnace?.owner).toBe(3);
  expect(actions(n)).not.toContain("star");
  expect(actions(at.keys!)).not.toContain("star");
});
