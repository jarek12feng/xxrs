import { canLend } from "../abode/cycles";
import { built } from "../abode/state";
import type { Page, Choice } from "../high-realms/page";
import {
  history,
  account,
  knows,
  record,
  transfer,
  short,
  cash,
  holdings,
} from "./holdings";
import { deliverStock, renewalYears } from "./production";
import { specialty, demand, openMarket } from "./livelihood";

export type Desk = "集市" | "洞府" | "传承" | "旧约" | "行装" | "师门";
export function book(p: Page, section: Desk) {
  return (
    id: string,
    text: string,
    hint: string,
    fn: () => void,
    blocked = "",
    months = 0,
  ) => {
    const a: Choice = p.add(id, text, hint, fn, blocked, months);
    a.section = section;
    a.side = true;
    return a;
  };
}
export function exchange(p: Page) {
  const { s, v, b, main, has } = p,
    add = book(p, "集市"),
    normal = s.realm === 2;
  const { stock, orders } = demand(s),
    h = holdings(s);
  const price =
    has("publicSeat") || has("furnaceToken") ? 110 : has("scar") ? 130 : 120;
  const offer = specialty(s);
  if (orders) {
    deliverStock(p, offer);
    const bonus = normal ? 0 : 2;
    add(
      "commissionArt",
      offer.name,
      (main === "spring" ? "用两株草 · " : "") +
        cash(offer.amount) +
        (bonus ? "和两枚上品" : "") +
        " · 此阶一单",
      () => {
        openMarket(s).orders--;
        record(s, offer.material);
        if (main === "spring") s.herbs -= 2;
        transfer(s, offer.amount, bonus);
        v.work += offer.months;
        b.last = offer.extra
          ? "旧器上留着你的款。商行照名家的价钱结了账。"
          : "商行验过货，取下这一季的委托。";
      },
      offer.ready
        ? ""
        : main === "blade"
          ? "需两场胜绩"
          : main === "spring"
            ? "需两株草与炼药心得"
            : "需潮图、古渡尺法或神识二十四",
      offer.months,
    );
  }
  if (h.lower >= 102) {
    const n = Math.floor(h.lower / 102);
    add(
      "changeMiddle",
      "整换中品",
      "每枚用一百零二下品 · 换" + n + "枚",
      () => {
        transfer(s, -102 * n);
        transfer(s, 100 * n);
        b.last = "封好的中品灵石落进袋底。";
      },
    );
  }
  if (h.middle) {
    const n = Math.min(h.middle, 10);
    add(
      "breakMiddle",
      "换开中品",
      "拆" + n + "枚，找回" + n * 100 + "下品",
      () => {
        account(s).middle -= n;
        b.last = "掌柜点清了小钱。";
      },
    );
  }
  add(
    "exchangeUpper",
    "购一枚上品",
    price + "中品 · 此阶余" + stock + "枚",
    () => {
      account(s).middle -= price;
      transfer(s, -price * 100);
      openMarket(s).stock--;
      transfer(s, 0, 1);
      b.last = "你对着灯照了照，石心一丝杂色也没有。";
    },
    !stock
      ? "待境界有进，再赴新市"
      : h.middle < price
        ? "尚缺" + (price - h.middle) + "枚中品"
        : "",
  );
  if (h.upper)
    add("breakUpper", "售一枚上品", "得九十六枚中品" +
      (s.realm === 3 && v.power >= 1800 && s.abode?.built.length && s.abode.entrusted === "none"
        ? " · 托付洞府须留一上品"
        : s.realm === 3 && v.power < 1800
          ? " · 持本门旧物可留" + ((s.estate?.art ?? 0) >= 3 ? "两" : "三") + "枚试界"
          : " · 买回须" + price + "中品"), () => {
      transfer(s, 9600, -1);
      b.last = "掌柜取走一枚上品，余款结清。";
    });
  if (
    !normal &&
    v.power >= 1200 &&
    !knows(s, "skyDeal") &&
    !knows(s, "tradeHeart")
  ) {
    const buyers = v.council?.cash ?? [];
    const leader = buyers.reduce(
      (best, n, i) => (n > (buyers[best] ?? 0) ? i : best),
      0,
    );
    const quote = Math.min(129, Math.floor((buyers[leader] ?? 0) / 10000));
    const ask = Math.max(105, quote + 1);
    const opponent = ["澄渊宗", "照霜门", "衡璇院"][leader];
    add(
      "supremeSale",
      "竞买遗府的极品",
      (quote >= 105 ? opponent + "已出" + quote + " · " : "") +
        ask +
        "上品，或以还神莲换",
      () => {
        transfer(s, 0, -ask, 1);
        record(s, "skyDeal");
        b.last = "那名老修收起石匣，把最后一枚极品推了过来。";
      },
      short(s, 0, ask),
    );
  }
  if (h.supreme && !knows(s, "stoneOffer") && v.council) {
    const c = v.council;
    add(
      "sellSupreme",
      "把极品让给衡璇院",
      "得一百上品 · 对方也能开阵",
      () => {
        c.cash[2]! -= 1000000;
        transfer(s, 0, 100, -1);
        record(s, "stoneOffer");
        b.last = "院里的星盘亮了，界闸那头也多了一道星光。";
      },
      c.cash[2]! < 1000000 ? "院中尚未筹足" : "",
    );
  }

  if (
    normal &&
    v.power === 0 &&
    !knows(s, "burnt") &&
    !knows(s, "keptRune") &&
    ["sea", "blood", "cross"].includes(v.scene)
  ) {
    add(
      "meltRune",
      "炼去逆符，换潮眼盘缠",
      "得二十四中品 · 符芯不留",
      () => {
        transfer(s, 2400);
        record(s, "burnt");
        b.last = "青火吃尽符脚，管炉人送来一袋盘缠。";
      },
      "",
      2,
    );
    add("preserveRune", "把逆符封进针匣", "不取盘缠 · 三峰可循纹寻隙", () => {
      record(s, "keptRune");
      b.last = "最后一缕青火被压在匣底，显出一道针脚。";
    });
  }
  if (
    normal &&
    v.scene === "auction" &&
    has("map") &&
    !knows(s, "soldMap") &&
    p.su
  ) {
    add(
      "chartSale",
      "同苏婉宁发售水图",
      "各分三十中品 · 对手也能进归潮",
      () => {
        transfer(s, 3000);
        v.funds.su += 3000;
        record(s, "soldMap");
        b.last =
          "她等你落完款，才将两人的图铺开。最先付钱的人袖里藏着一根透骨钉。";
      },
      "",
      1,
    );
  }
  if (!normal && canLend(s) && !knows(s, "frostRent") && v.council) {
    const market = v.council;
    add(
      "sellHarvest",
      "分一季寒泉给照霜门",
      "分泉五年得四上品 · 对手多一份护婴准备",
      () => {
        market.cash[1]! -= 40000;
        transfer(s, 0, 4);
        record(s, "frostRent");
        history(s).next = s.month + 60;
        b.last = "泉水分出一道支流。隔岸的寒阵又亮了一层。";
      },
      market.cash[1]! < 40000 ? "门中现钱不足" : "",
    );
  }
  if (
    !normal &&
    has("atlas") &&
    !knows(s, "atlasRent") &&
    v.council &&
    !has("suOriginal")
  ) {
    const market = v.council;
    add(
      "sellStars",
      "售出亲证的星位",
      "三上品 · 对手也能走这条水路",
      () => {
        market.cash[2]! -= 30000;
        transfer(s, 0, 3);
        record(s, "atlasRent");
        b.last = "衡璇院的飞舟循你画的线进了云海。";
      },
      market.cash[2]! < 30000 ? "院中现钱不足" : "",
    );
  }
  if (
    has("stars") &&
    !knows(s, "furnaceRent") &&
    v.council?.seats.furnace?.owner === 3
  ) {
    const market = v.council;
    add(
      "sellFire",
      "交出下一炉余火",
      "澄渊宗出三上品 · 不能再借余火养器",
      () => {
        market.cash[0]! -= 30000;
        transfer(s, 0, 3);
        record(s, "furnaceRent");
        b.last = "澄渊的炉签换到了你的前头。";
      },
      market.cash[0]! < 30000 ? "宗中现钱不足" : "",
    );
  }
}
export function formationCost(s: Page["s"], months: number) {
  const gold = s.realm === 2,
    years = Math.ceil(months / 12),
    reduction = built(s, "stars") || s.journey.main === "breath" ? 0.8 : 1;
  // After the assembly a personal array can run on the spring between
  // renewals. Selling the spring or watering the garden forgoes that saving.
  const interval = gold && s.high!.power >= 600 && built(s, "array") && s.abode?.mode === "train" ? renewalYears(s) : 1;
  if (!gold) return { coin: 0, upper: Math.ceil(years * 0.12 * reduction), term: "" };
  // Keep the array connected for a long retreat. Round only the final bill.
  const long = interval === 1 && years > 6;
  const rent = long ? 24 + (years - 6) * 1.5 : Math.ceil(years / interval) * 4;
  const term = long ? " · 六年后续租折价" : interval > 1 ? " · " + interval + "年一续" : "";
  return { coin: Math.ceil(rent * reduction) * 100, upper: 0, term };
}

// One action already available at the scene. No new command or alternate settlement.
export function opportunity({ v, s, list }: Page) {
  if (v.duel || v.trip || v.raid) return;
  const at: Record<string, string[]> = {
    sea: ["preserveRune", "commissionArt"],
    imprint: ["studyArt", "commissionArt"],
    auction: ["chartSale"],
    assembly: ["build-array", "commissionArt"],
    seals: ["listenDoor","homeEcho", "studyArt"],
    test: ["studyArt","listenDoor", "homeEcho"],
    emerge: ["commissionArt"],
    middle: ["defendSpring", "spring-crystal", "commissionArt"],
    keys: ["studyArt", "commissionArt"],
    note: ["cropBarter", "commissionArt"],
    one: ["will-partner", "will-student", "will-school"],
  };
  const goal = s.estate?.history?.goal || "";
  const targets = {
    本命器: [
      "wakeSoul",
      "spirit-",
      "temper-",
      "refine-",
      "huntHorn",
      "sellHorn",
      "build-forge",
    ],
    传承: ["mirrorArt", "studyArt", "openVault", "build-study", "lot-scroll"],
    药园: [
      "guardLotus",
      "cropBarter",
      "sowLotus",
      "build-garden",
      "spring-crop",
      "lot-seed",
      "huntHorn",
      "elixir",
    ],
    灵脉: [
      "defendSpring",
      "spring-crystal",
      "mendRift",
      "anchor-",
      "duty-",
      "build-array",
    ],
    同渡: ["reserveGem", "yieldFire", "supportSu", "giftHorn", "will-partner"],
    "": [],
  }[goal];
  const priorities = [
    ...[
      "guardLotus",
      "wakeSoul",
      "cropBarter",
      "mirrorArt",
      "lot-",
      "takeCore",
      "reserveGem",
      "spirit-",
      "takeGate",
    ],
    ...(at[v.scene] ?? []),
  ];
  if (v.scene === "emerge") priorities.unshift("duty-");
  if (v.scene === "assembly") priorities.unshift("huntHorn");
  if (v.scene === "lands")
    priorities.unshift("sowLotus", "mendRift", "temper-");
  if (v.scene === "one")
    priorities.unshift("spirit-", "studyArt", "reserveGem", "beacon");
  if (goal) priorities.unshift(...targets);

  priorities.unshift("take-gem", "challenge-");
  if (list.some((c) => !c.side && c.blocked.startsWith("还差")))
    priorities.unshift("deliverStock", "commissionArt", "cropSell", "teachMove-", "sell-gotIron", "breakUpper");
  else if(s.realm===3 && s.stones<12000) priorities.push("teachMove-");
  // Prefer an earned assist over another paid rehearsal, even when broke.
  if (v.tries && v.focus <= 2) priorities.unshift("favor-");
  if (s.estate?.due) priorities.unshift("repayQin");
  return priorities
    .map((id) =>
      list.find(
        (a) =>
          (id.endsWith("-") ? a.id.startsWith(id) : a.id === id) && !a.blocked,
      ),
    )
    .find(Boolean);
}
