import type { State } from "../world";
import { activityInterruption } from "../scene-activity";
import { formatStones, quoteSettlement, settleResources, type ResourceAmounts } from "../economy";
import { revisitView, type RevisitSite } from "./projection";
import { tideBoats } from "./tide-boats";
export type RevisitAction = { site: RevisitSite; offer: "herbs" | "spirit" | "netHerbs" | "netIron" };
/** Exact physical site; projection itself remains usable in notes and tests anywhere. */
export function revisitLocation(s: State, site: RevisitSite): boolean {
  if (site === "estate")
    return (
      s.realm === 1 &&
      s.foundationJourney.location === "estate" &&
      s.secretPact.site === "away" &&
      s.sectContest.stage !== "entered" &&
      s.outerSea.location === "home"
    );
  if (site === "ferry")
    return (
      s.realm === 2 &&
      s.outerSea.location === "ferry" &&
      s.conclave.location === "away" &&
      s.lizhao.location === "away"
    );
  return site === "lizhao" && s.realm === 2 && s.lizhao.location === "harbor";
}
export function revisitQuote(s: State, a: RevisitAction) {
  const cargo = a.site === "ferry" ? tideBoats(s)?.cargo : undefined;
  const offer = cargo && cargo.id === a.offer
    ? { ...cargo, reason: "收潮船靠岸时可向船家现买。" }
    : revisitView(s, a.site)?.offers.find((v) => v.id === a.offer);
  let error = activityInterruption(s);
  if (
    s.ascension ||
    s.nascentSoul.trial ||
    s.nascentSoul.attempt ||
    s.itemGrowth.trial ||
    s.spirit.trial
  )
    error ||= "先完成眼前行功";
  if (!revisitLocation(s, a.site)) error ||= "回到对应旧地，再当面办理补给";
  if (!offer) error ||= a.offer === "netHerbs" || a.offer === "netIron"
    ? "船上眼下没有这批货。" : "尚无这段亲历留下的补给渠道";
  const cost: ResourceAmounts = offer?.cost ?? {};
  const reward: ResourceAmounts = offer?.reward ?? {};
  error ||= quoteSettlement(s, cost, reward).error;
  return {
    error,
    cost,
    reward,
    months: 0,
    label: offer?.label ?? "",
    reason: offer?.reason ?? "",
  };
}
export function runRevisit(input: State, a: RevisitAction, id: string): State {
  if (input.seen.includes(id)) return input;
  const q = revisitQuote(input, a);
  if (q.error || q.cost.stones === undefined) return input;
  const s = structuredClone(input);
  if (settleResources(s, q.cost, q.reward).error) return input;
  const received = q.reward.herbs ? `灵草 ${q.reward.herbs} 株`
    : q.reward.iron ? `玄铁料 ${q.reward.iron} 份` : `养神丹 ${q.reward.spirit} 枚`;
  const shop = a.site === "estate" ? "药庄" :
    a.offer === "netHerbs" || a.offer === "netIron" ? "收潮船" : "古渡药船";
  const text = `你在${shop}付了灵石 ${formatStones(q.cost.stones)}，收下${received}。还剩灵石 ${formatStones(s.stones)}。`;
  s.log.unshift({ month: s.month, kind: "major", text });
  s.log = s.log.slice(0, 180);
  if (a.site === "estate") s.foundationJourney.last = text;
  else if (a.site === "ferry") s.outerSea.last = text;
  else s.lizhao.last = text;
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
