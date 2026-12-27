import { skyTrial } from "./sky-trial";
import { challenger, weave } from "./sky-weave";
import type { State } from "../world";
import type { NascentJourney } from "./state";
import { nascentCap, nascentEvidenceCount } from "./growth";

type Sign = [name: string, reading: string, x: number, y: number];
interface Secret {
  name: string;
  art: string;
  band: number;
  months: number;
  gain: number;
  clue: string;
  signs: Sign[];
  path: number[];
  discovery: string;
  hint: string;
  ready: (j: NascentJourney) => boolean;
}

// Indices refer to landmarks in the painting. Each route ends before the next breakthrough.
const secrets = {
  starSea: {
    name: "悬海倒星",
    art: "secret-realms/hanging-sea",
    band: 0,
    months: 3,
    gain: 420,
    ready: (j) => nascentEvidenceCount(j) > 0,
    clue: "肉身还在蒲团上，海却悬在头顶。星光穿过你的手，落入水中，水下又有一层天。循光入海，莫踏实地。",
    signs: [
      ["孤礁", "潮退时，露出一行归人的足迹。", 75, 52],
      ["海底天", "一颗星倒映在浪底，天上却找不到它。", 46, 68],
      ["日轮", "金光穿过指缝，直直落向海面。", 24, 39],
    ],
    path: [2, 1],
    hint: "从天光的来处起步，再潜入倒影。",
    discovery: "元婴从海底探出头。人界的日月，竟同悬在一片叶上。",
  },
  hangingStone: {
    name: "无字碑阴",
    art: "secret-realms/blank-stele",
    band: 600,
    months: 6,
    gain: 480,
    ready: (j) => j.voyage.returned,
    clue: "两岸的潮声在此合流。碑阴浮出半句古篆，须循飞升者的一生，接回散落的下半句。",
    signs: [
      ["天痕", "「拂袖入青冥。」痕中尚有域外罡风。", 67, 30],
      ["苔下", "「一息生丹田，」小字如蚁。", 30, 66],
      ["碑心", "「丹破婴儿啼，」石中有心跳。", 75, 59],
    ],
    path: [1, 2, 0],
    hint: "引气、碎丹、出界。碑文从最早的一息读起。",
    discovery:
      "古篆尽处还有两个小字，灵界。一缕比人界浓郁百倍的清气从碑后涌来。",
  },
  skyWall: {
    name: "天外断层",
    art: "secret-realms/sky-fault",
    band: 1200,
    months: 9,
    gain: 300,
    ready: (j) => j.voyage.returned,
    clue: "界壁内外各有一个你。先定住人界不动之物，再从两界相错处剥下一寸界骨。罡风正顺着亮处割来。",
    signs: [
      ["白隙", "光最盛处，连神识都被割成细丝。", 49, 32],
      ["山根", "万峰倒行，唯有脚下这块青岩纹丝不动。", 21, 66],
      ["重影", "两座峰错开半寸，露出一线玉色。", 74, 52],
    ],
    path: [1, 2],
    hint: "以山根定域。取重影之间的玉色，避开白隙。",
    discovery:
      "一截界骨落入掌心。只消将它埋进阵眼，便能让人界的山河自行镇住裂隙。",
  },
  thunderWell: {
    name: "无昼雷眼",
    art: "secret-realms/night-eye",
    band: 1200,
    months: 12,
    gain: 300,
    ready: (j) => j.gate.solved,
    clue: "旧闸开过的那一瞬，天雷竟向上劈去。逆着雷走一遭，从它消失之处，追到第一声雷响以前。",
    signs: [
      ["云心", "寂然无声。一点紫芒将生未生。", 51, 42],
      ["天顶", "银痕至此散尽，只余焦气。", 76, 26],
      ["雷脊", "一道电光自云心折向天顶，余震未息。", 23, 58],
    ],
    path: [1, 2, 0],
    hint: "雷消在天顶，经过雷脊，生于云心。",
    discovery: "你在云心睁眼。雷光下，人界的界壁薄如蝉翼，远处另有一重青天。",
  },
  headwater: {
    name: "逆流天河",
    art: "secret-realms/heaven-river",
    band: 1800,
    months: 12,
    gain: 300,
    ready: (j) => j.works.complete,
    clue: "灵界的水正往人界漏。收一滴源水，送回人界的阵眼。河心有个熟悉的声音在唤你的乳名。",
    signs: [
      ["阵影", "水下山河宛然，阵纹与人界分毫不差。", 30, 69],
      ["分汊", "呼唤声越来越近，水里那人却没有影子。", 76, 55],
      ["云端", "水滴尚未坠下，四周已开满青花。", 49, 33],
    ],
    path: [2, 0],
    hint: "从云端取水，直落阵影。循声便会陷入分汊。",
    discovery: "源水沿阵纹游走。待你离开人界，这一滴水仍会在山河间周流不息。",
  },
  lastStep: {
    name: "人界尽头",
    art: "secret-realms/last-threshold",
    band: 1800,
    months: 18,
    gain: 300,
    ready: (j) => j.fullWorks.phase === 3,
    clue: "阵已自转。脚下三阶，各隔一界。临行前，先听清身后，再认准脚下，最后看向将去之地。",
    signs: [
      [
        "罡风外",
        "青色巨木高过山脊。有人在树下吐纳，一呼一吸便是潮汐。",
        51,
        28,
      ],
      ["门槛", "元婴的影子停在这道石棱上，与你足尖相抵。", 72, 60],
      ["旧山河", "人界传来一声晚钟。", 25, 65],
    ],
    path: [2, 1, 0],
    hint: "从人界的钟声起步，立在门槛上，再向罡风外看。",
    discovery:
      "那人忽然睁眼，隔界与你对视。你收念归窍，袖中犹有青木香。只待亲身叩开天门。",
  },
} satisfies Record<string, Secret>;
export type SkySite = keyof typeof secrets;
export const skySites = Object.keys(secrets) as SkySite[];
export const isSkySite = (k: unknown): k is SkySite =>
  typeof k === "string" && Object.hasOwn(secrets, k);
export const secretAt = (k: SkySite): Secret => secrets[k];
export const skyLocations = Object.fromEntries(
  skySites.map((k) => [k, ["home"]]),
) as Record<SkySite, ["home"]>;

export function validSkyRoad(j: NascentJourney, world?: State) {
  if (Object.hasOwn(j, "skyFinds")) {
    const finds = j.skyFinds;
    if (
      (world && world.version < 145) ||
      !Array.isArray(finds) ||
      !finds.length ||
      !Array.isArray(j.skyRoad) ||
      new Set(finds).size !== finds.length ||
      !Array.from(finds).every(
        (k, i) =>
          isSkySite(k) &&
          j.skyRoad!.includes(k) &&
          (!i || j.skyRoad!.indexOf(k) > j.skyRoad!.indexOf(finds[i - 1]!)),
      )
    )
      return false;
  }
  if (!Object.hasOwn(j, "skyRoad")) return true;
  const sites = j.skyRoad;
  return (
    (!world ||
      (world.version >= 144 &&
        world.realm === 3 &&
        world.nascentSoul?.ability === "done")) &&
    Array.isArray(sites) &&
    sites.length > 0 &&
    sites.length <= skySites.length &&
    new Set(sites).size === sites.length &&
    sites.every((k, i) => {
      if (!isSkySite(k) || !secrets[k].ready(j)) return false;
      const { band, gain } = secrets[k];
      const previous = sites[i - 1];
      if (previous && secrets[previous].band > band) return false;
      const paired = previous && secrets[previous].band === band;
      return j.growth.cultivation >= band + (paired ? 599 : gain);
    })
  );
}
export function skyGain(j: NascentJourney, k: SkySite) {
  const n = j.growth.cultivation;
  return Math.min(nascentCap(n) - n, secrets[k].gain);
}
export function skyError(j: NascentJourney, k: SkySite) {
  const a = secrets[k],
    n = j.growth.cultivation;
  if (n < a.band || n >= a.band + 600 || !a.ready(j))
    return "此处与眼下的道境不合。";
  if (j.skyRoad?.includes(k)) return "此境真意已尽。";
  if (
    !skyGain(j, k) &&
    !(
      (k === "skyWall" && !j.works.paid) ||
      (k === "headwater" && !j.fullWorks.paid)
    )
  )
    return "婴元已满，先去破境。";
  return "";
}
export const nextSky = (j: NascentJourney) =>
  skySites.find((k) => !skyError(j, k));
export function validTrace(k: SkySite, trace?: number[]) {
  return (
    Array.isArray(trace) &&
    trace.length === secrets[k].path.length &&
    new Set(trace).size === trace.length &&
    Array.from(trace).every(
      (i) => Number.isInteger(i) && i >= 0 && i < secrets[k].signs.length,
    )
  );
}
export function skyMaterial(j: NascentJourney, k: SkySite) {
  return k === "skyWall" && !j.works.paid
    ? "界骨可代首期全部阵材"
    : k === "headwater" && !j.fullWorks.paid
      ? "源水可代余下全部阵材"
      : "";
}
export function resolveSky(
  s: State,
  k: SkySite,
  trace: number[],
  hidden = false,
  contest?: number,
  trial=false,
) {
  const j = s.nascentJourney,
    a = secrets[k],
    g = j.growth;
  const miss = a.path.findIndex((v, i) => v !== trace[i]);
  const w = trial ? skyTrial(s,k,trace) : hidden ? weave(s, k, trace) : undefined;
  if (w && !w.solved) return w.verb + "未成，灵光散尽。" + w.clue;
  const rival = w && k === "lastStep" ? challenger(s) : undefined;
  if (rival && contest !== rival.win)
    return "门槛从脚下滑走。青衣人已在云外。「下一次，看清我借了你什么。」";
  if (w) (j.skyFinds ??= []).push(k);
  if (!w && miss !== -1)
    return `踏到${a.signs[trace[miss]!]![0]}，元婴被弹回窍中。婴元未损。${a.hint}`;
  (j.skyRoad ??= []).push(k);
  const gain = skyGain(j, k);
  g.cultivation += gain;
  if (g.cultivation === nascentCap(g.cultivation)) g.remainder = 0;
  return [
    rival?.reply ?? (trial && k==="headwater" ? "七滴水映出七座山。山影合拢，一滴源水沉入人界阵眼。" : a.discovery),
    w &&
      "得" +
        w.prize +
        "。" +
        (k === "lastStep"
          ? "可在叩门时稳住归路。"
          : j.skyFinds!.length <= 3
            ? "此后神游再省一月。"
            : "可在天门前助阵。"),
    gain ? `婴元 +${gain}` : "",
    skyMaterial(j, k),
  ]
    .filter(Boolean)
    .join("  ");
}
