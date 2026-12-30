import { orchardHint } from "./orchard";
import type { State } from "../world";

// A discovery carries only the particular trick that was actually learnt.
export function borrowedWay(s: State, k: string) {
  const f = s.second?.flags;
  if (!f) return "";
  switch (k) {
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
    case "inkstone":
      return s.qiJourney.volume?.shallows?.well?.result === "won"
        ? "沉井三镜相叠时，水里也是这座倒峰。"
        : "";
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
      return "若再得界骨，强攻天门后可借雷反击。";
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
