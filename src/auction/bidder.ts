import { lotInfo, type Venue } from "./catalog";
import type { flagOwner } from "../arena/escort-flag";
import type { Auction, Lot } from "./model";

const seats = {
  market: {
    name: "姚七娘", trade: "药行押车人", seal: "车",
    first: "她把一枚磨白的车筹压在拍单上。",
    bid: "她翻过车筹，举起了号牌。",
    again: "她把车筹塞回袖袋，又举了一回牌。",
    conceded: "她搁下号牌。“得，我再跑一趟东市。”",
    passed: "她朝你拱拱手，低头在车单上添了一笔。",
  },
  foundation: {
    name: "罗船主", trade: "晴川药船", seal: "舟",
    first: "他拿半截芦管在船货簿上比着行数。",
    bid: "芦管停了。他隔着护物阵举起号牌。",
    again: "他卷起船货簿，号牌又探出隔席。",
    conceded: "他放下号牌，翻到船货簿末页找旧铺子的印。",
    passed: "他隔席向你点了点头，把芦管夹进船货簿。",
  },
  golden: {
    name: "温师傅", trade: "海舟护器师", seal: "炉",
    first: "她摊开一张烧穿了角的器图。",
    bid: "她用镇纸压住器图，向白玉台亮牌。",
    again: "她拿炭笔划掉一行字，再次亮牌。",
    conceded: "她把器图翻过来，在背面另起了一笔。",
    passed: "她朝你遥遥一揖，转头叫徒弟取匣来。",
  },
} as const;

// Only use the public bids. A passed lot may also be an unoffered lot on early exit.
export function bidderTrace(venue: Venue, lot: Lot) {
  const seat = seats[venue];
  const bell = venue === "market" && lot.item === "bell";
  if (lot.result === "won" && lot.price > lot.opening)
    return bell ? "她搁下号牌。“出坊时敲一声，叫我也听个全响。”" : seat.conceded;
  if (lot.result === "passed" && lot.price >= lot.opening)
    return bell ? "她朝你一拱手，回头喊道：“跟后车的，都来认钟声！”" : seat.passed;
  return "";
}

export function settledBidder(venue: Venue, lot: Lot) {
  const trace = bidderTrace(venue, lot);
  return trace && trace.replace(/^[她他]/, seats[venue].name);
}
function inspection(venue: Venue, lot: Lot) {
  if (venue === "golden") {
    switch (lot.item) {
      case "temperingChest": return "“那包铁料翻个面。我船上三座炉子，就缺这点料补炉膛。”";
      case "cultivationNotes": return "“烧焦的那一页别揭坏了。我就想看他哪一火出了岔子。”";
      case "spirit": return "“昨夜描纹，眼前总有两道线。可别又把阵脚接反了。”";
      default: return "“湿苔还没干。小满，去船上把养药的匣子取来。”";
    }
  }
  const market = venue === "market";
  if (lot.item === "bell") return market
    ? "“头车的钟裂了。进了雾，后头三辆全靠听它认路。”"
    : "“夜里过浅滩，得让后船也听得见。”";
  if (lot.item === "cord") return market
    ? "“那索头转过来瞧瞧。上回山风一刮，连车棚都掀了。”"
    : "“咱们那根老缆，过一道闸就得重打一次结。”";
  if (lot.item === "mirror") return "“水门底下那道暗礁，不知隔水照不照得出来。”";
  if (lotInfo(lot.item).category === "功法") return market
    ? "“跟车的小子识字快，趁歇脚的工夫就能读完一页。”"
    : "“小徒弟天天问我讨本书。再空手回去，他可不肯撑篙了。”";
  return market ? "“装药的小格还空着。明早头车就出坊。”" : "“船上药箱进了水，这一趟总得添些新的。”";
}

export function bidderSeat(auction: Auction, owner?: ReturnType<typeof flagOwner>) {
  const lot = auction.lots[auction.index];
  if (!auction.entered || auction.closed || !lot) return;
  const seat = seats[auction.venue];
  const prior = auction.lots[auction.index - 1];
  const raised = lot.price >= lot.opening;
  const action = raised ? lot.price > lot.opening + lot.step ? seat.again : seat.bid
    : (prior && bidderTrace(auction.venue, prior)) || seat.first;
  let words = inspection(auction.venue, lot);
  if (auction.venue === "market" && lot.item === "bell") {
    if (owner === "player") words = "“原来是从巩砚手里赢走头旗的那位。雾里看不见旗，后车还得听钟。今儿我可不让你。”";
    if (owner === "gong") words = "“上回巩砚举着头旗，走出三步就叫雾吞了。今儿得带口响亮的钟回去。”";
  }
  return { name:seat.name, seal:seat.seal, trade:seat.trade, raised, action, words };
}
