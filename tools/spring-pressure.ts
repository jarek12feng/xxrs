import { dispatch, type Intent, type State } from "../src/core";
import { combatArts, type CombatArt, type Move } from "../src/combat";
import { autoDecision, type AutoStrategy } from "../src/combat/auto-plan";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { qiEnemy, qiPower, type QiAction } from "../src/qi-journey/rules";
import { qiExpectedMove } from "../src/qi-journey/tactics";
import { foundationStep } from "./foundation-playthrough";
import { openingRun } from "./opening-pace";

// Earliest prepared character after the escort and the first circulation. No save edits.
export function springStart(main: "blade" | "breath" | "spring", relic: "sword" | "vial") {
  let game = openingRun(main, true).finish;
  let serial = 0;
  function send(input: Intent) {
    const next = dispatch(game, { ...input, id: "prepare-valley-" + ++serial });
    if (next === game || serial > 100) throw Error("Blocked preparing valley " + JSON.stringify(input));
    game = next;
  }
  send({ type: "learning", choice: relic });
  send({ type: "equipRelic", relic });
  while (!game.qiJourney.cultivation.middle) {
    // Keep the chosen main technique when reaching the first bottleneck.
    send(game.qi === 119 && !game.pending && !game.qiJourney.cultivation.work
      ? { type: "qiJourney", action: "cultivation:begin" } : foundationStep(game));
  }
  while (game.stones < 18 || game.herbs < 14 || game.pending) {
    send(game.pending ? foundationStep(game) : game.stones < 18
      ? { type: "advance", activity: "work", months: 3 } : { type: "supplies" });
  }
  for (const action of ["person:scout","prep:medicine:prepare","prep:medicine:careful","prep:medicine:trial"] as const) {
    send({ type: "qiJourney", action });
    while (game.pending) {
      send(foundationStep(game));
      send({ type: "qiJourney", action });
    }
  }
  while (game.qiJourney.duel) send(foundationStep(game));
  return game;
}

export function springRun(start: State, strategy: AutoStrategy | "read" | "strike", crossing: "herbs" | "force" = "herbs", limit = 18) {
  let game = start;
  const steps: State[] = [];
  const inputs: Extract<Intent, { type: "qiJourney" }>[] = [];
  function send(action: QiAction, art?: CombatArt) {
    const input = { type: "qiJourney", action, art } as const;
    const next = dispatch(game, { ...input, id: "valley-" + start.month + "-" + steps.length });
    if (next === game || steps.length > 34) throw Error("Blocked in valley " + action);
    game = next;
    inputs.push(input);
    steps.push(game);
  }
  send("enter:medicine");
  let initial = game.herbs;
  while (game.qiJourney.node) {
    if (game.qiJourney.node === 2) {
      send(crossing);
      initial = game.herbs;
      continue;
    }
    const battle = game.qiJourney.duel!, foe = qiEnemy(game)!;
    const options = qiCombatOptions(game);
    const tell = qiExpectedMove(game, foe.identity, foe.pattern);
    const finisher = options.find(o => !o.category && o.forecast?.outcome === "win");
    const id = strategy === "strike" ? "strike" : strategy === "read" ? finisher?.id ?? tell
      : autoDecision(options, battle.hp, strategy, Math.min(game.herbs, limit - (initial - game.herbs)), undefined, {
          units: battle, rules: { defend: false, recover: false, pursue: false }, playerMax: battle.maxHp ?? qiPower(game).hp,
          enemy: battle.enemy, enemyMax: battle.maxEnemy ?? foe.hp, heavy: tell === "guard", main: game.journey.main, previous: battle.effect,
        })?.id;
    if (!id) break;
    const art = Object.hasOwn(combatArts, id) ? id as CombatArt : undefined;
    send(art ? combatArts[art].move : id as Move, art);
  }
  return { steps, inputs, finish: game };
}
