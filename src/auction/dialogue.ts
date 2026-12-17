import { formatStones } from "../economy";
import { lotInfo, type Venue } from "./catalog";
import type { Auction } from "./model";

const greetings = {
  market: {
    announced: "道友，瞧见门边那块木牌了么？这回拍些什么都写在上头，连柜上那只丹瓶也算在内。",
    early: "木牌还没挂出来。日期已定，张榜时来我这里取目录。",
    rostrum: "往木台边挪挪，先瞧个真切再叫价。等我落了槌，您再掏灵石。",
    first: "来，都往木台上看。",
  },
  foundation: {
    announced: "目录搁在阵台边。先看清封签，再去隔席候拍。",
    early: "护物阵正开着，拍单还在核签。到张榜日再来取。",
    rostrum: "封签朝外摆着，诸位从席上验看。槌落才交接。",
    first: "封签给诸位看过了。",
  },
  golden: {
    announced: "会馆的目录已开。请先过目，到了会期再登白玉台前的客席。",
    early: "船灯照旧点着，本届目录还没张出。开榜后，请来此取帖。",
    rostrum: "诸位请看白玉台。待槌声一落，会馆便照簿交割。",
    first: "请诸位看白玉台。",
  },
} as const;

export function auctionDeskSpeech(venue: Venue, announced: boolean, open = false): string {
  if (open && venue === "golden") return "白玉台前已开席。道友看过目录，便可到台前入席。";
  const greeting = greetings[venue];
  return announced ? greeting.announced : greeting.early;
}

export function auctionRostrumSpeech(venue: Venue, auction: Auction | null, month: number): string {
  if (auction?.closed) {
    const final = auction.lots.at(-1);
    if (final?.result === "won")
      return `${lotInfo(final.item).name}归道友。诸位，本届到此，封簿。`;
    return "本届已经收槌。道友要看拍单？来，这边有。";
  }
  if (!auction?.entered) {
    return auction && month >= auction.closes
      ? "这一届已过入场时辰。道友要赴下届，可到管事处看会期。"
      : greetings[venue].rostrum;
  }

  const current = auction.lots[auction.index];
  if (!current) return greetings[venue].rostrum;
  if (current.price >= current.opening)
    return `那位道友出了${formatStones(current.price, "speech")}。你还加么？`;

  const name = lotInfo(current.item).name;
  const opening = `${name}，${formatStones(current.opening, "speech")}起。哪位应一声？`;
  const prior = auction.lots[auction.index - 1];
  if (!prior) return `${greetings[venue].first}${opening}`;

  const next = `第 ${auction.index + 1} 件，${opening}`;
  if (prior.result === "won")
    return `${lotInfo(prior.item).name}归道友。${next}`;
  if (prior.result === "passed")
    return `${prior.price < prior.opening ? "无人应价，撤下。" : "这位道友让了。"}${next}`;
  return next;
}
