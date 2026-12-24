import { inject, onBeforeUnmount } from "vue";
import {
  realmSoundKey,
  stopRealmSoundKey,
  type RealmEffect,
} from "./realm-effects";
import type { ReturnCommand } from "../progression/revisit";
import type { MusicCue } from "../local-music";

export const siteAudio: Record<ReturnCommand["site"], [MusicCue, RealmEffect]> =
  {
    dew: ["herb-ferry", "spring-rill"],
    vein: ["sunken", "stone-wheel"],
    chamber: ["home", "bamboo-answer"],
    furnace: ["herb-lamplight", "stove-breath"],
    tide: ["grand-ocean", "tide-still"],
    eye: ["grand-ocean", "stove-cool"],
    shadow: ["mystery", "mirror-breath"],
    husk: ["winter-tea", "bamboo-answer"],
    starSea: ["grand-realm", "cloud-glint"],
    hangingStone: ["grand-mountains", "sky-cut"],
    skyWall: ["grand-ruins", "rift-bind"],
    thunderWell: ["grand-thunder", "old-thunder"],
    headwater: ["grand-ocean", "vein-flow"],
    lastStep: ["grand-gate", "gate-answer"],
  };

export function useExplorationSound() {
  const play = inject(realmSoundKey, null),
    stop = inject(stopRealmSoundKey, null);
  let last: RealmEffect | undefined;
  function silence() {
    if (last) stop?.(last);
    last = undefined;
  }
  onBeforeUnmount(silence);
  function accent(cue: RealmEffect) {
    silence();
    if (play) {
      last = cue;
      play(cue);
    }
  }
  return { accent, silence };
}
