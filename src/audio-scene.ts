import {highMusic} from "./high-realms/rules";
import {secondMusic} from "./second-volume/sound";
import {score as firstScore} from "./first-volume/presentation";
import { arrivalActive } from "./initiation/rules";
import { roadScenes } from "./road";
import { mistScenes } from "./mist";
import { battleScore } from "./presentation/battle-score";
import { conclaveCalendar } from "./conclave/calendar";
import { combatOwner } from "./scene-activity";
import type { StoryChapter } from "./scene2d/story-routing";
import { deathView } from "./mortality";
import type { State } from "./core";
import { sceneMusic, type MusicCue } from "./local-music";
import type { AmbientCue } from "./foundation-audio";
import { inFirstSpringExpedition } from "./qi-journey/rules";
// Reflect the visible panel; a stored expedition location must not color every screen.
export function foundationAudioScene(
  s: State | null | undefined,
  panel: string,
): { music: MusicCue; ambient: AmbientCue } | null {
  if (!s || s.realm !== 1) return null;
  const q = s.foundationJourney;
  if (q.duel)
    return {
      music: q.duel.id === "deer" ? "crossing-blades"
        : q.duel.id === "application" ? "trade-moves"
        : q.duel.id === "estate" ? "trial"
        : battleScore(s, "foundation"),
      ambient:
        q.location === "snow"
          ? "snow-wind"
          : q.location === "ferry"
            ? "waterside"
            : "wind-chimes",
    };
  if (
    panel === "relationship" ||
    (panel === "world" && q.location === "home")
  ) {
    if (q.whereabouts === "missing" || q.whereabouts === "shelter")
      return { music: "mystery", ambient: "wind-chimes" };
    if (q.whereabouts === "away")
      return { music: "parting", ambient: "wind-chimes" };
    if (q.whereabouts === "returned" || q.whereabouts === "rescued")
      return { music: "return", ambient: "wind-chimes" };
    if (
      panel === "relationship" &&
      s.companionship.stage !== "unstarted" &&
      s.companionship.stage !== "done"
    )
      return s.social.gender === "male"
        ? { music: "survey", ambient: "rain-shelter" }
        : { music: "lamps", ambient: "waterside" };
  }
  if (panel === "world") {
    if (q.location === "estate")
      return { music: "journey", ambient: "wind-chimes" };
    if (
      q.location === "home" &&
      q.heroine.meeting !== "none" &&
      q.heroine.map === "none"
    )
      return { music: "survey", ambient: "wind-chimes" };
    if (q.location === "ferry")
      return { music: "sunken", ambient: "waterside" };
    if (q.location === "snow")
      return { music: "frontier", ambient: "snow-wind" };
    if (q.location === "frontier")
      return { music: "frontier", ambient: "wind-chimes" };
    if (q.location === "inn")
      return { music: "return", ambient: "rain-shelter" };
  }
  return { music: "foundation", ambient: "wind-chimes" };
}

function mistAmbience(m: State["adventure"]["mist"]): AmbientCue | null {
  switch (m.stage) {
    case "home": return "market-hum";
    case "garden": return m.garden ? "waterside" : "mountain-wind";
    case "camp": case "gate": return "mountain-wind";
    case "shrine": return m.revisited ? "wind-chimes" : "rain-shelter";
    case "station": case "letter": return "rain-shelter";
    default: return null;
  }
}

// One priority order for every battle system. Passing null represents the title screen.
export function gameAudioScene(
  s: State | null | undefined,
  panel: string,
  name: string,
  chapter?: StoryChapter,
  endingStage = false,
  sceneScore?: MusicCue,
  arrayActive = false,
): { music: MusicCue; ambient: AmbientCue | null } {
  if (!s) return { music: "grand-theme", ambient: null };
  if (s.high && s.status !== "dead") {
    const { trip, scene, duel } = s.high;
    const shore = !duel && !trip && scene === "ford";
    return { music: highMusic(s), ambient: shore ? "waterside" : null };
  }
  if (s.status === "dead") return { music: deathView(s).music, ambient: null };
  if (s.status === "complete" && s.nascentJourney.ending.legacy.witnessed) {
    const taught = s.nascentJourney.ending.outcome === "teach";
    return { music: taught ? "margin-answered" : "sky-reply", ambient: null };
  }
  if (s.status === "alive") {
    const music = secondMusic(s);
    if (music) {
      const scene = s.second?.scene;
      const ambient = scene === "ferry" ? "waterside"
        : s.second?.duel ? null
        : scene === "snow" ? "snow-wind"
        : scene === "frontier" ? "mountain-wind" : null;
      return { music, ambient };
    }
    const current = firstScore(s);
    if (current) return current;
    // The opening rescue is fought in place before any journey chapter exists.
    if (s.adventure.rescue) return { music: battleScore(s, "rescue"), ambient: null };
    const owner = combatOwner(s);
    if (owner === "foundation" && s.foundationJourney.duel)
      return (
        foundationAudioScene(s, panel) ?? { music: battleScore(s, owner), ambient: null }
      );
    if (inFirstSpringExpedition(s)) {
      if (owner === "qi") return { music: battleScore(s, owner), ambient: "waterside" };
      if (s.qiJourney.node === 2 && !owner) return { music: "mystery", ambient: "waterside" };
    }
    if (owner) return { music: battleScore(s, owner), ambient: null };
    if (!panel && s.realm) {
      if (arrayActive) {
        if (s.realm === 1) return { music:"return", ambient:"waterside" };
        if (s.realm === 2) return { music:"grand-ocean", ambient:"open-sea" };
        return { music:"grand-realm", ambient:"mountain-wind" };
      }
      if (chapter) {
        switch (s.qiJourney.cultivation.work?.kind) {
          case "watch": return { music:"frontier", ambient:"mountain-wind" };
          case "copy": return { music:"mystery", ambient:"wind-chimes" };
          case "herbs": return { music:"herb-lamplight", ambient:null };
        }
      }
    }
    // The short reveal ends with the animation. Its full-screen room stays
    // visible while the player compares stats, even over a busy marketplace.
    if (panel === "advancement")
      return { music: s.realm === 0 ? "home" : s.realm === 1 ? "foundation" : "vista", ambient: "wind-chimes" };
    // A letter can interrupt a journey or a retreat. Follow the room on screen.
    if (s.pending?.kind === "meeting") return { music: "ferry-letter", ambient: "waterside" };
    if (s.pending?.kind === "departure") return { music: "green-stone", ambient: "waterside" };
    if (s.pending?.kind === "letter") return { music:"crooked-stroke", ambient:"rain-shelter" };
    if (s.pending?.kind === "visit") return { music:"winter-tea", ambient:"snow-wind" };
    if (s.pending?.kind === "crossing" || s.pending?.kind === "relic") {
      if (s.pending.kind === "relic" && s.qiJourney.cultivation.relic && s.story.choice !== "missed")
        return { music: "crooked-stroke", ambient: null };
      return { music: "hollow-stone", ambient: null };
    }
    if (panel === "arena" && !chapter && (sceneScore === "cart-bells" || sceneScore === "homeward-cart" || sceneScore === "empty-yard"))
      return { music:sceneScore, ambient:sceneScore === "empty-yard" ? "mountain-wind" : "market-hum" };
    if (panel === "arena" && (sceneScore === "one-brush" || sceneScore === "two-brushes"))
      return { music:sceneScore, ambient:"waterside" };
    if (panel === "arena" && s.social.arena.wins < 3)
      return { music: "terrace-call", ambient: null };
    if (s.ascension) return { music: "mystery", ambient: null };
    // The chapter is reported by the rendered scene, including local tab changes.
    if (chapter) {
      if (s.wayfaring.trip || s.wayfaring.passage)
        return { music: "journey", ambient: null };
      const auction = s.treasures.auction;
      if (auction?.entered && !auction.closed)
        return {
          music: "journey",
          ambient: "wind-chimes",
        };
      if (chapter === "sea") {
        if (s.outerSea.location === "ferry" && sceneScore)
          return { music:sceneScore, ambient:"waterside" };
        if (s.outerSea.location === "home")
          return s.goldenCore.farShore && !s.outerSea.met
            ? { music: "grand-ocean", ambient: "open-sea" }
            : { music: "vista", ambient: "wind-chimes" };
        if (s.outerSea.location === "ruins")
          return {
            music: s.outerSea.cleared === 2 ? "sunken" : s.outerSea.cleared === 1 ? "sealed-depths" : "hollow-stone",
            ambient: "waterside",
          };
        const reunion = s.goldenStory.reunion.stage;
        const music: MusicCue = [
          "met",
          "planned",
          "anchored",
          "resolved",
          "shared",
        ].includes(reunion)
          ? "survey"
          : s.goldenStory.practice
            ? "lamps"
            : "journey";
        return { music, ambient: "waterside" };
      }
      if (chapter === "conclave") {
        if (s.conclave.location === "court") {
          if (sceneScore) return { music: sceneScore, ambient: "waterside" };
          const calendar = conclaveCalendar(s);
          if (calendar.active)
            return { music: "terrace-call", ambient: "waterside" };
          if (!s.conclave.introduced || (calendar.current && s.month < calendar.current.closeAt))
            return { music: "grand-assembly", ambient: "waterside" };
        }
        return {
          music: s.conclave.location !== "vault" ? "journey"
            : s.conclave.depth === 0 ? "hollow-stone" : s.conclave.depth === 1 ? "grand-ruins" : "sunken",
          ambient: "waterside",
        };
      }
      if (chapter === "lizhao")
        return {
          music: s.lizhao.location === "outer" ? "hollow-stone"
            : s.lizhao.location === "inner" || s.lizhao.location === "bay" ? "sealed-depths"
            : s.lizhao.location === "chamber"
              ? "lamps"
              : "journey",
          ambient: "waterside",
        };
      if (chapter === "nascentJourney") {
        const { location, boat, starRecovery, ending } = s.nascentJourney;
        const j = s.nascentJourney;
        if (j.war?.fight || j.fourth?.duel) return { music: "iron-pass", ambient: null };
        if (j.people?.duel || j.ruan?.duel || starRecovery?.fight?.mode === "spar")
          return { music: "crossing-blades", ambient: null };
        if (starRecovery?.fight) return { music: "sealed-depths", ambient: null };
        if (endingStage && ending.outcome === "stay") return { music: "bankside-lesson", ambient: null };
        if (ending.outcome === "teach") return { music: "last-manuscript", ambient: null };
        if (ending.outcome === "ascend") return { music: "far-shore", ambient: ending.legacy.landed ? "mountain-wind" : null };
        if (ending.snapshot) return { music: "grand-gate", ambient: "mountain-wind" };
        if (sceneScore && (location === "ferry" || location === "gate"))
          return { music: sceneScore, ambient: "waterside" };
        if (location === "swordyard") return { music:"bankside-lesson", ambient:"wind-chimes" };
        if (location === "estate") return { music: "return", ambient: "waterside" };
        if (location === "furnace") return { music: "grand-ruins", ambient: "wind-chimes" };
        if (location === "valley") return { music: "mystery", ambient: "waterside" };
        if (location === "gate") return { music: s.nascentJourney.gate.solved ? "survey" : "mystery", ambient: "waterside" };
        if (location === "steles") return { music: "lamps", ambient: "wind-chimes" };
        if (location === "trialBank") return { music: "survey", ambient: "waterside" };
        if (location === "pass") return { music: "frontier", ambient: "snow-wind" };
        if (location === "ferry") return { music: boat.lifted ? "mystery" : "survey", ambient: "waterside" };
        return { music: location === "orchard" ? "return" : "lamps", ambient: "wind-chimes" };
      }
      if (chapter === "nascent" && sceneScore === "grand-assembly")
        return { music: sceneScore, ambient: "wind-chimes" };
      if (chapter === "nascent")
        return {
          music:
            s.realm === 3
              ? "vista"
              : s.nascentSoul.ceremony === "witnessed" ||
                  s.nascentSoul.ceremony === "married"
                ? "return"
                : "lamps",
          ambient: s.realm === 3 && s.nascentSoul.ability !== 'none' ? 'waterside' : 'wind-chimes',
        };
      if (chapter === "golden" && s.realm === 2 && !s.goldenCore.farShore)
        return { music: "grand-flight", ambient: "mountain-wind" };
      if (chapter === "golden")
        return {
          music: s.goldenCore.expedition === "path" ? "hollow-stone" : "vista",
          ambient: "wind-chimes",
        };
      if (chapter === "contest")
        return {
          music: s.sectContest.stage === "entered" ? "terrace-call" : "journey",
          ambient: "wind-chimes",
        };
      if (chapter === "foundation" && sceneScore && s.foundationJourney.location === "snow")
        return { music:sceneScore, ambient:"snow-wind" };
      if (chapter === "foundation")
        return (
          foundationAudioScene(s, "world") ?? {
            music: "vista",
            ambient: "wind-chimes",
          }
        );
      if (chapter === "qi") {
        // An undertaking replaces the mountain road until the final move.
        switch (s.qiJourney.cultivation.work?.kind) {
          case "circulation": case "copy": return { music: "home", ambient: "wind-chimes" };
          case "herbs": case "alchemy": return { music: "home", ambient: "rain-shelter" };
          case "watch": return { music: "mystery", ambient: "mountain-wind" };
          case "herb": case "relic": return { music: "hollow-stone", ambient: "waterside" };
        }
        const story = s.qiJourney.narrative;
        if (sceneScore && !s.qiJourney.node && story.location === "home")
          return { music:sceneScore, ambient:sceneScore === "mystery" ? "waterside" : sceneScore === "empty-yard" ? "mountain-wind" : "market-hum" };
        if (story.location === "cave")
          return { music: story.phase === "prepared" && story.retreatMarked ? "sealed-depths"
            : story.phase === "prepared" || story.phase === "unknown" ? "hollow-stone" : "sunken", ambient: "waterside" };
        return {
          music: s.qiJourney.node ? "mystery" : "journey",
          ambient: null,
        };
      }
      if (chapter === "road") {
        const stage = s.adventure.road.stage;
        return {
          music: stage === "pass" && s.expedition.accepted && s.expedition.cleared === 1
            ? "hollow-stone" : sceneMusic(roadScenes[stage].name),
          // The apothecary's room is indoors; the pass and the ridge are open sky.
          ambient:
            stage === "market"
              ? "market-hum"
              : stage === "home"
                ? null
                : "mountain-wind",
        };
      }
      if (chapter === "opening") {
        const step = s.adventure.step;
        return {
          // The package and the three bells share a backdrop. Follow the decision,
          // then hold one suspense cue from the forest through the gate inspection.
          music: arrivalActive(s) ? "herb-ferry"
            : step === "apothecary" ? "herb-lamplight"
            : step === "forest" || step === "shrine" ? "bell-trail"
            : step === "home" ? "basket-home" : sceneMusic(name),
          ambient: step === "ferry" ? "ferry-rain" : step === "invitation" ? "waterside"
            : step === "apothecary" ? "rain-shelter" : step === "home" ? "wind-chimes"
            : step === "done" ? null : "mountain-wind",
        };
      }
      if (chapter === "mist") {
        const mist = s.adventure.mist;
        const { stage } = mist;
        return {
          music: stage === "letter" ? "mist-letter"
            : stage === "station" ? "mist-station"
            : stage === "archive" ? "mist-lamp"
            : sceneMusic(mistScenes[stage].title, mist.revisited),
          ambient: mistAmbience(mist),
        };
      }
      if ((chapter === "admission" && s.qiJourney.narrative.initiation.admission === "pledged") ||
          ((chapter === "admission" || chapter === "rewards") && !s.journey.learning.book))
        return { music: "grand-mountains", ambient: "wind-chimes" };
      if (["admission", "practice", "rewards"].includes(chapter))
        return {
          music: "home",
          ambient: "wind-chimes",
        };
      // Revisiting a qi chapter must not inherit the player's higher-realm score.
      return {
        music: sceneMusic(name, s.adventure.mist.revisited),
        ambient: null,
      };
    }
    const foundation = foundationAudioScene(s, panel);
    if (foundation) return foundation;
    if (s.realm >= 2)
      return {
        music: "vista",
        ambient: "wind-chimes",
      };
    if (s.qiJourney.node > 0) return { music: "mystery", ambient: null };
  }
  return {
    music: sceneMusic(name, s.adventure.mist.revisited),
    ambient: null,
  };
}
