import type { State } from "../world";
import type { Page } from "./actions";
import { begin } from "./combat";
import { names, pay, budget, type Economy, type Buyer } from "./ledger";
import { foundationLesson } from "./breakthrough";
import { fundBottle, northFair } from "./north-auction";

export function bidders(s: State, month = s.month) {
  const v = s.qiJourney.volume!,
    e = v.economy,
    f = v.flags;
  const people: Buyer[] = [];
  if (!f.yanDead && !e.swallow && month < 273) people.push("yan");
  if ((!f.gift || f.fail) && s.story.luchi === "companion" && month < 258)
    people.push("chi");
  if (!f.studyAway && month < 267) people.push("pei");
  return people.filter((x) => e.cash[x] >= 108);
}
function closingBids(e: Economy, people: Buyer[], high: Buyer, price: number) {
  while (true) {
    const next = people.find(
      (who) => who !== high && budget(e, who) >= price + 4,
    );
    if (!next) return { high, price };
    high = next;
    price += 4;
  }
}
export function settleUnattended(s: State, month = s.month) {
  const v = s.qiJourney.volume!,
    e = v.economy;
  if (e.north !== "shop" || !e.ready || month < e.ready + 18 || e.price) return;
  const people = bidders(s, e.ready + 17);
  if (!people.length) {
    v.flags.paid = true;
    e.north = "used";
    return;
  }
  const { high, price } = closingBids(e, people, people[0]!, 108);
  pay(s, high, "shop", price);
  e.north = high;
  v.flags.paid = true;
  if (high === "yan") e.swallow = e.ready + 24;
  if (high === "chi") v.deadline = e.ready + 30;
}
function hammer(p: Page) {
  const { s, v, go, mark } = p,
    e = v.economy;
  if (e.high === "none") return;
  const who = e.high,
    price = e.price;
  const gain = who === "me" ? northFair(s)?.gain ?? 0 : 0;
  pay(s, who, "shop", price);
  mark("paid");
  e.north = who === "me" ? "used" : who;
  if (who === "me") {
    s.pills++;
    s.foundation += gain;
  }
  if (who === "yan") e.swallow = s.month + 6;
  if (who === "chi") v.deadline = s.month + 12;
  e.high = "none";
  e.price = 0;
  go(
    "home",
    names[who] +
      "付了" +
      price +
      "石，掌柜当面把唯一的丹瓶交过去。" +
      (who === "me"
        ? gain ? "丹师取出芝心余露，沿你腕脉一抹，药力直入丹田。" : ""
        : "许照岚手里还有幼苗。"),
    "apothecary-bell",
  );
}
export function market(p: Page) {
  const { v, s, f, j, add, go, mark, cost } = p,
    e = v.economy;
  if (
    v.scene === "home" &&
    s.month <= 2 &&
    e.cord === "cart" &&
    !f.borrow &&
    !f.returned &&
    !f.pledge &&
    !f.loaned &&
    e.cash.yan >= 28
  )
    p.link(
      "cordSale",
      "去看车行竞索",
      "缚风索有裂扣 · 第 2 月底前可竞价",
      "cordSale",
      "巩砚挑起裂扣。“有道豁口。谁要，先留六石修它。”",
    );
  if (v.scene === "cordSale") {
    add(
      "raise",
      "出二十四石买断",
      "索归你 · 另付 6 石修扣",
      () => {
        pay(s, "me", "cart", 24);
        mark("hired");
        e.cord = "me";
        go("home", "严策数了数手里剩下的灵石，摇摇头。“加不起了。”");
      },
      cost(24),
    );
    add("let", "让严策付钱", "他出 22 石 · 车行得款", () => {
      pay(s, "yan", "cart", 22);
      e.cord = "yan";
      mark("byCart", "sold");
      go("home", "严策把索裹进旧衣。“余下六块，刚好够修扣。”");
    });
    p.link(
      "keep",
      "请巩砚留下护车",
      "不再出售 · 可以借用",
      "home",
      "巩砚收回绳扣。“那就留着，谁押车谁带。”",
      "cart",
      "loaned",
    );
  }
  if (v.scene !== "dose" && v.scene !== "auction" && v.scene !== "work") return;
  const people = bidders(s);
  const fair = northFair(s);
  function bid() {
    const price = e.price ? e.price + 4 : 108;
    const other = people.find((who) => budget(e, who) >= price + 4);
    mark("auction");
    e.price = price;
    e.high = "me";
    if (!other) return hammer(p);
    e.price += 4;
    e.high = other;
    const second = people.find(
      (w) => w !== other && budget(e, w) >= e.price + 4,
    );
    if (second) {
      e.high = second;
      e.price += 4;
    }
    go(
      "auction",
      "你报了" +
        price +
        "石。" +
        names[other] +
        "加了四石。" +
        (second ? names[second] + "也举了牌。" : ""),
      "cloth-lift",
    );
  }
  if (v.scene === "auction") {
    add(
      "bid",
      "再添四石",
      "出到 " + (e.price + 4) + " 石" + (fair ? " · " + fair.benefit : ""),
      bid,
      cost(e.price + 4),
    );
    add("concede", "放下号牌", "无需付钱 · 其余买家继续叫价", () => {
      if (e.high === "none" || e.high === "me") return;
      Object.assign(e, closingBids(e, people, e.high, e.price));
      hammer(p);
    });
  }
  if (
    v.scene === "dose" &&
    !f.paid &&
    s.month > 237 &&
    !f.herb &&
    !f.crop &&
    (!f.race || f.lostRace)
  ) {
    const date = e.ready || 249;
    if (s.month < date && e.ready && !f.scorched)
      add("stoke", "替丹师守最后一炉", "火候有险 · 守住得 12 石", () => {
        mark("stoking");
        go("study", "丹师把铜钳递过来。“火已转白，药心还在跳。别让它裂了。”");
      });
    if (s.month < date)
      add(
        "wait",
        "等北坡的药开炉",
        date - s.month + " 月 · 一炉至多一瓶",
        () =>
          go(
            "dose",
            e.north === "burn"
              ? "丹师捧出半炉焦灰。"
              : e.north === "sect"
                ? "执事把领丹帖挂上了擂台。"
                : "掌柜拔开瓶塞，清香漫出柜台。",
          ),
        "",
        date - s.month,
      );
    else if (e.north === "shop" && fair)
      add(
        "open",
        "竞上品筑基丹",
        "108 石 · " +
          (people.length
            ? people.map((x) => names[x]).join("、") + "在场"
            : "无人争价，立即成交") + " · " + fair.benefit + (foundationLesson(s) ? "" : " · 得丹仍须悟分劲"),
        bid,
        cost(108),
      );
    else if (e.north === "sect") {
      if (!f.seatGuard)
        add(
          "protect",
          "送负伤的同门回山",
          "三月 · 击退岩獾换举荐",
          () => {
            begin(p, "rescue", "岩獾循着血味追过来。前面就是山门，守住担架！");
          },
          j.branch === "none" ? "只收门人" : "",
          3,
        );
      add(
        "seat",
        "凭举荐争席",
        "胜得本炉唯一一丹",
        () => begin(p, "heron", "白衣师兄横起木剑。“师弟，剑上虽没开锋，剑气却是真的。小心第二剑！”"),
        !f.seatGuard ? "先去接应伤员" : s.injury ? "先养伤" : "",
      );
    }
  }
  if (v.scene === "dose") fundBottle(p);
  if (
    (v.scene === "auction" || v.scene === "work") &&
    j.equipped &&
    !f.pawn &&
    e.cash.smith >= 16
  ) {
    const t = j.equipped;
    add(
      "pawn",
      "卖给裴铸 · " + (t === "sword" ? "听松剑" : "归元瓶"),
      "得 16 石 · 失去灵器",
      () => {
        pay(s, "smith", "me", 16);
        mark("pawn");
        j.relics[t] = 0;
        j.equipped = null;
        go(
          v.scene === "auction" ? "auction" : "home",
          "裴铸当面点清了十六石，把灵器收进柜里。",
        );
      },
    );
  }
}
