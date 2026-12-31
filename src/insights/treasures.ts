import { missed } from "./trail";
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
  bell: "淬脉后、凝元前去坊市铸钟。泉底、外渠任一纹抵至十六石，两纹八石。缺石可做工。",
  mirror: "地炉尚温时赴晴川竞价，迟了照隙镜就会易主。",
  tideBlade: "离照先入器室取剑胚。莲池也在等这一炉火。",
  tideSeal: "退潮夺印。沉井与外府两道水阵都解过，可借潮温印，省一千二百石。",
  spiritPearl: "破火索得珠。沉月破闸又胜灵虺，可借月温珠，省六月。",
  jade: "砚池取拓并御镇潮印，以潮代墨，唤灵少用四成器髓。",
  sky: "带山河砚入梭门。有回星主盘，再取梭门拓片或御潮纹剑，可少用四成器髓。",
};
// A recipe can outlive its ingredients. Never direct the player to a
// missed auction, a sealed furnace, or a rubbing already taken by a rival.
const source: Partial<Record<Vessel, string>> = {
  ringing: "echoBell",
  frostGlass: "echoMirror",
  spiritLamp: "echoLamp",
  tideBlade: "blade",
  mirror: "mirror",
};
export function vesselTrail(s: State, id: Vessel) {
  const k = source[id];
  const closed = k && missed(s, k);
  if (closed) return closed;
  if (id === "tideBlade" && s.itemGrowth.golden.blade === "embryo")
    return "剑胚在囊，备二十四中品温剑六月。";
  if (id === "jade" || id === "sky") {
    const jade = id === "jade";
    if (!jade && !learned(s, "jade"))
      return "先入山河砚池，胜过砚灵。元婴中期御山河砚，方可进天外梭门。";
    const offer = offering(s, id);
    const place = jade ? "山河砚池" : "天外梭门";
    const cost = offer.note
      ? "「" + offer.note + "」。"
      : jade
        ? missed(s, "inkstone")
          ? ""
          : "取砚池拓片并御镇潮印，少耗四成器髓。"
        : missed(s, "plate")
          ? ""
          : missed(s, "shuttle")
            ? "带回星主盘，御潮纹剑可省四成器髓。"
            : pursuit.sky;
    return place + " · 唤醒器灵后仍须斗法。" + cost;
  }
  if (
    (id === "cord" || id === "bell") &&
    (s.realm > 0 || s.qiJourney.gates >= 2)
  )
    return "听松旧市已过，另择一式。";
  if ((id === "sword" || id === "vial") && s.realm >= 2)
    return "地火已熄，当年未铸此器。";
  if (id === "tideSeal" && s.outerSea.seal)
    return "镇潮印到手，须温养认主。" + offering(s, id).note + "。";
  if (id === "spiritPearl" && s.conclave.depth >= 1)
    return "定神珠到手，须温养认主。" + offering(s, id).note + "。";
  return pursuit[id];
}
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
