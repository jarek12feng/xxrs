import { expect, it } from "vitest";
import { dispatch, validState } from "../src/core";
import {
  applyCombatArt,
  autoDecision,
  chainChoices,
  combatArtError,
  combatArts,
  knownCombatArts,
  type ArtContext,
} from "../src/combat";
import { chainWindow, gameArtError, gameArts } from "../src/combat/game";
import { conclavePlayer } from "../tools/conclave-checkpoint";
import { conclaveArts, conclaveExchange } from "../src/conclave/rules";
import { enterTrial, trialTurn } from "../src/ascendant-trial/duel";
import { focuses } from "../src/first-proof/trials";
import { start, strike } from "../src/first-proof/duel";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";

const battle = { hp: 300, maxHp: 1000, enemy: 1110, turn: 2 };
const base: ArtContext = {
  opponent: "human",
  tell: "guard",
  main: null,
  mainActive: false,
  tools: [],
  herbs: 0,
  previous: "guard",
  chain: chainWindow(battle),
};
it("接招只属于当合，不污染已学招式与装备投影", () => {
  expect(knownCombatArts(base)).toEqual([]);
  expect(gameArts({ ...base, chain: undefined })).toEqual([]);
  expect(
    combatArtError({ ...base, chain: undefined }, "releaseEdge"),
  ).toBeTruthy();
  expect(gameArtError(base, "guard", "releaseEdge")).toBeTruthy();
  expect(
    chainChoices({ ...base, chain: chainWindow({ ...battle, hp: 0 }) }),
  ).toEqual([]);
  expect(chainChoices({ ...base, previous: "strike" })).toEqual([
    "shedForce",
    "backlash",
  ]);
  expect(
    chainChoices({
      previous: "strike",
      chain: chainWindow({ ...battle, hp: 301 }),
    }),
  ).toEqual(["shedForce"]);
});

it("自动应变可用本合安全接招，禁用、预警、必败和换伤招均不代选", () => {
  const forecast = { damage: 1, incoming: 2, herbs: 0, healing: 0 };
  const guard = { id: "guard", forecast };
  const cut = { id: "releaseEdge", forecast: { ...forecast, damage: 95 } };
  for (const strategy of ["aggressive", "balanced", "cautious", "style"] as const) {
    const pick = (options: Parameters<typeof autoDecision>[0], planned?: string) =>
      autoDecision(options, 200, strategy, 0, planned)?.id;
    expect(pick([cut, guard])).toBe("releaseEdge");
    expect(pick([cut, guard], "guard")).toBe("guard");
    expect(pick([
      { ...cut, disabled: true },
      { id: "bankEdge", warning: "败退", forecast: cut.forecast },
      { id: "drawEdge" },
      { id: "shedForce", forecast: { ...cut.forecast, outcome: "loss" } },
      { id: "offerBlood", forecast: cut.forecast },
      { id: "backlash", forecast: { ...cut.forecast, outcome: "win" } },
      guard,
    ], "offerBlood")).toBe("guard");
    expect(pick([{ ...cut, forecast: { ...cut.forecast, incoming: 200, healing: 60 } }])).toBeUndefined();
  }
});

it("同一收势遇虚影会吃亏，妖兽扑重时可借错身还击，合阵时抢入会多受反震", () => {
  const feint = { ...base, tell: "discern" as const };
  const cut = applyCombatArt(base, "releaseEdge", 40, 24);
  const miss = applyCombatArt(feint, "releaseEdge", 40, 24);
  expect(miss.incoming).toBeGreaterThan(cut.incoming);
  expect(miss.damage).toBeLessThan(cut.damage);
  const slip = { ...feint, previous: "strike" };
  expect(applyCombatArt(slip, "shedForce", 40, 24).incoming).toBeGreaterThan(
    24,
  );
  const lunge = { ...base, previous: "strike", opponent: "beast" as const };
  expect(applyCombatArt(lunge, "shedForce", 40, 24).damage).toBeGreaterThan(
    applyCombatArt({ ...lunge, tell: "strike" }, "shedForce", 40, 24).damage,
  );
  const crack = { ...base, previous: "discern", opponent: "array" as const };
  const push = applyCombatArt(crack, "offerBlood", 40, 24);
  const open = applyCombatArt(
    { ...crack, tell: "strike" },
    "offerBlood",
    40,
    24,
  );
  expect(push.damage).toBeGreaterThan(open.damage);
  expect(push.incoming).toBeGreaterThan(open.incoming);
  expect(
    applyCombatArt({ ...base, rare: "bell" }, "releaseEdge", 40, 24).damage,
  ).toBeGreaterThan(cut.damage);
});

it("会谷三合可存取回放，拒绝抢先放招、错向与重发，普通守势也能蓄力", () => {
  const p = conclavePlayer("spring");
  p.arrive();
  p.herbs(12);
  p.act({ kind: "contest" });
  const before = p.state;
  let s = before;
  const fake = { kind: "withdraw", art: "drawEdge" } as const;
  expect(dispatch(s, { type: "conclave", action: fake, id: "stale" })).toBe(s);
  expect(conclaveExchange(s, "strike", true, "releaseEdge")).toBeNull();
  expect(conclaveExchange(s, "strike", true, "drawEdge")).toBeNull();
  const guard = dispatch(s, {
    type: "conclave",
    action: { kind: "move", move: "guard" },
    id: "guard",
  });
  expect(conclaveArts(guard).map((a) => a.id)).toContain("releaseEdge");
  for (const art of ["drawEdge", "bankEdge", "releaseEdge"] as const) {
    const move = combatArts[art].move;
    const command = {
      type: "conclave",
      action: { kind: "move", move, art, useHerbs: false },
      id: art,
    } as const;
    expect(conclaveArts(s, false).find((a) => a.id === art)?.error).toBe("");
    const prev = s;
    s = dispatch(s, command);
    expect(s).not.toBe(prev);
    expect(validState(s)).toBe(true);
    expect(dispatch(JSON.parse(JSON.stringify(prev)), command)).toEqual(s);
    expect(dispatch(s, command)).toBe(s);
    expect(s.seed).toBe(before.seed);
    expect(s.month).toBe(before.month);
    expect(s.herbs).toBe(before.herbs);
  }
});

it("试锋两侧使用同一接招，通灵再战的封纹不能用抢攻抹掉", () => {
  const s = outerSeaCheckpoint("blade");
  s.journey.relics.vial = 1;
  const f = focuses(s).find((a) => a.name === "归元灵瓶")!;
  const played = strike(f, start(f), "drawEdge");
  expect(played.player.art).toBe("drawEdge");
  expect(played.control.art).toBe("drawEdge");
  const trial = enterTrial(s, "jade", true);
  expect(trialTurn(s, trial, "releaseEdge")).toBeNull();
  const end = trialTurn(
    s,
    { ...trial, battle: { ...trial.battle, enemy: 1 } },
    "offerBlood",
  )!;
  expect(end.battle.enemy).toBe(1);
  expect(end.seals).toBe(2);
  expect(end.outcome).not.toBe("win");
});
