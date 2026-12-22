import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type Intent,
  type State,
} from "../src/core";
import {
  applyCombatArt,
  enemyCounter,
  mainCombatArt,
  type ArtContext,
} from "../src/combat";
import { gameArts } from "../src/combat/game";
import { ascensionOptions } from "../src/ascension/rules";
import { actionAudio } from "../src/action-sound";
import { lizhaoRound, lizhaoTell } from "../src/lizhao/combat";
import { thunderSignal, thunderRound } from "../src/nascent-soul/thunder";
import { resume } from "../src/retreat-rift/rules";
import { endingTrialView } from "../src/nascent-journey/ending-trials";
import { battleScore } from "../src/presentation/battle-score";
import { readSpring, readBreath } from "./read-thunder-routes";
import blade from "../docs/verification/lifetime-1222/blade127.json";

for (const realm of [0, 1, 2, 3]) {
  it("三门同一境界的追击、回根和借力都以实招与修习为准 " + realm, () => {
    for (const [main, previous, tell] of [
      ["blade", "discern", "strike"],
      ["spring", "strike", "guard"],
      ["breath", "guard", "discern"],
    ] as const) {
      const id = mainCombatArt[main];
      const c: ArtContext = {
        main,
        mainActive: true,
        previous,
        tell,
        tools: [],
        herbs: 1,
        opponent: "human",
        discipline: { realm, rank: realm ? 2 : 1 },
      };
      const base = applyCombatArt({ ...c, discipline: undefined }, id, 50, 35, {
        hp: 40,
        max: 80,
      });
      const hit = applyCombatArt(c, id, 50, 35, { hp: 40, max: 80 });
      expect(base.opportunity).toBeUndefined();
      expect(hit.opportunity).toBeTruthy();
      expect(gameArts(c).find((a) => a.id === id)?.opportunity).toBe(
        hit.opportunity,
      );
      expect(
        applyCombatArt({ ...c, previous: "none" }, id, 50, 35).opportunity,
      ).toBeUndefined();
      if (main === "spring") {
        expect(hit.herbs).toBe(1);
        expect(hit.healing).toBeGreaterThan(base.healing);
        expect(
          applyCombatArt({ ...c, terrain: "frost" }, id, 50, 35).opportunity,
        ).toBeUndefined();
      } else {
        expect(hit.damage).toBeGreaterThan(base.damage);
        if (main === "blade")
          expect(hit.incoming).toBeGreaterThan(base.incoming);
        else expect(hit.incoming).toBeLessThan(base.incoming);
      }
    }
  });
  it("对手只反制错招，首合与正确应对不罚 " + realm, () => {
    for (const foe of [
      "beast",
      "human",
      "array",
      "tide",
      "spar",
      "mentor",
    ] as const) {
      const rule = { foe, realm };
      expect(enemyCounter(rule, 0, "", "strike", false, 30, 3)).toBeUndefined();
      expect(
        enemyCounter(rule, 2, "strike", "strike", true, 30, 3),
      ).toBeUndefined();
      expect(
        enemyCounter(rule, 2, "strike", "strike", false, 30, 3)!.incoming,
      ).toBeGreaterThan(3);
    }
  });
}
it("低阶人兽能追击第三合的换招失误，主修本手与筑基固定阵路仍有余地", () => {
  for (const realm of [0, 1]) {
    const attempt = (foe: "beast" | "human" | "array", turn: number, main: string) =>
      enemyCounter({ foe, realm, exposedArray: true }, turn, "guard", "strike", false, 30, 3, main);
    expect(attempt("human", 1, "spring")).toBeUndefined();
    expect(attempt("human", 2, "spring")!.incoming).toBeGreaterThan(3);
    expect(attempt("beast", 2, "breath")!.damage).toBeLessThan(30);
    expect(attempt("beast", 2, "blade")).toBeUndefined();
    expect(attempt("array", 1, "spring")).toBeUndefined();
    expect(attempt("array", 2, "blade")).toBeUndefined();
    if (realm === 0) expect(attempt("array", 2, "spring")?.warning).toBe("阵势反震");
    else expect(attempt("array", 2, "spring")).toBeUndefined();
  }
});
function step(s: State, c: Intent, id: string) {
  const n = dispatch(s, { ...c, id });
  if (n === s || !validState(n)) throw Error(id + " " + JSON.stringify(c));
  return n;
}
const routes = [
  [
    createGame("沈青禾", "sword", 127, "perceptive", "male"),
    blade as Intent[],
    "blade",
    "edge-flight",
    87,
  ],
  [
    createGame("林知远", "wood", 277, "sturdy", "male"),
    readSpring,
    "spring",
    "vine-return",
    437,
  ],
  [
    createGame("江望舒", "wood", 541, "insightful", "male"),
    readBreath,
    "breath",
    "mirror-breath",
    463,
  ],
] as const;
for (const [initial, tape, main, cue, when] of routes)
  it(
    main + " 同人分叉，行功、主修出招、会谷、离照和门内三程",
    () => {
      let s = initial,
        gates = 0,
        pools = 0,
        bouts = 0;
      for (const [i, c] of tape.entries()) {
        if (
          c.type === "break" ||
          (c.type === "goldenCore" && c.action.kind === "break")
        ) {
          let a = step(s, { type: "ascension", action: "start" }, "start");
          const pick = (id: "method" | "medicine") =>
            ascensionOptions(a).find((o) => o.id === id)!;
          if (main === "breath") expect(pick("method").label).toContain("分息");
          a = step(a, { type: "ascension", action: "press" }, "force");
          if (main === "spring")
            expect(pick("medicine").herbs).toBe(s.realm ? 2 : 1);
          a = step(
            a,
            {
              type: "ascension",
              action: pick("medicine").error ? "press" : "medicine",
            },
            "ease",
          );
          if (main === "blade") expect(pick("method").strain).toBe(-1);
          expect(a.month).toBe(s.month);
          gates++;
        }
        if (i === when) {
          const art = mainCombatArt[main];
          const cast: Intent =
            main === "blade"
              ? { type: "qiJourney", action: "strike", art }
              : {
                  type: "conclave",
                  action: {
                    kind: "move",
                    move: main === "spring" ? "guard" : "discern",
                    art,
                  },
                };
          const n = step(s, cast, "cast");
          expect(actionAudio(s, n, cast).cast).toBe(cue);
          expect(n.month).toBe(s.month);
          expect(n.herbs).toBe(s.herbs - Number(main === "spring"));
          expect(
            step(migrateSave(JSON.parse(JSON.stringify(s))), cast, "cast"),
          ).toEqual(n);
        }
        const thunder = s.nascentSoul.thunder.battle;
        if (thunder?.kind === "practice" && !thunder.turn) {
          const missed = step(s, {
            type: "nascentSoul",
            action: { kind: "thunderMove", move: "strike", useHerbs: false },
          }, "miss");
          expect(thunderSignal(missed.nascentSoul.thunder.battle!).responses).toEqual(["discern"]);
          expect(thunderRound(missed, "discern", false)!.incoming).toBeLessThan(
            thunderRound(missed, "strike", false)!.incoming,
          );
        }
        const d = s.conclave.duel;
        if (d?.kind === "contest" && !d.turn) {
          expect(battleScore(s, "conclave")).toBe(
            d.index === 1 ? "last-banner" : "trade-moves",
          );
          bouts++;
        }
        if (s.lizhao.duel?.kind === "inner" && !s.lizhao.duel.turn) {
          const after = step(
            s,
            { type: "lizhao", action: { kind: "move", move: "strike" } },
            "press",
          );
          expect(lizhaoTell(after)).toContain("逆卷");
          const preview = lizhaoRound(after, "discern")!;
          const wrong = step(
            after,
            { type: "lizhao", action: { kind: "move", move: "discern" } },
            "reverse",
          );
          expect(wrong.lizhao.duel?.toxin).toBe(preview.exchange.toxin);
          expect(preview.exchange.toxin).toBeGreaterThan(
            after.lizhao.duel!.toxin,
          );
          pools++;
        }
        if (main === "blade" && i === 699)
          expect(endingTrialView(s).description).toContain("剑尖探入云心");
        s = step(s, c, "run" + i);
      }
      expect([gates >= 2, pools, bouts]).toEqual([true, 1, 2]);
      expect(s.nascentJourney.ending.outcome).toBe(
        main === "blade" ? "ascend" : main === "spring" ? "stay" : "teach",
      );
    },
    30000,
  );
it("异象依原规则续战，130 版禁止混入新招序标记", () => {
  const [initial, tape] = routes[0];
  let s = initial;
  for (const [i, c] of tape.entries()) {
    s = step(s, c, "run" + i);
    if (s.rift?.phase === "active") break;
  }
  expect(s.rift).toMatchObject({ rules: 2 });
  const snapshot = JSON.parse(JSON.stringify(s));
  snapshot.version = 130;
  expect(() => migrateSave(snapshot)).toThrow();
  delete snapshot.rift.rules;
  const old = migrateSave(snapshot);
  expect(old.rift).toEqual(snapshot.rift);
  expect(resume(old)?.run.battle.turn).toBe(1);
  expect(migrateSave(JSON.parse(JSON.stringify(old)))).toEqual(old);
  const next = step(
    old,
    { type: "rift", action: { step: "strike", index: 1 } },
    "old",
  );
  expect(next.rift).not.toHaveProperty("rules");
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  expect(validState({ ...s, rift: { ...s.rift!, rules: 3 } })).toBe(false);
}, 30000);
