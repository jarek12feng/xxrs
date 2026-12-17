import type { State } from "../world";
import type { Finding } from "./signs";

type Place = {
  scene: "opening" | "road" | "mat" | "valley";
  x: number;
  y: number;
  name: string;
  image: string;
  clue: string;
  action: string;
  result: string;
  visible: (s: State) => boolean;
};

export const places = {
  wakeShard: {
    scene: "opening",
    x: 7,
    y: 66,
    image: "shard",
    name: "水面上的断翎",
    visible: (s) => s.adventure.step === "ferry" && s.qiJourney.narrative.initiation.arrival === "sensed",
    clue: "一根白翎逆水打转。江上留着一线剑痕，雨还落不到水面。",
    action: "把手伸进两股水之间",
    result: "水从掌心分开，沿小指绕了回来。你收了手，白翎还绕着你走。",
  },
  seedShell: {
    scene: "opening",
    x: 15,
    y: 61,
    image: "herbs",
    name: "炉旁裂开的草籽",
    visible: (s) => s.adventure.step === "apothecary" && s.adventure.ready,
    clue: "炉灰里一粒草籽裂了口。温蘅倒去药渣，瓷碗底还留着半滴汁。",
    action: "用碗底的余汁点在裂口",
    result: "一丝新绿顶开了硬壳。温蘅把碗递回来。「再瞧瞧，碗沿都扎根了。」",
  },
  splitCone: {
    scene: "opening",
    x: 67,
    y: 63,
    image: "twig",
    name: "断成两半的松枝",
    visible: (s) => s.adventure.step === "forest" && (s.adventure.ready || s.adventure.clue),
    clue: "两截松枝还缠在一起。断口平得像镜面，迎风一侧却没有刀痕。",
    action: "合拢断口，翻看背面",
    result: "背面只留一道细缝。你顺着缝一按，松枝齐齐裂成四瓣。",
  },
  lampRoot: {
    scene: "opening",
    x: 28,
    y: 67,
    image: "ziyun-root",
    name: "灯油里浮着的枯根",
    visible: (s) => s.adventure.step === "home" && s.adventure.attempts > 0,
    clue: "药工把油灯搁在脚下。油面落了一截枯根，根须追着灯芯走。",
    action: "挑出枯根，埋进湿土",
    result: "根须缠上灯下的碎瓦。药工退了半步，挪开了鞋底。",
  },
  basketPin: {
    scene: "road",
    x: 54,
    y: 84,
    image: "twig",
    name: "篓底弯曲的竹签",
    visible: (s) => s.adventure.road.stage === "home" && s.adventure.road.thanked,
    clue: "药工补的篓底有根竹签，两头都钝，弯处却割破了篾片。",
    action: "捏住签尾让它回弹",
    result: "竹签一弹，齐根削落一截细篾。你把这股暗劲记在腕上。",
  },
  scaleDew: {
    scene: "road",
    x: 27,
    y: 68,
    image: "shard",
    name: "图角的白翎",
    visible: (s) => s.adventure.road.stage === "market" && s.adventure.road.commission && !s.adventure.road.map,
    clue: "图角下压着一根白翎。一滴水落在纸上，偏偏绕过了那道折痕。",
    action: "用翎尖轻触水滴",
    result: "两圈水纹撞在一处，各自穿过对方。你松开手，翎尖正停在纹心。",
  },
  bladeChip: {
    scene: "road",
    x: 64,
    y: 73,
    image: "chip",
    name: "石缝中的半寸断锋",
    visible: (s) => s.adventure.road.stage === "pass" && s.expedition.cleared > 0,
    clue: "石缝里夹着一片断锋。手刚靠近，袖边就多了一道口子。",
    action: "循刃背推出断锋",
    result: "断锋化作铁屑，岩面上留着一线寒意。出剑的手势，恰好藏在另一道旧痕里。",
  },
  wickBud: {
    scene: "road",
    x: 29,
    y: 67,
    image: "lingyun-fern",
    name: "旧营火边的青芽",
    visible: (s) => s.adventure.road.stage === "camp" && s.adventure.road.map,
    clue: "灰烬里竟有一小簇绿。药草烧剩的茎节还连着它。",
    action: "拨灰，看青芽怎样发根",
    result: "根尖把余烬里的暖意一点点送到叶梢。炭火熄灭，新叶展开。",
  },
  eaveRain: {
    scene: "mat",
    x: 59,
    y: 84,
    image: "shard",
    name: "蒲团边的湿翎",
    visible: (s) => !!s.journey.main && s.study >= 1 && !s.qiJourney.cultivation.middle && s.month > 0,
    clue: "门窗都关好了，蒲团边却有一根湿翎。每吐一口气，翎上水珠便分成两列。",
    action: "照着水珠的节拍运一口气",
    result: "两列水珠掠过指间，在掌背合成一滴。丹田里那口气也绕了回来。",
  },
  stoneSeed: {
    scene: "valley",
    x: 35,
    y: 72,
    image: "lingyun-fern",
    name: "木牌旁沾泥的卷叶",
    visible: (s) =>
      s.qiJourney.cultivation.middle && !s.qiJourney.gates && !s.qiJourney.essence && !!s.journey.main,
    clue: "草叶卷成一只小盏，叶尖还在往外渗水。根上粘着一块山泥，泥里半圈岩獾爪印。",
    action: "倾过叶盏，让水漫过缺口",
    result: "一盏水淌尽，缺口处顶出几根青刺，恰好封住那道爪印。",
  },
} satisfies Record<Finding, Place>;

export function findingHere(s: State, id: Finding) {
  const q = s.qiJourney;
  return (
    s.status === "alive" &&
    !s.realm &&
    !s.pending &&
    !s.adventure.rescue &&
    !q.node &&
    !q.duel &&
    !q.trial &&
    !q.cultivation.work &&
    !s.expedition.duel &&
    !s.shortLoops.work &&
    (places[id].scene === "opening" || s.adventure.step === "done") &&
    places[id].visible(s)
  );
}
export const findingIds = Object.keys(places) as Finding[];
