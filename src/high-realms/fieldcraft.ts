import { learned } from "../insights/lessons";
import { prior } from "../relationships/visits/record";
import { orchardHint } from "./orchard";
import type { State } from "../world";

// A discovery carries only the particular trick that was actually learnt.
export function borrowedWay(s: State, k: string) {
  const f = s.second?.flags;
  if (!f) return "";
  if (k === "twinRiver" && learned(s, "undercurrent"))
    return "第三道回水拍在船底，两张面孔浮起来了。";
  if (k === "palace" && learned(s, "inkstone"))
    return "砚底的焦痕映入冰瓶，霜花循墨线散开。";
  if (k === "starRuins" && learned(s, "starSea"))
    return "你照倒星谱错开一刻，两只铁环应声咬合。";
  if (k === "heavenScale" && learned(s, "hangingStone"))
    return "你以鞘作笔，补完苔篆。悬阶落回脚下。";
  switch (k) {
    case "shuttle":
      return learned(s,"inkstone") ? "砚池第四角压住第一道剑痕，三剑错开。" : "";
    case "starSea":
      return learned(s,"shadowPeak") ? "你走在倒影峰的背风线上，星贝背面的水影散了。" : "";
    case "hangingStone":
      return learned(s,"stele") ? "无字碑林那颗暗星正落在苔篆末笔。" : "";
    case "skyWall":
      return learned(s,"starRuins") ? "错开两道星纹，断层也露出一道窄缝。" : "";
    case "thunderWell":
      return learned(s,"skyWall") ? "你将峰罅剑痕压在水印上，雷液沿着剑痕流走。" : "";
    case "headwater":
      return learned(s,"pear") ? "你照旧园分水的走向拨开花根，三瓶同时倾斜。" : "";
    case "lastStep":
      return learned(s,"headwater") ? "三瓶水落下的轻重，恰是阶上足印的深浅。" : "";
    case "heavenScale":
      return f.furnace ? "秦照晚的炉牌贴上断索，剑痕一寸寸亮起来。" : "";
    case "palace":
      return f.keptRoot
        ? "严策当年留下的分根印，正好合上莲根。"
        : f.root
          ? "晴川参根贴上瓶底，三股根须各循旧脉。"
          : "";
    case "starRuins":
      return f.passWitness
        ? "闻岑那枚定潮桩还在。两道星纹都绕着桩脚转。"
        : f.array
          ? "云外阵心一转，内环落后半刻。"
          : "";
    case "twinRiver":
      return s.qiJourney.volume?.shallows?.pool?.result === "won"
        ? "水下六道闸影倒转，和沉月台那晚一样。"
        : "";
    case "undercurrent": {
      const flag = prior(s, "banner");
      if (flag)
        return flag.pick
          ? "舟索的活扣勾住潮头，整面水壁翻了过来。"
          : "你叩响末舟的铃，回声刚好填上水壁缺的那一拍。";
      return s.high?.marks.some((k) => k === "lesson-ruler" || k === "fordRule")
        ? "你把古渡的第三道尺痕按在水壁上，十二道旧刻同时亮了。"
        : "";
    }
    case "inkstone": {
      const seed = prior(s, "seed");
      if (seed)
        return seed.pick
          ? "药签上两笔聚露成珠，沿着石壁滚出一行残字。"
          : "你沿林穗描过的根纹催出白根，石缝里的拓纸松了。";
      return s.qiJourney.volume?.shallows?.well?.result === "won"
        ? "沉井三镜相叠时，水里也是这座倒峰。"
        : "";
    }
    default:
      return "";
  }
}
export function connections(s: State, k: string) {
  const has = (key: string) => s.high!.marks.includes(key);
  switch (k) {
    case "twinRiver":
      return "归灯诀能在雷下转守。分油可得纪闻霜掩护，独取要防她日后回针。";
    case "heavenScale":
      return "归窍剑图能辨后出剑。阙行舟肯护背，却要半卷。独取当心界桩封剑。";
    case "skyWall":
      return has("twinPlate")
        ? "双盘能错开两身，免争界骨。"
        : "回星墟两枚星盘若能一起带走，或可错开两身。";
    case "starSea":
      return has("lesson-snow")
        ? "已识倒影峰背风线，可避开水中人。"
        : "水中人追着影子走。倒影峰上有人走过无影的路。";
    case "headwater":
      return "若把源水送回人界，它会在护婴时续脉。";
    case "starRuins":
      return "侧盘可借道天炉冰窑，亦可在断层错开两身。";
    case "snow":
      return "背风线能通碑阴，也能避开悬海里的倒影。";
    case "thunderWell":
      return has("sky-skyWall")
        ? "界骨已在手。得雷脊后强攻天门，三关各能落雷一次。"
        : "天外断层的界骨能承震。与雷脊合用，强攻天门可借雷破敌。";
    case "pear":
      return has("lesson-pear")
        ? orchardHint(s)
        : s.high!.power >= 2399
          ? "长关已尽。若在悬海、断层或天河印证异象，仍能留花护婴。"
          : "早梨只借一春。若在悬海、断层或天河印证异象，带一枝回来。";
    default:
      return "";
  }
}
