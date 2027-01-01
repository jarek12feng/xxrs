import { inject, provide, ref, shallowRef, type InjectionKey, type Ref } from "vue";
import type { SoundCue } from "../sound-cues";
import type { HeartMove } from "../nascent-soul/heart";

import { gateGlimpse } from "../proof-chronicle/content";

export const films = {
  north: {
    title: "北台决战", seconds: 14, music: "cinema-north",
    description: "贺崇剑尖一滴水落下。两人隔台对望，潮头卷过红旗，石台上的水珠悬在了半空。",
    cues: [[1.52, "water-drop"], [6.83, "cloth-lift"], [9.94, "furrow-water"]],
  },
  heart: {
    title: "碎丹成婴 · 心魔", seconds: 12, music: "cinema-heart",
    description: "掌间金丹映出旧事，镜面沿着心跳裂开。碎影间浮起一道未稳的婴形。下一息，仍须自己定夺。",
    cues: [[5.98, "blade-ring"]],
  },
  homecoming: {
    title: "金丹真人归山", seconds: 15, music: "cinema-homecoming",
    description: "抱着药包的少年仰望青岳宗。如今御剑越过群峰，听松金钟为他鸣响。真人落在阶前，两侧弟子躬身相迎。",
    cues: [[2.91, "sword-passing"], [6.06, "ward-bell"], [9.84, "cloth-lift"]],
  },
  stillRiver: {
    title: "一袖平江", seconds: 13, music: "cinema-river",
    description: "听松渡上，两人争草，剑气斩断药船缆绳。青岳宗修士一拂袖，满江风浪俱平。少年抬头，两人还在躬身，剑光已过千峰。",
    cues: [[.97, "blade-ring"], [1.24, "furrow-water"], [2.57, "furrow-water"],
      [4.45, "cloth-lift"], [9.55, "sword-passing"]],
  },
  conclave: {
    title: "诸宗赴会", seconds: 15, music: "cinema-conclave",
    description: "从舟头仰望群剑穿峡，飞舟越过云海，诸宗旌旗沿石阶排开。斗法台上掌风与剑光相撞。",
    cues: [[1.77, "sword-passing"], [8.68, "cloth-lift"], [10.54, "blade-pass"], [10.82, "blade-ring"]],
  },
  halfGate: {
    title: "旧界闸半开", seconds: 9, music: "cinema-sluice",
    description: "掌印推开石叶，一岸灯色骤变。定界神石悬在闸缝里，五道投影随之散开。",
    cues: [[3.04, "old-thunder"], [5.85, "gate-shut"], [6.55, "furrow-water"], [7.78, "ward-bell"]],
  },
  oneness: {
    title: "万念归一 · 心境圆满", seconds: 28, music: "cinema-oneness",
    description: "梨花、茶盏、北台旧剑与山门灯火次第映入江心。少年倒影随波散去，元婴睁眼，万念归窍。云开处，天门的石阶已在脚下。",
    cues: [[.45, "chronicle-seal"], [3.44, "water-drop"], [5.91, "blade-ring"], [8.38, "ward-bell"],
      [10.34, "boat-cast-off"], [14.55, "water-drop"], [17.83, "minor-gather"], [20.25, "ring-awaken"], [22.63, "stone-echo"]],
  },
  gate: {
    title: "天门重现", seconds: 20, music: "cinema-grand-gate",
    description: "江面药舟穿过雾气，镜头沿石阶向上，昔日仰望天门的人已站在门前。",
    cues: [[.3, "boat-cast-off"], [4.5, "water-drop"], [9.5, "shore-footfall"], [10.6, "shore-footfall"], [14.5, "stone-echo"]],
  },
  stay: {
    title: "留界立传", seconds: 25, music: "cinema-stay",
    description: "回身望见山间灯火，云门渐隐，石径一直通向人家。",
    cues: [[.3, "chronicle-seal"], [5.5, "stone-echo"], [16, "shore-footfall"], [17.1, "shore-footfall"], [18.3, "shore-footfall"]],
  },
  teach: {
    title: "灯下传法", seconds: 27, music: "cinema-teach",
    description: "门外流云合拢，灯下添完最后一笔，一卷手稿交到后来人手中。",
    cues: [[5.5, "gate-shut"], [10.5, "map-brush"], [17, "manuscript-fold"], [22.5, "heir-page"]],
  },
  ascend: {
    title: "踏过天门", seconds: 30, music: "cinema-grand-ascend",
    description: "回望人间与江上一叶药舟，穿过天门，石阶上只余两道泥印。",
    cues: [[5, "stone-echo"], [10, "boat-cast-off"], [15.5, "shore-footfall"], [16.65, "shore-footfall"], [20.5, "ring-awaken"], [28, "water-drop"]],
  },
  well: {
    title: "沉井遗府现世", seconds: 12, music: "cinema-grand-well",
    description: "水面退下，井壁的刻缝渐明，通往传承室的石门露出。",
    cues: [[.4, "water-drop"], [2.7, "stone-echo"], [5.1, "sluice-knock"], [8.6, "ring-awaken"]],
  },
  vow: {
    title: "灯下之约", seconds: 25, music: "cinema-vow-su",
    description: "苏婉宁提步走来。你们交换信物，写下同行，十指相握，在江灯前相拥。",
    cues: [[3.15, "shore-footfall"], [3.82, "shore-footfall"], [6.24, "manuscript-fold"], [9.4, "vow"], [11.38, "map-brush"]],
  },
  yinVow: {
    title: "灯下之约", seconds: 15, music: "cinema-vow",
    description: "两盏灯相照，两人将彼此的信物收好。",
    cues: [[3.2, "manuscript-fold"], [9.4, "vow"]],
  },
  return: {
    title: "老根新枝", seconds: 9, music: "cinema-return",
    description: "从旧家书望向药乡梨园，旧根上的新枝在风中轻动。",
    cues: [[.4, "manuscript-fold"], [5.3, "water-drop"]],
  },
  farewell: {
    title: "各赴前程", seconds: 9, music: "cinema-farewell", suMusic: "cinema-farewell-su",
    description: "彼此收妥行装，身影沿着各自的路渐行渐远。",
    cues: [[2.6, "manuscript-fold"], [5.1, "shore-footfall"], [6.15, "shore-footfall"]],
  },
  comingOfAge: {
    title: "十八岁 · 溪边照影", seconds: 7.2, music: "cinema-coming-of-age",
    description: "采药少年俯身点水。涟漪散去，溪边的青年抬眼望向远山。",
    cues: [[1.52, "water-drop"]],
  },
  opening: {
    title: "云门一瞥", seconds: 25, music: "cinema-grand-opening", description: gateGlimpse,
    cues: [[.35, "boat-cast-off"], [4.5, "manuscript-fold"], [7.1, "water-drop"],
      [13.3, "stone-echo"], [16.15, "shore-footfall"], [17.05, "shore-footfall"], [23.9, "boat-dock"]],
  },
  foundation: {
    title: "道基初成", seconds: 18, music: "cinema-grand-foundation",
    description: "尘粒从袖上升起，山间灵气入室，石门外已见青嶂。",
    cues: [[1.6, "water-drop"], [7.5, "minor-gather"], [10.7, "breakthrough"], [13.2, "stone-echo"]],
  },
  golden: {
    title: "金丹出世", seconds: 20, music: "cinema-grand-elixir",
    description: "烛焰倾向丹田，云气凝成一粒金丹，金光照见远处云壁。",
    cues: [[2.1, "minor-gather"], [7.5, "minor-break"], [11.1, "golden-breakthrough"], [16.4, "ring-awaken"]],
  },
  cloudWall: {
    title: "穿越云壁", seconds: 15, music: "cinema-grand-ocean",
    description: "丹光护住周身，穿过云壁。金光沿海面铺向天际，群岛间白瀑入海，一叶帆从岬外驶来。",
    cues: [[2.2, "guard"], [8.52, "cloud-touchdown"]],
  },
  nascent: {
    title: "雷尽婴成", seconds: 25, music: "cinema-grand-nascent",
    description: "天雷余光消散，金丹裂开，元婴升起，分念越过远山。",
    cues: [[.35, "stone-echo"], [5.8, "minor-break"], [7.3, "minor-break"], [9, "nascent-breakthrough"], [16, "ring-awaken"]],
  },
} as const satisfies Record<string, { title: string; seconds: number; music: string; suMusic?: string; description: string; cues: readonly (readonly [number, SoundCue])[] }>;
export type CinemaKind = keyof typeof films;
export const finale = {
  ...films.ascend,
  description: "蹭去靴底的泥，回望下游灯火。药船上少年抬头，天门外星河垂落，青色巨木高过群山。",
  cues: [[5, "stone-echo"], [10.22, "furrow-water"], [18.95, "sword-passing"]],
} as const;
export type CinemaMusic = typeof films[CinemaKind]["music"] | typeof films.farewell.suMusic;
export type HeartImage = HeartMove | "charred";
export type Screening = ({kind: CinemaKind} | {kind: "moment"; moment: import("../threshold/moment").Moment}) & { mirror?: ReturnType<typeof import("../high-realms/heart-mirror").heartMemory>; tideArray?: boolean; memories?: readonly HeartImage[]; nearDark?: boolean; partner?: "su" | "yin"; bySteps?: boolean; years?: number; beforeSeated?: string; vowAttire?: "golden" | "nascent"; variant?: "cord" | "map" | "letter" | "dike"; promise?: "return" | "letters" };
export function filmMusic(film: Screening): CinemaMusic {
  if (film.kind === "moment") return film.moment.music;
  return film.kind === "farewell" && (film.partner === "su" || film.variant === "dike")
    ? films.farewell.suMusic : films[film.kind].music;
}
type Show = (screening: Screening, done?: () => void) => boolean;
const cinemaKey: InjectionKey<Show> = Symbol("journey-cinema");
export const useCinema = () => inject(cinemaKey, null);
const currentKey: InjectionKey<Readonly<Ref<Screening | undefined>>> = Symbol("current-film");
export const useCurrentFilm = () => inject(currentKey, null);
type FilmClock = (cue: CinemaMusic) => number | undefined;
const clockKey: InjectionKey<FilmClock> = Symbol("film-clock");
export const useFilmClock = () => inject(clockKey, null);

// Only committed scene transitions call show. Finishing releases the UI, never a game command.
export function provideCinema(stop: (score: CinemaMusic) => void, clock?: FilmClock) {
  if (clock) provide(clockKey, clock);
  const active = shallowRef<Screening>();
  const score = ref<CinemaMusic>();
  let complete: (() => void) | undefined;
  const show: Show = (screening, done) => {
    if (active.value || document.hidden || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    complete = done;
    active.value = screening;
    return true;
  };
  provide(cinemaKey, show);
  provide(currentKey, active);
  function ready() {
    if (active.value) score.value = filmMusic(active.value);
  }
  function finish() {
    if (!active.value) return;
    stop(filmMusic(active.value));
    score.value = undefined;
    active.value = undefined;
    const done = complete;
    complete = undefined;
    done?.();
  }
  return { active, score, show, ready, finish };
}

// Close-up foley is mixed below the melodic line, especially in the quiet
// space after crossing the gate. Other uses of the same files keep their level.
const filmGains: Partial<Record<SoundCue, number>> = {
  "ward-bell": .54,
  "sword-passing": .23,
  "cloth-lift": .31,
  "wet-wicker": .52,
  "blade-pass": .29,
  "blade-ring": .42,
  "old-thunder": .72,
  "furrow-water": .375,
  "shore-footfall": .38,
  "water-drop": .32,
  "map-brush": .35,
  "manuscript-fold": .4,
  "heir-page": .36,
  "chronicle-seal": .48,
};
export function filmEffect(cue: SoundCue, film?: Screening) {
  let gain = filmGains[cue] ?? 1;
  if (film?.kind === "oneness") {
    // The cup and the reflected petal sit under the two quietest phrases.
    gain *= cue === "water-drop" ? .25 :
      cue === "boat-cast-off" || cue === "ring-awaken" ? .32 : .59;
  }
  if (film?.kind === "stay" && cue === "shore-footfall") gain = .2;
  if (film?.kind === "north" && cue === "water-drop") gain = .16;
  if (film?.kind === "teach" && cue === "manuscript-fold") gain = .16;
  if (film?.kind === "moment" && film.moment.shot === "tool" && cue === "pearl-reflect") gain = .6;
  return { channel: "cinema", gain };
}
