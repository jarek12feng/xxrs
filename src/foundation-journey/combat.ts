import {exposedLine,channelTurn} from "./field-turn";
import { estateWard } from "../foundation-journey/estate-ward";
import { interruption } from "../turning-point/encounter";
import {moonArt,serpentTurn,rescueFromPool} from "./moon/combat";
import { executeBattleAction, activeCombatScale, orderReason, type SpiritOrder } from "../combat";
import { combatText } from "../combat/index";
import { foundationArtContext, foundationArtError, foundationOpponent } from "./combat-arts";
import type { CombatArt } from "../combat";
import { sharedJourneyDone } from "./heroine";
import { foundationPower } from "./power";
import { realmPressure } from "../realm-pressure";
import type { State } from "../world";
import { rivalExchange } from "../combat/rival-exchange";
import type { Move, CombatAdjustment } from "../combat";
import { expectedMove, tacticalAdjustment } from "./tactics";
import { challenges, isGuestBout } from "./content";
import { frontierResponses } from "./frontier-current";
import { lineHeldAtWell } from "./well-entry";

export { foundationPower };

export function foundationDefeatInjury(s: State) {
  return lineHeldAtWell(s) ? 1 : 2;
}

export function foundationCooperation(s: State, id: keyof typeof challenges) {
  const q = s.foundationJourney;
  return (
    !id.startsWith("rank") &&
    id !== "culmination" &&
    q.bond === "covenant" &&
    q.reunion &&
    sharedJourneyDone(s) &&
    ["home", "returned", "rescued"].includes(q.whereabouts) &&
    (q.duel ? q.duel.aid : q.aid)
  );
}
// The engine scales the entire round note once. Only the standalone panel needs formatting here.
export function foundationBattleReadiness(s: State, id: keyof typeof challenges) {
  const prepared = battlePreparation(s, id);
  return { ...prepared, description: combatText(prepared.description, activeCombatScale(s)) };
}
function battlePreparation(
  s: State,
  id: keyof typeof challenges,
) {
  const cooperation = foundationCooperation(s, id);
  return {
    ...realmPressure(s, challenges[id], cooperation),
    cooperation,
    cooperationNote: cooperation
      ? combatText(
          "道侣依约同行，正确应对时协助牵制：伤害 +4、承伤 −3；共同准备仅供本场。",
          activeCombatScale(s),
        )
      : id === "culmination" || id.startsWith("rank")
        ? "本场独自应战，不提供道侣协作。"
        : "道侣结契、远行归来且在场，共同准备后可协作一场。",
  };
}
// A concession closes a friendly ranking match while both fighters are still standing.
export function rankConcession(id: keyof typeof challenges,d:import("../combat").BattleState) {
  return (id==="rank3" || id==="rank4") && !!d.rival && !d.rival.pools.uses && d.rival.pools.mana<2 &&
    d.turn>=3 && d.turn<12 && d.enemy>0 && d.enemy*10<=(d.maxEnemy??0) && d.hp*3>=(d.maxHp??Infinity)*2;
}
export function foundationTurn(s: State, move: Move, art?: CombatArt, order: SpiritOrder = "rest") {
  const d = s.foundationJourney.duel;
  if (!d) return null;
  const result=executeBattleAction(d, s.herbs, { turnLimit: 12, resolution: "journey" },
    () => foundationExchange(s, move, art, order));
  if(result && rankConcession(d.id,result.battle)) result.outcome="win";
  return result;
}

export function foundationExchange(s: State, move: Move, art?: CombatArt, order:SpiritOrder="rest") {
  const q = s.foundationJourney,
    d = q.duel;
  if (!d || foundationArtError(s, move, art) || order!=="rest" && (!d.spirit || orderReason(d.spirit,order,s.nascentJourney.growth.cultivation,false))) return null;
  const power = foundationPower(s);
  const trained =
    q.inheritance !== "none" &&
    s.journey.main === q.inheritance &&
    move ===
      { spring: "guard", blade: "strike", breath: "discern" }[q.inheritance];
  const preparation = battlePreparation(s, d.id);
  const adjustments: CombatAdjustment[] = [];
  if (d.id === "well" && d.turn < 2) adjustments.push({phase:"exchange",damage:6,incoming:-6,note:"筑基灵元初运：前两合伤害 +6、承伤 −6。炼气时难以承受的井底寒压已能自行化开。"});
  if (d.id === "application" && s.spirit?.manual === "learned" && move === "discern" && d.effect === "guard")
    adjustments.push({ phase: "exchange", damage: 4, incoming: -3, note: "分念诀稳住逆流：守势后辨影伤害 +4、承伤 −3。沉井取法的护神功夫已用在新法中。" });
  if (trained)
    adjustments.push({
      phase: "exchange",
      damage: 4,
      incoming: -2,
      effects: ["inheritance"],
      note: "沉井传承生效：伤害 +4、承伤 −2。",
    });
  if (d.ruleset === 2) {
    const tactic = tacticalAdjustment(s, move);
    if (art) tactic.note = tactic.note.replace("有草时仍可回春", "本式不叠加基础回春");
    adjustments.push({ phase: "exchange", ...tactic });
  }
  if (preparation.cooperation)
    adjustments.push({
      phase: "exchange",
      damage: 4,
      incoming: -3,
      whenCorrect: true,
      note: "道侣牵制来势，伤害 +4、承伤 −3。",
    });
  if(d.id==="moon")adjustments.push({phase:"exchange",...serpentTurn(s,move)});
  if(d.id==="culmination")adjustments.push(...moonArt(s,move,d));
  const responses = frontierResponses(s);
  const tell = expectedMove(s);
  if (s.realm === 1 && q.growth.routes.estate.revisited && d.turn < 2) {
    const ward=estateWard(s);
    if (move===ward.move) adjustments.push({phase:"exchange",whenCorrect:true,damage:ward.damage,incoming:ward.incoming,note:ward.name+" · "+ward.effect+"。"});
  }
  // Snow has its own changing hoofprints. Bracing and tracking are both
  // legitimate setups, and only repeating a missed move gives the herd time.
  const prepared = (d.id === "well" && move === "discern") ||
    (d.id === "deer" && d.effect !== move);
  const line = !art && exposedLine(s);
  const covered = line && line.pair[0] === move[0] && !(responses?.includes(move) ?? (tell === move)) ? line.cue : undefined;
  const turn = line && channelTurn(s, line.pair, move);
  if (turn) adjustments.push(turn);
  const quote=rivalExchange(s, challenges[d.id].foe, {
    counterplay: isGuestBout(d.id) || d.ruleset !== 2 || (prepared && !covered) ? undefined : {
      covered,
      foe: foundationOpponent(d.id), realm: s.realm,
      message: d.id === "deer" ? "鹿群已转过身，霜角封住了旧路。" : undefined,
    },
    interrupted: interruption(d),
    move: move,
    spirit:d.spirit?{pool:d.spirit,order}:undefined,
    art: art ? { id: art, context: foundationArtContext(s)! } : undefined,
    encounter:
      d.ruleset === 2
        ? {
            ...challenges[d.id],
            responses,
            coreOpen: responses?.includes("strike") ?? tell === "strike",
            pattern: [tell],
          }
        : {
            ...challenges[d.id],
            attack:
              d.id === "rank4"
                ? 27
                : d.id === "rank5"
                  ? 29
                  : challenges[d.id].attack,
          },
    battle: d,
    effect: d.effect,
    arrayCore: challenges[d.id].array,
    power,
    rules: "prepared",
    pressure: preparation,
    adjustments,
    arrayDiscernBonus: d.ruleset === 2 ? 5 : undefined,
  });
  if(!quote)return null;
  const pulled=rescueFromPool(s,quote,power.hp);
  if(pulled)return {...quote, incoming:quote.incoming-pulled,pulled:true,note:quote.note+"苏婉宁拽断归索，替你卸去 "+pulled+" 点伤害。"};
  return quote;
}
