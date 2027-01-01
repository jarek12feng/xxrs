import { inject, onScopeDispose, provide, type InjectionKey } from "vue";
import type { SoundCue } from "../sound-cues";

interface RoadSound {
  play(cue: SoundCue, gain: number): void;
  stop(): void;
}
const key: InjectionKey<RoadSound> = Symbol("homeward");
export function provideRoadSound(audio: RoadSound) {
  provide(key, audio);
}

// Matches the lifetime of the on-site gesture, independently of command cues.
export function useRoadSound() {
  const sound = inject(key, null);
  onScopeDispose(() => sound?.stop());
  return (cue: SoundCue, gain = .52) => sound?.play(cue, gain);
}
