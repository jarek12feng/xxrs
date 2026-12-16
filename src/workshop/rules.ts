import { materialText, spendMaterials } from "../economy/realm";
import { formatStones, quoteSettlement, settleResources, type ResourceAmounts } from "../economy";
import { advanceMonths } from "../timeline";
import { applyEquipmentChange } from "../equipment";
import type { State } from "../world";
import { planOrder, type WorkshopOrder } from "./recipes";
export type { WorkshopOrder } from "./recipes";
export type WorkshopCommand = {
  id: string;
  type: "workshop";
  order: WorkshopOrder;
};
export function workshopLock(s: State): string {
  return s.qiJourney.cultivation.work || s.wayfaring.trip || s.wayfaring.passage || s.conclave?.duel ||
    s.conclave?.location === "vault" ||
    s.outerSea?.location === "ruins" ||
    s.goldenCore?.duel ||
    s.goldenCore.expedition !== "idle" ||
    s.sectContest.duel ||
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel ||
    s.expedition.duel ||
    s.foundationJourney.duel ||
    s.qiJourney.node
    ? "先处理眼前之事或结束历练，再回炉房准备"
    : "";
}
export function workshopLocationError(s: State): string {
  return s.conclave.location !== "away" || s.outerSea.location !== "home"
    ? "此处可调整出战器物；炼器、精炼、刻纹、委托与拍卖需回坊市"
    : "";
}
function orderRestriction(s: State, order: WorkshopOrder) {
  return workshopLock(s) ||
    (s.treasures.auction?.entered && !s.treasures.auction.closed ? "拍卖尚未结束，请先完成竞价或离场" : "") ||
    (s.lizhao.location !== "away" ? "请离开离照，再到坊市炼制或委托" : "") ||
    (("relic" in order || order.product === "sword" || order.product === "vial") ? workshopLocationError(s) : "");
}

function workshopReward(order: WorkshopOrder, quantity: number): ResourceAmounts {
  if ("relic" in order) return {};
  switch (order.product) {
    case "foundation": return { pills: 1 };
    case "healing": case "clarity": case "spirit": case "ward": case "iron":
      return { [order.product]: quantity };
    default: return {};
  }
}
export function workshopQuote(s: State, o: WorkshopOrder) {
  const { name, effect, saving, stones, herbs, iron, months, study, reason, prerequisite, quantity, materialTier, materialCount } =
    planOrder(s, o);
  const cost = [
    materialTier && materialCount ? materialText(materialTier, materialCount) : "",
    herbs ? `灵草 ${herbs}` : "",
    stones ? `灵石 ${formatStones(stones)}` : "",
    iron ? `玄铁料 ${iron}` : "",
  ]
    .filter(Boolean)
    .join("、");
  const restriction = orderRestriction(s, o);
  const error =
    restriction ||
    reason ||
    (s.study < study
      ? `需要心得 ${study}；可在洞府研读，或选择委托加工`
      : "") ||
    (s.stones < stones || s.herbs < herbs || s.workshop.iron < iron
      ? `需要${cost}；灵草和玄铁料可在坊市购入`
      : "") ||
    quoteSettlement(s, { stones, herbs, iron }, workshopReward(o, quantity)).error;
  const hint = "product" in o && o.product === "clarity" && s.sense >= 12 && s.sense < 24
    ? "每颗最多增加神识 2；凝神每月增加 1 且不耗材料。接近本境或药力上限时，实际药效会减少。"
    : "";
  return { name, saving, effect: [effect, hint].filter(Boolean).join(" "), stones, herbs, iron, months, study, cost, error, blocker: restriction || prerequisite, quantity, materialTier, materialCount };
}
export function runWorkshop(
  input: State,
  order: WorkshopOrder,
  id: string,
  tick: (s: State) => State,
): State {
  const quote = workshopQuote(input, order);
  if (!id || input.seen.includes(id) || quote.error) return input;
  let s = structuredClone(input);
  // Interruptions advance only time. No debit or product until the whole undertaking completes.
  const elapsed = advanceMonths(s, quote.months, { tick, interrupt: s => (s.status !== "alive" || s.pending) ? "interrupted" : "" });
  s = elapsed.state;
  if (elapsed.stopped) {
      s.log.unshift({
        month: s.month,
        kind: "warning",
        text: `${quote.name}尚未开炉：${s.status === "alive" ? "先处理来信或约定" : "寿元已尽"}。未扣材料、未领取成品。`,
      });
      s.seen = [...input.seen, id].slice(-512);
      s.log = s.log.slice(0, 180);
      return s;

  }
  const selfFoundation="product" in order && order.product==="foundation" && order.method==="craft";
  const reward = selfFoundation?{}:workshopReward(order, quote.quantity);
  if (settleResources(s, { stones: quote.stones, herbs: quote.herbs, iron: quote.iron }, reward).error) return input;
  if (quote.materialTier) spendMaterials(s, quote.materialTier, quote.materialCount);
  if ("relic" in order) {
    if (applyEquipmentChange(s, {
      kind: "temper",
      id: order.relic,
      temper: order.temper,
    }).error) return input;
  } else
    switch (order.product) {
      case "sword":
      case "vial":
        if (applyEquipmentChange(s, {
          kind: s.journey.relics[order.product] ? "refine" : "acquire",
          id: order.product,
        }).error) return input;
        break;
      case "foundation":
        s.qiJourney.cultivation.roots--;
        if (selfFoundation){s.qiJourney.cultivation.work={kind:"alchemy",vigor:12,progress:0,pressure:1,prepared:false,turn:0};s.qiJourney.cultivation.last="六月温养丹液，玉髓芝与辅药已入炉。芝片沉在炉底，表皮才刚刚透亮。材料已经消耗；火候失控会毁丹。";}
        break;
    }
  const purchase = order.method === "buy" && quote.quantity > 1;
  s.log.unshift({
    month: s.month,
    kind: "major",
    text: selfFoundation ? s.qiJourney.cultivation.last
      : purchase ? `购入${quote.name} ${quote.quantity} 份，共付${quote.cost}。不耗月份。`
      : `${quote.name}${order.method === "buy" ? "已购入" : "炼制完成"}：${quote.cost}，耗时 ${quote.months} 月。${quote.effect}`,
  });
  s.log = s.log.slice(0, 180);
  s.seen = [...input.seen, id].slice(-512);
  return s;
}
