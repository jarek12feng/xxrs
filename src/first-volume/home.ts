import { stoneGate } from "../progression/trial-preparation";
import { bellOffer } from "../puzzles/water-legacy";
import { applyEquipmentChange, equipmentChangeError } from "../equipment/operations";
import { firstLesson, repeatTrial } from "./lessons";
import { formReading } from "../field-signs/reading";
import { foundationLesson, foundationNeed, orbitLesson, practiceOrbit } from "./breakthrough";
import { sitting } from "./retreat";
import { firstCraft, wage } from "../economy/livelihood";
import { earnWages, northFair } from "./north-auction";
import { transfer } from "../economy/holdings";
import { pay, claimNorth, sellBook } from "./ledger";
import { qiCap } from "../progression/caps";
import { techniques } from "../techniques/catalog";
import type { Page } from "./actions";
import { begin } from "./combat";
import { chaseDeadline, chaseMonths } from "./yan-rematch";
export function home(p: Page) {
  const { v, s, f, q, j, main, add, go, link, mark, clear, learn, cost } = p;
  const e = v.economy;
  const later = q.gates === 1;
  const untested = q.gates === 2 && !foundationLesson(s);
  const reserve = (spend?: number) => {
    const refine = q.essence ? 18 - (j.contribution >= 4 ? 8 : 0) : 0;
    const base = q.gates === 2 || (later && q.essence)
      ? 6 * Math.max(0, Math.ceil((12 - s.foundation) / 6)) : 0;
    if (!refine && !base) return "";
    const gap = refine + base - (s.stones - (spend ?? 0));
    return " · " + [refine && "炼化" + refine + "石两草", base && "固本至十二需" + base + "石"]
      .filter(Boolean).join("，") + (gap > 0 ? (spend === undefined ? " · 尚差" : " · 买后差") + gap + "石" : "");
  };
  const expense = () => (f.entry ? 2 : later ? 10 : 6);
  const back = () => link("back", "回洞府", "不耗年月", "home", "沿松径折回，推开洞府的木门。");
  switch (v.scene) {
    case "home": {
      const cap = qiCap(s),
        trained = !!f.trained;
      if (s.injury)
        add(
          "rest",
          "静养疗伤",
          "每层一月",
          () => {
            s.injury = 0;
            go("home", "气息平稳了。", "water-drop");
          },
          "",
          s.injury,
        );
      if (e.poison && s.injury)
        add("antidote", "用许照岚的药散", "消一层伤 · 仅一包", () => {
          e.poison--;
          s.injury--;
          go("home", "药香漫出布包，刺痛渐渐退去。");
        });
      if (!trained)
        add(
          "learn",
          "初研《" + techniques[main!].name + "》",
          "8 石 · 2 草 · 2 月 · 练成可打坐",
          () => {
            transfer(s, -8);
            s.herbs -= 2;
            s.growth.training[main!] = 1;
            mark("trained");
            s.mastery += 2;
            go(
              "home",
              main === "blade" ? "并指一划，灯焰分作两瓣。"
                : main === "spring" ? "掌心微暖，案上枯枝抽出一芽。"
                : "一呼一吸，灯焰也跟着明灭。",
              "minor-break",
            );
          },
          cost(8, 2),
          2,
        );
      else if (q.essence) {
        for(const discount of j.contribution >= 4 ? [8,0] : [0]) {
        add(
          !discount && j.contribution>=4 ? "refineCash":"refine",
          !discount && j.contribution>=4?"自备炉资，留下四贡献":later ? "凝元 · 炼化晶髓" : "淬脉 · 炼化凝露草",
          18 -
            discount +
            " 石 · 2 草" +
            (discount ? " · 4 贡献" : "") +
            " · 六月",
          () => {
            transfer(s, -(18 - discount));
            s.herbs -= 2;
            if (discount) j.contribution -= 4;
            q.gates++;
            q.essence = false;
            clear("entry", "trial", "ready", "retry");
            s.qi = Math.min(qiCap(s), s.qi + 12);
            go(
              later ? "home" : "forge",
              later
                ? foundationLesson(s) || "晶髓熔尽，两股真气在腕间撞得生疼。先练分劲，才能承受筑基丹的药力。"
                : "连行两息，脚下不再打滑。门缝里塞着裴铸的手帖，纸角还沾着炉灰。",
              "minor-break",
            );
          },
          cost(18 - discount, 2),
          6,
        );}
      } else if (!q.cultivation.middle && s.qi >= 119) {
        if (!orbitLesson(s))
          link("training", "出山寻通脉之法", "选一趟历练 · 胜后可通小周天", "trial", "你把功法翻到最后。纸上只有两句小字。气至腕间，须借外力一试。");
        else
          add("orbit", "试通小周天", "依历练所悟行气 · 误引伤一层", () =>
            go("orbit", "你盘膝坐定，将一缕灵息缓缓送到腕间。"), s.injury ? "先静养疗伤" : "");
      } else if (s.qi < cap) {
        const { months: dt, gain } = sitting(s);
        add(
          "sit",
          "打坐至下一息",
          dt + " 月 · 修为 +" + gain,
          () => {
            s.qi += gain;
            s.study = Math.min(4, s.study + 1);
            s.sense = Math.min(12, s.sense + 1);
            const rain = !f.water && !f.spent && !f.clear && p.roll() < 32;
            if (rain) mark("water");
            go(
              "home",
              rain
                ? "窗沿落下两滴雨。第三滴竟顺着篓带往上爬。"
                : s.qi === 360 ? "周身灵息圆融如一，丹田再容不下一丝真气。"
                : s.qi === 119 ? "真气行到腕间，忽然停了。掌心一阵阵发热。"
                : later && s.qi >= 240 ? "石涧的水声隔着山壁传来。你已能听清水底的回音。"
                : main === "spring" ? "气息回转，窗下枯枝又添了一叶。"
                : main === "blade" ? j.equipped === "sword"
                  ? "收功时，悬剑随你吐息，轻轻一鸣。"
                  : j.equipped === "vial"
                    ? "剑气收回指尖，瓶中水纹也静了下来。"
                    : "你并指一划，窗前的落叶沿中脉分开。"
                : "檐下的风停了。你听见最后一息沉入丹田。",
              "routine-cultivate",
            );
          },
          "",
          dt,
        );
      }
      if (f.broken && q.gates && s.qi >= 240 && (!f.blood || f.atoned))
        add(
          "repay",
          "替巩砚押八月尾车",
          "八月工钱抵 16 石 · 恢复押运",
          () => {
            clear("broken");
            if (main === "breath") s.qi = Math.min(qiCap(s), s.qi + 8);
            go(
              "home",
              "最后一车进了山门，巩砚把押帖扔进火里。“下趟跟我走头车。你坐左边。”",
              "reunion",
            );
          },
          s.injury ? "先养伤" : "",
          8,
        );
      if (trained && q.cultivation.middle && !q.essence && q.gates < 2 && s.qi >= (later ? 240 : 120)) {
        if (later && f.invited && !f.met && s.month < 117)
          add(
            "meet",
            "在青石渡等陆迟",
            117 - s.month + " 月 · 不必放弃独行",
            () => go("appointment", "水位落了。老树下的灯亮起来。"),
            "",
            117 - s.month,
          );
        if (!f.trial) link("training", "出山历练", "胜后可往" + (later ? "石涧寻晶髓" : "淬脉泉寻药"), "trial", "你束紧行囊，走到山道岔口。");
        else if (later && f.invited && !f.met && s.month < 117)
          link(
            "alone",
            "沿银纹独自进山",
            "留信辞约，独探内府",
            "home",
            "你把信留在渡头。陆迟会去别处找他爹的下落。",
            "alone",
            "met",
          );
        else if (f.retry)
          add(
            "brook",
            "循支流找旁草",
            "渡资 2 石 · 3 月 · 仍有青蟒守草",
            () => {
              transfer(s, -2);
              go("stream", "石缝里透出白光，另一头冷水涌动。");
            },
            cost(2),
            3,
          );
        else
          add(
            "enter",
            later
              ? f.cutoff
                ? "循旧路再入内府"
                : "往石涧寻晶髓"
              : "去淬脉泉寻药",
            expense() + " 石 · 3 月" + (later ? "" : " · 察看泉边异物悟招，或解四闸困蟒"),
            () => {
              transfer(s, -expense());
              mark("entry");
              go(
                later
                  ? f.cutoff
                    ? "door"
                    : "cave"
                  : f.badger
                    ? "spring"
                    : "track",
                later
                  ? f.cutoff
                    ? "石闸下水声已低。沿旧路往里，石台就在回廊尽头。"
                    : "山脚的收书帖上写着「石涧蜡封札记，二十灵石。只收原本」。"
                  : "水面映出一片银光。青线缠的铜扣在远处一闪。",
                "water-drop",
              );
            },
            s.injury >= 3 ? "先养伤" : (later && stoneGate(s)) || cost(expense()),
            3,
          );
      }
      if (q.gates === 2) {
        const deadline = chaseDeadline(s);
        if (deadline)
          add(
            "chaseYan",
            "赶到渡口，再战严策",
            `三月 · 最迟第${deadline}月启程 · 胜取筑基丹，败退便失船`,
            () => {
              mark("late");
              begin(p, "race", "严策抬袖护住丹瓶。“石台上那一剑，你还敢再接？”");
            },
            s.injury ? "先养伤" : "",
            chaseMonths,
          );
        if (s.foundation < 18)
          add(
            "base",
            s.foundation >= 12 ? "再固本，护住第二息" : "闭关固本",
            "6 石 · 六月 · 根基 +6",
            () => {
              s.foundation += 6;
              transfer(s, -6);
              go("home", "脉息愈发沉稳。", "routine-cultivate");
            },
            cost(6),
            6,
          );
        if (s.qi >= 360 && s.foundation >= 12 && s.pills)
          add(
            "pill",
            "服丹叩关",
            f.chiDebt && s.pills === 1
              ? "陆迟还在等这枚丹 · 一月"
              : f.sworn && s.pills === 1
                ? "拆封失约 · 耗一丹 · 一月"
                : untested ? "尚缺分劲 ·" : "一月 · 耗筑基丹一枚 · 失手会损修为",
            () => {
              s.pills--;
              v.strain = 0;
              v.edge = 0;
              v.roll = p.roll();
              clear("stable", "pulseUp", "pulseDown");
              go(
                "knock",
                "药力散进腕间。先探一丝微气，再引气。",
                "vault-bronze",
              );
            },
            s.injury ? "伤愈才能叩关" : untested ? foundationNeed(s) : "",
            1,
          );
      }
      if (q.gates >= 1 && (s.pills < 2 || untested))
        link(
          "dose",
          untested && s.pills ? "去药庐，守芝炼丹" : s.pills ? "另备筑基丹" : "探问筑基丹",
          f.crop ? (v.date <= s.month ? "玉髓芝已熟，回圃守药" : "第" + v.date + "月药熟 · 可先闭关")
            : untested && s.pills ? f.herb ? "带芝开炉，丹成悟分劲" : "取玉髓芝护送下山，开炉成丹"
              : northFair(s)?.hint ?? "寻芝、育药、开炉",
          "dose",
        );
      if (f.water && !f.clear)
        link("dew", "追寻倒流的水滴", "循篓带上的水痕入涧 · 失足会伤", "study");
      link(
        "work",
        "谋生与采药",
        q.gates === 1 && !f.hunter && s.qi >= 240 ? "接猎帖 · 逐岩獾悟辨隙之法" : f.core
          ? f.broken
            ? "车行先结旧账，也可接短工"
            : f.sharedCore
              ? "半枢值 9 石 · 也可做工留枢"
              : "整枢值 18 石 · 也可做工留枢"
          : q.gates && !f.craft
            ? "护炉 24 石 · 也可做短工"
            : q.gates && !f.toxin
              ? "辨毒 18 石 · 也可做短工"
              : "做工、猎赏、出售",
        "work",
        "你沿石阶下山，循着药香走进坊市。",
      );
      link("gear", "坊市整备", "买药、修索、换招" + reserve(), "gear", "炉里火星一跳。裴铸放下手里的铁钳，转过身来。");
      const contest = untested && (!f.blood || f.atoned);
      link(
        "friends",
        contest ? "去听松擂台争旗" : f.left && !v.turn ? "去听松擂台" : "探访故人",
        contest ? f.win1 ? "破裴逐风的回锋" : "先战巩砚，再战裴逐风"
          : f.left && !v.turn ? "看台上切磋，打听借索" : "守诺、问剑、争旗",
        "friends", "循着兵刃相击的脆响，你绕到擂台边。",
      );
      break;
    }
    case "orbit":
      practiceOrbit(p);
      break;
    case "work":
      if (!f.hunter)
        add(
          "hunt",
          "接猎帖 · 赴赤岩洞逐獾",
          "2 月 · 胜得 16 石，悟岩间猎影破石傀",
          () => begin(p, "hunter", "赤岩下传来幼兽的叫声。一头岩獾横在洞前，前爪刨开了碎石。"),
          s.injury ? "先养伤" : "",
          2,
        );
      if (q.gates && !f.wages && e.cash.cart >= 52)
        add(
          "caravan",
          "跟巩砚押两车药",
          "八月 · 守住得 36 石，失手无酬",
          () => {
            mark("wages");
            begin(
              p,
              "caravan",
              f.saved
                ? "一柄刀钩住药箱。巩砚翻身抵住车轴。“还记得当年第三步么？尾车交给你！”"
                : "前车突然横了过来。树影里伸出一柄刀，刀背一挑，捆药箱的绳子断了两股。",
            );
          },
          f.broken
            ? "先补上欠的索"
            : f.blood && !f.atoned
              ? "药工不肯同车"
              : s.injury
                ? "先养伤"
                : "",
          8,
        );
      if (q.gates && !f.craft)
        link(
          "fire",
          "替丹师护炉",
          "四月 · 压住回火得 24 石",
          "study",
          "炉火转白，药液却还没合拢。",
          "fire",
        );
      if (q.gates && !f.toxin)
        link(
          "poison",
          "替药工验药方",
          "三月 · 辨毒得 18 石",
          "study",
          "药工指甲泛青，药单上的三钱被人添成了八钱。",
          "poison",
        );
      firstCraft(s, add);
      const terms = wage(s);
      for (const m of [1, 4, 8])
        add(
          "job" + m,
          terms.job + " · " + m + " 月",
          "净得 " +
            m * terms.amount +
            " 石" +
            (main === "breath" ? " · 兼修吐纳" : ""),
          () => {
            earnWages(s, m, terms.amount);
            go(
              "home",
              "工钱落在掌心。药工点了点头。“明日还来么？”",
              "cloth-lift",
            );
          },
          "",
          m,
        );
      add(
        "pick",
        "循坡采药",
        "一月 · " + (main === "spring" ? 3 : 2) + " 草",
        () => {
          s.herbs += main === "spring" ? 3 : 2;
          go("home", "山坡上的草刚够一篓。");
        },
        "",
        1,
      );
      if (f.core) {
        const price = f.sharedCore ? 9 : 18,
          net = price - (f.broken ? 16 : 0);
        const label = f.broken
          ? "旧阵枢抵索钱"
          : f.sharedCore
            ? "卖掉半枚阵枢"
            : "卖掉整枚阵枢";
        const hint = f.broken
          ? price +
            " 抵 16 · " +
            (net > 0 ? "得 " + net + " 石" : "补 " + -net + " 石")
          : price + " 石";
        add(
          "core",
          label,
          hint + " · 放弃研阵",
          () => {
            clear("core");
            const broken = f.broken;
            if (broken) clear("broken");
            if (net > 0) pay(s, "cart", "me", net);
            else pay(s, "me", "cart", -net);
            go(
              "home",
              broken
                ? "巩砚翻出旧押帖，当面划掉十六石。“索钱清了。那车人还记得你拉过他们一把。”"
                : f.sharedCore
                  ? "车行掌柜掂了掂残枢。“左半归了裴逐风。右半，九石。”"
                  : "掌柜合拢左右两枢。“一副齐全，十八石。”",
            );
          },
          cost(Math.max(0, -net)),
        );
      }
      if (f.shed)
        add("shed", "交售完整蟒蜕", "14 石 · 不再能制护臂", () => {
          clear("shed");
          pay(s, "cart", "me", 14);
          go("home", "车行收走了整张蟒蜕。");
        });
      if (f.herb && e.north === "me")
        for (const buyer of ["shop", "sect"] as const) {
          if (e.cash[buyer] >= 84)
            add(
              "sell" + buyer,
              "交双叉芝给" + (buyer === "shop" ? "行商" : "宗门"),
              "60 石 · 九月后" + (buyer === "shop" ? "竞拍" : "争席"),
              () => {
                claimNorth(s, "me", buyer);
                go(
                  "home",
                  "交割完毕。丹师收下炉资，定在第" + e.ready + "月揭盖。",
                );
              },
            );
        }
      if (v.book === "me")
        add("book", "卖掉原札", "20 石 · 失去开环之便", () => {
          sellBook(s, "me");
          go("home", "书商用油布裹紧原件。学过的本领还在。");
        });
      back();
      break;
    case "study": {
      if (f.stoking) {
        for (const keep of [true, false])
          add(
            keep ? "slow" : "rush",
            keep ? "移开两块炭，等药心落定" : "添炭催成丹",
            "守至第" + e.ready + "月 · 毁炉则无丹",
            () => {
              clear("stoking");
              mark("stoked");
              if (keep) {
                pay(s, "master", "me", 12);
                go(
                  "dose",
                  "药心圆转，丹师封好唯一一瓶，付你十二石。",
                  "apothecary-bell",
                );
              } else {
                mark("scorched", "paid");
                e.north = "burn";
                go(
                  "dose",
                  "铜釜一震。丹师翻遍了药渣，没找到一粒成丹。",
                  "failure",
                );
              }
            },
            "",
            e.ready - s.month,
          );
        break;
      }
      const poison = f.poison,
        fire = f.fire;
      if (f.traceRoot && !poison && !fire) {
        add(
          "root",
          p.cord
            ? "系索取泉心"
            : main === "blade"
              ? "横剑截回流"
              : main === "spring"
                ? "护根借力"
                : "借回声退半步",
          "一月 · 取一线泉心",
          () => {
            mark("clear");
            clear("water", "traceRoot");
            go(
              "home",
              "水流擦着鞋底过去。你护住一线泉心，叩关时能抵一次错引。",
              "water-drop",
            );
          },
          "",
          1,
        );
        add(
          "reach",
          "迎着激流硬拔",
          "一月 · 可能受伤",
          () => {
            s.injury = Math.min(6, s.injury + 1);
            clear("water", "traceRoot");
            mark("spent");
            go("home", "白根齐腰折断，水下的亮光散了。", "failure");
          },
          "",
          1,
        );
        break;
      }
      const dt = poison ? 3 : fire ? 4 : 1;
      for (const yes of [false, true])
        add(
          yes ? "ease" : "rush",
          poison
            ? yes
              ? "照原签减量"
              : "照新单煎药"
            : fire
              ? yes
                ? "收焰合流"
                : "加炭催火"
              : yes
                ? "等第二声回响再卸劲"
                : "硬拔白根",
          dt + " 月 · 失手伤一层",
          () => {
            clear("poison", "fire");
            if (!yes) {
              if (!poison && !fire) {
                clear("water");
                mark("spent");
              }
              s.injury = Math.min(6, s.injury + 1);
              go("home", "气流反冲，腕口一麻。下回先缓半息。", "failure");
              return;
            }
            if (poison || fire) {
              mark(poison ? "toxin" : "craft");
              transfer(s, poison ? 18 : 24);
              go(
                "home",
                poison
                  ? "指甲转红。药工攥着你的手，许久才松开。"
                  : "丹师从这一炉的分利里付了酬金。",
              );
            } else {
              mark("traceRoot");
              go(
                "study",
                "回声落下，白根露出银纹。只差稳住身形，切断回流。",
                "water-drop",
              );
            }
          },
          "",
          dt,
        );
      break;
    }
    case "forge":
      add(
        "outbid",
        "加价先订炉位",
        "付 28 石 · 直接选器",
        () => {
          pay(s, "me", "smith", 28);
          e.quote = 28;
          mark("order");
          go("gear", "裴逐风把二十六石一枚枚收回去。“我去捞沉铁。”");
        },
        cost(28),
      );
      if (e.cash.xu >= 24)
        add(
          "vialFirst",
          "让许照岚先铸归元瓶",
          "她付 24 石 · 留一包解毒散",
          () => {
            mark("iron");
            go(
              "home",
              "她把瓶口贴到伤员唇边。等到他能咽水，才空出手递来一包药。“山里有瘴，收着。”",
            );
          },
        );

      add(
        "contest",
        "比剑夺穗",
        f.taught && s.stones < 24
          ? "裴逐风作保 · 胜后可做工抵价"
          : "赢了可花 24 石订器，输不扣钱",
        () => begin(p, "smith", "裴铸抛起两条红穗。裴逐风的剑尖已经转了过来。"),
        f.taught ? "" : cost(24),
      );
      if (f.betray)
        link(
          "yield",
          "让他先铸",
          "旧约未了，他不肯同行",
          "home",
          "裴逐风收好剑。“先把当年欠的半步还我。”",
          "iron",
        );
      else
        link(
          "yield",
          "让他先铸，约他助阵",
          "他破巡廊 · 阵枢平分",
          "home",
          "“等你入府，我带新剑来。石傀的阵枢一人一半，如何？”裴铸指了指滩上那车沉铁。",
          "iron",
          "spar",
        );
      link(
        "second",
        "去坊市问第二批铁",
        "替车行打捞 · 另付 12 石",
        "gear",
        "裴逐风接过了剑。裴铸指向车行。“有一车沉铁落在滩上。”",
        "iron",
      );
      break;
    case "ironbank":
      add(
        "return",
        "先还货单，再护送沉铁",
        "三月 · 货主替你出料",
        () => {
          mark("paidIron");
          go("gear", "巩砚挑了块铁递给裴铸。“给他做。料钱算我的。”");
        },
        f.broken ? "先去找巩砚赔清欠账" : "",
        3,
      );
      add(
        "carry",
        "自雇船工，交货分料",
        "六石 · 三月",
        () => {
          transfer(s, -6);
          mark("paidIron");
          go("gear", "你付清船钱。巩砚对过货单，分出你应得的那一块。");
        },
        cost(6),
        3,
      );
      back();
      break;
    case "gear": {
      const offer = bellOffer(s);
      if (offer) {
        const { both, labor, cash } = offer;
        const terms = (both ? "两纹" : "水纹") + "抵料 · " +
          (cash ? cash + " 石 · " : "") + (labor ? "拉风箱 " + labor + " 月 · " : "");
        add("castBell","照水纹铸镇岳钟",terms + "铸钟三月 · 守强攻弱" + reserve(cash),()=>{
          pay(s,"me","smith",cash);
          applyEquipmentChange(s,{kind:"acquire",id:"bell"});
          go("gear",(labor ? "裴铸划掉工钱，" : "裴铸") +
            "沿水纹敲了一记，碗中水波顿平。可御使镇岳钟护身。","vault-bronze");
        },cost(cash),3 + labor);
      }
      for(const id of ["bell","cord"] as const){
        if(!s.treasures.owned[id])continue;
        const on=s.treasures.equipped.includes(id);
        const change={kind:on?"withdraw" as const:"deploy" as const,id};
        const label=id==="bell"?"镇岳钟":"缚风索";
        add("gear"+id,(on?"收回":"御使")+label,(on?"归还":"占用")+"御器两点 · "+(id==="bell"?"守势卸力":"反击卸力"),()=>{
          applyEquipmentChange(s, change);
          go("gear",label+(on?"收入囊中。":"应念而起。"));
        },equipmentChangeError(s,change));
      }
      if (!j.equipped && q.gates && (f.order || f.paidIron)) {
        const price = f.paidIron ? 12 : e.quote === 28 ? 0 : 24;
        const labor =
          f.order && f.taught && price > s.stones
            ? Math.ceil((price - s.stones) / 2)
            : 0;
        const cash = price - 2 * labor;
        for (const t of ["sword", "vial"] as const) {
          const form = formReading(s, t);
          add(
            t,
            t === "sword" ? "订听松灵剑" : "订归元灵瓶",
            (t === "sword" ? "剑助攻" : "瓶卸力") + " · 铸成即御" +
              (form ? " · " + form : "") +
              "　" + (labor
              ? cash + " 石 · 拉风箱 " + labor + " 月，铸器 3 月 · 仅一炉"
              : (price ? price + " 石" : "已付清") + " · 3 月 · 仅一炉") + reserve(cash),
            () => {
              pay(s, "me", "smith", cash);
              clear("paidIron", "order");
              j.relics[t] = 1;
              j.equipped = t;
              j.learning.relic = true;
              go(
                "gear",
                (labor
                  ? "风箱拉到掌心起了茧。裴铸划掉最后一笔工钱，揭开炉盖。"
                  : "") +
                  (t === "sword"
                    ? "剑锋掠过，穗子无声落地。出招时能再进半寸。"
                    : "灵瓶贴在胸前。再受震时，能卸掉一股劲。") + (form ?? "") +
                  (t === "sword" ? " 听松灵剑已在御。" : " 归元灵瓶已在御。"),
                "vault-bronze",
              );
            },
            cost(cash),
            3 + labor,
          );
        }
      }
      if (f.shed)
        add(
          "wrap",
          "用蟒蜕缠护臂",
          "用掉蟒蜕 · 挡一次误判",
          () => {
            clear("shed");
            mark("shield");
            go("gear", "你顺鳞缠紧小臂。护腕能挡下一记重击。");
          },
          f.shield ? "已有护腕" : "",
        );
      add(
        "grass",
        "补四株灵草",
        s.stones < 8 ? "需 8 石" : "8 石" + reserve(8),
        () => {
          transfer(s, -8);
          s.herbs += 4;
          go("gear", "掌柜将四株灵草裹好，递到你手里。", "cloth-lift");
        },
        cost(8),
      );
      if (f.hired && !f.repair)
        add(
          "repair",
          "请裴铸修索",
          "6 石 · 1 月",
          () => {
            mark("repair");
            pay(s, "me", "smith", 6);
            s.treasures.owned.cord = 1;
            go(
              "gear",
              "铜扣咬合。修为满 120 就能用它隔水取物。",
              "vault-bronze",
            );
          },
          cost(6),
          1,
        );
      if (f.sold && !f.clasp)
        link(
          "clue",
          "请裴铸指点索扣",
          "看清青线下的裂缝",
          "gear",
          "“打这儿。剑尖抵进缺口，扣就松了。”",
          "clasp",
        );
      if (!f.ready)
        add(
          "plan",
          q.gates ? "演练回锋与白尾扑杀" : "演练对手的虚招",
          q.gates ? "6 石 · 2 月 · 练起手，夹劲须亲手截" + (later ? " · 凝元后重练" : "") : "6 石 · 2 月 · 识破虚招" + (q.cultivation.middle ? "" : "，通脉前还可看清起手"),
          () => {
            transfer(s, -6);
            mark("ready");
            go("gear", q.gates ? "你在木桩前反复练过两手。见回锋先守，见白尾先辨影。遇变招有辅修或灵器才好蓄势。若再来一股夹劲，须亲自辨明去处。" : "木桩上的三道刀印，从此认得了。");
          },
          cost(6),
          2,
        );
      if (!j.equipped && q.gates && !f.order && !f.paidIron)
        link(
          "iron",
          "追查沉铁的车辙",
          "去乱石滩找货主",
          "ironbank",
          "碎石下露出一角黑铁。",
        );
      if (!j.known.includes("herb") && q.gates && !f.weed)
        add("teach", "请许照岚剖叶", "习辨草录 · 卢姑娘只得干叶", () => {
          learn("herb");
          mark("weed");
          go("gear", "许照岚把干叶包好。“那位姓卢的姑娘，只能另想法子了。”");
        });
      for (const t of j.known)
        if (techniques[t].slot === "support" && j.support !== t)
          add(t, "换用" + techniques[t].name, "替换当前辅修", () => {
            j.support = t;
            go("gear", "你将《" + techniques[t].name + "》换到袖中，照着首篇演了一遍。");
          });
      back();
      break;
    }
    case "friends":
      if (f.betray)
        add("mend", "补演旧约", "把招式教给裴逐风", () => {
          clear("betray");
          mark("taught");
          go("home", "他看完第三步，终于肯把回锋演给你看。");
        });
      if (f.broken)
        add(
          "pay",
          "赔偿车行",
          "16 石 · 补上旧账",
          () => {
            pay(s, "me", "cart", 16);
            clear("broken");
            go("home", "巩砚把字据撕成两半。“下趟车，来不来？”");
          },
          cost(16),
        );
      if (!f.cart && e.cord === "cart" && !q.gates && !f.returned)
        add(
          "pledgeLoan",
          "押钱借用车行的索",
          "押 8 石 · 淬脉后归还退押",
          () => {
            pay(s, "me", "cart", 8);
            mark("borrow", "deposit");
            e.cord = "me";
            go("home", "巩砚在押帖上写下八石。“你把索带回来，我就把钱还你。”");
          },
          cost(8),
        );
      if (
        f.cart &&
        e.cord === "cart" &&
        !f.borrow &&
        !f.returned &&
        !f.broken &&
        !q.gates
      )
        add("loan", "向巩砚借索", "过泉即还", () => {
          mark("borrow");
          go("home", "“过了泉就还我。下一车等着用。”");
        });
      if (
        f.lamp &&
        !f.betray &&
        !j.known.includes("lantern") &&
        q.cultivation.middle
      )
        add(
          "exchange",
          "断桥换招",
          "临摹真影 · 3 月",
          () => {
            learn("lantern");
            mark("taught");
            go("home", "半幅真拓换半式回锋。他也记住了你的步法。");
          },
          "",
          3,
        );
      if (!f.win2 && (!f.blood || f.atoned))
        add(
          "rank",
          f.win1 ? "再会裴逐风" : "找巩砚争旗",
          f.win1 ? "对手炼气圆满 · 一月 · 胜得 12 石，悟分劲" : "胜得 8 石 · 再胜裴逐风悟分劲",
          () => f.win1
            ? begin(p, "rank", "裴逐风一剑挑起头旗，袖口一紧，剑光忽地一分为二。“旗在这儿，你腾得出手来拿么？”")
            : begin(p, "banner", "巩砚把头旗插在车辙里。“谁先退过这道印子，旗就归对方。”"),
          s.injury ? "先养伤" : "",
          f.win1 ? 1 : 0,
        );
      back();
      break;
    case "trial":
      for (const [k, name, foe] of [
        ["medicine", "药谷护篓", "marten"],
        ["sect", "师门试阵", "guard"],
        ["wander", "散修勘路", "copper"],
      ] as const) {
        if (k === "sect" && j.branch === "none") continue;
        const lesson = firstLesson(s);
        const ready = lesson?.route === k ? lesson : undefined;
        const repeat = repeatTrial(s, k);
        const lead = k === "sect" && repeat;
        add(
          k,
          lead ? "领阵护住新弟子" : name,
          (later ? 6 : 4) +
            " 月 · 胜得 " +
            (k === "medicine"
              ? later
                ? 16
                : 12
              : k === "sect"
                ? later
                  ? 14
                  : 10
                : later
                  ? 16
                  : 10) +
            " 石 · 败伤一层" + (k === "sect" ? " · 贡献 +2，四点可抵八石" : "") +
            (ready ? " · 山祠所学，" + ready.benefit : "") +
            (repeat ? " · 认得旧招，首合破招可重创" : ""),
          () => {
            v.route = k;
            begin(
              p,
              foe,
              ready?.opening ?? repeat?.opening ?? (k === "medicine"
                ? "晒架下有铃声。许照岚一把按住篓盖。“那只系青绳的貂，又闻着药香来了！”"
                : k === "sect"
                  ? "师兄用木棍敲了敲桩。“拿棍代刀。铜铃一响，就回身护住后面的人。”"
                  : "兕面铜卫双臂一错，红枢转动。郁青铺开半幅阵图。“瞧准哪边是虚拳，补完图就结钱。”"),
            );
          },
          s.injury >= 3 ? "先养伤" : "",
          later ? 6 : 4,
        );
      }
      back();
      break;
  }
}
