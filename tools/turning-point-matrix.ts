/** Command-only P1 comparisons. See docs/verification/turning-point-p1/matrix.md. */
import assert from "node:assert/strict";
import type { State } from "../src/core";
import type { Move } from "../src/combat";
import { foundationTurn } from "../src/foundation-journey/combat";
import { expectedMove } from "../src/foundation-journey/tactics";
import {
  conclaveFoe,
  conclaveResponse,
  conclaveRound,
} from "../src/conclave/rules";
import { lizhaoRound, lizhaoWindow } from "../src/lizhao/combat";
import {
  journeyCheckpoint,
  journeyPlayer,
} from "./foundation-journey-checkpoint";
import { conclaveCheckpoint, chooseConclaveMove } from "./conclave-checkpoint";
import {
  goldenCompletionPlayer,
  goldenLateCheckpoint,
  finishGoldenCompletion,
} from "./golden-completion-checkpoint";
import { chooseLizhaoMove } from "./lizhao-fixture";
import { lifetimeAscent } from "./lifetime-ascent";

const builds = ["spring", "blade", "breath"] as const;
const moves = ["guard", "strike", "discern"] as const;
const strategies = ["read", "press", "steady", ...moves] as const;
type Strategy = (typeof strategies)[number];
type Player = ReturnType<typeof goldenCompletionPlayer>;
const duel = (s: State) =>
  s.foundationJourney.duel ?? s.conclave.duel ?? s.lizhao.duel;

function shared(initial: State, rank: number) {
  const p = goldenCompletionPlayer(initial);
  for (const technique of builds) {
    if (!p.state.journey.known.includes(technique))
      p.send({ type: "learn", technique });
    while (p.state.growth.training[technique] < rank) {
      p.herbs(2);
      p.send({ type: "trainTechnique", technique });
    }
    assert.equal(p.state.growth.training[technique], rank);
  }
  return p.state;
}

function choose(s: State, strategy: Strategy) {
  const options = moves.map((move) => {
    const turn = s.foundationJourney.duel
      ? foundationTurn(s, move)!
      : s.conclave.duel
        ? conclaveRound(s, move)!
        : lizhaoRound(s, move)!;
    const toxin = "toxin" in turn.exchange ? Number(turn.exchange.toxin) : 0;
    const score =
      toxin >= 100 || turn.battle.hp <= 0
        ? -1e6
        : turn.outcome === "win"
          ? 1e6 + turn.battle.hp
          : (turn.damage -
              (strategy === "press" ? 0.25 : 1.5) *
                (turn.incoming - turn.healing)) /
              (duel(s)!.combatScale ?? 1) -
            toxin * 0.3;
    return { move, turn, score };
  });
  if (strategy === "press" || strategy === "steady")
    return options.sort((a, b) => b.score - a.score)[0]!;
  const response =
    strategy !== "read"
      ? strategy
      : s.foundationJourney.duel
        ? expectedMove(s)
        : s.conclave.duel
          ? conclaveResponse(s)
          : lizhaoWindow(s)!.tide;
  return options.find((o) => o.move === response)!;
}

function fight(initial: State, strategy: Strategy) {
  const p = goldenCompletionPlayer(initial);
  const sequence: Move[] = [];
  let hp = duel(initial)!.hp,
    grass = 0;
  while (duel(p.state)) {
    assert(sequence.length < 18);
    const { move, turn } = choose(p.state, strategy);
    sequence.push(move);
    hp = turn.battle.hp;
    grass += turn.herbs;
    const action = { kind: "move", move } as const;
    if (p.state.foundationJourney.duel)
      p.send({ type: "foundationJourney", action });
    else if (p.state.conclave.duel) p.act(action);
    else p.lizhao(action);
    if (duel(p.state)) assert.equal(duel(p.state)!.hp, hp);
  }
  const s = p.state;
  assert.deepEqual(s.growth.medicines, initial.growth.medicines);
  const won = initial.foundationJourney.duel
    ? s.foundationJourney.won.includes(initial.foundationJourney.duel.id)
    : initial.conclave.duel
      ? s.conclave.wins > initial.conclave.wins
      : initial.lizhao.duel!.kind === "outer"
        ? s.lizhao.outerCleared
        : s.lizhao.cleared;
  return {
    won,
    turns: sequence.length,
    hp,
    grass,
    moves: sequence.join(" "),
    injury: s.injury,
    dead: s.status === "dead",
    retry: Math.max(0, s.conclave.retryAt - s.month),
    detox: s.lizhao.recovery,
  };
}

function compare(name: string, initial: State, enter: (p: Player) => void) {
  const rows = builds.map((technique) => {
    const p = goldenCompletionPlayer(initial);
    p.send({ type: "equip", technique });
    enter(p);
    const s = p.state;
    assert.equal(s.journey.main, technique);
    const d = duel(s)!;
    assert(d && !d.turn);
    const start = {
      month: s.month,
      life: s.limit - s.age,
      realm: s.realm,
      foundation: s.foundation,
      sense: s.sense,
      training: s.growth.training[technique],
      support: s.journey.support,
      relic: s.journey.equipped,
      stones: s.stones,
      herbs: s.herbs,
      injury: s.injury,
      hp: d.hp,
      enemy: d.enemy,
      foe: s.conclave.duel
        ? conclaveFoe(s).name
        : (s.foundationJourney.duel?.id ?? s.lizhao.duel!.kind),
    };
    return {
      start,
      technique,
      results: strategies.map((strategy) => fight(s, strategy)),
    };
  });
  for (const row of rows) assert.deepEqual(row.start, rows[0]!.start);
  return {
    name,
    start: rows[0]!.start,
    rows: rows.map(({ technique, results }) => ({ technique, results })),
  };
}

// Optional tactics have different prices. Compare from the same harbor-bound save separately.
function tactics(initial: State) {
  return builds.map((tactic) => {
    const p = goldenCompletionPlayer(initial);
    p.send({ type: "equip", technique: tactic });
    p.lizhao({ kind: "visit" });
    p.lizhao({ kind: "enter" });
    const before = p.state;
    p.lizhao({ kind: "fight", tactic });
    const start = p.state;
    const sequence: Move[] = [];
    let hp = 0,
      enemy = 0;
    while (p.state.lizhao.duel) {
      assert(sequence.length < 18);
      const w = lizhaoWindow(p.state)!;
      let move: Move;
      if (tactic === "spring")
        move = w.tactic === "spring" ? "guard" : "strike";
      else if (tactic === "blade")
        move = w.tactic === "blade" ? "strike" : "guard";
      else
        move =
          w.tactic === "breath"
            ? "discern"
            : p.state.lizhao.duel.toxin >= 40
              ? "guard"
              : "strike";
      const q = lizhaoRound(p.state, move)!;
      hp = q.battle.hp;
      enemy = q.battle.enemy;
      sequence.push(move);
      p.lizhao({ kind: "move", move });
    }
    const end = p.state;
    assert(end.lizhao.cleared);
    if (tactic === "breath") {
      p.lizhao({ kind: "chamber" });
      p.lizhao({ kind: "allocate", allocation: "share" });
      assert.equal(p.state.lizhao.allocation, "share");
    }
    return {
      tactic,
      price: before.stones - start.stones,
      moves: sequence.join(" "),
      hp,
      enemy,
      verified: end.lizhao.recipeVerified,
      reagents: end.lizhao.reagent - start.lizhao.reagent,
      won: end.lizhao.cleared,
      constantDiscern: fight(start, "discern"),
      constantStrike: fight(start, "strike"),
    };
  });
}

function matrix() {
  const f = journeyPlayer(shared(journeyCheckpoint(), 1));
  f.act({ kind: "travel", destination: "ferry" });
  f.act({ kind: "journeyPurpose", purpose: "longevity" });
  const foundation = (battle: "well" | "exit" | "deer") => (p: Player) =>
    p.send({ type: "foundationJourney", action: { kind: "battle", battle } });
  const rows = [compare("沉井", f.state, foundation("well"))];
  f.fight("well");
  for (const technique of builds) {
    const q = journeyPlayer(f.state);
    q.act({ kind: "inherit", technique });
    q.fight("application");
    const stage = journeyPlayer(shared(q.state, 2));
    rows.push(compare("执卫·" + technique, stage.state, foundation("exit")));
    if (technique !== "spring") continue;
    stage.cultivate(200);
    rows.push(compare("执卫·同阶", stage.state, foundation("exit")));
    const retry = goldenCompletionPlayer(stage.state);
    foundation("exit")(retry);
    retry.until(
      () => !retry.state.foundationJourney.duel,
      () =>
        retry.send({
          type: "foundationJourney",
          action: { kind: "move", move: "strike" },
        }),
      "single-button attempt",
      12,
    );
    assert.equal(retry.state.injury, 2);
    rows.push(compare("执卫·带伤", retry.state, foundation("exit")));
    const armed = goldenCompletionPlayer(stage.state);
    armed.send({
      type: "workshop",
      order: { product: "sword", method: "buy" },
    });
    armed.send({ type: "equipRelic", relic: "sword" });
    rows.push(compare("执卫·灵剑", armed.state, foundation("exit")));
    stage.fight("exit");
    stage.act({ kind: "ferryOutcome", outcome: "escort" });
    stage.cultivate(280);
    stage.act({ kind: "travel", destination: "snow" });
    stage.act({ kind: "routePrepare", route: "snow", method: "service" });
    stage.act({ kind: "routeChoose", route: "snow", choice: "careful" });
    rows.push(compare("霜角鹿", stage.state, foundation("deer")));
  }

  const c = goldenCompletionPlayer(shared(conclaveCheckpoint(), 2));
  c.until(
    () => c.state.outerSea.reminded,
    () => c.send({ type: "advance", activity: "cultivate", months: 120 }),
    "notice",
    10,
  );
  c.act({ kind: "visit" });
  c.act({ kind: "meet" });
  const contest = (p: Player) => p.act({ kind: "contest" });
  rows.push(compare("考核·未备", c.state, contest));
  c.act({ kind: "training", style: "ward" });
  rows.push(compare("考核·护持", c.state, contest));
  c.herbs(12);
  contest(c);
  c.until(
    () => !c.state.conclave.duel,
    () => c.act({ kind: "move", move: chooseConclaveMove(c.state) }),
    "contest",
    18,
  );
  assert.equal(c.state.conclave.wins, 1);
  rows.push(compare("考核·次战", c.state, contest));

  const late = shared(goldenLateCheckpoint(), 2);
  const visit = (p: Player) => {
    p.lizhao({ kind: "visit" });
    if (!p.state.lizhao.outerCleared) {
      p.lizhao({ kind: "route", route: "cooperate" });
      p.lizhao({ kind: "prepare", preparation: "purify" });
    }
    p.lizhao({ kind: "enter" });
    p.lizhao({ kind: "fight" });
  };
  rows.push(compare("分潮禁阵·少草", late, visit));
  const l = goldenCompletionPlayer(late);
  l.herbs(20);
  rows.push(compare("分潮禁阵", l.state, visit));
  visit(l);
  l.until(
    () => !l.state.lizhao.duel,
    () => l.lizhao({ kind: "move", move: chooseLizhaoMove(l.state) }),
    "outer",
    18,
  );
  assert(l.state.lizhao.outerCleared);
  l.lizhao({ kind: "return" });
  l.lizhao({ kind: "leave" });
  rows.push(compare("药池守炉", l.state, visit));
  return { cases: rows, pool: tactics(l.state) };
}

function ascents() {
  return builds.flatMap((main) => {
    const late = goldenLateCheckpoint(main);
    assert.equal(late.journey.main, main);
    const initial = finishGoldenCompletion(late).state;
    assert.equal(initial.journey.main, main);
    return [false, true].map((paid) => {
      const { state, work, fee, surveys, outcome, rounds, retreat } =
        lifetimeAscent(initial, paid);
      assert.equal(state.journey.main, main);
      return {
        main,
        paid,
        lateAge: late.age,
        firstCrossingAge: initial.age,
        finalAge: state.age,
        remaining: state.limit - state.age,
        work,
        surveys,
        retreat,
        fee,
        outcome,
        responses: rounds.map((r) => r.choice),
        scores: rounds.map((r) => r.score),
      };
    });
  });
}

const { cases, pool } = matrix();
const routes = ascents();
console.log(JSON.stringify({ strategies, cases, pool, routes }, null, 2));
