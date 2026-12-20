import { dispatch, type State } from "../src/core";
import { moves, type CombatArt, type Move, type TurnExchange } from "../src/combat";
import { autoDecision, type AutoStrategy } from "../src/combat/auto-plan";
import { foundationTurn } from "../src/foundation-journey/combat";
import { foundationArts } from "../src/foundation-journey/combat-arts";
import { combatFeedback } from "../src/foundation-journey/feedback";
import { journeyActionError } from "../src/foundation-journey/progression";
import { expectedMove } from "../src/foundation-journey/tactics";
import { autoBattleContext } from "../src/scene2d/combat/auto-battle";

function currentOptions(s: State) {
  function quote(move: Move, art?: CombatArt) {
    const action = { kind: "move", move, art } as const;
    const detail = journeyActionError(s, action);
    const turn = detail ? null : foundationTurn(s, move, art);
    // 与战斗面板共用本合报价。去掉推演得到的战局对象和内部判定。
    const forecast = turn ? {
      damage: turn.damage, incoming: turn.incoming, healing: turn.healing,
      herbs: turn.herbs, outcome: turn.outcome,
    } : undefined;
    return { action, choice: { id: art ?? move, disabled: !!detail, detail, forecast } };
  }
  return [
    ...(Object.keys(moves) as Move[]).map(move => quote(move)),
    ...foundationArts(s).map(art => quote(art.move, art.id)),
  ];
}

/** 筑基受控对照。$env:STYLE_DUEL_TRIALS=1; npm test -- tests/style-duel-trials.test.ts --reporter=verbose --silent=false */
export function runStyleDuel(start: State, budget: number, strategy: AutoStrategy) {
  const duel = start.foundationJourney.duel;
  if (!duel?.maxHp || !duel.maxEnemy) throw Error("需要带气势上限的筑基战斗夹具");
  const { id: foe, maxHp: playerMax, maxEnemy: enemyMax } = duel;
  let state = start;
  const rounds: (TurnExchange & { id: string; reason?: string; move: Move; hp: number; enemy: number })[] = [];
  function finish(outcome: "win" | "loss" | "stop") {
    const report = {
      foe, seed: start.seed, main: start.journey.main, gear: start.journey.equipped, strategy, budget,
      playerMax, enemyMax, outcome,
      turns: rounds.length, herbs: start.herbs - state.herbs,
      healing: rounds.reduce((sum, r) => sum + r.healing, 0), rounds,
    };
    return { state, report };
  }
  while (state.foundationJourney.duel) {
    const d = state.foundationJourney.duel;
    const context = autoBattleContext(state, "foundation-" + d.id, d.effect, expectedMove(state) === "guard");
    if (!context) return finish("stop");
    const { main, previous, heavy } = context;
    const options = currentOptions(state);
    const remaining = Math.min(state.herbs, budget - (start.herbs - state.herbs));
    const situation = {
      units: d, main, previous, heavy, playerMax, enemy: d.enemy, enemyMax,
      rules: { recover: false, defend: false, pursue: false },
    };
    const decision = autoDecision(options.map(o => o.choice), d.hp, strategy, remaining, undefined, situation);
    if (!decision) return finish("stop");
    const { id, reason } = decision;
    const selected = options.find(o => o.choice.id === id);
    const quote = selected?.choice.forecast;
    if (!selected || !quote || quote.herbs > remaining || quote.incoming >= d.hp || quote.outcome === "loss")
      throw Error(`${d.id} 第${d.turn + 1}合选了超额、不可用或有败退风险的 ${id}`);
    const command = { type: "foundationJourney", id: "style-" + d.turn, action: selected.action } as const;
    const after = dispatch(state, command);
    const result = combatFeedback(state, after, command);
    if (!result || result.outcome !== quote.outcome || result.damage !== quote.damage ||
        result.incoming !== quote.incoming || result.healing !== quote.healing || result.herbs !== quote.herbs)
      throw Error(`${d.id} 第${d.turn + 1}合 ${id} 结算与报价不符`);
    const { damage, incoming, healing, herbs, player, enemy } = result;
    rounds.push({ id, reason, move: selected.action.move, damage, incoming, healing, herbs, hp: player.after, enemy: enemy.after });
    state = after;
    if (result.outcome !== "ongoing") return finish(result.outcome);
  }
  throw Error("筑基交锋结束但没有结算");
}
