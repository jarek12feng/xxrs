import { isPassage } from "./retreat-rift/passages";
import { fieldSound } from "./foundation-journey/field-turn";
import { strokeMove } from "./retreat-rift/encounter";
import { nascentJourneySound } from "./nascent-journey/action-sound";
import { workEffects, serviceEffects } from "./presentation/realm-effects";
import { cultivationStageIndex } from './progression';
import { journeySound, pactFlowSound } from "./journey-sound";
import type { Intent, State } from "./core";
import type { SoundCue } from "./sound-cues";
import { battleConclusion } from "./battle-conclusion";
import { escortResponsesAt } from "./expedition/cargo";
import { artifactCastSound } from "./presentation/battle-sound";

export function battleMoveSound(intent: Intent): SoundCue | undefined {
  if (intent.type === "secretPact") return pactFlowSound(intent.action);
  const action = 'action' in intent ? intent.action : intent;
  const move = typeof action === 'object' && 'move' in action ? action.move : action;
  if (move === 'strike' || move === 'guard' || move === 'discern') return move;
}

/** Project the audible result and any preceding artifact impact from one committed turn. */
export function actionAudio(before: State, after: State, intent: Intent): { cue: SoundCue; cast?: SoundCue } {
  const base = defaultActionSound(before, after, intent);
  if (before === after || after.life !== before.life || after.status !== before.status || after.realm !== before.realm) return { cue: base };
  const cast = artifactCastSound(before, intent);
  const result = battleConclusion(before, after, intent);
  if (result?.tone === "warning") return { cue: "failure", cast };
  if (result?.tone === "neutral") {
    const unproven = intent.type === "artifactGrowth" && intent.action.kind === "move" &&
      before.itemGrowth.golden.duel?.kind === "proof";
    return { cue: unproven ? "discern" : "rest", cast };
  }
  if (result) return { cue: ["strike", "guard", "discern", "hurt", "step", "choice"].includes(base) ? "victory" : base, cast };
  return { cue: cast ?? base, cast };
}

export function actionSound(before: State, after: State, intent: Intent): SoundCue {
  return actionAudio(before, after, intent).cue;
}

function defaultActionSound(
  before: State,
  after: State,
  intent: Intent,
): SoundCue {
  // Terminal outcomes take priority over the action that happened to cause them.
  if (after.life > before.life) return "rebirth";
  if (after.status === "dead" && before.status !== "dead") return "death";
  if (after.realm > before.realm) return after.realm === 3 ? "nascent-breakthrough" : after.realm >= 2 ? "golden-breakthrough" : "breakthrough";
  if (after.status === "complete" && before.status !== "complete") {
    if (intent.type === "nascentJourney" && after.nascentJourney.ending.legacy.witnessed)
      return nascentJourneySound(before, after, intent.action);
    return "closure";
  }
  if(before!==after && intent.type==="proofChronicle") {
    if (intent.action.kind==="qin") {
      switch (intent.action.choice) {
        case "qinStop":case "qinPaid":case "qinSpare": return "sword-parry";
        case "qinKilled":case "qinSlay": return "sky-cut";
        case "qinLost":case "qinCover":case "qinFall": return "hurt";
        case "qinMend":case "qinOre":case "qinGift": return "vault-bronze";
        case "qinSave":case "qinBoth": return "ward-bell";
        case "qinSunset":case "qinFar":case "qinAlly": return "jade-chime";
        default: return "map-brush";
      }
    }
    if (intent.action.kind==="readCopy") return "map-brush";
    if (intent.action.kind==="vow") return "first-vow";
    if (intent.action.kind==="peer") return "victory";
    if (intent.action.kind==="laurel") return "ward-bell";
  }
  if (before !== after && intent.type === "proofChronicle" && intent.action.kind === "cache") return "ring-awaken";
  if (before !== after && intent.type === "proofChronicle" && intent.action.kind === "hall") {
    switch (intent.action.choice) {
      case "takeSeat": case "leadHall": return "vault-bronze";
      case "sendGuard": case "sendSword": return "blade-pass";
      case "cutInk": case "goldWard": return "sky-cut";
      case "soulWard": return "old-thunder";
      case "inkGrave": case "loseWen": return "stone-echo";
      case "wenSeal": case "saveWen": return "ward-bell";
      case "wenReunion": return "water-drop";
      default: return "map-brush";
    }
  }
  if (before !== after && intent.type === "proofChronicle" && intent.action.kind === "blood")
    return intent.action.choice === "bloodEdge" ? "sky-cut" : "map-brush";
  if (before !== after && intent.type === "proofChronicle" && intent.action.kind === "seal")
    return intent.action.choice === "sealHeart" ? "old-thunder" : intent.action.choice === "sealEdge" ? "sky-cut" : "ward-bell";
  if (before !== after && intent.type === "proofChronicle" && intent.action.kind === "pear")
    return intent.action.choice === "pearBook" ? "map-brush" : "linen-knot";
  if (before !== after && intent.type === "road" && intent.action === "reclaimNotes") return "blade-pass";
  if (before !== after && intent.type === "road" && intent.action === "returnNotes") return "linen-knot";
  if (before !== after && intent.type === "join") return "apothecary-bell";
  if (before !== after && intent.type === "learning" && !before.journey.learning.book && after.journey.learning.book) return "ring-awaken";
  if (before.status === 'alive' && after.status === 'alive' && before.realm === after.realm && cultivationStageIndex(after) > cultivationStageIndex(before)) return 'upgrade';
  if (intent.type === "qiJourney" && after.social.gender === "male" &&
      before.qiJourney.narrative.motive !== after.qiJourney.narrative.motive) return "first-vow";
  if (intent.type === "rift" && before !== after && (before.realm === 1 || before.realm === 2)) {
    const {step} = intent.action;
    if (step === "take" || step === "burn") return "well-wake";
    if (step === "leave") return "rest";
    if (isPassage(step) || step === "restore" || step === "temper" || step === "undertow" || step === "deeper" || step === "venture") return "well-dive";
    if (after.rift?.phase === "lost") return "well-fall";
    return { guard:"well-guard", strike:"well-cut", discern:"cloud-glint" }[strokeMove(step)] as SoundCue;
  }
  if (intent.type === "rift" && before.realm === 3 && (isPassage(intent.action.step) || intent.action.step === "deeper" || intent.action.step === "temper")) return "stone-echo";
  if (intent.type === "nascentJourney") return nascentJourneySound(before, after, intent.action);
  if (intent.type === "qiJourney" && intent.action === "markSpring" && after !== before) return "victory";
  if (intent.type === "bridgeHaul" && after !== before) return "discovery";
  if (intent.type === "arenaRace" && intent.move === "loop" && after !== before) return "victory";
  if (intent.type==="followVein" && after.renewals?.[intent.site]?.visits === intent.visit && before.renewals?.[intent.site]?.visits !== intent.visit) {
    return after.growth.medicines.spirit>before.growth.medicines.spirit || after.growth.medicines.healing>before.growth.medicines.healing ||
      after.workshop.ward>before.workshop.ward || after.growth.medicines.clarity>before.growth.medicines.clarity ? "medicine" : "gate-flow";
  }
  if(intent.type==="tideStudy" && after.tideStudy?.lessons.length===intent.index+1 && before.tideStudy?.lessons.length!==after.tideStudy.lessons.length)
    return intent.take==="core" ? "gate-pulse" : ({blade:"edge-flight",spring:"vine-return",breath:"mirror-breath"} as const)[intent.form];
  const journey = journeySound(before, after, intent);
  if (journey) return journey;
  if (intent.type === "ascension") {
    if (intent.action === "commit" && (after.pills < before.pills || after.goldenCore.pills < before.goldenCore.pills)) return "failure";
    if (intent.action === "withdraw") return "rest";
    if (intent.action === "medicine") return "medicine";
    if (intent.action === "press" || (after.ascension && before.ascension && after.ascension.strain > before.ascension.strain)) return "guard";
    return "cultivate";
  }
  if (intent.type === "break" && after.qi < before.qi) return "failure";
  if (after.adventure.mist.attempts > before.adventure.mist.attempts)
    return after.adventure.mist.passed ? "discovery" : "failure";
  if (intent.type === "challenge") {
    const old = before.journey.encounters[intent.place];
    const encounter = after.journey.encounters[intent.place];
    if (encounter && encounter.attempts > (old?.attempts ?? 0))
      return encounter.outcome === "peace"
        ? "reunion"
        : encounter.passed
          ? "victory"
          : "failure";
  }
  if (
    (!before.adventure.mist.revisited && after.adventure.mist.revisited) ||
    (before.journey.maps.sea < 3 && after.journey.maps.sea === 3)
  )
    return "closure";
  if (
    (!before.adventure.mist.settled && after.adventure.mist.settled) ||
    (!before.social.bonded && after.social.bonded)
  )
    return "reunion";
  if (
    before.story.choice !== after.story.choice &&
    after.story.choice !== "none"
  )
    return after.story.choice === "gift"
      ? "reunion"
      : after.story.choice === "missed"
        ? "failure"
        : "choice";
  if (
    intent.type === "choose" &&
    before.pending?.kind === "visit" &&
    !after.pending
  )
    return "reunion";
  if (
    (!before.adventure.mist.lamp && after.adventure.mist.lamp) ||
    (!before.adventure.mist.station && after.adventure.mist.station) ||
    (!before.adventure.mist.garden && after.adventure.mist.garden)
  )
    return "discovery";
  if (
    intent.type === "learn" &&
    after.journey.known.length > before.journey.known.length
  )
    return "discovery";
  if (intent.type === "duty" && before.realm && after.qiJourney.cultivation.work?.kind === intent.duty)
    return serviceEffects[intent.duty];
  if (intent.type === "duty" && after.journey.duties > before.journey.duties)
    return intent.duty === "herbs"
      ? "gather"
      : intent.duty === "copy"
        ? "study"
        : "guard";
  if (intent.type === "promote" && after.journey.rank > before.journey.rank)
    return "promotion";
  if (
    intent.type === "forge" &&
    after.journey.relics[intent.relic] > before.journey.relics[intent.relic]
  )
    return "upgrade";
  if (
    intent.type === "trainTechnique" &&
    after.growth.training[intent.technique] >
      before.growth.training[intent.technique]
  )
    return "upgrade";
  if (intent.type === "workshop") {
    const o = intent.order;
    if ("relic" in o)
      return before.workshop.temper[o.relic] !== after.workshop.temper[o.relic]
        ? "upgrade"
        : "choice";
    if (o.product === "sword" || o.product === "vial")
      return after.journey.relics[o.product] > before.journey.relics[o.product]
        ? "upgrade"
        : "choice";
    if (o.product === "iron") return "choice";
    const gained =
      o.product === "foundation"
        ? after.pills > before.pills
        : o.product === "ward"
          ? after.workshop.ward > before.workshop.ward
          : after.growth.medicines[o.product] >
            before.growth.medicines[o.product];
    return gained ? "medicine" : "choice";
  }
  if (intent.type === "prepare")
    return intent.kind === "retreat"
      ? "cultivate"
      : after.pills > before.pills
        ? "medicine"
        : "choice";
  if (intent.type === "advance" && intent.activity === "work" && before.realm)
    return workEffects[before.realm - 1]!;
  if (intent.type === "advance") {
    const routine = {
      gather: "gather",
      cultivate: "routine-cultivate",
      meditate: "meditate",
      study: "study",
      rest: "rest",
      work: "work",
      train: "strike",
    } as const;
    if (intent.activity in routine)
      return routine[intent.activity as keyof typeof routine];
  }
  if (intent.type === "brew")
    return after.growth.medicines[intent.medicine] >
      before.growth.medicines[intent.medicine]
      ? "medicine"
      : "choice";
  if (intent.type === "consume") return "medicine";
  if (intent.type === "equip" || intent.type === "equipRelic") return "choice";
  if (intent.type === "arenaTurn") {
    if (after.social.arena.wins > before.social.arena.wins) return "victory";
    if (after.social.arena.losses > before.social.arena.losses) return "hurt";
    return ({ break: "strike", endure: "guard", discern: "discern" } as const)[
      intent.stance
    ];
  }
  if (
    intent.type === "companionship" &&
    before.companionship.last !== after.companionship.last
  ) {
    const old = before.companionship,
      now = after.companionship;
    if (now.stage === "dispute" && old.stage === "prepare") return "ward-learn";
    if (now.plan !== old.plan)
      return after.social.gender === "male" ? "route-mark" : "lamp-align";
    if (now.stage === "done" && old.stage !== "done") return "ward-test";
    if (intent.action === "test") return "hurt";
    if (intent.action === "revisit") return "handover";
  }
  if (intent.type === "qiJourney") {
    if (before !== after && intent.action === "entry:rush") return "wet-wicker";
    if (before !== after && intent.action === "entry:careful") return "ward-cord";
    if (before !== after && intent.action === "entry:terms") return "map-brush";
    if (intent.action === "entry:unload" && before !== after) return "cloth-lift";
    const oldPeople = before.qiJourney.people, newPeople = after.qiJourney.people;
    if ((oldPeople.scoutReward === 'none' && newPeople.scoutReward !== 'none') ||
        (oldPeople.smithReward === 'none' && newPeople.smithReward !== 'none') ||
        after.qiJourney.commissions.length > before.qiJourney.commissions.length) return 'handover';
    if ((!oldPeople.beastLesson && newPeople.beastLesson) ||
        (!oldPeople.constructLesson && newPeople.constructLesson)) return 'ward-learn';
    if (after.qiJourney.gates > before.qiJourney.gates) return "upgrade";
    if (
      before.qiJourney.trial &&
      after.qiJourney.preparations[before.qiJourney.gates]![
        before.qiJourney.trial
      ] === 3
    )
      return "victory";
    if (
      (after.qiJourney.essence && !before.qiJourney.essence) ||
      (before.qiJourney.node === 1 && after.qiJourney.node === 2)
    )
      return "victory";
    if (
      before.qiJourney.duel &&
      !after.qiJourney.duel &&
      ["strike", "guard", "discern"].includes(intent.action)
    )
      return "hurt";
    if (
      intent.action === "guard" ||
      intent.action === "strike" ||
      intent.action === "discern"
    )
      return intent.action;
    return "choice";
  }
  if (intent.type === "secretPact") {
    if(after.secretPact.manual && !before.secretPact.manual)return "inheritance";
    if(after.secretPact.stage === "inside" && before.secretPact.stage !== "inside")return "discovery";
    if(after.secretPact.supplies && !before.secretPact.supplies)return "handover";
    return "choice";
  }
  if (intent.type === "foundationJourney") {
    if (intent.action.kind === 'sideResolve' && before.foundationJourney.sides[intent.action.side].step < after.foundationJourney.sides[intent.action.side].step) return 'closure';
    if (intent.action.kind === 'revisit' && !before.foundationJourney.aftermath[intent.action.side] && after.foundationJourney.aftermath[intent.action.side]) return intent.action.side === 'snow' ? 'ward-learn' : intent.action.side === 'inn' ? 'rest' : 'handover';
    const old = before.foundationJourney,
      now = after.foundationJourney;
    if (now.epilogue && !old.epilogue) return "closure";
    if (now.growth.refined && !old.growth.refined) return "upgrade";
    if (now.growth.steady !== old.growth.steady) return "ward-learn";
    if (now.heroine.map !== old.heroine.map) return "route-mark";
    if (now.heroine.meeting !== old.heroine.meeting) return "discovery";
    if (now.heroine.expedition && !old.heroine.expedition) return "signal-send";
    if (now.heroine.supplied && !old.heroine.supplied) return "handover";

    if (now.condensation && !old.condensation) return "inheritance";
    if (now.rescue === 4 && old.rescue !== 4) return "rescue-clear";
    if (now.bond === "covenant" && old.bond !== "covenant") return "vow";
    if (now.reunion && !old.reunion) return "reunion";
    if (now.whereabouts === "away" && old.whereabouts !== "away")
      return "farewell";
    if (now.rescue === 1 && old.rescue === 0) return "signal-send";
    if (now.rescue === 2 && old.rescue === 1) return "signal-reply";
    if (now.ferryOutcome !== old.ferryOutcome) return "handover";
    if (now.won.length > old.won.length)
      return old.duel?.id === "well" || old.duel?.id === "exit"
        ? "array-open"
        : "victory";
    if (now.inheritance !== old.inheritance) return "inheritance";
    if (now.location !== old.location && now.location === "ferry")
      return "boat-step";
    if (intent.action.kind === "move" && old.duel && now.duel && !intent.action.art) {
      const accent = fieldSound(before, intent.action.move);
      if (accent) return accent;
    }
    if (intent.action.kind === "move" && old.duel)
      return now.duel ? intent.action.move : "hurt";
  }
  if (intent.type === "expedition") {
    if (!before.expedition.arrayApproach && after.expedition.arrayApproach)
      return after.expedition.arrayApproach === "sever" ? "sword-parry" : "water-drop";
    const effect = after.expedition.effect;
    if (before.expedition.cargo === "tied" && effect !== "loss") {
      const cargo = after.expedition.cargo;
      if (cargo === "scattered") return "basket-spill";
      if (cargo === "pursued") return "sword-parry";
      if (cargo === "guarded") return "guard";
    }
    if (effect === "win") return "victory";
    if (effect === "loss") return "hurt";
    if (!intent.art && after.expedition.duel && before.expedition.duel &&
        after.expedition.duel.turn === before.expedition.duel.turn + 1 &&
        (effect === "strike" || effect === "guard" || effect === "discern") &&
        escortResponsesAt(before.expedition)?.includes(effect) === false) return "hurt";
    if (
      after.expedition.duel &&
      before.expedition.duel &&
      ["strike", "guard", "discern", "hurt"].includes(effect)
    )
      return effect as SoundCue;
  }
  if (intent.type === "adventure" && intent.action === "packAtFerry")
    return after.adventure.method === "guide" ? "ward-cord" : "cloth-lift";
  if (intent.type === "adventure" && before.adventure.rescue) {
    // The opening rescue is a real battle: it must not borrow the generic
    // exploration step. Leaving by choice is rest; a decided battle reports
    // its outcome; otherwise the chosen move is the feedback.
    if (intent.action === "retreat") return "rest";
    if (["guard", "strike", "discern"].includes(intent.action))
      return !after.adventure.rescue
        ? after.adventure.step === "home"
          ? "victory"
          : "hurt"
        : (intent.action as SoundCue);
  }
  if (intent.type === "adventure" && (intent.action === "prepare" || intent.action === "traceBell") && !before.adventure.ready &&
      after.adventure.ready && after.adventure.method === "ward") return "apothecary-bell";
  if (before.adventure.rescueChoice !== after.adventure.rescueChoice)
    return "choice";
  // On-site repeatable work must report its own outcome, not a generic step.
  if (intent.type === "shortLoop") {
    const done = (x: State["shortLoops"]) =>
      Object.values(x.completed).reduce((n, v) => n + v, 0);
    if (done(after.shortLoops) > done(before.shortLoops)) return "upgrade";
    if (before.shortLoops.work && !after.shortLoops.work)
      return intent.action === "leave" ? "rest" : "failure";
    if (!before.shortLoops.work && after.shortLoops.work) return "choice";
  }
  if (intent.type === "estateLife") {
    const a = before.estateLife,
      b = after.estateLife;
    if (b.completed.medicine > a.completed.medicine) return "medicine";
    if (b.completed.escort > a.completed.escort) return "handover";
    if (b.packing && !a.packing) return "ward-learn";
    if (intent.action === "buy") return "medicine";
    if (intent.action === "cancel") return "rest";
  }
  if (intent.type === "correspondence") {
    const kind = intent.action.kind;
    if (kind === "visitFriend") return "reunion";
    if (kind === "supplyFriend") return "handover";
    if (kind === "collect") return "gather";
    if (kind === "write") return "study";
    if (kind === "read" || kind === "follow") return "discovery";
  }
  if (intent.type === "tideSurvey") {
    const now = after.tideSurvey.outcome;
    if (now !== before.tideSurvey.outcome || after.tideSurvey.edition > before.tideSurvey.edition) {
      if (now === "careful" || now === "deep") return "discovery";
      if (now === "retreated") return "hurt";
      return "rest";
    }
  }
  if(intent.type==="ties")return intent.action==="listen"?"discern":"handover";
  if(intent.type==="moonPool")return ["echo","edge","bloom"].includes(intent.action)?"ward-learn":intent.action==="reply"?"handover":"discern";
  if (intent.type === "tideCliff") return intent.action==="scroll" ? "ward-learn" : intent.action==="rubbing" ? "discern" : "handover";
  if (intent.type === "rivalDebt") return "handover";
  if (intent.type === "snowCase") return ["trail","pulse"].includes(intent.action) ? "ward-learn" : "handover";
  if (intent.type === "lamp") return intent.action === "learn" ? "ward-learn" : "handover";
  if (intent.type === "revisit") return "handover";
  if (intent.type === "adventure" && intent.action === "inspect")
    return before.adventure.step === "ferry" && before !== after ? "wet-wicker" : "discovery";
  return "step";
}

// Only a settled advancement triggers a short score. Restoration is not an action.
export function breakthroughMusic(before:State, after:State): "foundation-rise" | "golden-rise" | "nascent-rise" | null {
  return after.status === 'alive' && after.realm > before.realm
    ? after.realm === 3 ? "nascent-rise" : after.realm >= 2 ? 'golden-rise' : 'foundation-rise' : null;
}
