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

export function auctionDeskSpeech(venue: Venue, announced: boolean, open = false, catalog = false): string {
  if (catalog) return open
    ? (venue === "golden" ? "白玉台前已开席。" : "拍台前已开席。") + "您那份目录还在，拿它去入座便好。"
    : "上回领的目录还作数。您要在这儿候会，还是先把拍品再看一遍？";
  if (open && venue === "golden") return "白玉台前已开席。道友看过目录，便可到台前入席。";
  if (open) return venue === "market" ? "木牌上的东西都摆出来了。您拿张拍单，瞧准了再叫价。" : "护物阵已经开了。领了目录，便可到隔席验看封签。";
  const greeting = greetings[venue];
  return announced ? greeting.announced : greeting.early;
}

export function auctionRostrumSpeech(venue: Venue, auction: Auction | null, month: number): string {
  if (auction?.closed) {
    if (month >= auction.closes) return `第${auction.number}届的拍单还在这儿。您先翻着，新一届的消息到管事处问。`;
    const final = auction.lots.at(-1);
    if (final?.result === "won")
      return `${lotInfo(final.item).name}归道友。诸位，本届到此，封簿。`;
    return "本届已经收槌。道友要看拍单？来，这边有。";
  }
  if (!auction) return "还没领目录吧？先到管事那儿问问会期，领张拍单再来。";
  if (!auction.entered && month >= auction.closes) return "这张拍单已经过了入场时辰。道友要赴下届，可到管事处看会期。";
  if (month < auction.opens) return "还没到开槌的时辰。您可以先看目录，想候会就到管事那儿坐坐。";
  if (!auction.entered) return greetings[venue].rostrum;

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
