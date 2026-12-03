import { formatStones } from "../economy";
import { lotInfo, type Venue } from "./catalog";
import type { Auction } from "./model";

const greetings = {
  market: {
    announced: "门边木牌上是本届目录。柜上的丹瓶也列在纸上，道友先看看。",
    early: "木牌还没挂出来。日期已定，张榜时来我这里取目录。",
    rostrum: "靠近木台瞧清楚，认准了再叫价。槌落才结灵石。",
    first: "头一件上木台了。道友，价从这儿叫起。",
  },
  foundation: {
    announced: "目录搁在阵台边。先看清封签，再去隔席候拍。",
    early: "护物阵正开着，拍单还在核签。到张榜日再来取。",
    rostrum: "封签朝外摆着，诸位从席上验看。槌落才交接。",
    first: "头一件的封签朝这边。请诸位看清，再报头价。",
  },
  golden: {
    announced: "会馆的目录已开。请先过目，到了会期再登白玉台前的客席。",
    early: "船灯照旧点着，本届目录还没张出。开榜后，请来此取帖。",
    rostrum: "请往白玉台上看。护宝阵中所陈，槌落便照会簿交割。",
    first: "白玉台上是头一件。诸位看准名目，请出头价。",
  },
} as const;

export function auctionDeskSpeech(venue: Venue, announced: boolean): string {
  const greeting = greetings[venue];
  return announced ? greeting.announced : greeting.early;
}

export function auctionRostrumSpeech(venue: Venue, auction: Auction | null, month: number): string {
  if (auction?.closed) {
    const final = auction.lots.at(-1);
    if (final?.result === "won")
      return `末件${lotInfo(final.item).name}已经落槌，记在道友名下。本届封簿。`;
    return "本届已封簿。道友若要查名目，拍单还在这里。";
  }
  if (!auction?.entered) {
    return auction && month >= auction.closes
      ? "这一届已过入场时辰。道友要赴下届，可到管事处看会期。"
      : greetings[venue].rostrum;
  }

  const current = auction.lots[auction.index];
  if (current && current.price >= current.opening)
    return `席上又添了一口，现价 ${formatStones(current.price)}灵石。道友，可还跟么？`;

  const prior = auction.lots[auction.index - 1];
  if (current && prior) {
    const next = `第 ${auction.index + 1} 件，${lotInfo(current.item).name}。诸位请看。`;
    if (prior.result === "won")
      return `${lotInfo(prior.item).name}已经落槌，记在道友名下。${next}`;
    if (prior.result === "passed")
      return `上一件道友已让过。${next}`;
  }
  return greetings[venue].first;
}
