import type { State } from "../../world";
import { cause } from "../ruan/record";
import {
  judgment,
  remedyMonths,
  cordRate,
  herbCount,
  owes,
  cordCost,
  type HearingMove,
} from "./record";
import { east, payout, months } from "./rules";
import { rulings, finding, destination } from "./story";
export function preview(s: State, k: HearingMove) {
  const j = s.nascentJourney,
    h = j.hearing;
  const { pay, gain } = payout(s, k);
  const yieldLine = "灵草 +" + gain + "。";
  const cord =
    "今后回星墟取侧盘，归索消耗从 32 刻降到 " + cordRate(h) + " 刻。";
  switch (k) {
    case "issueRuling": {
      const d = judgment(s);
      const debt = d === "penitent" || d === "barred";
      return (
        rulings[d] +
        "。" +
        (debt
          ? "偿船债须交灵草 " +
            remedyMonths(d) * 2 +
            " 株，或补索 " +
            remedyMonths(d) +
            " 个月，之后只开外库。"
          : d === "limited"
            ? "将失去内库和分念双引的机会。"
            : "可取星草或副索，有分念本领可试双引。") +
        " 落印后不能再举证或改判。"
      );
    }
    case "sealProof":
      return pay ? "消耗灵草 2 株，拓出旧印。" : "呈交在归舟验出的旧痕。";
    case "offerRemedy":
      return "交付 " + pay + " 株灵草，只开放外库。旧案仍留在宗册。";
    case "workRemedy":
      return (
        "耗时 " + months(s, k) + " 个月，补索后只开放外库。旧案仍留在宗册。"
      );
    case "thawProof":
      return "沿卷边的潮纹倒转铜牌。暖潮从霜下透入，直接开锁，不耗药与年月。";
    case "thawHerb":
      return "消耗灵草 1 株，重新引潮。";
    case "thawTime":
      return "等 1 个月，不耗灵草。";
    case "weaveCord":
      return cord + "星草随潮退去，库门永闭。";
    case "pickHerbs":
      return yieldLine + "放弃副索，库门永闭。";
    case "splitCurrent":
      return yieldLine + cord + "库门永闭。";
    default:
      return "";
  }
}
export function docket(s: State) {
  const { hearing: h, ruan: r } = s.nascentJourney;
  if (!h)
    return "两宗执事对坐，案上压着贺崇的名帖。澄渊宗收了鸣潮密库的渡牌，等这桩旧案有个定论。";
  if (h.decision)
    return (
      (h.served
        ? "渡工验过交付，伤船一项已销。撤印追雷仍记在两宗名册上。"
        : finding(s, h.decision) + " ") +
      (h.prize ? "密库已经封存。" : destination(h))
    );
  if (cause(s) === "betray")
    return r?.end === "admit"
      ? "案头陈着你的亲笔供词。执事圈出了撤印的时辰。"
      : "阮芷带来的焦帆上，旧印压在雷痕底下。卷中没有你的亲笔供词。";
  if (h.su || h.imprint || r?.end === "ally")
    return (
      (h.su
        ? "苏婉宁交来的" +
          (h.su === "record" ? "原簿" : "旧渡证词") +
          "已入卷。"
        : "") +
      (h.imprint
        ? "两枚印痕已核。"
        : r?.end === "ally"
          ? "两人合署的新谱摊在旧痕旁。"
          : "") +
      "执事取出了内库铜牌。"
    );
  return "护潮房只收了一份口供。就此落印只借外库铜牌。案边还留着验印的空位。";
}
export function vaultScene(s: State) {
  const j = s.nascentJourney,
    h = j.hearing!;
  if (owes(h))
    return "两名守库弟子拦在断桥上。「渡牌还扣在古渡。先把伤船的欠账清了。」";
  if (h.prize)
    return (
      (h.prize !== "herbs"
        ? "副索已系上北桥。取侧盘只耗 " + cordCost(j) + " 刻。"
        : "") +
      (h.prize !== "cord" ? "灵草 +" + herbCount(h) + "。" : "") +
      "库门已封。"
    );
  if (h.lock === "frozen")
    return h.su
      ? "霜壳深处泛出一条细线，恰好合上苏婉宁在存证边上描的潮纹。"
      : "逆潮结冰，封住铜锁。化霜后还能重试。";
  if (h.lock === "open")
    return "匣中银丝绕住星草，提起一头，另一头便开始往下沉。";
  return (
    "铜牌背面刻着「迎暖，避寒」。" +
    (east(h)
      ? "东槽石缝里抽出新芽，西槽积着白霜。"
      : "东槽覆着一层薄冰，西槽的苔叶舒展开来。") +
    (h.su
      ? "误引寒潮会封锁，卷边另有一道潮纹。"
      : "误引寒潮须耗一株灵草或等一个月。")
  );
}
