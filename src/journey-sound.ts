import {lotusSound} from "./lizhao/lotus";
import { packetMove } from "./field-signs/wet-medicine";
import { stoneGuardResponse, takesSeaOpening } from "./outer-sea/stone-guard";
import { seaExpectedMove } from "./outer-sea/rules";
import { landedThunder } from "./presentation/thunder-contact";
import { isDuty } from "./qi-cultivation/duties";
import { serviceSound } from "./presentation/realm-effects";
import { currentOffice } from './recognition/rules';
import type { Intent, State } from "./core";
import type { SoundCue } from "./sound-cues";
import { inFirstSpringExpedition } from "./qi-journey/rules";

export function pactFlowSound(action: string): SoundCue | undefined {
  if (action === "guardFlow" || action === "windLine") return "guard";
  if (action === "readFlow" || action === "exposeGate") return "discern";
  if (action === "breakFlow") return "strike";
}

// Presentation of committed results; never infer victory from a vanished duel alone.
export function journeySound(
  before: State,
  after: State,
  intent: Intent,
): SoundCue | null {
  if (before === after) return null;
  if(before.wayfaring.swordFlight!==after.wayfaring.swordFlight && after.wayfaring.swordFlight!=='none')return 'upgrade';
  switch (intent.type) {
    case "road":
      if (intent.action === "holdWindTrace") return "guard";
      if ((intent.action === "preserveMedicine" || packetMove(intent.action)) && !before.adventure.road.map && after.adventure.road.map) return "medicine";
      break;
    case 'recognition':
      if((before.recognition.innerMonth===null && after.recognition.innerMonth!==null) || currentOffice(after)>currentOffice(before))return 'promotion';
      break;

    case "qiJourney": {
      if (inFirstSpringExpedition(before) && before.qiJourney.node === 2 &&
          after.qiJourney.node === 3 && after.qiJourney.duel?.turn === 0) {
        switch (intent.action) {
          case "herbs":
          case "ward": return "medicine";
          case "relic": return "guard";
          case "sense": return "discern";
          case "force": return "hurt";
        }
      }
      const oldWork = before.qiJourney.cultivation,
        newWork = after.qiJourney.cultivation;
      if (intent.action.startsWith("cultivation:") && oldWork.work) {
        const kind = oldWork.work.kind;
        if (intent.action === "cultivation:withdraw") return "rest";
        if (before.realm && isDuty(kind)) {
          const correct = after.journey.duties > before.journey.duties ||
            (newWork.work?.progress ?? 0) > oldWork.work.progress;
          if (!correct) return "failure";
          return serviceSound(kind, oldWork.work.pressure, !newWork.work);
        }
        if (newWork.middle && !oldWork.middle) return "upgrade";
        if (newWork.relic && !oldWork.relic) return "array-open";
        if (newWork.roots > oldWork.roots) return "gather";
        if (after.pills > before.pills) return "medicine";
        const cue = {
          circulation: "cultivate", relic: "discern", herb: "gather",
          alchemy: "medicine", herbs: "gather", watch: "guard", copy: "study",
        } as const;
        if (after.journey.duties > before.journey.duties) return cue[kind];
        if (!newWork.work) return "failure";
        if (kind === "alchemy") {
          if (intent.action === "cultivation:heat" || intent.action === "cultivation:coolFire") return "work";
          return newWork.work.progress > oldWork.work.progress ? "medicine" : "choice";
        }
        if (kind === "relic" && intent.action === "cultivation:circulate" && newWork.work.progress === oldWork.work.progress) return "hurt";
        if (kind === "relic" && intent.action === "cultivation:wash") return "medicine";
        return cue[kind];
      }
      const a = before.qiJourney.narrative,
        b = after.qiJourney.narrative;
      if (!a.duel) break;
      if ((b.phase === "won" && a.phase !== "won") ||
          (b.pursuit === "defeated" && a.pursuit !== "defeated"))
        return "victory";
      if (intent.action === "cave:return" || intent.action === "ambush:return")
        return "rest";
      const move = intent.action.slice("narrative:".length);
      if (intent.action.startsWith("narrative:") &&
          (move === "guard" || move === "strike" || move === "discern"))
        return b.duel ? move : "hurt";
      break;
    }
    case "secretPact": {
      const a = before.secretPact, b = after.secretPact;
      if (!a.hazard) break;
      if (intent.action === "withdrawFlow") return "rest";
      const move = pactFlowSound(intent.action);
      if (move) {
        if (!b.hazard)
          return b.trial !== a.trial || (b.settled && !a.settled) ? "victory" : "failure";
        return move;
      }
      break;
    }
    case "artifactGrowth": {
      const a = before.itemGrowth.golden,
        b = after.itemGrowth.golden;
      if (b.proven && !a.proven) return "victory";
      if (a.blade === "none" && b.blade === "embryo") return "inheritance";
      if (b.blade !== a.blade || (b.seal && !a.seal) || (b.pearl && !a.pearl))
        return "upgrade";
      if (
        intent.action.kind === "move" &&
        a.duel &&
        b.duel?.turn !== a.duel.turn
      )
        return b.duel ? intent.action.move : "hurt";
      if (intent.action.kind === "withdraw" && a.duel && !b.duel) return "rest";
      break;
    }
    case "itemGrowth": {
      const a = before.itemGrowth,
        b = after.itemGrowth;
      if (a.trial && !a.ring && b.ring === 1) return "ring-awaken";
      if (intent.action.kind === "enter" && intent.action.preparation === "rubbing" && !a.trial && b.trial) return "array-open";
      if (
        b.ring > a.ring ||
        (b.reinforced && !a.reinforced) ||
        (b.reforged.sword && !a.reforged.sword) ||
        (b.reforged.vial && !a.reforged.vial)
      )
        return "upgrade";
      if (b.collected > a.collected) return "gather";
      if (
        intent.action.kind === "move" &&
        a.trial &&
        b.trial?.turn !== a.trial.turn
      )
        return b.trial
          ? intent.action.move === "brace"
            ? "guard"
            : "discern"
          : "hurt";
      if (intent.action.kind === "withdraw" && a.trial && !b.trial)
        return "rest";
      break;
    }
    case "spirit": {
      const a = before.spirit,
        b = after.spirit;
      if (b.trauma > a.trauma) return "hurt";
      if (b.manual !== a.manual || b.jade !== a.jade)
        return (b.manual === "learned" && a.manual !== "learned") ||
          (b.jade === "refined" && a.jade !== "refined")
          ? "upgrade"
          : "inheritance";
      if (b.trauma < a.trauma) return "rest";
      if (
        intent.action.kind === "move" &&
        a.trial &&
        b.trial &&
        b.trial.turn > a.trial.turn
      )
        return intent.action.move === "reach" ? "discern" : intent.action.move;
      if (intent.action.kind === "withdraw" && a.trial && !b.trial)
        return "rest";
      break;
    }
    case "outerSea": {
      const a = before.outerSea,
        b = after.outerSea;
      if (intent.action.kind === "auctionNews" && !before.treasures.goldenKnown && after.treasures.goldenKnown)
        return "discovery";
      if (!a.guildChart && b.guildChart) return "discovery";
      if (b.cleared > a.cleared) return "victory";
      if (a.duel?.depth===2 && b.duel && intent.action.kind==="move" && intent.action.move==="discern" &&
        !takesSeaOpening(a.duel, intent.action.move, intent.action.art) &&
        stoneGuardResponse(a.duel,seaExpectedMove(a.duel))?.blocked==="discern") return "false-pivot";
      if ((b.seal && !a.seal) || (b.manual && !a.manual)) return "inheritance";
      if ((b.attuned && !a.attuned) || b.method !== a.method) return "upgrade";
      if (
        intent.action.kind === "move" &&
        a.duel &&
        b.duel?.turn !== a.duel.turn
      )
        return b.duel ? intent.action.move : "hurt";
      if (intent.action.kind === "withdraw" && a.duel && !b.duel) return "rest";
      if (b.location !== a.location) return "boat-step";
      break;
    }
    case "conclave": {
      const a = before.conclave,
        b = after.conclave;
      if (b.wins > a.wins || b.depth > a.depth) return "victory";
      if (
        b.stage > a.stage ||
        (b.attuned && !a.attuned) ||
        b.method !== a.method
      )
        return "upgrade";
      if (
        intent.action.kind === "move" &&
        a.duel &&
        b.duel?.turn !== a.duel.turn
      )
        return b.duel ? intent.action.move : "hurt";
      if (intent.action.kind === "withdraw" && a.duel && !b.duel) return "rest";
      break;
    }
    case "sectContest": {
      const a = before.sectContest,
        b = after.sectContest;
      if (b.results.length > a.results.length)
        return b.results.at(-1) === "win"
          ? "victory"
          : intent.action.kind === "withdraw"
            ? "rest"
            : "hurt";
      if (
        intent.action.kind === "move" &&
        a.duel &&
        b.duel &&
        b.duel.turn > a.duel.turn
      )
        return intent.action.move;
      break;
    }
    case "goldenCore": {
      const a = before.goldenCore,
        b = after.goldenCore;
      if (b.expedition === "won" && a.expedition !== "won") return "victory";
      if (b.pills > a.pills) return "medicine";
      if (b.farShore && !a.farShore) return "discovery";
      if (
        intent.action.kind === "move" &&
        a.duel &&
        b.duel?.turn !== a.duel.turn
      )
        return b.duel ? intent.action.move : "hurt";
      if (intent.action.kind === "withdraw" && a.duel && !b.duel) return "rest";
      break;
    }
    case "lizhao": {
      const a = before.lizhao,
        b = after.lizhao;
      if (intent.action.kind === "lotus" && a.lotus?.phase !== b.lotus?.phase) return lotusSound(intent.action.move,b.lotus?.phase);
      if (
        (b.outerCleared && !a.outerCleared) ||
        (b.cleared && !a.cleared) ||
        (b.pursuit === "repelled" && a.pursuit !== "repelled")
      )
        return "victory";
      if (b.assay.mistakes > a.assay.mistakes) return "failure";
      if (b.recipeVerified && !a.recipeVerified) return "ward-test";
      if (
        intent.action.kind === "move" &&
        a.duel &&
        b.duel?.turn !== a.duel.turn
      )
        return b.duel ? intent.action.move : "hurt";
      if (intent.action.kind === "withdraw" && a.duel && !b.duel) return "rest";
      if (intent.action.kind === "assay" && b.last !== a.last)
        return "medicine";
      break;
    }
    case "goldenStory": {
      const a = before.goldenStory,
        b = after.goldenStory;
      if (intent.action.kind === "practice" && intent.action.move.includes("-cast-"))
        return before.journey.main === "blade" ? "sword-parry" : before.journey.main === "spring" ? "vein-flow" : "tide-still";
      if (b.teachings.length > a.teachings.length) return "ward-learn";
      if (b.practice && a.practice && b.practice.errors > a.practice.errors)
        return "failure";
      if (b.tideComplete && !a.tideComplete) return "ward-test";
      if (b.reunion.stage !== a.reunion.stage) {
        if (b.reunion.stage === "met") return "reunion";
        if (b.reunion.stage === "departed") return "farewell";
        if (b.reunion.stage === "resolved") return "ward-test";
        return "route-mark";
      }
      if (intent.action.kind === "practice" && b.last !== a.last)
        return "discern";
      break;
    }
    case "nascentSoul": {
      const a = before.nascentSoul,
        b = after.nascentSoul;
      if (b.failures > a.failures) return "failure";
      if (a.office !== 'accepted' && b.office === 'accepted') return 'promotion';
      if (a.thunder.method !== b.thunder.method && b.thunder.method !== 'none') return 'upgrade';
      if (
        (b.trialWon && !a.trialWon) ||
        (b.thunder.cleared && !a.thunder.cleared) ||
        (b.thunder.practiced && !a.thunder.practiced)
      )
        return "victory";
      if (b.ability === "done" && a.ability !== "done") return "rescue-clear";
      if (b.pills > a.pills) return "medicine";
      if (
        b.ceremony !== a.ceremony &&
        ["witnessed", "married", "renewed"].includes(b.ceremony)
      )
        return "vow";
      if (b.emerged && !a.emerged) return "promotion";
      if (b.celebration !== a.celebration)
        return b.celebration === 'formal' || b.celebration === 'simple' ? 'reunion' : 'study';
      if (b.ability === 'surveyed' && a.ability === 'none') return 'discern';
      if (
        intent.action.kind === "thunderMove" &&
        b.thunder.last?.serial !== a.thunder.last?.serial &&
        b.thunder.last
      )
      {
        const move = intent.action.move;
        if (b.thunder.last.outcome === "loss") return "hurt";
        const contact = landedThunder(before, after);
        if (contact === "stale") return "old-thunder";
        if (contact === "root") return "vein-flow";
        return contact === "split" ? "sky-cut" : contact === "recoil" ? "sky-recoil" : move;
      }
      if (
        intent.action.kind === "trialMove" &&
        a.trial &&
        b.trial?.turn !== a.trial.turn
      )
        return !b.trial
          ? "hurt"
          : intent.action.move === "break"
            ? "strike"
            : intent.action.move === "mind"
              ? "discern"
              : "guard";
      if (intent.action.kind === "crossing" && b.last !== a.last)
        return intent.action.move === "cleave" || intent.action.move === "thread"
          ? b.ability==="done" ? "sky-cut" : "guard"
          : intent.action.move === "advance" ? "boat-step" : intent.action.move === "release" ? "rest" : "guard";
      if (intent.action.kind === "step" && b.last !== a.last)
        return "cultivate";
      if (
        intent.action.kind === "withdraw" &&
        (a.trial || a.attempt || a.thunder.battle) &&
        !b.trial &&
        !b.attempt &&
        !b.thunder.battle
      )
        return "rest";
      break;
    }
    case "treasure": {
      if (before !== after && intent.action.kind === "deploy") return intent.action.item === "spiritPearl" ? "jade-chime" : "ring-awaken";
      if (before !== after && intent.action.kind === "withdraw") return "slip-set";
      if (intent.action.kind === "awaken") return "handover";
      const a = before.treasures.auction,
        b = after.treasures.auction;
      if (
        a &&
        b &&
        a.number === b.number &&
        a.venue === b.venue &&
        b.lots.some(
          (lot, i) => lot.result === "won" && a.lots[i]?.result !== "won",
        )
      )
        return "handover";
      break;
    }
  }
  return null;
}
