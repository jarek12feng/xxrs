import type { State } from "../world";
interface Site {
  name: string;
  art: string;
  realm: number;
  gift: string;
  gain: number;
  months: number;
  clue: string;
  signs: [string, string, string];
  reads: [string, string, string];
  pair: number[];
  reveal: string;
  wrong: string;
  eligible: (s: State) => boolean;
}
export const sites = {
  dew: {
    name: "悬露石涧",
    art: "qi-progression/medicine-valley-spring",
    realm: 0,
    gift: "一线泉心",
    gain: 32,
    months: 2,
    clue: "石缝里传出细响。露珠悬而不落，一根白须正向上生长。",
    signs: ["倒生根", "水面", "石隙"],
    reads: [
      "根须末端卷着一粒冰凉的露。",
      "水面只有天光，不见根影。",
      "石中一呼，根上清露便颤一下。",
    ],
    pair: [0, 2],
    reveal: "白根从石里抽出，露心渗进指尖。",
    wrong: "水影一碰即碎。去看白根伸向何处。",
    eligible: (s) => s.qi >= 120,
  },
  vein: {
    name: "地脉倒悬",
    art: "foundation-journey/estate-root-channel-v1",
    realm: 1,
    gift: "地脉灵髓",
    gain: 78,
    months: 4,
    clue: "神识沉入井底，整座山在头顶缓缓旋转。地气正从断脉处逸走。",
    signs: ["断脉", "悬峰", "逆泉"],
    reads: [
      "裂口正吞吐寒气，缺一股活水。",
      "峰影随你转身。山在识海之外。",
      "水贴岩壁倒流，恰能填平一处缺口。",
    ],
    pair: [2, 0],
    reveal: "两截石脉咬合，千丈山根在掌下轻轻一震。",
    wrong: "悬峰轰然坠下，在井底散成一片浮沫。",
    eligible: (s) =>
      s.foundationJourney.won.includes("well") &&
      s.foundationJourney.cultivation < 200,
  },
  chamber: {
    name: "古修坐忘室",
    art: "foundation-journey/inheritance-room",
    realm: 1,
    gift: "太虚篆",
    gain: 96,
    months: 6,
    clue: "蒲团上积满尘土。一道仍在行功的人影，每逢吐息便散作青烟。",
    signs: ["孤灯", "蒲团", "石扉"],
    reads: [
      "灯焰一低，扉上浮出半道符纹。",
      "蒲团上坐着的，是方才推门的你。",
      "扉后的吸气声比灯焰慢一息。",
    ],
    pair: [0, 2],
    reveal: "你替石扉续上那一息。古修起身让座，身影在灯下淡去。",
    wrong: "你与影子同时落座，呼吸一乱，室中灯火全灭。",
    eligible: (s) =>
      s.foundationJourney.cultivation >= 200 &&
      s.foundationJourney.cultivation < 400,
  },
  furnace: {
    name: "无火丹院",
    art: "world-story/lizhao/chamber",
    realm: 1,
    gift: "离火丹纹",
    gain: 108,
    months: 8,
    clue: "一缕未散的丹香从院墙下透出来。丹炉已冷，香气却随地火起落。",
    signs: ["冷炉", "灰烬", "地火眼"],
    reads: [
      "炉中只剩一块结死的丹砂。",
      "灰里一点赤光，随石下的闷响时明时灭。",
      "一缕真焰在石下游走，寻找残存的火种。",
    ],
    pair: [1, 2],
    reveal: "灰中浮出一圈丹纹，沿着你的指节绕行小周天。",
    wrong: "炉壁寸裂，只余铁锈。火种还在灰里。",
    eligible: (s) => s.foundationJourney.cultivation >= 400,
  },
  tide: {
    name: "蜃楼沉宫",
    art: "outer-sea/ruins",
    realm: 2,
    gift: "蜃龙逆鳞",
    gain: 135,
    months: 9,
    clue: "以丹光照入海底，三扇宫门都开了。蜃龙的真身横跨两门。",
    signs: ["潮门", "月门", "砂门"],
    reads: [
      "潮水从这里吐出，裹着细砂。",
      "水里有月，抬头却是烈日。",
      "砂底一线龙鳞，逆着水势颤动。",
    ],
    pair: [0, 2],
    reveal: "两门相合，一片逆鳞穿过蜃气落在丹光里。",
    wrong: "月影下群龙化泡。倒卷的砂还留在潮门边。",
    eligible: (s) => s.outerSea.met && s.outerSea.cultivation < 300,
  },
  eye: {
    name: "潮眼焚海",
    art: "outer-sea/inner",
    realm: 2,
    gift: "玄海火种",
    gain: 156,
    months: 12,
    clue: "金丹离体三尺，海水骤沸。深处有一点真火正被寒潮逼出。",
    signs: ["白浪", "黑礁", "蓝焰"],
    reads: [
      "浪尖炽热，丹光一照便散。",
      "焦痕一直延伸到那缕蓝光下面。",
      "火焰深处裹着一粒未烧透的黑砂。",
    ],
    pair: [1, 2],
    reveal: "海水倒悬，寒焰贴着丹壁缓缓展开。",
    wrong: "蒸汽吞没丹光。火痕留在黑礁里。",
    eligible: (s) =>
      s.outerSea.cultivation >= 300 && s.outerSea.cultivation < 600,
  },
  shadow: {
    name: "海底照婴",
    art: "realm-cinema/chamber",
    realm: 2,
    gift: "照婴玉",
    gain: 174,
    months: 15,
    clue: "照壁里站着一个缩小的你。若要看清丹破后的一瞬，先让他自己睁眼。",
    signs: ["丹影", "眉心", "石镜"],
    reads: [
      "金丹每转一周，小人的眼睑便动一下。",
      "神识探到眉心，忽觉两边一样温热。",
      "镜后空空，连神识也照不出。",
    ],
    pair: [0, 1],
    reveal: "一双眼在丹田里睁开。隔着海水，你看见了自己的背影。",
    wrong: "镜面照出万千张脸，无一双眼肯睁开。",
    eligible: (s) =>
      s.outerSea.cultivation >= 600 && s.outerSea.cultivation < 900,
  },
  husk: {
    name: "空壳遗府",
    art: "secret-pact/zhaoxuan-chamber",
    realm: 2,
    gift: "化婴真意",
    gain: 186,
    months: 18,
    clue: "前人碎丹留下的金壳还在轻鸣。府门外，天光从海底升起。",
    signs: ["金壳", "天光", "蝉蜕"],
    reads: [
      "空壳内只余人界杂气。",
      "一道清气正从壳外往更高处去。",
      "蝉翼上的细脉，恰与天光同向。",
    ],
    pair: [1, 2],
    reveal: "你循脉看去，云上还有一层海。碎丹那一步，竟也能走得这样轻。",
    wrong: "金壳合拢，海底霎时暗了。再沿蝉翼向外看。",
    eligible: (s) => s.outerSea.cultivation >= 900,
  },
} satisfies Record<string, Site>;
export type Key = keyof typeof sites;
export const keys = Object.keys(sites) as Key[];
export function activeImprints(s: State) {
  return keys.filter(
    (k) =>
      s.revisited?.[k] === "imprint" && sites[k].realm === Math.min(2, s.realm),
  );
}
// A kept discovery affects only a deliberate response, never every exchange.
export function discoveryTurn(
  s: State,
  turn: number,
  previous: unknown,
  move: string,
): import("../combat").CombatAdjustment | undefined {
  if (!turn || turn > 7 || !s.discoveries) return;
  const imprints = activeImprints(s);
  if (turn > 3 + imprints.length) return;
  const imprint = imprints.at(-1);
  const k =
    imprint ??
    [...keys]
      .reverse()
      .find(
        (k) => s.discoveries![k] === "keep" || s.discoveries![k] === "attuned",
      );
  if (!k) return;
  const gift = imprint && (s.discoveries[k] === "cache" || s.discoveries[k] === "drink")
    ? sites[k].name + "的旧境回响" : sites[k].gift;
  const power = Math.ceil([3, 5, 9, 12][s.realm]! * (imprint ? 1.5 : 1));
  const main = s.journey.main;
  if (main === "blade" && previous === "guard" && move === "strike")
    return {
      phase: "exchange",
      damage: power,
      incoming: 0,
      note: gift + "随剑透入。",
    };
  if (main === "spring" && previous === "discern" && move === "guard")
    return {
      phase: "exchange",
      damage: 0,
      incoming: -power,
      note: gift + "护住心脉。",
    };
  if (main === "breath" && previous === "discern" && move === "strike")
    return {
      phase: "exchange",
      damage: Math.floor(power / 2),
      incoming: -Math.ceil(power / 2),
      note: gift + "牵劲回流。",
    };
}
