import type { Move } from "./types";

// 阵名仍是战中档和阵法演出的标识。守灵只把这一合已经判定的来招显出来。
type Sign = readonly [name: string, action: string];
export type Guardian = {
  name: string;
  art: string;
  arrival: string;
  signs: Record<Move, Sign>;
};
function guardian(
  name: string,
  art: string,
  arrival: string,
  guard: Sign,
  strike: Sign,
  discern: Sign,
): Guardian {
  return { name, art, arrival, signs: { guard, strike, discern } };
}

const dragon = guardian(
  "内府守枢鳞蛟",
  "puppets/pearl-dragon",
  "金鳍贴水展开，蛟身一曲，将腹下的明珠护住。",
  ["翻海", "蛟尾兜起整面水墙"],
  ["露枢", "金鳍翻开，珠下鳞隙一闪"],
  ["分潮", "一珠映出两道蛟影"],
);
const sword = guardian(
  "守匣剑魄",
  "bestiary/blade",
  "剑匣一震，空盔里燃起青焰。三柄剑浮在甲后。",
  ["三剑压顶", "三道剑尖一齐下沉"],
  ["还匣", "剑锋已回，肩甲尚未合拢"],
  ["借焰分锋", "盔中青焰跃入三道剑影"],
);
const guards: Record<string, Guardian> = {
  劫海雷蛟: guardian(
    "劫海雷蛟", "realm-actions/wyrm",
    "雷蛟绕脊而起，十九道雷网一齐绷紧。",
    ["雷爪", "前爪扣住雷网，霹雳直落"],
    ["脱鳞", "蛟身舒展，颈下雷光断了一线"],
    ["电走", "两道紫电交错，只有一道映出蛟角"],
  ),
  玄鳞螈: guardian(
    "玄鳞螈", "foundation-growth/darkscale-salamander-field",
    "药根下泥浆翻起，黑鳞一片片立起。螈尾横在了退路上。",
    ["扫泽", "尾鳍劈水，泥浪直冲胸口"],
    ["换气", "螈首仰起，颔下露出一线软鳞"],
    ["潜踪", "两股泥水翻涌，只有一道压弯药叶"],
  ),
  霜角鹿: guardian(
    "霜角鹿", "foundation-growth/frost-antler-deer-field",
    "一双鹿角从雪雾里探出来。蹄下的冰纹一直裂到你脚边。",
    ["踏冰", "前蹄腾空，双角压向肩头"],
    ["落角", "角尖嵌进冻土，侧颈露了出来"],
    ["分霜", "雪中三重鹿影，只有一行蹄印"],
  ),
  衔月灵虺: guardian(
    "衔月灵虺", "moon-pool/serpent",
    "水中月影缺了一角。灵虺昂首，长尾掠过水面。",
    ["卷潭", "长尾收紧，水浪兜头落下"],
    ["吐月", "虺首后仰，咽下白鳞一闪"],
    ["逐影", "两道蛇影分水，一边有鳞片刮石"],
  ),
  残损护山阵: guardian(
    "蚀阵木魈",
    "bestiary/root",
    "枯根从阵缝里拔起，木魈双镰一错，削去半面门旗。",
    ["合镰", "两柄木镰拢向腰间"],
    ["拔根", "树根拔起，胸前木心外露"],
    ["移枝", "枯枝间晃出几张木面"],
  ),
  落剑残意: sword,
  遗府镇门阵: sword,
  沉井水镜: guardian(
    "人面渊魈",
    "bestiary/echo",
    "井底传来一声老人的叹息。水镜里探出两只蹼爪，胸前三印逐一亮起。",
    ["覆井", "蹼爪高举，井水当头压下"],
    ["摆尾", "长尾甩过，胸前三印尽露"],
    ["百声啼", "啼声从几重水镜里传来"],
  ),
  试法阵: guardian(
    "守简使",
    "bestiary/scroll",
    "羊首守简使抖开背后竹简。一笔落下，三枚阵眼各添了一道墨痕。",
    ["封简", "简牍合围，笔锋直压眉心"],
    ["收笔", "笔尖离简，墨线断了一寸"],
    ["分书", "笔影分落三处，墨色各异"],
  ),
  踏罡彪: guardian(
    "踏罡彪",
    "bestiary/wind",
    "猛虎扭过一张人脸。前爪一按，几条长尾迎风绷直。",
    ["踏罡", "虎爪扣岩，罡风迎面压来"],
    ["回身", "虎尾掠过，颈下露隙"],
    ["乱风", "几条虎尾卷出重重爪影"],
  ),
  执锚鼍将: guardian(
    "执锚鼍将",
    "bestiary/sluice",
    "鼍将把铁链往腕上一缠，锚尖从闸底划出一串火星。",
    ["坠锚", "铁锚过顶，锚尖朝下"],
    ["收链", "锚链拖地，肘下露隙"],
    ["潜钩", "链响在左，水下锚影却有两道"],
  ),
  吞毒炉蟾: guardian(
    "吞毒炉蟾",
    "bestiary/furnace",
    "炉蟾喉下铜轮一转，炉盖跳起，黑气从嘴角漏了出来。",
    ["鼓炉", "炉腹鼓起，黑沫涌到唇边"],
    ["换气", "喉轮转动，颌下露出空隙"],
    ["吐蜃", "毒雾里金睛忽远忽近"],
  ),
  木鹿禁: guardian(
    "护根木鹿",
    "puppets/orchid-stag",
    "两枝花角顶开药叶。木鹿落蹄之处，母根跟着收紧。",
    ["顶枝", "花角低垂，木蹄踏碎药床边的青石"],
    ["换蹄", "前蹄悬空，根须松开一线"],
    ["错根", "两床蹄印交叠，花影倒转"],
  ),
  窃阵傀儡: guardian(
    "窃阵云鹤",
    "puppets/star-crane",
    "白翅一展，长枪挑起七条灯丝。",
    ["穿灯", "鹤翼一振，枪尖直贯胸前"],
    ["敛翅", "枪势走尽，翼下灯丝尽露"],
    ["七线牵影", "七道枪影沿灯丝游走"],
  ),
  镇潮铜蟹: guardian(
    "镇潮铜蟹",
    "puppets/tide-crab",
    "两只铜螯擦出火星，圆盾后亮起一枚金枢。",
    ["横断", "双螯贴地夹来"],
    ["卸甲", "圆盾偏转，金枢外露"],
    ["照潮", "盾面映出倒转的螯影"],
  ),
  内府守枢鳞蛟: dragon,
  寒潭鳞蛟: { ...dragon, name: "寒潭鳞蛟" },
  泉底寒蛟: { ...dragon, name: "泉底寒蛟" },
  吞星鳞蛟: { ...dragon, name: "吞星鳞蛟" },
  七火阵: guardian(
    "抱珠蜃母",
    "bestiary/pearl",
    "蚌壳开处，蜃母将定神珠揽入怀中。腕足一绞，火索骤紧。",
    ["合蚌", "蚌壳挟浪压下"],
    ["护珠", "腕足回卷，火索露出绳结"],
    ["蜃楼", "珠光照出数重船影"],
  ),
  照神阵: guardian(
    "鸦面铁判",
    "bestiary/hand",
    "镜里探出一只铁手。鸦面铁判屈指一勾，水底的线便绷直了。",
    ["落掌", "五指张开，铁掌压向水面"],
    ["抽丝", "铁指回勾，腕节露出细缝"],
    ["牵魂", "鸦羽落水，掌影一分为二"],
  ),
  沉钟阵: guardian(
    "三应铜钟",
    "bestiary/bell",
    "大钟两侧，小钟无风自摆。三条红穗同时向你飘来。",
    ["合鸣", "三钟齐震，声浪压向丹田"],
    ["止音", "钟舌回摆，声浪断了一拍"],
    ["叠响", "两侧小钟未动，回声却已交错"],
  ),
  回星阵: guardian(
    "守盘云鹤",
    "puppets/star-crane",
    "主盘上白羽纷飞。云鹤用枪尾扣住铁环，星盘随之倒转。",
    ["贯星", "鹤枪引着星盘直坠"],
    ["折翼", "枪尾脱环，主盘露出半边"],
    ["错轨", "两道枪影各挑一轮星轨"],
  ),
};
export function inOreMine(source?: string) {
  return source === "temperSword" || source === "temperVial";
}
const mineGuardian = guardian(
  "玄鳞螈", "foundation-growth/darkscale-salamander-field",
  "你沿旧矿道摸到水边。矿砂簌簌滑下，玄鳞螈从暗河中探头，长尾圈住了器髓。",
  ["扫泽", "尾鳍劈水，泥浪直冲胸口"],
  ["换气", "螈首仰起，颔下露出一线软鳞"],
  ["潜踪", "水中两道黑影，只有一道推开了碎石"],
);
export function guardianFor(name: string, source?: string): Guardian | undefined {
  if (name === "玄鳞螈" && inOreMine(source)) return mineGuardian;
  if (name === "双岸雷潮" && source === "spine") return guards.劫海雷蛟;
  return Object.hasOwn(guards, name) ? guards[name] : undefined;
}
