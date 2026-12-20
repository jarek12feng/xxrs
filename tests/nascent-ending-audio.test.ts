import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dispatch, migrateSave } from "../src/core";
import { gameAudioScene } from "../src/audio-scene";
import { actionSound } from "../src/action-sound";
import { audioUrl } from "../src/foundation-audio";
import { endingAudioFiles } from "../src/nascent-journey/ending-sound-cues";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";

import beacon from "../docs/nascent-completion-20261120/normal-beacon-complete.json";

function journey(raw: unknown = lamp) {
  let state = migrateSave(raw);
  let id = 0;
  function act(kind: NascentJourneyMove) {
    const intent = {type: "nascentJourney", action: {kind}} as const;
    const next = dispatch(state, {...intent, id: `audio:${++id}`});
    expect(next, kind).not.toBe(state);
    const cue = actionSound(state, next, intent);
    state = next;
    return cue;
  }
  act("returnHome");
  return {
    act,
    scene: (onStage = true) => gameAudioScene(state, "", "", "nascentJourney", onStage),
    sealed: () => gameAudioScene(state, "", ""),
  };
}

it("留界的落印和曲目跟着当前归卷现场，回人间以后恢复当地声音", () => {
  const trip = journey();
  expect(trip.act("leaveChronicle")).toBe("chronicle-seal");
  expect(trip.scene().music).toBe("bankside-lesson");
  expect(trip.scene(false).music).toBe("lamps");
});

it.each(["teachEstate", "teachDisciple", "teachArchive"] as const)("%s 叩门失手后闭门、交稿、翻开后辈用过的一页各有反馈", recipient => {
  const trip = journey();
  for (const move of ["visitFerry", "visitGate", "startKnock", "splitRush", "abandonTrace",
    "guardRecall", "abandonTrace", "anchorGlare"] as const) trip.act(move);
  expect(trip.act("abandonTrace")).toBe("gate-shut");
  expect(trip.scene().music).toBe("last-manuscript");
  expect(trip.act(recipient)).toBe("manuscript-fold");
  expect(trip.scene().music).toBe("last-manuscript");
  expect(trip.act("seeTeaching")).toBe("heir-page");
  expect(trip.sealed().music).toBe("margin-answered");
});

it.each([["sendBlade","wedge-touch"],["sendRoot","root-beads"],["sendStar","paired-bronze"]] as const)(
  "%s 的天外落脚、合匣和人间验物按实际材料落声", (send, received) => {
    const trip = journey(send === "sendStar" ? beacon : lamp);
    trip.act("visitFerry");
    trip.act("visitGate");
    expect(trip.scene().music).not.toBe("grand-gate");
    for (const move of ["startKnock","splitSeam","guardRecall"] as const) {
      trip.act(move);
      expect(trip.scene()).toEqual({music: "grand-gate", ambient: "mountain-wind"});
    }
    trip.act("anchorReverse");
    expect(trip.scene()).toEqual({music: "far-shore", ambient: null});
    expect(trip.act("landBeyond")).toBe("shore-footfall");
    expect(trip.act(send)).toBe("sky-parcel");
    expect(trip.scene()).toEqual({music: "far-shore", ambient: "mountain-wind"});
    expect(trip.act("receiveSkyReply")).toBe(received);
    expect(trip.sealed().music).toBe("sky-reply");
  },
);

it("发布目录内收录所有尾声音频", () => {
  for (const cue of endingAudioFiles) {
    const bytes = readFileSync(`public${audioUrl(cue)}`);
    expect(bytes.subarray(0, 4).toString()).toBe("OggS");
  }
});
