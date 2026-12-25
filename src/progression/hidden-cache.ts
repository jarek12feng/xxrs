import type { State } from "../world";
import {
  formatResourceAmount,
  quoteSettlement,
  type ResourceAmounts,
} from "../economy";
import { monthlyWorkIncome } from "../preparation-rates";
import { sites, type Key } from "./hidden-site-content";

type Trail = {
  from: Key[];
  hint: string;
  clue: string;
  answer: number;
  result: string;
  wages: number;
};
const trails: Record<Key, Trail> = {
  dew: {
    from: [],
    hint: "泉心映出一口深井。筑基探过沉井，趁修为未到二百，循井底水声找倒悬的山。",
    clue: "三滴悬露合成一线。石上有个药字，最后一笔藏在白须下。",
    answer: 0,
    result: "你用泉心点开根下的药匣。封蜡一裂，草香扑面。",
    wages: 4,
  },
  vein: {
    from: ["dew"],
    hint: "山根里落下一点灯花。筑基修为二百到三百九十九时，回洞府寻灯下那人。",
    clue: "逆泉越流越急，山影却定住了。山腹有扇小门，只在倒影里开。",
    answer: 1,
    result: "你将灵髓送入山影。石门内，一座废弃的灵矿重见天日。",
    wages: 7,
  },
  chamber: {
    from: ["vein", "dew"],
    hint: "古修掸落一袖炉灰。筑基修为四百后，回洞府循灰中赤光访无火丹院。",
    clue: "道人起身，蒲团下只剩浮灰。一点灯花落向门后，照出半个锁孔。",
    answer: 2,
    result: "太虚篆贴上门锁，古修留下的一匣束脩落在你手里。",
    wages: 9,
  },
  furnace: {
    from: ["chamber"],
    hint: "丹纹里倒映出三重宫门。初入外海，丹元未满三百时，留心海底吐砂处。",
    clue: "地火眼已闭，唯有炉中丹砂逆着火星转动。其下有空响。",
    answer: 0,
    result: "离火丹纹烙入炉心。结死的丹砂散开，露出前人封存的炉资。",
    wages: 11,
  },
  tide: {
    from: ["furnace", "chamber"],
    hint: "逆鳞边缘嵌着一粒黑砂。丹元三百后、未破金丹后期前，循砂寻海底真火。",
    clue: "真龙潜回砂下，假月却映出殿内千盏灯，灯下卧着一头石兽。",
    answer: 1,
    result: "你以逆鳞掀开月影。石兽张口，吐出沉宫的供奉。",
    wages: 7,
  },
  eye: {
    from: ["tide"],
    hint: "火心有个小人，闭着眼睛。丹元六百至八百九十九时，再入海去寻那面照壁。",
    clue: "寒焰在礁底兜了三圈，每过一圈，焦痕里便多一道金线。",
    answer: 1,
    result: "你引火种入礁。黑壳烧透，露出一只镇海金匣。",
    wages: 9,
  },
  shadow: {
    from: ["eye"],
    hint: "玉里一双眼望着海上蝉翼。丹元九百后，可在洞府循蝉声寻空壳遗府。",
    clue: "小人睁开眼睛。眉心一线光透过丹影，正落在没有倒影的镜背。",
    answer: 2,
    result: "照婴玉嵌入镜背，壁中藏着的另一座丹室向你敞开。",
    wages: 11,
  },
  husk: {
    from: ["shadow"],
    hint: "婴影穿过蝉蜕，一闪便到云外。结婴后每趟神游可省一月。",
    clue: "蝉翼只剩一层薄膜。神念追到天光尽处，听见壳内还有一颗心在跳。",
    answer: 0,
    result: "你把化婴真意送回金壳。壳中飞出一缕清气，留下一只乾坤囊。",
    wages: 13,
  },
};

function leadFrom(s: State, key: Key) {
  return trails[key].from.find(
    (k) => s.discoveries?.[k] === "keep" || s.discoveries?.[k] === "attuned",
  );
}
export function hasSource(s: State, key: Key) {
  return key === "dew" || !!leadFrom(s, key);
}

export function cacheTrail(s: State, key: Key) {
  const t = trails[key];
  const source = leadFrom(s, key);
  const stones = monthlyWorkIncome(s) * t.wages;
  const bonus: ResourceAmounts =
    s.realm === 0 ? { herbs: 4 } : s.realm === 2 ? { spirit: 1 } : {};
  const reward = { stones, ...bonus };
  const text =
    formatResourceAmount("stones", stones) +
    (s.realm === 0 ? "、灵草 4" : s.realm === 2 ? "、养神丹 1" : "");
  return {
    ...t,
    reward,
    text,
    lead: source
      ? sites[source].gift + "微微发热。"
      : key === "dew"
        ? ""
        : "需留下" + t.from.map((k) => sites[k].gift).join("或") + "引路。",
    ready: key === "dew" || !!source,
    error: quoteSettlement(s, {}, reward).error,
  };
}
