import type { State } from "../world";
import { auctions, titles, get, type Peer } from "../economy/peers/house";
export function identity(s: State, k: Peer) {
  const v = s.high,
    has = (m: string) => v?.marks.includes(m);
  if (k === "su") {
    if (s.foundationJourney.bond === "covenant") return "道侣";
    if (has("separateSu") || s.ties?.choice === "release") return "已解旧约";
    if (s.social.bonded)
      return has("separateShores") ? "相许 · 各渡一岸" : "相许";
    if (has("suHe")) return "已与贺崇结契";
    if (s.social.answers.pledge === "later" && !v && s.realm === 1)
      return "尚欠一答";
    return "同道";
  }
  if (k === "qin")
    return v?.bond === "qin"
      ? "道侣"
      : has("qinFriend")
        ? "刀友"
        : has("keyWait") &&
            !has("thunder") &&
            !has("scarLight") &&
            v &&
            v.power <= 1200 &&
            (v.thunderBy === undefined || s.month <= v.thunderBy)
          ? "炉钥在手"
          : "北岭故人";
  if (k === "student") return "弟子";
  if (k === "he")
    return has("hePeace") ? "旧敌言和" : has("heHelp") ? "剑友" : "争道之人";
  return "";
}

// Only invoke a specific rivalry if this person actually lost the lot to us.
export function disputedPrize(s: State, k: Peer) {
  const h = get(s, k);
  if (!h || h.relation >= 0) return "";
  const deals = s.estate!.peers!.deals;
  const key = [...auctions].reverse().find((key) => {
    const d = deals[key];
    return d?.rival === k && d.way === "won";
  });
  return key ? titles[key] : "";
}
export function declineAid(s: State, k: Peer) {
  const item = disputedPrize(s, k);
  if (!item) return "";
  switch (k) {
    case "qin":
      return s.high?.bond === "qin"
        ? "照晚把炉钥推给你，却按住了阵石。“夫君，炉火分你一半。" +
            item +
            "那一场，我还得赢回来。”"
        : "照晚掂了掂阵石。“" + item + "输给你了。这一枚，留着磨刀。”";
    case "su":
      return (
        "婉宁把阵石放回照水盘。“" +
        item +
        "归你了。我还得给下一趟探潮留点家底。”"
      );
    case "he":
      return "贺崇挑起剑尖。“赢了我的" + item + "，还想让我替你压阵？台上见。”";
    default:
      return "";
  }
}
