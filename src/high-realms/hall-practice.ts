import { tools } from "../threshold/items";

export const forms = {
  blade: {
    mistake: "弟子一催剑气，两道剑光撞在一处。“剑一分开，怎么就收不住了？”",
    object: "剑光",
    early: "剑光还没分开，弟子只看清了起手。",
    late: "剑锋已经压下，两道光叠成了一道。",
    help: "“我看见分光了，可抬腕时，剑总被您带着走。”",
    alone: "你的剑还在鞘中。对面两道剑光一前一后，擦着彼此的锋尖收拢。",
  },
  spring: {
    mistake: "弟子将灵气一股脑灌进枯枝，嫩芽才冒头就蔫了。“我再添一点？”",
    object: "新芽",
    early: "生机止在叶脉里。弟子摊开手，掌中还是一枚蜷着的芽。",
    late: "叶尖已经封住，添进去的灵气反把枝条压弯了。",
    help: "“叶子开了！可您一收手，它怕是又要枯了。”",
    alone:
      "你的指尖已离开枯枝。弟子缓缓松开五指，嫩叶舒展，叶尖上凝出一滴露水。",
  },
  breath: {
    mistake:
      "弟子照着你的吐纳托起羽毛。才一换气，白羽便跌下来。“这一口气，实在撑不住了。”",
    object: "白羽",
    early: "旧息还托着羽毛。弟子憋得满脸通红，也没等到换气的那一刻。",
    late: "两手已合，白羽落地。弟子只顾看你的手，漏了回息。",
    help: "“您换了气，羽毛却没落。若换我来托呢？”",
    alone:
      "你敛了气息。弟子吐气，白羽将落未落，轻轻一转，随他的下一口气又升了起来。",
  },
} as const;

export type Art = keyof typeof forms;
export const relicArt = {
  tideBlade: "/art/" + tools.tideBlade + ".webp",
  spiritPearl: "/art/" + tools.spiritPearl + ".webp",
  tideSeal: "/art/" + tools.tideSeal + ".webp",
} as const;

export const firstCast = {
  tideBlade:
    "掌门并指一引，潮纹剑分出两道浪纹。你也屈了一下手指。剑只向掌门的手边飞去。",
  spiritPearl:
    "掌门托起定神珠，珠光随吐纳明灭。台下一片寂静，弟子渐渐平了气息。",
  tideSeal:
    "掌门翻腕，镇潮印蓦地悬起。印底涌出一股潮水，随着掌门一指，向阶前退去。",
} as const;
