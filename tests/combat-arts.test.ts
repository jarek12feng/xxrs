import { SAVE_VERSION } from "../src/save-version";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  previewAction,
  combatArts,
  knownCombatArts,
  type ArtContext,
  type CombatArt,
  type ActionContext,
} from "../src/combat";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  foundationExchange,
  foundationPower,
} from "../src/foundation-journey/combat";
import { foundationArts } from "../src/foundation-journey/combat-arts";
import { combatFeedback } from "../src/foundation-journey/feedback";
import { combatTools } from "../src/equipment";
function context(
  id: CombatArt,
  overrides: Partial<ArtContext> = {},
): ActionContext {
  const c: ArtContext = {
    main: "breath",
    mainActive: true,
    tools: ["sword", "vial", "bell", "mirror", "cord"],
    previous: "guard",
    herbs: 4,
    opponent: "beast",
    tell: "strike",
    ...overrides,
  };
  return {
    move: combatArts[id].move,
    effect: c.previous,
    battle: { hp: 40, enemy: 200, turn: 1 },
    encounter: { hp: 200, attack: 25, pattern: [c.tell] },
    profile: {
      main: c.main,
      mainActive: c.mainActive,
      lantern: false,
      herbs: c.herbs,
      power: { hp: 70, damage: 20, armor: 3 },
      equipment: { damage: 0, incoming: 0, note: "" },
    },
    art: { id, context: c },
  };
}
export function battleState(): State {
  const s = migrateSave(JSON.parse(
    readFileSync(
      "docs/foundation-completion-20261113/normal-save-month1240.json",
      "utf8",
    ),
  ));
  s.foundationJourney.board.wins = ["rank1", "rank2", "rank3"];
  s.foundationJourney.board.best = { rank1: 4, rank2: 4, rank3: 4 };
  s.foundationJourney.won = [
    ...new Set([
      ...s.foundationJourney.won,
      "rank1",
      "rank2",
      "rank3",
    ] as const),
  ];
  s.foundationJourney.duel = {
    ruleset: 2,
    id: "rank4",
    hp: foundationPower(s).hp,
    enemy: 185,
    turn: 0,
    effect: "none",
    aid: false,
  };
  return s;
}
describe("active battle arts", () => {
  it("uses equipment actually deployed, not owned dormant artifacts", () => {
    const s = battleState();
    s.treasures.equipped = [];
    s.treasures.artifacts = [];
    s.journey.equipped = null;
    expect(combatTools(s)).toEqual([]);
    s.treasures.owned.bell = 1;
    s.treasures.equipped = ["bell"];
    expect(combatTools(s)).toEqual(["bell"]);
    expect(foundationArts(s).map((a) => a.id)).toContain("bellWard");
    s.treasures.artifacts = ["tideBlade"];
    expect(combatTools(s)).not.toContain("tideBlade");
    s.realm = 2;
    s.itemGrowth.golden.blade = "attuned";
    expect(combatTools(s)).toContain("tideBlade");
  });
  it("requires a committed setup for a spell and exposes an interruption tradeoff", () => {
    expect(previewAction(context("qiWave", { previous: "none" }))).toBeNull();
    const open = previewAction(context("qiWave"))!;
    const interrupted = previewAction(context("qiWave", { tell: "guard" }))!;
    const focused = previewAction(
      context("qiWave", { tell: "guard", support: "lantern" }),
    )!;
    expect(open.damage).toBeGreaterThan(interrupted.damage);
    expect(focused.damage).toBeGreaterThan(interrupted.damage);
    expect(focused.incoming).toBeLessThan(interrupted.incoming);
  });
  it("human parries repeated pursuit while a closed array resists it", () => {
    const fresh = previewAction(context("swordRush", { opponent: "human" }))!;
    const repeat = previewAction(
      context("swordRush", { opponent: "human", previous: "strike" }),
    )!;
    expect(repeat.damage).toBeLessThan(fresh.damage);
    expect(repeat.incoming).toBeGreaterThan(fresh.incoming);
    const closed = previewAction(
      context("swordRush", { opponent: "array", tell: "guard" }),
    )!;
    const scouted = previewAction(
      context("swordRush", {
        opponent: "array",
        tell: "guard",
        previous: "discern",
      }),
    )!;
    expect(scouted.damage).toBeGreaterThan(closed.damage);
  });
  it("binding spends herbs instead of healing, with a real target distinction", () => {
    const beast = previewAction(context("springBind", { main: "spring" }))!;
    const array = previewAction(
      context("springBind", { main: "spring", opponent: "array" }),
    )!;
    expect(beast.incoming).toBeLessThan(array.incoming);
    expect(beast).toMatchObject({ herbs: 1, healing: 0 });
    expect(
      previewAction(context("springBind", { main: "spring", herbs: 0 })),
    ).toBeNull();
  });
  it("vial healing is paid once and cannot revive lethal damage or repeat without a change", () => {
    const c = context("vialStream", { previous: "strike" });
    expect(previewAction(c)).toMatchObject({ herbs: 1, healing: 10 });
    c.battle = { ...c.battle, hp: 1 };
    expect(previewAction(c)?.healing).toBe(0);
    expect(previewAction(context("vialStream"))).toBeNull();
  });
  it("untrained and inactive methods do not unlock arts, but a deployed sword can", () => {
    const c = context("swordRush").art!.context;
    expect(
      knownCombatArts({ ...c, main: "blade", mainActive: false, tools: [] }),
    ).toEqual([]);
    expect(knownCombatArts({ ...c, main: null, tools: ["sword"] })).toEqual([
      "swordRush",
    ]);
  });
  it("keeps basic exchanges unchanged and never mutates a quote input", () => {
    const c = context("swordRush");
    const before = JSON.stringify(c);
    expect(previewAction(c)).toEqual(previewAction(c));
    expect(JSON.stringify(c)).toBe(before);
  });
  it("rejects forged move/art combinations and insufficient-resource commands", () => {
    const s = battleState();
    const before = JSON.stringify(s);
    expect(
      dispatch(s, {
        type: "foundationJourney",
        action: { kind: "move", move: "guard", art: "swordRush" },
        id: "forged",
      }),
    ).toBe(s);
    s.journey.main = "spring";
    s.herbs = 0;
    expect(
      dispatch(s, {
        type: "foundationJourney",
        action: { kind: "move", move: "guard", art: "springBind" },
        id: "poor",
      }),
    ).toBe(s);
    expect(JSON.parse(before).month).toBe(s.month);
  });
  it("old v62 battles reload and new commands replay deterministically without months or seed changes", () => {
    const s = battleState();
    expect(validState(s)).toBe(true);
    const intent = {
      type: "foundationJourney",
      action: { kind: "move", move: "strike", art: "swordRush" },
      id: "art-replay",
    } as const;
    const p = foundationExchange(s, "strike", "swordRush")!;
    const next = dispatch(s, intent);
    expect(next).not.toBe(s);
    expect(validState(next)).toBe(true);
    expect(dispatch(JSON.parse(JSON.stringify(s)), intent)).toEqual(next);
    expect(dispatch(next, intent)).toBe(next);
    expect(next.month).toBe(s.month);
    expect(next.seed).toBe(s.seed);
    expect(next.version).toBe(SAVE_VERSION);
    expect(next.foundationJourney.duel?.effect).toBe("strike");
    expect(combatFeedback(s, next, intent)).toMatchObject({
      art: "swordRush",
      damage: p.damage,
    });
    s.foundationJourney.duel!.ruleset = 1;
    expect(foundationArts(s)).toEqual([]);
    expect(dispatch(s, intent)).toBe(s);
  });
});

it("completes an actual command sequence, preserves valid saves and refuses actions after victory", () => {
  let s = battleState();
  const start = s;
  for (let turn = 0; turn < 12 && s.foundationJourney.duel; turn++) {
    const d = s.foundationJourney.duel;
    const action =
      d.effect === "guard"
        ? ({ kind: "move", move: "strike", art: "swordRush" } as const)
        : ({ kind: "move", move: "guard" } as const);
    s = dispatch(s, {
      type: "foundationJourney",
      action,
      id: `complete-${turn}`,
    });
    expect(validState(s)).toBe(true);
    s = JSON.parse(JSON.stringify(s));
  }
  expect(s.foundationJourney.board.wins).toContain("rank4");
  expect(s.foundationJourney.duel).toBeNull();
  expect(s.month).toBe(start.month);
  const done = s;
  expect(
    dispatch(s, {
      type: "foundationJourney",
      action: { kind: "move", move: "strike", art: "swordRush" },
      id: "after-end",
    }),
  ).toBe(done);
});
it("blocks pending/dead states and keeps a kill herb cost explicit", () => {
  const s = battleState();
  s.status = "dead";
  expect(
    dispatch(s, {
      type: "foundationJourney",
      action: { kind: "move", move: "strike", art: "swordRush" },
      id: "dead-art",
    }),
  ).toBe(s);
  const c = context("springBind", { main: "spring" });
  c.battle = { ...c.battle, enemy: 1 };
  expect(previewAction(c)).toMatchObject({ incoming: 0, healing: 0, herbs: 1 });
});

it("wood responds to visible moisture/frost and wind binding belongs to its actual cord", () => {
  const wet = previewAction(
    context("springBind", { main: "spring", terrain: "wet" }),
  )!;
  const frost = previewAction(
    context("springBind", { main: "spring", terrain: "frost" }),
  )!;
  expect(wet.incoming).toBeLessThan(frost.incoming);
  const c = context("windSnare", {
    main: null,
    herbs: 0,
    previous: "guard",
    tell: "discern",
  });
  expect(previewAction(c)).toMatchObject({ herbs: 0, healing: 0 });
  expect(knownCombatArts(c.art!.context)).not.toContain("springBind");
  expect(
    previewAction(context("windSnare", { previous: "discern" })),
  ).toBeNull();
  expect(previewAction(c)!.incoming).toBeLessThan(
    previewAction(context("windSnare", { tell: "guard" }))!.incoming,
  );
});
