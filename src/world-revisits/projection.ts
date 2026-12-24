import { realmPrice } from "../economy/realm";
import { formatStones } from "../economy/stones";
import { planOrder } from "../workshop/recipes";
import { pursuitAftermath } from "../lizhao/dialogue";
import { finishedMirror, fleetHerbs } from "../outer-sea/beacon/record";
import { ferrySurveyTrace } from "./echoes";
import type { State } from "../world";
import type { ResourceAmounts } from "../economy";
export type RevisitSite = "estate" | "ferry" | "lizhao";
export interface RevisitOffer {
  id: "herbs" | "spirit";
  label: string;
  reason: string;
  cost: { stones: number };
  reward: ResourceAmounts;
}
export interface RevisitView {
  title: string;
  account: string;
  change: string;
  offers: RevisitOffer[];
  trace?: NonNullable<ReturnType<typeof ferrySurveyTrace>>;
}
/** Consequences come from the original chapter facts, never from truncated logs or UI visits. */
export function revisitView(s: State, site: RevisitSite): RevisitView | null {
  if (site === "estate") {
    const r = s.foundationJourney.growth.routes.estate;
    if (!r.processed || !s.foundationJourney.won.includes("salamander"))
      return null;
    const kept = r.choice === "careful",
      map = s.foundationJourney.heroine.map;
    return {
      title: "药床与旧工单",
      account: kept
        ? "那次你留下根床，药工仍按那份护根记录分畦采药。"
        : "那次你先取成熟药心，旧工单记着当季减量；如今先留足救急药，再接普通订单。",
      change:
        "旧尺换了青线，石缝里还卡着半截剪断的麻绳。" + (map === "public"
          ? "路站留着你们公开的干道图，住户井口仍未标在公图上。"
          : map === "detour"
            ? "路站沿用你们绕开住户的路图，没有把私井画成公共取水点。"
            : "路站的图匣还空着，匣底只剩几粒干泥。"),
      offers: [
        {
          id: "herbs",
          label: "按药庄旧单补灵草4",
          reason: kept
            ? "老根又抽了新芽，药庄肯照旧价卖给你。"
            : "药工先挑出救急的几束，剩下的照市价卖。",
          cost: { stones: kept ? 6 : 8 },
          reward: { herbs: 4 },
        },
      ],
    };
  }
  if (site === "ferry") {
    if (s.outerSea.cleared !== 2 || s.outerSea.pact === "none") return null;
    const trace = ferrySurveyTrace(s);
    const extra = finishedMirror(s) === "fleet" ? fleetHerbs : 0;
    const medicinePrice = planOrder(s, {
      product: "spirit",
      method: "buy",
    }).stones;
    const shared = s.outerSea.pact === "share",
      r = s.goldenStory.reunion;
    const aftermath = r.sharing === "public"
      ? "侧堤图台压着你们公开的安全落点。勘界堂照着页边的校图年月重描了一笔。"
      : r.sharing === "private"
        ? "侧堤图台只记了你们告知勘界堂的险点。完整底图仍由你们各自收着。"
        : r.stage === "resolved"
          ? "刚量好的落点并排写在尺绳旁，还等你们议定哪些交给船工。"
          : "侧堤旧图的纸角卷了起来，船工用一块湿石把它压回去。";
    return {
      title: trace?.name ?? "潮图留下的去路",
      ...(trace ? { trace } : {}),
      account: shared
        ? "修堤者把你们共享的潮图夹在当值册中，药船循已开的支流换班。"
        : "你的私有支路仍未公开；当值册只保留交还的观潮卷，完整测图仍由你保留。",
      change: aftermath + (extra ? "蚌镜照着夜航的药船，船家多卸了一筐灵草。" : "") + "图台底下搁着一只豁口土碗，潮退了，碗里还有水。退潮内府的守枢已平，药船能沿旧路靠岸。",
      offers: [
        {
          id: "herbs",
          label: `向药船补灵草${4 + extra}`,
          reason: shared
            ? "几条船照你留下的潮图一道走，省了脚钱。"
            : "船工没走你那条支路，灵草仍照市价卖。",
          cost: { stones: shared ? 6 : 8 },
          reward: { herbs: 4 + extra },
        },
        {
          id: "spirit",
          label: "向药船丹师购养神丹1",
          reason: shared
            ? "船上有现成的养神丹，也可回去自己开炉。"
            : "丹师借你的观潮手记辨药，肯少收八枚中品灵石。",
          cost: { stones: shared ? medicinePrice : medicinePrice - 800 },
          reward: { spirit: 1 },
        },
      ],
    };
  }
  if (site === "lizhao") {
    const l = s.lizhao;
    if (!l.recipeVerified || l.allocation === "none") return null;
    const terms = reagentTerms(s);
    const aftermath = pursuitAftermath(l);
    const account =
      l.allocation === "share"
        ? "分药台留着你公开的排潮记录。后来轮值者能照着核验，各人的订药仍各归其主。"
        : l.allocation === "private"
          ? "分药册注明你自留所得，邵荃原订药未被动用。港口不持有你的完整药性批注。"
          : l.pursuit === "settled"
            ? "旧册同时记着扣药和后来赔偿解除雇契；这段争执没有被抹去，港口恢复常规轮取。"
            : l.pursuit === "exposed"
              ? "雇契已带回港口公开。私雇夺药的追索止住了，最初扣下订药的记录也仍在册上。"
              : aftermath
                ? `扣下的订药仍记在册。${aftermath.marker}。`
                : "扣下的订药仍记在册。邵荃家的接应签已经撤下，柜上还发公船的号牌。";
    return {
      title: "分药台上的旧约",
      account,
      change: `分药台上新钉了一格抄纸，木缝里的旧封蜡还没刮净。${terms.reason}下一份定性辅药需${terms.months}月、灵石 ${formatStones(realmPrice(terms.stones, 2))}、灵草${terms.herbs}。药池去路已通，验过的药理仍可沿用。`,
      offers: [],
    };
  }
  return null;
}
export const reagentEscortSurcharge = 8;

export function reagentTerms(s: State, pursuit = s.lizhao.pursuit) {
  const l = s.lizhao;
  if (l.allocation === "share")
    return {
      months: 4,
      stones: 24,
      herbs: 4,
      reason: "公开排潮记录缩短了轮值者的复核，轮取由半年缩为四月。",
    };
  if (l.allocation === "private")
    return {
      months: 6,
      stones: 20,
      herbs: 4,
      reason: "你自持药性记录，省去代查工钱，轮取仍须候满半年。",
    };
  const disputed =
    l.allocation === "seize" && !["settled", "exposed"].includes(pursuit);
  return {
    months: 6,
    stones: 24 + (disputed ? reagentEscortSurcharge : 0),
    herbs: 4,
    reason: disputed
      ? "公船照常取药，账上另记一笔护送工钱。"
      : "按港口原有轮次与工钱办理。",
  };
}
