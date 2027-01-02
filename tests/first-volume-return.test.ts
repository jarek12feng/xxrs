import { expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { offers } from "../src/first-volume/rules";
import { responses } from "../src/first-volume/encounters";
import { setting } from "../src/first-volume/presentation";
import { play } from "../docs/verification/first-volume-1228/play";

function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const next = dispatch(s, {
    type: "volume",
    step,
    action,
    id: "return-" + step,
  });
  expect(next, action).not.toBe(s);
  expect(validState(next)).toBe(true);
  return next;
}

it("石台败于严策，凝元后赶船，胜才夺回原瓶，撤退或迟到不可再追", () => {
  let coffer!: State;
  play("spring", 7553, "fair", (s) => {
    if (
      s.qiJourney.volume!.scene === "coffer" &&
      !s.qiJourney.volume!.flags.key
    )
      coffer = s;
  });
  expect(coffer).toBeDefined();
  const duel = act(coffer, "duel");
  const chase = (s: State) => offers(s).find((c) => c.id === "chaseYan");
  function battle(start: State, hit: boolean) {
    let s = start;
    while (s.qiJourney.volume!.scene === "duel")
      s = act(s, responses[(s.qiJourney.volume!.roll + (hit ? 0 : 1)) % 3]);
    return s;
  }
  const lose = battle(duel, false);
  expect(lose.qiJourney.volume!.scene).toBe("split");
  expect(lose.qiJourney.volume!.last).toContain("凝元");
  const home = act(lose, "self");
  expect(setting(home).speech).toContain(`第${home.month + 8}月动身`);
  for (const prior of [act(duel, "run"), act(coffer, "leave")]) {
    const left = act(prior, "self");
    expect(setting(left).speech).not.toContain("追丹");
    expect(
      chase(act(act(act(left, "work"), "pick"), "refine")),
    ).toBeUndefined();
  }
  expect(chase(home)).toBeUndefined();
  const ready = act(act(act(act(home, "rest"), "work"), "pick"), "refine");
  expect(chase(ready)).toBeDefined();
  expect(offers(act(ready, "work")).find((c) => c.id === "job8")!.hint).toContain(
    "错过严策的船",
  );
  const second = act(ready, "chaseYan");
  expect(second.month).toBe(ready.month + 3);
  expect(setting(second).image).toContain("ferry");
  expect(
    act(second, responses[second.qiJourney.volume!.roll % 3]).qiJourney.volume!
      .last,
  ).toContain("凝元分劲");
  const won = battle(second, true);
  expect(won.pills).toBe(home.pills + 1);
  expect(won.qiJourney.volume!.economy.swallow).toBe(0);
  expect(won.qiJourney.volume!.flags.key).toBe(true);
  expect(won.qiJourney.volume!.flags.lost).toBe(true);
  expect(chase(won)).toBeUndefined();
  expect(won).toEqual(
    battle(migrateSave(JSON.parse(JSON.stringify(second))), true),
  );
  for (const missed of [
    act(second, "run"),
    battle(second, false),
    act(act(ready, "work"), "job8"),
  ]) {
    expect(chase(missed)).toBeUndefined();
    expect(missed.pills).toBe(home.pills);
  }
});

it.each([
  ["blade", 1937, "fair", "medicine"],
  ["breath", 63211, "cold", "sect"],
  ["spring", 33041, "give", "medicine"],
] as const)(
  "%s 淬脉后重走亲历的旧路，首合破招能抢先收势",
  (main, seed, style, route) => {
    const trials: State[] = [];
    const journey = play(main, seed, style, (s) => {
      if (s.qiJourney.volume!.scene === "trial")
        trials[s.qiJourney.gates] ??= s;
    });
    expect(journey.done).toBe(true);
    const [first, later] = trials;
    const enter = act(later, route);
    expect(offers(first).some((c) => c.hint.includes("旧招"))).toBe(false);
    expect(
      offers(later)
        .filter((c) => c.hint.includes("旧招"))
        .map((c) => c.id),
    ).toEqual([route]);
    expect(enter.month).toBe(later.month + 6);
    const answer = responses[enter.qiJourney.volume!.roll % 3];
    const correct = act(enter, answer);
    expect(correct).toEqual(
      act(migrateSave(JSON.parse(JSON.stringify(enter))), answer),
    );
    expect(correct.qiJourney.volume!.flags.trial).toBe(true);
    expect(correct.qiJourney.volume!.last).toContain("淬脉");
    expect(correct.stones - enter.stones).toBe(route === "sect" ? 14 : 16);
    expect(correct.journey.contribution - enter.journey.contribution).toBe(
      route === "sect" ? 2 : 0,
    );
    expect(offers(correct).some((c) => c.id === "training")).toBe(false);
    const missed = act(
      enter,
      responses[(enter.qiJourney.volume!.roll + 1) % 3],
    );
    expect(missed.qiJourney.volume!.scene).toBe("duel");
    expect(missed.qiJourney.volume!.last).not.toContain("淬脉");
    expect(missed.stones).toBe(enter.stones);
    expect(act(missed, "run").qiJourney.volume!.flags.trial).toBeUndefined();
  },
);
