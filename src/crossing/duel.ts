import type { State, TrialPlace } from "../world";
import { executeBattleAction } from "../combat/action";
import { gameArtContext, gameArtError, readiness } from "../combat/game";
import { combatArts, type CombatArt } from "../combat/arts";
import { chainWindow } from "../combat/chain";
import { rivalExchange } from "../combat/rival-exchange";
import { openRival, rivalIntent } from "../combat/rivals";
import { duelCast } from "../combat/duel";
import { manualCast } from "../combat/manual-arts";
import type { TechniqueCast } from "../combat/technique-move";
import { draw } from "../combat/random";
import { moves, type BattleState, type Move, type BattleOutcome } from "../combat/types";

export type Site = TrialPlace | "challenge" | "shelteredChallenge";
type Play = Move | CombatArt;
export type DuelInput = "open" | Play | "auto";
export interface Crossing {
  site: Site;
  moves: Play[];
}
export const limit = 8;

// Only committed moves are saved. Rebuild at most eight exchanges from the
// unchanged departure state, including any mana spent and artifacts triggered.
export function crossingView(s: State, site: Site, preparation: number, path: Play[], auto = false) {
  if (!Array.isArray(path) || path.length > limit) return null;
  const road = site === "challenge" || site === "shelteredChallenge";
  const name = road
    ? s.adventure.road.obstacle === "mist"
      ? "青嶂雾影"
      : "青嶂"
    : s.journey.encounters[site]?.kind === "guardian"
      ? "石角"
      : "乌灯客";
  const power = readiness(s, 1);
  power.damage += Math.floor(preparation / 10);
  power.armor += Math.floor(preparation / 16);
  const maxEnemy = road ? 102 : site === "sea" ? 98 : 89;
  const wind = draw(s.seed);
  const attack = (road ? 21 : 20) + Math.floor(wind.value * 5);
  let battle: BattleState = {
    hp: power.hp,
    maxHp: power.hp,
    enemy: maxEnemy,
    maxEnemy,
    turn: 0,
    ...openRival(s.version, name),
  };
  let outcome: BattleOutcome = "ongoing";
  let herbs = s.herbs;
  let previous = "none",
    last = "";
  const history: Play[] = [];
  let played: { enemy: TechniqueCast; player?: TechniqueCast } | undefined;
  for (;;) {
    const plan = rivalIntent(battle, name, maxEnemy);
    if (!plan) return null;
    const tell = plan.skill.response;
    const state = herbs === s.herbs ? s : { ...s, herbs };
    const context = gameArtContext(state, {
      dueling: plan.pools,
      previous,
      chain: chainWindow(battle),
      opponent: "human",
      tell,
    });
    if (outcome !== "ongoing" || (!auto && battle.turn === path.length)) {
      if (battle.turn < path.length) return null;
      return { battle, plan, context, name, last, outcome, history, herbs, played };
    }
    // Auto plays the same legal basic actions. Gusts obscure alternate tells.
    const manual = battle.turn < path.length;
    const choice = manual ? path[battle.turn] : wind.value > 0.55 && battle.turn % 2 === 0 ? "strike" : tell;
    if (typeof choice !== "string" || (!Object.hasOwn(moves, choice) && !Object.hasOwn(combatArts, choice)))
      return null;
    const art = Object.hasOwn(combatArts, choice) ? (choice as CombatArt) : undefined;
    const move = art ? combatArts[art].move : (choice as Move);
    if (gameArtError(context, move, art)) return null;
    const quote = rivalExchange(state, name, {
      move,
      art: art ? { id: art, context } : undefined,
      encounter: { hp: maxEnemy, attack, pattern: [tell] },
      effect: previous,
      battle,
      power,
      useHerbs: manual,
    });
    if (!quote) return null;
    const turn = executeBattleAction(battle, herbs, { resolution: "journey", turnLimit: limit }, () => quote);
    if (!turn) return null;
    if (!auto && battle.turn + 1 === path.length) {
      played = {
        enemy: duelCast(plan),
        player: manualCast(context.mainActive ? context.main : null, move, art),
      };
    }
    herbs = turn.remainingHerbs;
    history.push(choice);
    previous = move;
    battle = turn.battle;
    outcome = turn.outcome;
    last = [
      quote.resultText,
      art ? combatArts[art].name : moves[move],
      move === tell ? "化解" : "失招",
      (turn.damage < 0 ? "对方 +" : "对方 −") + Math.abs(turn.damage),
      "你 −" + turn.incoming,
      turn.healing ? "回气 +" + turn.healing : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }
}

export function playCrossing(s: State, site: Site, preparation: number, input?: DuelInput) {
  if (s.crossing) {
    if (s.crossing.site !== site || !input || input === "open") return null;
  } else if (input !== undefined && input !== "open" && input !== "auto") return null;
  const path = s.crossing?.moves ?? [];
  return crossingView(
    s,
    site,
    preparation,
    input && input !== "open" && input !== "auto" ? [...path, input] : path,
    input === "auto" || input === undefined,
  );
}
