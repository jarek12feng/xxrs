import { foundationLesson } from "./breakthrough";
import { firstRosterEnds } from "../timeline/first-roster";
import { aid, pay } from "./ledger";
import type { Page } from "./actions";
import { settleDuan } from "../qi-journey/duan-return";
import { begin } from "./combat";
import { breakthroughSuccess } from "../progression/breakthrough";
export const pulses = [
  [
    "腕口凉，掌心渐热。试过的一丝灵气正散向指尖。",
    "腕间的寒意直向心口，微气被逼了回来。",
  ],
  [
    "两股气流迎面撞在一起，手背青筋骤起。",
    "两道脉息已经错开，指尖只剩一线暖意。",
  ],
  ["余波先收，肩头却又跳了一下。", "三处脉门同时一静，逆流已尽。"],
];
export function foundation(p: Page) {
  const { s, v, j, f, add, go, link, mark, clear, main, cost, cord } = p;
  const e = v.economy;
  const withLu = !!(f.map && !f.alone);
  const ally =
    (f.arm && withLu) ||
    (f.help && s.month >= e.vault && !f.late) ||
    (f.rescued && !f.lied && !f.cut && v.book === "lu");
  function success(note = "") {
    Object.assign(s, breakthroughSuccess(s));
    j.settled = true;
    if(j.branch!=="none") s.recognition.innerMonth=s.month;
    go(
      "flight",
      note + (f.truePulse ? "三息无差，悟得「三息归元」。第三合换招破敌，可护脉回气。" : "") +
        (j.branch === "none" ? "" : "山门钟响，执事把你的名字移入了" + (j.branch === "jian" ? "剑院" : "丹堂") + "内门册。"),
      "promotion",
    );
  }
  switch (v.scene) {
    case "coffer":
      if (!f.key) {
        if (f.late) {
          if (s.month + 3 < e.swallow) {
            add(
              "bargain",
              "用身家换丹",
              "96 石 · 三月赶船",
              () => {
                pay(s, "me", "yan", 96);
                e.swallow = 0;
                mark("key");
                go("coffer", "严策咬了咬牙。“九十六……够我再开几炉。你拿走！”");
              },
              cost(96),
              3,
            );
            add(
              "pursue",
              "循脚印追丹",
              "三月 · 与严策争瓶",
              () => begin(p, "race", "渡船未开，严策的手还搭在匣锁上。"),
              "",
              3,
            );
          }
          link(
            "leave",
            "收下匣底的丹方",
            "不追，保留晶髓",
            "split",
            "船已离岸。你照着匣底抄下了药方。",
            "lost",
          );
          break;
        }
        add("duel", "截住严策的手", "争先开匣 · 败退失丹", () =>
          begin(p, "race", "两只手同时按上铜环。严策袖中剑鸣。“这枚筑基丹，我等了十年！”"));
        if (f.help)
          link(
            "help",
            "请严策还救命之恩",
            "抢先开匣",
            "coffer",
            "严策别开脸。“我撑着。快！”",
            "key",
          );
        if (f.boat)
          link(
            "wrist",
            "认出收袖，截住剑腕",
            "渡口船工指给你看过 · 抢先开匣",
            "coffer",
            "你扣住剑腕。严策瞪大了眼。“是你！船上那个孩子……”",
            "key",
          );
        if (f.escort && !f.due)
          link(
            "duan",
            "请段厉还人情",
            "抢先开匣",
            "coffer",
            "段厉横刀截住严策。“欠你那一刀，还了。”",
            "key",
            "due",
          );
        link(
          "leave",
          "先带晶髓脱身",
          "让出成丹",
          "split",
          "严策拿走丹瓶。石匣底下的字还在。",
          "lost",
        );
      } else {
        const safe = cord || v.book === "me" || ally || f.late;
        const save = () => {
          mark("token");
          go("split", "你托住石梁，带出了丹瓶和一线护脉丹纹。", "vault-bronze");
        };
        if (f.late) {
          add("brace", "拦下船，取回药瓶", "已离石门，没有丹纹", () =>
            go("split", "丹瓶回到手中。船头，严策终于松开了手。"),
          );
          break;
        }
        if (safe)
          add(
            "brace",
            cord
              ? "用索绞住石梁"
              : v.book === "me"
                ? "照原札预解铜环"
                : "请同伴撑门",
            "两息保全",
            save,
          );
        add(
          "skill",
          main === "blade"
            ? "等铜销回弹，托门挑环"
            : main === "spring"
              ? "催根托门卷瓶"
              : "辨回声，借力送瓶",
          main === "spring" ? "耗两草" : "需看清阵眼",
          () => {
            if (main === "spring") s.herbs -= 2;
            save();
          },
          main === "spring"
            ? cost(0, 2)
            : !f.trace && !f.learn && j.support !== "lantern"
              ? "缺辨阵之法"
              : "",
        );
        link(
          "rush",
          "先送出丹瓶",
          withLu ? "陆迟可能受伤" : "退路会断",
          "split",
          "丹瓶滚到脚边，身后传来一声闷响。",
          "injured",
        );
        link(
          "rescue",
          withLu ? "先把陆迟拉出来" : "先保住退路",
          "丹瓶滚落",
          "split",
          "门下再听不见瓶响。匣底刻着一张丹方。",
          "dropped",
          "lost",
        );
      }
      break;
    case "split": {
      const finish = (gift: boolean) => {
        mark("tome");
        s.story.stage = "resolved";
        s.story.choice = f.lost ? "missed" : gift ? "gift" : "self";
        if (f.injured) {
          if (!withLu) s.injury = Math.min(6, s.injury + 1);
          else s.story.trust = Math.max(0, s.story.trust - 1);
        }
        if (!f.lost && !gift) s.pills++;
        if (gift) {
          mark("gift");
          v.deadline = s.month + (f.injured ? 24 : 12);
          s.story.trust = Math.min(6, s.story.trust + 2);
        }
        if (f.offer && !gift && !f.lost) {
          s.story.luchi = "distant";
          s.story.trust = 0;
        }
        go(
          "home",
          gift
            ? "陆迟握了很久，才把丹瓶收进怀里。“我若能出关，定去山口等你。”"
            : f.lost
              ? s.pills
                ? "匣中只余丹方。自备的筑基丹还在，回山炼化晶髓，固本至十二。"
                : "方中缺一株玉髓芝。去药庐打听。"
              : f.offer
                ? "陆迟把你当年写的信放在石阶上，独自走了。"
                : withLu
                  ? "陆迟低头抄方。“你先上去。下回带我飞一程。”"
                  : "你收好丹瓶，拓下匣底的字迹。",
          "cloth-lift",
        );
      };
      add(
        "self",
        f.lost ? s.pills ? "拓下丹方，回山凝元" : "拓下丹方，另寻芝草" : "收瓶入怀",
        f.lost ? s.pills ? "自备丹仍在 · 另炼可再寻芝草" : "没有成丹" : f.offer ? "违背旧约" : "筑基丹 +1",
        () => finish(false),
      );
      if (withLu && !f.lost && !f.offer)
        add("hold", "由我封存，约一年后再分", "先收一枚 · 服用会失约", () => {
          finish(false);
          mark("sworn");
          v.deadline = s.month + 12;
          v.last = "陆迟在瓶口按下一道指印。“十二个月后，咱们再揭封。”";
        });
      if (withLu && !f.lost)
        add(
          "gift",
          "把丹瓶推给陆迟",
          s.pills ? "自备丹仍在" : "须另求主药 · 可先花24石修渠，闭关时育芝",
          () => finish(true),
        );
      break;
    }
    case "dose":
      if (f.herb) {
        add(
          "brew",
          "亲自掌火",
          "24 石 · 四草 · 6 月",
          () => {
            pay(s, "me", "master", 24);
            s.herbs -= 4;
            clear("herb");
            go("brew", "炉中根须已透亮。");
          },
          [s.study < 4 || s.sense < 8 ? "心得四、神识八，可先研方" : "", cost(24, 4)].filter(Boolean).join(" · "),
          6,
        );
        add(
          "hire",
          "请丹师守火",
          "36 石 · 四草 · 9 月",
          () => {
            pay(s, "me", "master", 36);
            s.herbs -= 4;
            clear("herb");
            s.crafted++;
            s.pills++;
            go("home", "第九个月，药庐送来一只封好的瓷瓶。", "apothecary-bell");
          },
          cost(36, 4),
          9,
        );
        if (s.study < 4 || s.sense < 8)
          add(
            "read",
            "对照药渣研方",
            "三月 · 神识与心得",
            () => {
              s.study = 4;
              s.sense = Math.max(8, s.sense);
              go("dose", "焦痕停在转火前一刻。");
            },
            "",
            3,
          );
      } else if (f.crop) {
        if (v.date > s.month)
          add(
            "grow",
            "护田至药熟",
            v.date - s.month + " 月 · 白尾穿心，失手丢芝",
            () => {
              clear("crop");
              mark("mature");
              begin(p, "spider", "渠水哗地一响。白尾从田垄间扫过，一双爪子按住了芝盖。");
            },
            "",
            v.date - s.month,
          );
        else
          add("grow", "守住药圃", "白尾穿心，先辨影再抢攻 · 败失芝", () => {
            clear("crop");
            mark("mature");
            begin(p, "spider", "白尾掠过篱下的竹签，兽爪已经按住了芝盖。");
          });
      } else {
        if (!f.race && s.month <= 237) {
          const wait = 240 - s.month;
          add(
            "hill",
            "往黑风岭抢芝",
            "12 石 · 含候药 " + wait + " 月 · 白尾穿心，失手丢芝",
            () => {
              pay(s, "me", "cart", 12);
              mark("race");
              begin(
                p,
                "spider",
                aid(s)
                  ? "陆迟举灯一照，白尾灵兽伏在芝旁。“你去取芝，回程我来断后。”"
                  : "山坡上已有人架网。白尾灵兽爪下的芝，怎么没有金须？",
              );
            },
            s.injury ? "先养伤" : cost(12),
            wait,
          );
        }
        const price = f.stump ? 12 : 24;
        const maturity = (f.root ? 24 : 36) / (f.stump ? 2 : 1);
        add(
          "plant",
          f.stump ? "接回幼根，沿旧渠补种" : "与许照岚修渠育芝",
          price + " 石 · 第" + (s.month + maturity) + "月成熟 · 可同时闭关",
          () => {
            pay(s, "me", "xu", price);
            clear("stump");
            v.date = s.month + maturity;
            mark("crop");
            go(
              "home",
              "许照岚把幼芝按进湿土。“你安心闭关，水我来看。第" + v.date + "月回来守药。孢子归圃，药归你。”",
            );
          },
          cost(price),
        );
      }
      link("back", "回山筹备", "可接活或采药", "home");
      break;
    case "ridge":
      add("match", "点到为止", "胜者取芝", () =>
        begin(p, "chi", "陆迟把药匣放到两人中间，剑尖垂向地面。“谁先收剑，谁让出这株玉髓芝。”"));
      add(
        "escort",
        "替他护药下山",
        "他付 12 石，芝归陆迟",
        () => {
          pay(s, "chi", "me", 12);
          e.north = "chi";
          mark("paid", "lostRace", "healed");
          clear("fail");
          v.deadline = s.month + 12;
          go("home", "他把匣子紧紧抱在怀里。“这一回，我先试。”");
        },
        e.cash.chi < 12 ? "他已付不起护送费" : "",
      );
      add("share", "一起交给行商", "各分三十石 · 九月后竞价", () => {
        pay(s, "shop", "me", 30);
        pay(s, "shop", "chi", 30);
        pay(s, "shop", "master", 24);
        e.north = "shop";
        e.ready = s.month + 9;
        mark("lostRace");
        go("home", "陆迟将三十石收好。“我去凑钱。开炉那天，咱们再见。”");
      });
      break;
    case "hill":
      add(
        "true",
        "循金须取真芝",
        "护匣下山 · 三月",
        () => {
          if (
            !f.mature &&
            e.chiTrip &&
            e.chiTrip <= s.month &&
            s.story.luchi !== "foundation"
          ) {
            go("ridge", "下山只有一条路。陆迟拄剑等在路口，手腕上还缠着旧布。");
            return;
          }
          if (f.shortcut || cord || aid(s) || (f.escort && !f.due)) {
            const duan = f.escort && !f.due && !f.shortcut && !aid(s) && !cord;
            if (duan) mark("due");
            mark("herb");
            clear("mature");
            go(
              "home",
              aid(s)
                ? "山口有人伸手拦路。陆迟替你接下那一刀。“你看好匣子。”"
                : f.shortcut
                  ? "卢雁回画的水道还在。你绕过伏兵，护住了主须。"
                  : duan
                    ? "段厉认出你，替你挡下一刀。“两清了。”"
                    : "你系索下崖，避开了山口的伏兵。",
            );
          } else begin(p, "thief", "药匣才扣紧，一柄钩刀便从山石后探了出来。“那炉筑基丹还缺一味。玉髓芝留下！”", true);
        },
        "",
        3,
      );
      add("false", "拔出爪下的芝", "强拔可能折根", () => {
        if (!f.mature) {
          mark("lostRace", "paid");
          e.north = "burn";
        }
        clear("mature");
        go("home", "指间只剩一团泥。药庐还收人育芝。", "failure");
      });
      break;
    case "brew":
    case "heat": {
      const first = v.scene === "brew";
      add("slow", first ? "转文火" : "合流封炉", "看清药色", () => {
        if (first) go("heat", "丹液结成三颗小珠，聚而复散。");
        else {
          s.crafted++;
          s.pills++;
          go("home", "瓷瓶微温。你终于有了自己的筑基丹。", "apothecary-bell");
        }
      });
      link(
        "rush",
        first ? "催火" : "抢先封炉",
        "烧焦会失去药材",
        "home",
        "余烬里只剩焦黑的根须。去药圃重新育苗。",
        "burn",
      );
      break;
    }
    case "knock": {
      const i = v.edge;
      const fullRoot = i === 2 && s.foundation >= 24;
      const protectedPulse =
        fullRoot ||
        (i === 0 && (main === "breath" || f.clear || f.potion)) ||
        (i === 1 && !!f.truePulse && s.foundation >= 18) ||
        (i === 2 && !!f.truePulse && (main === "blade" || f.learn));
      const canUseHerb = i === 1 && !protectedPulse && main === "spring" && s.herbs > 0;
      const answers = [
        ["趁热接引", "先分流散寒"],
        ["拆开两股灵力", "顺势合脉"],
        ["截住回涌", "收束入丹田"],
      ][i]!;
      answers.forEach((text, k) =>
        add(
          "pulse" + k,
          text,
          fullRoot
            ? "根基圆满 · 末息误判不添紊乱，难留心诀"
            : protectedPulse
            ? i===2 ? "此息有护，误判不添紊乱，难留心诀" : s.foundation >= 24
              ? "误判不添紊乱，根基仍护末息"
              : "此息有护，误判不添紊乱，后续失去护持"
            : canUseHerb
              ? "误判时借一草续脉"
              : "误判会添一层紊乱",
          () => {
            const right = v.roll % 2 === k;
            if(!i && right)mark("truePulse");
            if(!right)clear("truePulse");
            const spring = !right && canUseHerb;
            if (spring) s.herbs--;
            const saved = spring || (!right && protectedPulse);
            if (!right && !saved) v.strain++;
            const rescue =
              i === 0
                ? main === "breath"
                  ? "归元息辨出回声，你及时散了寒气。"
                  : f.potion
                    ? "护脉药化开，腕口回暖。"
                    : "险涧带回的泉心散了，替你挡下寒意。"
                : i === 1
                  ? spring
                    ? "长春诀化去一株灵草，两股脉息终于错开。"
                    : "多修的六分根基扛住了冲撞。"
                  : fullRoot
                    ? "丹田深处又升起一股暖流，卷住了最后一重余波。"
                    : main === "blade"
                      ? f.taught
                        ? "你想起裴逐风的回锋，及时截住了余波。"
                        : "你依听松剑经的收势回转真气，截住了余波。"
                      : "照札记护住三处脉门，逆流渐歇。";
            if (saved && i === 0 && main !== "breath")
              clear(f.potion ? "potion" : "clear");
            mark(v.roll % 2 ? "pulseUp" : "pulseDown");
            v.edge++;
            v.roll = p.roll();
            if (v.edge === 2 && (!f.pulseUp || !f.pulseDown))
              v.roll = f.pulseUp ? 0 : 1;
            if (v.edge === 3 && !v.strain) return success(saved ? rescue : "");
            go(
              v.edge === 3 ? "endure" : "knock",
              right
                ? (i === 1 && foundationLesson(s)) || "经脉舒展开了。"
                : saved
                  ? rescue + (v.edge<3 ? s.foundation >= 24 ? " 丹田仍留着一丝暖意。" : " 这口气散了，余下须自行辨脉。" : "")
                  : "真气撞回心口，添了一层紊乱。",
              right || saved ? "minor-break" : "failure",
            );
          },
        ),
      );
      break;
    }
    case "endure": {
      if (!f.stable)
        add(
          "ease",
          "用草药调息",
          "两草 · 消一层",
          () => {
            s.herbs -= 2;
            mark("stable");
            if (!--v.strain) success();
            else go("endure", "一口浊气缓缓吐出。");
          },
          cost(0, 2),
        );
      const chance = 55;
      for (const hard of v.strain === 1 ? [false, true] : [false])
        add(
          hard ? "force" : "stop",
          hard ? "硬冲 · 把握 " + chance + "%" : "退关保脉",
          !hard
            ? "保九成修为，丹已用"
            : f.token
              ? "丹纹护脉 · 败保九成，伤二"
              : "败保七成 · 伤二 · 折寿一年",
          () => {
            if (hard && p.roll() < chance) return success();
            s.qi = hard && !f.token ? 252 : 324;
            if (hard) {
              s.injury = 2;
              if (!f.token) s.limit = Math.max(s.age + 1, s.limit - 12);
              clear("token");
            }
            v.strain = 0;
            go(
              "home",
              "药力已散。旧关仍通，养好伤、补齐修为，再筹一丹。",
              "failure",
            );
          },
        );
      break;
    }
    case "flight":
      add("home", "御剑回药乡", "越过江面，去看旧时晒药的院子", () => {
        const ferry = f.boat
          ? "听松渡上，一根缆绳绷得笔直。你拂袖卸去浪头，船工稳稳收篙。"
          : f.rope ? "听松渡上，船头的药篓一歪。你隔水一挑，青线在舷上绕了个结。" : "";
        go("land", ferry + "你把药囊放上旧晒席。歪歪斜斜的禾字还在。", "cloth-lift");
      });
      if (f.truePulse && f.core) {
        add(
          "returnStone",
          "三息归元 · 隔空转枢",
          "耗阵枢 · 托车复阵，神识 +2 · 踏石回锋",
          () => {
            clear("core");
            mark("studyCore");
            s.sense += 2;
            go(
              "land",
              "第一息，石掌停在半空。第二息，阵枢归位。第三息，掌风托着药车过了险弯。" +
                (s.month >= firstRosterEnds
                  ? "车轮落稳。车夫举起半条旧缰，朝你挥了挥。"
                  : "两轮落稳，巩砚回头朝你喊：“过来了！收剑吧！”"),
              "stone-echo",
            );
          },
        );
      }
      if (f.core)
        add("study", "御剑回石台，复原阵枢", "耗阵枢 · 神识 +1 · 参悟踏石回锋", () => {
          clear("core");
          mark("studyCore");
          s.sense++;
          go(
            "land",
            f.sharedCore
              ? "你从半枢的断口看清了暗槽。原来那时碎石往里滚，是地底还有一重阵。"
              : "左右两枢合拢，石台下的暗纹亮成一片。这一次，你看清了灵气的来路。",
            "stone-echo",
          );
        });
      add("cart", "出剑托住药车", "替车夫抬轮脱困", () =>
        go(
          "land",
          s.month >= firstRosterEnds
            ? "剑气一托，车轮落回石道。年轻车夫朝你拱手，腕上缠着一截磨白的旧腰带。"
            : f.broken
              ? "巩砚扳住车辕，解下腰带上的旧绳结递给你。“这次你接得住。那三趟，我们是拿腰带接的绳。”"
              : f.saved
                ? "车轮落回石道，巩砚慢慢松开攥白的手。“原来是你啊。”"
                : "车轮轻轻落地。巩砚低头翻了翻药筐。“这一车药，连根草都没掉。”",
          "apothecary-bell",
        ),
      );
      if (!f.studyAway)
        link(
          "pei",
          "飞回听松接第三剑",
          "与裴逐风重逢",
          "land",
          f.peiPaid
            ? "裴逐风的第三剑追着你当年补演的那半步。“这回可别留手！”"
            : e.north === "pei"
              ? "裴逐风收回飞剑，笑道：“上回那一瓶，没白买。”"
              : f.betray
                ? "裴逐风没有拔剑。“那半步，你还欠我呢。”"
                : "裴逐风抽了两下，剑尖纹丝不动。他笑了。“好，再接我一剑！”",
        );
      if (v.book === "duan")
        add("duan", "飞赴青嶂讨札", "卸刀取书", () => {
          v.book = "me";
          e.bookSale = 0;
          settleDuan(s, "reclaimNotes");
          go(
            "land",
            "你屈指一弹，刀穗断成两截。段厉把札记放在地上。",
            "sword-passing",
          );
        });
      break;
    case "land":
      link(
        "next",
        f.revisit ? "御剑回试剑坡" : "循剑鸣，去听松试剑坡",
        f.revisit ? "沿原路返回 · 不耗年月" : "去看是谁在试剑 · 不耗年月",
        "done",
        f.revisit ? "你收好旧帖，落在松下。" : "你在试剑坡收住剑势。松林间有人负手候着你。",
      );
      break;
  }
}
