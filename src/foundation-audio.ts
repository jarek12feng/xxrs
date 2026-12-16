import { eventScores } from "./presentation/event-music";
import { artifactSoundCues } from "./presentation/artifact-sound-cues";
import { styleSoundCues } from "./presentation/style-sound-cues";
import { endingAudioFiles } from "./nascent-journey/ending-sound-cues";
// File catalog only. No game state, random draws or eager audio loading.
export const foundationMusic = {
  foundation: "筑基出关",
  survey: "尺绳过雨",
  lamps: "两岸应灯",
  sunken: "沉井灵痕",
  frontier: "长风破禁",
  parting: "各赴青山",
  return: "归来有期",
} as const;
export const foundationEffects = [
  "route-mark",
  "lamp-align",
  "ward-learn",
  "ward-test",
  "handover",
  "array-open",
  "inheritance",
  "signal-send",
  "signal-reply",
  "rescue-clear",
  "vow",
  "farewell",
  "memorial",
  "boat-step",
] as const;
export const foundationAmbience = [
  "waterside",
  "rain-shelter",
  "wind-chimes",
  "snow-wind",
  "mountain-wind",
  "market-hum",
] as const;
export type FoundationEffect = (typeof foundationEffects)[number];
export type AmbientCue = (typeof foundationAmbience)[number] | "open-sea";
export const travelMusic = {
  "sword-lesson": "试剑坡 · 初上剑锋",
  "first-sword-flight": "一剑出山 · 初次远行",
  "sword-road": "一剑出山 · 御剑",
  "cloud-road": "一剑出山 · 凌云",
  "void-road": "一剑出山 · 踏虚",
  "sailing-road": "潮生帆影 · 舟行",
} as const;
const flightEffects = ["sword-lift", "sword-touchdown"] as const;
const coastalEffects = ["dan-lift", "cloud-touchdown", "boat-cast-off", "boat-dock"] as const;
const journeyEffects = ["trail-step", "void-lift", "void-touchdown"] as const;
export type TravelEffect = (typeof flightEffects)[number] | (typeof coastalEffects)[number] | (typeof journeyEffects)[number];
const files = new Set<string>([
  ...Object.keys(foundationMusic),
  ...foundationEffects,
  ...foundationAmbience,
]);
const artifactFiles = new Set(Object.keys(artifactSoundCues));
const styleFiles = new Set(Object.keys(styleSoundCues));
const flightFiles = new Set<string>(flightEffects);
const coastalFiles = new Set<string>([...coastalEffects, "open-sea"]);
const journeyFiles = new Set<string>([...Object.keys(travelMusic), ...journeyEffects]);
export function audioUrl(cue: string) {
  if (Object.hasOwn(eventScores, cue)) return `${import.meta.env.BASE_URL}audio/emotion-v1/${cue}.ogg`;
  if (journeyFiles.has(cue)) return `${import.meta.env.BASE_URL}audio/journey-v1/${cue}.ogg`;
  if (coastalFiles.has(cue)) return `${import.meta.env.BASE_URL}audio/coastal-travel-v1/${cue}.ogg`;
  if (flightFiles.has(cue)) return `${import.meta.env.BASE_URL}audio/flight-v1/${cue}.ogg`;
  if (artifactFiles.has(cue)) return `${import.meta.env.BASE_URL}audio/combat-artifacts-v1/${cue}.ogg`;
  if (styleFiles.has(cue)) return `${import.meta.env.BASE_URL}audio/combat-styles-v1/${cue}.ogg`;
  if (endingAudioFiles.has(cue)) return `${import.meta.env.BASE_URL}audio/nascent-endings-v1/${cue}.ogg`;
  if (cue === "routine-cultivate") return `${import.meta.env.BASE_URL}audio/routine-v1/${cue}.ogg`;
  if (["minor-gather", "minor-break", "minor-settle"].includes(cue)) return `${import.meta.env.BASE_URL}audio/minor-advancement-v1/${cue}.ogg`;
  if (["last-lamp", "lost-tide", "silent-thunder"].includes(cue)) return `${import.meta.env.BASE_URL}audio/mortality-v1/${cue}.ogg`;
  if (["nascent-rise", "nascent-breakthrough", "foundation-rise", "golden-rise", "golden-breakthrough", "breakthrough"].includes(cue)) return `${import.meta.env.BASE_URL}audio/breakthrough-v1/${cue}.ogg`;
  return `${import.meta.env.BASE_URL}audio/${files.has(cue) ? "foundation-v2" : "original-v1"}/${cue}.ogg`;
}
