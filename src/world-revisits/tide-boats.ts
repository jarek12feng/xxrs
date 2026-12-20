import { retailPrices } from "../economy/prices";
import { tideEdition, tidePeriod } from "../tide-survey/calendar";
import { tideBanks } from "../tide-survey/reading";
import type { State } from "../world";

const berthMonths = 24;

/** One public sailing per tide. The catch is fixed at high water, when this
 * edition's survey (if any) has finished. Never depend on reading the board. */
export function tideBoats(s: State) {
  const { notice, pact, cleared } = s.outerSea;
  if (s.realm !== 2 || notice == null || pact === "none" || cleared !== 2) return;
  const tide = tideEdition(Math.floor(s.month / tidePeriod));
  const next = tideEdition(tide.edition + 1);
  if (s.month >= next.announces || tide.opens < notice || !tide.edition)
    return {
      stage: "ready" as const,
      mark: s.month >= next.announces ? "收潮船备航" : undefined,
      heading: "收潮船 · 第" + next.opens + "月出航",
      text: "渡口挂着两副网。细眼的捞水草，嵌铁钩的兜沉砂。",
    };
  if (s.month < tide.closes)
    return {
      stage: "out" as const,
      mark: "收潮船出海",
      heading: "收潮船 · 第" + tide.closes + "月回港",
      text: "缆桩上只剩半截湿绳。船家守在廊口，等涨潮收网。",
    };

  // Shared routes can be followed for one more tide. A failed or interrupted
  // trip supplies no bearings. A private chart always stays private.
  const t = s.tideSurvey;
  const age = tide.edition - t.edition;
  const trail = pact === "share" && t.edition > 0 && (age === 0 || age === 1)
    && (t.outcome === "careful" || t.outcome === "deep");
  const herbs = trail ? t.outcome === "careful" : tideBanks(tide.opens)[0]!.calm;
  const route = trail
    ? (age ? "隔了十年，船家还循着你当年探过的" : "船家循着你探过的") +
      (herbs ? "浅廊下网。" : "深廊下钩。")
    : herbs ? "左岸水缓，船家沿苔阶下网。" : "右岸水缓，船家沿石梁下钩。";
  const leave = tide.closes + berthMonths;
  if (s.month >= leave)
    return {
      stage: "gone" as const,
      mark: undefined,
      heading: "收潮船 · 第" + leave + "月离港",
      text: route + (herbs ? "晒干的灵草" : "淘净的玄铁料") + "已运往别处。第" + next.opens + "月再出航。",
    };
  return {
    stage: "berthed" as const,
    mark: herbs ? "灵草到港" : "玄铁到港",
    heading: "收潮船 · 第" + leave + "月离港",
    text: route + (herbs ? "篷上晒满了灵草。" : "船头堆着几筐玄铁料。"),
    cargo: herbs
      ? { id: "netHerbs" as const, label: "购灵草 8 株", cost: { stones: retailPrices.herbs * 5 }, reward: { herbs: 8 } }
      : { id: "netIron" as const, label: "购玄铁料 2 份", cost: { stones: retailPrices.iron * 2 - 4 }, reward: { iron: 2 } },
    image: herbs ? "/art/items/herbs.webp" : "/art/workshop/spirit-iron.webp",
  };
}
