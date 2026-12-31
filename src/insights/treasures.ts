import type { State } from "../world";
import { combatTools } from "../equipment/effects";
import { learned, type Vessel } from "./lessons";

export const pursuit: Record<Vessel, string> = {
  sword: "淬脉后争炉位，订听松灵剑。筑基后可借地火重铸。",
  vial: "淬脉后争炉位，订归元灵瓶。筑基后可借地火重铸。",
  ringing: "取得听雪炉火，备240石，行装重炼后结契。",
  frostGlass: "沉月台取宝，备320石，行装重炼后结契。",
  spiritLamp: "替劫灯留纹，备2400石，行装重炼后结契。",
  case: "金丹后两胜，备1800石，在传承中铸匣结契。",
  drum: "金丹后两胜，备2000石，在传承中铸鼓结契。",
  banner: "金丹后两胜，备2400石，在传承中铸幡结契。",
  cord: "车行争得缚风索，请裴铸修扣，再入坊市御索。",
  bell: "淬脉后、凝元前，带泉底阵纹或外渠水纹去坊市铸钟。",
  mirror: "地炉尚温时赴晴川竞价，迟了照隙镜就会易主。",
  tideBlade: "离照先入器室取剑胚。莲池也在等这一炉火。",
  tideSeal: "退潮夺印。沉井与外府两道水阵都解过，可借潮温印，省一千二百石。",
  spiritPearl: "破火索得珠。沉月破闸又胜灵虺，可借月温珠，省六月。",
  jade: "砚池取拓并御镇潮印，以潮代墨，唤灵少用四成器髓。",
  sky: "带山河砚入梭门。有回星主盘，再取梭门拓片或御潮纹剑，可少用四成器髓。",
};
export function offering(
  s: State,
  id: "tideSeal" | "spiritPearl" | "jade" | "sky",
) {
  if (id === "tideSeal") {
    const saved = learned(s, "well") && learned(s, "shell");
    return {
      price: saved ? 1200 : 2400,
      months: 6,
      note: saved ? "井镜合潮 · 省1200石" : "温养镇潮印",
    };
  }
  if (id === "spiritPearl") {
    const saved = learned(s, "moon") && learned(s, "heart");
    return {
      price: 2400,
      months: saved ? 18 : 24,
      note: saved ? "沉月入珠 · 省六月" : "温珠",
    };
  }
  const jade = id === "jade";
  const saved = jade
    ? learned(s, "inkstone") && combatTools(s).includes("tideSeal")
    : learned(s, "plate") &&
      (learned(s, "shuttle") || combatTools(s).includes("tideBlade"));
  const price = s.realm === 3 ? 32000 : 2400;
  return {
    price: saved ? (price * 3) / 5 : price,
    months: 2,
    note: saved ? (jade ? "借潮代墨" : "借星穿隙") + " · 省四成器髓" : "",
  };
}
