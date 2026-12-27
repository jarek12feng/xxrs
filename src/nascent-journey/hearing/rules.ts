import type { State } from "../../world";
import { artifactReady } from "../../equipment";
import { quoteSettlement, settleResources } from "../../economy";
import { cause } from "../ruan/record";
import {
  pass,
  owes,
  remedyMonths,
  cordRate,
  herbCount,
  judgment,
  type HearingMove,
  type Hearing,
} from "./record";
import {
  archival,
  finding,
  ruanStatement,
  suStatement,
  destination,
} from "./story";
export function months(s: State, k: HearingMove) {
  return k === "workRemedy"
    ? remedyMonths(s.nascentJourney.hearing?.decision)
    : k === "thawTime"
      ? 1
      : 0;
}
export function east(h: Hearing) {
  // The token keeps the tide at the month of judgment, even on a later visit.
  return (pass(h) === "inner") === ((h.decided ?? 0) % 2 === 0);
}
export function canSplit(s: State) {
  return (
    s.spirit.manual === "learned" &&
    (s.sense >= 36 ||
      !!(
        s.treasures.artifacts.includes("spiritPearl") &&
        artifactReady(s, "spiritPearl")
      ))
  );
}
export function mayAttend(s: State) {
  const j = s.nascentJourney;
  return (
    s.status === "alive" &&
    !!j.ruan?.end &&
    cause(s) !== "duel" &&
    !j.travel &&
    !j.ending.snapshot &&
    s.nascentSoul.ability === "done"
  );
}
export function choices(s: State): HearingMove[] {
  const { hearing: h, ruan: r, location } = s.nascentJourney;
  if (!mayAttend(s)) return [];
  if (location === "ferry") {
    if (!h) return ["callRuan"];
    if (h.decision) return owes(h) ? ["offerRemedy", "workRemedy"] : [];
    const list: HearingMove[] = [];
    if (!h.su && s.ties?.loss?.proof) list.push("callSu");
    if (!h.imprint && !h.su && r?.end !== "ally" && cause(s) !== "betray")
      list.push("sealProof");
    return [...list, "issueRuling"];
  }
  if (location !== "furnace" || !h || !pass(h) || h.prize) return [];
  if (h.lock === "frozen")
    return h.su
      ? ["thawProof", "thawHerb", "thawTime"]
      : ["thawHerb", "thawTime"];
  if (h.lock !== "open") return ["drawEast", "drawWest"];
  return pass(h) === "inner"
    ? ["weaveCord", "pickHerbs", "splitCurrent"]
    : ["weaveCord", "pickHerbs"];
}
export function payout(s: State, k: HearingMove) {
  const j = s.nascentJourney,
    h = j.hearing;
  const pay =
    k === "offerRemedy"
      ? remedyMonths(h?.decision) * 2
      : k === "sealProof" && !j.ruan?.trace
        ? 2
        : k === "thawHerb"
          ? 1
          : 0;
  const gain = k === "pickHerbs" || k === "splitCurrent" ? herbCount(h) : 0;
  return { pay, gain };
}
export function hearingError(s: State, k: HearingMove) {
  if (!choices(s).includes(k)) return "眼下不能这样做。";
  if (s.nascentJourney.boat.lifted) return "请先将船首残刃按回鞘中。";
  if (k === "splitCurrent" && !canSplit(s))
    return "须习得分念诀，且神识达 36 或能驭使定神珠。";
  const { pay, gain } = payout(s, k);
  return quoteSettlement(s, { herbs: pay }, { herbs: gain }).error;
}
export function resolveHearing(s: State, k: HearingMove) {
  const j = s.nascentJourney;
  const h: Hearing = (j.hearing ??= { opened: s.month });
  const { pay, gain } = payout(s, k);
  settleResources(s, { herbs: pay }, { herbs: gain });
  switch (k) {
    case "callRuan":
      return "阮芷按住卷角。「" + ruanStatement(s) + "」";
    case "callSu":
      h.su = s.ties!.loss!.proof!;
      return archival(s)
        ? "掌案开封宣读存证。" + suStatement(s)
        : "苏婉宁当堂出证。「" + suStatement(s) + "」";
    case "sealProof":
      h.imprint = j.ruan!.trace ? "trace" : "paste";
      return pay
        ? "两株药草捣成泥，旧印的先后次序拓在了卷上。"
        : "两宗执事认出归舟上验过的旧痕，各押一印。";
    case "issueRuling":
      h.decision = judgment(s);
      h.decided = s.month;
      return finding(s, h.decision) + destination(h);
    case "offerRemedy":
    case "workRemedy":
      h.served = k === "offerRemedy" ? "medicine" : "labor";
      h.repaired = s.month;
      return (
        (pay
          ? "药驳收了灵草 " + pay + " 株。"
          : "渡工将你补好的绳索逐根收下。") +
        "护潮房只销了船债，旧案照存。" +
        destination(h)
      );
    case "drawEast":
    case "drawWest":
      h.lock = (k === "drawEast") === east(h) ? "open" : "frozen";
      return h.lock === "open"
        ? "暖潮顺石罅灌进来。匣里一绺银丝，缠着一丛星草。"
        : "引到了倒涌的寒潮。霜壳封住铜锁，换一槽前须化霜。";
    case "thawProof":
      h.lock = "open";
      return "你照着存证边的潮纹，把铜牌横过来。暖潮从霜下透了进去。";
    case "thawHerb":
    case "thawTime":
      delete h.lock;
      return "薄霜剥落，铜锁上的鱼又游了起来。";
    default:
      h.prize =
        k === "splitCurrent" ? "both" : k === "weaveCord" ? "cord" : "herbs";
      h.taken = s.month;
      return (
        (gain ? "星草入囊，灵草 +" + gain + "。" : "") +
        (h.prize !== "herbs"
          ? "副索系上北桥。今后下回星墟取侧盘，归索只减" + cordRate(h) + "刻。"
          : "银丝随潮退走。") +
        "库门落锁。"
      );
  }
}
