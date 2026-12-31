import { transfer } from "../economy/holdings";
import { lives } from "../timeline/cultivators";
import type { State } from "../world";
import type { Volume } from "./state";

export const names = {
  pei: "裴逐风",
  yan: "严策",
  chi: "陆迟",
  lu: "卢雁回",
  duan: "段厉",
  gong: "巩砚",
  xu: "许照岚",
  shop: "药行",
  sect: "宗门",
  smith: "裴铸",
  dealer: "书商",
  team: "采药队",
  cart: "车行",
  master: "丹师",
  me: "你",
  none: "无人",
};
export type Buyer = "pei" | "yan" | "chi";
type Owner =
  | "none"
  | "shop"
  | "sect"
  | "me"
  | "chi"
  | "yan"
  | "pei"
  | "burn"
  | "used"
  | "disciple";
export function freshEconomy() {
  return {
    cash: {
      pei: 26,
      yan: 28,
      chi: 22,
      lu: 14,
      duan: 12,
      gong: 8,
      xu: 24,
      shop: 108,
      sect: 96,
      smith: 0,
      dealer: 48,
      team: 16,
      cart: 900,
      master: 0,
    },
    cord: "cart" as "cart" | "yan" | "me" | "gone",
    repaired: 0,
    valley: 0,
    vault: 0,
    swallow: 0,
    iron: "none" as "none" | "pei" | "xu" | "me",
    quote: 24,
    bookSale: 0,
    seller: "none" as "none" | "duan" | "me",
    hurt: 0,
    north: "none" as Owner,
    ready: 0,
    price: 0,
    high: "none" as Buyer | "none" | "me",
    exit: 0,
    chiTrip: 0,
    yanHurt: 0,
    poison: 0,
  };
}
export type Economy = ReturnType<typeof freshEconomy>;
type Person = keyof Economy["cash"] | "me";
export function pay(s: State, from: Person, to: Person, amount: number) {
  const c = s.qiJourney.volume!.economy.cash;
  if (
    !Number.isSafeInteger(amount) ||
    amount < 0 ||
    (from === "me" ? s.stones : c[from]) < amount
  )
    throw new Error("账款不足");
  if (from === "me") transfer(s, -amount);
  else c[from] -= amount;
  if (to === "me") transfer(s, amount);
  else c[to] += amount;
}
const enums: Partial<Record<keyof Economy, readonly string[]>> = {
  cord: ["cart", "yan", "me", "gone"],
  iron: ["none", "pei", "xu", "me"],
  seller: ["none", "duan", "me"],
  north: [
    "none",
    "shop",
    "sect",
    "me",
    "chi",
    "yan",
    "pei",
    "burn",
    "used",
    "disciple",
  ],
  high: ["none", "pei", "yan", "chi", "me"],
};
export function budget(e: Economy, who: Buyer) {
  return Math.min(e.cash[who], { yan: 116, chi: 112, pei: 124 }[who]);
}
export function validEconomy(v: Volume) {
  const e = v.economy,
    init = freshEconomy();
  const num = (n: unknown) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= 1e6;
  if (
    !e ||
    typeof e !== "object" ||
    !e.cash ||
    Object.keys(e).length !== Object.keys(init).length ||
    Object.keys(e.cash).length !== Object.keys(init.cash).length
  )
    return false;
  if (
    !(Object.keys(init.cash) as (keyof Economy["cash"])[]).every((k) =>
      num(e.cash[k]),
    )
  )
    return false;
  if (
    !(Object.keys(init) as (keyof Economy)[]).every(
      (k) =>
        k === "cash" ||
        (typeof init[k] === "string"
          ? enums[k]?.includes(String(e[k])) && typeof e[k] === "string"
          : num(e[k])),
    )
  )
    return false;
  if (
    (v.scene === "wage" && e.cash.yan < 22) ||
    (v.scene === "forge" && e.cash.pei < 24) ||
    (v.scene === "duel" && v.foe === "smith" && e.cash.pei < 24) ||
    (v.scene === "blade" && !v.flags.duanPaid && e.cash.duan < 8)
  )
    return false;
  if (
    e.price &&
    (!v.flags.auction || v.flags.paid || !e.ready || !v.flags.lostRace)
  )
    return false;
  if (v.flags.yanDead && (e.swallow || v.flags.help || e.high === "yan"))
    return false;
  if (
    (v.scene === "cordSale" && (e.cord !== "cart" || e.cash.yan < 28)) ||
    (v.flags.deposit && (!v.flags.borrow || e.cash.cart < 8))
  )
    return false;
  if (e.cord === "yan" && !e.repaired && e.cash.yan < 6) return false;
  if (
    e.price
      ? e.price < 108 || e.price > 128 || e.price % 4 || e.high === "none"
      : e.high !== "none"
  )
    return false;
  if (e.high !== "none" && e.high !== "me" && budget(e, e.high) < e.price)
    return false;
  if (e.price && (e.north !== "shop" || v.scene !== "auction")) return false;
  if (
    (e.high === "yan" && e.swallow) ||
    (e.high === "pei" && v.flags.studyAway)
  )
    return false;
  if (v.scene === "auction" && (!e.price || e.high === "me")) return false;
  if (
    ![24, 28].includes(e.quote) ||
    e.poison > 1 ||
    (e.cash.dealer < 20 && v.book !== "vendor")
  )
    return false;
  if (e.north === "me" && !v.flags.herb) return false;
  if (e.north !== "none" && !v.flags.race) return false;
  if (
    (e.seller !== "none" && v.book !== "vendor") ||
    (e.bookSale && v.book !== "duan")
  )
    return false;
  if (
    (v.flags.sold && e.cord !== (v.flags.boughtBack ? "me" : "yan")) ||
    (v.flags.borrow && e.cord !== "me")
  )
    return false;
  return true;
}
export function upgradeEconomy(s: State) {
  const v = s.qiJourney.volume;
  if (!v) return;
  const e = (v.economy = freshEconomy()),
    f = v.flags;
  if (f.sold) {
    e.cord = "yan";
    e.cash.yan = 0;
    e.repaired = 1;
    e.cash.smith += 6;
  }
  if (f.hired || f.borrow) e.cord = "me";
  if (f.iron) {
    e.iron = "pei";
    pay(s, "pei", "smith", 24);
  }
  if (f.order) e.iron = "me";
  if (v.book === "vendor") {
    e.seller = "me";
    e.cash.dealer -= 20;
  }
  if (v.book === "duan") e.bookSale = s.month + 12;
  if (s.month >= 50) {
    e.valley = 50;
    if (s.month >= 114) e.vault = 144;
    else e.cash.yan = 18;
  }
  if (f.late && !f.key) e.swallow = s.month + 12;
  if (f.lost) e.swallow = s.month + 12;
  if (f.race) {
    e.north = f.paid
      ? "used"
      : f.lostRace
        ? f.auction || !s.journey.duties || s.journey.branch === "none"
          ? "shop"
          : "sect"
        : f.herb
          ? "me"
          : "used";
    e.ready = 249;
    if (e.north === "shop" || e.north === "sect") {
      pay(s, e.north, "team", 60);
      pay(s, e.north, "master", 24);
    }
    if (f.auction && !f.paid && v.scene === "dose" && !f.crop && !f.herb) {
      e.cash.pei = 124;
      e.price = 124;
      e.high = "pei";
      v.scene = "auction";
    }
  }
  if (s.story.luchi === "foundation") e.exit = s.month + 36;
}
export const yanHere = (s: State) => {
  const e = s.qiJourney.volume!.economy;
  return !!e.valley && s.month >= e.valley && s.month < e.valley + 84;
};
export const aid = (s: State) => {
  const v = s.qiJourney.volume!;
  return (
    (v.flags.gift || v.flags.repaid) &&
    s.story.luchi === "foundation" &&
    s.month < v.economy.exit
  );
};
export function sellBook(s: State, who: "duan" | "me") {
  const v = s.qiJourney.volume!,
    e = v.economy;
  pay(s, "dealer", who, 20);
  e.seller = who;
  e.bookSale = 0;
  v.book = "vendor";
  if (who === "duan" && s.qiJourney.narrative.pursuit === "yielded")
    s.qiJourney.narrative.pursuit = "escaped";
}
export function claimNorth(
  s: State,
  seller: "team" | "me",
  buyer: "sect" | "shop",
) {
  const v = s.qiJourney.volume!,
    f = v.flags,
    e = v.economy;
  pay(s, buyer, seller, 60);
  pay(s, buyer, "master", 24);
  e.north = buyer;
  e.ready = s.month + 9;
  f.race = true;
  f.lostRace = true;
  if (seller === "me") {
    delete f.herb;
    f.seller = true;
  }
}
export function northBuyer(s: State) {
  return s.journey.branch !== "none" && s.journey.duties >= 2 ? "sect" : "shop";
}
export function stock(s: State) {
  const v = s.qiJourney.volume!,
    f = v.flags,
    e = v.economy;
  if (f.lostRace && e.north === "none" && s.month >= 240) {
    const buyer = northBuyer(s);
    claimNorth(s, "team", buyer);
    return names[buyer] + "付了六十石，双叉芝已送去开炉。";
  }
  return "";
}
export function settleOldRoad(s: State) {
  const v = s.qiJourney.volume;
  if (!v || v.scene !== "done") return;
  const e = v.economy;
  if (e.bookSale && s.month >= e.bookSale) sellBook(s, "duan");
  chiRetreat(s);
}
function chiRetreat(s: State) {
  const v = s.qiJourney.volume!,
    e = v.economy;
  if (
    (v.flags.repaid || v.flags.gift || e.north === "chi") &&
    s.story.luchi === "companion" &&
    s.month >= v.deadline &&
    v.deadline < lives.lu.end &&
    !v.flags.fail
  ) {
    if (!v.flags.injured || v.flags.healed || v.flags.arm) {
      s.story.luchi = "foundation";
      e.exit = Math.max(246, v.deadline + 48);
    } else v.flags.fail = true;
  }
}
export function tickLedger(s: State) {
  const v = s.qiJourney.volume!,
    f = v.flags,
    e = v.economy,
    c = e.cash,
    m = s.month;
  const work = (who: Buyer, cap: number) => {
    if (c[who] < cap && c.cart >= 2)
      pay(s, "cart", who, Math.min(2, cap - c[who]));
  };
  if (!f.yanDead) {
    if (e.cord === "yan" && !e.repaired) {
      pay(s, "yan", "smith", 6);
      e.repaired = m;
    } else if (!e.valley && m >= 3) {
      if (c.yan < 12) work("yan", 12);
      else {
        pay(s, "yan", "cart", 12);
        e.valley = m + 3;
      }
    } else if (e.valley && m >= e.valley + 1 && !e.vault) {
      if (c.yan < 18 && m >= e.yanHurt) work("yan", 18);
      else if (m >= 114 && m >= e.yanHurt) {
        pay(s, "yan", "dealer", 18);
        e.vault = 144 + (e.yanHurt ? 12 : 0);
      }
    } else if (e.vault && m > 124 && !e.swallow && m % 2 === 0)
      work("yan", 116);
    if (e.vault && m > 204 && !f.tome && !f.key && !e.swallow) e.swallow = 216;
  }
  if (m >= 108 && m % 2 === 0 && !f.studyAway && e.north !== "pei")
    work("pei", 124);
  if (f.win2 && !f.studyAway && m >= 228 && m < 245 && c.pei >= 24) {
    pay(s, "pei", "cart", 24);
    f.studyAway = true;
  }
  chiRetreat(s);
  if (m > 120 && m % 2 === 0 && s.story.luchi !== "foundation" && !f.gift)
    work("chi", 112);
  if (e.bookSale && m >= e.bookSale) sellBook(s, "duan");
  if (
    m === 237 &&
    s.story.luchi === "companion" &&
    (!f.gift || f.fail) &&
    c.chi >= 12 &&
    !f.repaid
  ) {
    pay(s, "chi", "cart", 12);
    e.chiTrip = 240;
  }
  if (!f.race && m >= 240) {
    f.race = true;
    f.lostRace = true;
    stock(s);
  }
}
export function news(s: State) {
  const v = s.qiJourney.volume!,
    e = v.economy,
    f = v.flags;
  return [
    f.boughtBack
      ? "严策收回二十八石，索已还你。"
      : f.sold
        ? e.repaired
          ? "裴铸收讫修扣钱六石。" +
            (e.valley
              ? "严策已交十二石路费。"
              : "严策在车行做工，攒了" + e.cash.yan + "石路费。")
          : "严策付了二十二石。裂扣还在器铺。"
        : "",
    f.studyAway ? "裴逐风随剑队出海了。" : "",
    e.hurt
      ? s.month < e.hurt
        ? "卢雁回交了八石药钱，暂留药庐。"
        : "卢雁回还留着那截断绳。"
      : "",
    f.broken ? "巩砚压着那张押帖，车行还欠一根索。" : "",
    e.iron === "pei"
      ? "听松剑已交裴逐风。"
      : e.iron === "xu"
        ? "许照岚取走了归元瓶。"
        : "",
    e.seller !== "none"
      ? "书商收条 · " + names[e.seller] + "交原札一卷，实付二十石。"
      : v.book === "duan"
        ? "青嶂关有刀客问过旧书的价。"
        : "",
    e.swallow && s.month >= e.swallow && !f.yanDead
      ? "渡口留了严策的闭关帖。丹瓶已空。"
      : "",
    e.north === "none"
      ? "车行收购 · 黑风岭北坡双叉芝，第240月成熟，六十石。"
      : e.north === "burn"
        ? "炉火烧穿了药底，只剩焦渣。"
        : e.north === "used"
          ? "北坡双叉芝已入炉。"
          : e.north === "disciple"
            ? "本炉由同门领走。"
            : names[e.north] +
              "取走了北坡双叉芝。" +
              (["sect", "shop"].includes(e.north)
                ? "第" + e.ready + "月出炉。"
                : ""),
    e.exit
      ? s.month >= e.exit
        ? "陆迟已去雾岭。"
        : "陆迟留信，第" + e.exit + "月动身去雾岭。"
      : "",
  ].filter(Boolean);
}
