import type { Move } from "../combat";
import type { Trial } from "./trials";

// These are impressions in a practice array. Seeing one never sets a meeting or a victory flag.
type Scene = {
  title: string;
  name: string;
  image: string;
  ground: string;
  tells: Record<Move, string>;
  win: string;
};
const foundation = {
  cut: {
    title: "筑基 · 七步移宫",
    name: "邱星罗",
    image: "characters/qiuxingluo.webp",
    ground: "foundation-journey/vow-terrace",
    tells: {
      discern: "阵盘转过半圈，石阶上多了七道脚印，只有一道还在渗水。",
      strike: "邱星罗抬手挪动阵石，执盘的手腕露了出来。",
      guard: "七块阵石合而为一，压得脚下石阶寸寸开裂。",
    },
    win: "最后一块阵石落在圈外。邱星罗的身影随阵纹散去。",
  },
  reflect: {
    title: "筑基 · 药泽听鳞",
    name: "玄鳞螈",
    image: "foundation-growth/darkscale-salamander-field.webp",
    ground: "foundation-growth/estate-marsh",
    tells: {
      guard: "玄鳞螈一头扎进泥里，长尾已把半面水泽掀了起来。",
      discern: "两道水线分头游走，只有一道压倒了沿途的芦苇。",
      strike: "长尾扫过，玄鳞螈翻身不及，腹下白皮露出水面。",
    },
    win: "泽面重归平静，一片玄鳞在掌心化成了水。",
  },
};
const golden = {
  cut: {
    title: "金丹 · 还潮掌",
    name: "顾沧遥",
    image: "conclave/gu-cangyao-v1.webp",
    ground: "conclave/court-empty-v1",
    tells: {
      discern: "顾沧遥双掌一错，三重潮印之间，最里一层正逆流而上。",
      strike: "他翻腕重结潮印，肘下那线空隙还未合拢。",
      guard: "潮印齐碎，顾沧遥一掌推起整面水墙。",
    },
    win: "顾沧遥掌心的潮印散尽，台边只剩一圈水痕。",
  },
  ward: {
    title: "金丹 · 归潮深殿",
    name: "照神阵枢",
    image: "conclave/spirit-array-stone-v1.webp",
    ground: "secret-realms/mirror",
    tells: {
      discern: "石枢上三圈潮纹齐亮，水底却只映出中间一圈。",
      guard: "两侧石闸齐开，积在殿顶的重水轰然压下。",
      strike: "重水退入石槽，阵枢正中的铜眼转到了面前。",
    },
    win: "铜眼停转，归潮殿的石闸缓缓升起。",
  },
  reflect: {
    title: "金丹 · 倒月潭",
    name: "衔月灵虺",
    image: "moon-pool/serpent.webp",
    ground: "moon-pool/terrace",
    tells: {
      guard: "灵虺尾尖一挑，半轮水月迎面砸来。",
      discern: "潭面映出两轮明月，只有一轮被鳞片划开。",
      strike: "灵虺昂首衔月，颔下的逆鳞翘起一角。",
    },
    win: "银鳞散作碎光，潭中又只剩一轮明月。",
  },
};
const nascent = {
  cut: {
    title: "元婴 · 霜天剑域",
    name: "纪闻霜",
    image: "conclave/ji-wenshuang-v1.webp",
    ground: "nascent-journey/ridge-bank",
    tells: {
      discern: "霜气凝出百道剑影，只有左侧那一道截断了飘落的雪。",
      strike: "纪闻霜并指召剑，护身霜幕随剑势裂开一线。",
      guard: "满天剑影压作一线，崖石还未碰到剑锋便碎成了粉。",
    },
    win: "霜幕从剑尖裂至云端。纪闻霜收剑，漫天剑影一齐消融。",
  },
  ward: {
    title: "元婴 · 天门镇界",
    name: "山河印影",
    image: "treasures/seal.webp",
    ground: "nascent-journey/half-gate",
    tells: {
      discern: "三道界印悬在天门前，门上的灰只被其中一道震落。",
      guard: "界印合拢，整座山的重量压到了护体灵光上。",
      strike: "山影升起，印底的篆文还差最后一笔。",
    },
    win: "界印悬停在掌上，山河倒影从指缝间流回天门。",
  },
  reflect: {
    title: "元婴 · 劫云罅隙",
    name: "霜角雷灵",
    image: "foundation-growth/frost-antler-deer-field.webp",
    ground: "nascent-tribulation/tribulation-platform-v1",
    tells: {
      guard: "双角引下劫雷，冰层连着雷光向你压来。",
      discern: "四方鹿影一齐踏空，只有一对角尖牵着云中的雷丝。",
      strike: "双角间的雷光刚散，颈下的冰甲尚未合拢。",
    },
    win: "角上的雷丝逐一熄灭，鹿影踏霜没入劫云。",
  },
};
export function trialScene(realm: number, trial: Trial): Scene | undefined {
  if (realm === 3) return nascent[trial];
  if (realm === 2) return golden[trial];
  if (realm === 1 && trial !== "ward") return foundation[trial];
}
