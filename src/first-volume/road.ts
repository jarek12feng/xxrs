import { bookReading } from "../field-signs/reading";
import { transfer } from "../economy/holdings";
import { pay, yanHere } from "./ledger";
import type { Page } from "./actions";
import { begin } from "./combat";
export function road(p: Page) {
  const { s, v, q, j, f, add, go, mark, link, learn, main, clear, cord } = p;
  const art =
    main === "blade" ? "挑开绞绳" : main === "spring" ? "催根护轮" : "听风稳辕";
  switch (v.scene) {
    case "river":
      link(
        "look",
        "循剑鸣望向江心",
        "两柄剑之间，悬着一株灵草",
        "wave",
        "青衣人拢袖一剑，缆绳应声而断。药船猛地撞上石岸！船工脚下一滑，药篓跟着滚向舷外。",
      );
      break;
    case "wave":
      link(
        "boat",
        "抓住船工的手",
        "他正望着断缆的人",
        "shore",
        "你攥住船工的手腕，把他拽了回来。他扶着长篙站稳，膝头还在发抖。",
        "boat",
      );
      link(
        "basket",
        "扑过去护住药篓",
        "篓上的青线铜扣快崩开了",
        "shore",
        "船工攀住了船舷。你挑松青线铜扣，保住了药篓。方才悬在半空的水珠这才落下来。",
        "rope",
      );
      break;
    case "shore":
      link("ashore", "扶稳药包，上岸", "雨水正往包底漫", "opening");
      break;
    case "opening":
      for (const [t, name, hint] of [
        ["blade", "听松剑经", "抢攻破阵，追剑时也容易受伤"],
        ["spring", "长春诀", "打坐进境快，可耗草回气"],
        ["breath", "归元息", "辨影破招，劳作也能吐纳"],
      ] as const)
        add(t, name, hint + bookReading(s, t), () => {
          learn(t);
          j.learning.book = true;
          s.study = 2;
          go(
            "lamp",
            "你依着石刻试完起势。灯下，另一只靴子踩住了绳头。",
            "cloth-lift",
          );
        });
      break;
    case "lamp":
      add("fight", "接他三剑", "守重、辨虚、攻隙", () => begin(p, "pei"));
      add("pledge", "约好胜者回演", "给彼此留一手", () => {
        mark("vow");
        begin(p, "pei", "裴逐风把剑横过来。“说定了，谁都不许藏私。”");
      });
      link(
        "pass",
        "松开灯绳",
        "让他独学",
        "cart",
        "裴逐风朝你拱手。下山取行装，押车帖就压在药篓下。",
        "lamp",
      );
      break;
    case "promise":
      link(
        "teach",
        "慢演落脚那一步",
        "换回锋 · 双方学招",
        "cart",
        "他递来一式回锋。“再比时，可别怪我用这招。”山下车铃响了。",
        "taught",
      );
      link(
        "leave",
        f.vow ? "背约离开" : "留一手",
        "他记得这一剑",
        "cart",
        f.vow
          ? "“慢着！你答应过什么？”车铃盖过了他的声音。"
          : "你收势下山，车把式正在喊人。",
        f.vow ? "betray" : "keep",
      );
      break;
    case "cart":
      add("push", "负篓接肩", "三步内稳住车轮", () => begin(p, "gong"));
      link(
        "brace",
        "指出板底缺撑",
        "一同补桥 · 约定留索",
        "cross",
        "巩砚把押帖推过来。“我断后。说好了，索归药队。”",
        "press",
        "pledge",
      );
      link(
        "tail",
        "我守尾车",
        "交妥领 6 石",
        "cross",
        "巩砚背过身，给你系紧了腰带。",
        "joint",
      );
      link(
        "pass",
        "抽回手，另谋生计",
        "巩砚领头车",
        "home",
        "车队带索远去。药工掀开晒席，给你腾出半边。",
        "left",
      );
      break;
    case "cross":
      add(
        "save",
        art,
        (f.press ? "先保人再保药" : "守住队尾 · 6 石") +
          (j.support === "lantern" ? " · 护身诀替下照夜篇" : " · 学护身诀"),
        () => {
          mark("saved");
          if (!f.press) pay(s, "cart", "me", 6);
          go(
            f.press ? "wage" : "home",
            "车轮擦着崖边落稳。巩砚把护身的第三步踩给你看。",
            "guard",
          );
          learn("guard");
        },
        "",
        2,
      );
      add(
        "cut",
        "割绳救人",
        "弃货 · 领 6 石",
        () => {
          pay(s, "cart", "me", 6);
          go("home", "药箱坠下深谷。车夫紧紧攥着你的手，半晌才松开。");
        },
        "",
        2,
      );
      break;
    case "wage":
      add("wage", "领工钱", "16 石 · 索留药队", () => {
        pay(s, "cart", "me", 16);
        mark("cart");
        go("home", "巩砚把青线绕紧。“以后要用，来借。”");
      });
      for (const sell of [false, true])
        add(
          sell ? "sell" : "keep",
          sell ? "转卖给严策" : "以工钱抵索",
          (sell ? "得 22 石，严策得索" : "裂扣待修 · 另付 6 石") +
            (f.pledge ? " · 失约" : ""),
          () => {
            if (f.pledge) mark("broken");
            if (sell) {
              pay(s, "yan", "me", 22);
              mark("sold");
            } else mark("hired");
            go(
              "home",
              f.pledge
                ? "巩砚把押帖摊平。“那车人记你的好。下三趟，拿什么过弯？”"
                : sell
                  ? "严策数了两遍钱，把索背在肩上。"
                  : "裂扣不能下水。裴铸在坊市摆了修器摊。",
            );
          },
        );
      break;
    case "letter":
    case "tea":
    case "visit":
    case "appointment": {
      const next = (yes: boolean) => {
        if (v.scene === "letter") {
          s.story.stage = "waiting";
          s.story.luchi = yes ? "companion" : "distant";
          if (yes) mark("trust");
          go(
            "home",
            yes
              ? "你替他按住伤口。陆迟望了一眼你手上的绳印。“上回在山祠，也是你拉着我。”"
              : "他咬着布条，一手裹住伤口。",
          );
        } else if (v.scene === "tea") {
          s.memories.letter = true;
          s.memories.confided = yes;
          if (yes) mark("invited");
          go(
            "home",
            yes
              ? "陆迟添了半盏茶。“十年之约。青石渡见。”"
              : "他把半页水图折了回去。“后会有期。”",
          );
        } else if (v.scene === "visit") {
          s.memories.visit = true;
          if (yes) mark("arm");
          else mark("shield");
          go(
            "home",
            yes
              ? "陆迟把护腕扣好，朝雾岭去了。"
              : "护腕留在手边，下回能替你挡一记重击。",
          );
        } else {
          mark("met");
          mark(yes ? "map" : "alone");
          go(
            "home",
            yes
              ? "外廊尽头有一声瓶响。陆迟指向石涧。“水退以后，咱们再来。”"
              : "渡头潮落。循药队留下的银纹，你也能找到内府。",
          );
        }
        if (v.scene === "home" && yes && f.map) s.story.luchi = "companion";
        if (yes) s.story.trust = Math.min(6, s.story.trust + 1);
      };
      if (v.scene === "letter")
        add(
          "herb",
          "拿一株灵草给他止血",
          "一草 · 免他日后伤发",
          () => {
            s.herbs--;
            next(true);
            mark("healed");
            v.last = "草汁渗进布里。陆迟试着握拳。“下回我替你拉绳。”";
          },
          p.cost(0, 1),
        );
      if (v.scene === "appointment")
        add(
          "pledge",
          "立字据，若只一丹先给他",
          "一同勘图 · 六月 · 他会记得",
          () => {
            next(true);
            mark("offer");
            v.last = "陆迟把字据折进家书。“那你那一枚，我陪你去找。”";
          },
          "",
          6,
        );
      if (v.scene === "tea" && f.taught)
        add("show", "教他回锋，再约同探", "下回他能替你断索", () => {
          next(true);
          mark("mail");
          v.last = "陆迟小心地学着翻腕。“这样？好。青石渡，潮退前见。”";
        });
      const pair = {
        letter: ["替他按住伤口", "递过布条就走"],
        tea: ["替他拼图，约定同探", "谢茶告辞"],
        visit: ["把护腕留给他", "借护腕防身"],
        appointment: ["赴约勘图", "留信，独自进山"],
      }[v.scene];
      add(
        "yes",
        pair[0]!,
        v.scene === "appointment" ? "往返 6 月" : "",
        () => next(true),
        "",
        v.scene === "appointment" ? 6 : 0,
      );
      add("no", pair[1]!, "", () => next(false));
      break;
    }
    case "track":
      add("go", "沿爪印上坡", "当心岩獾扑身", () => begin(p, "badger"));
      break;
    case "spring":
      if (!yanHere(s)) {
        add("fight", "绕过旧网取药", "只剩青蟒守泉", () => begin(p, "snake"));
        break;
      }
      add("fight", f.sold ? "抢断索头" : "抢上游", "连斗严策、青蟒 · 破两招可多回气", () =>
        begin(p, "yan"),
      );
      if (f.mail)
        add("ally", "请陆迟使回锋", "挑开索套，合力迎蟒", () => {
          mark("ready");
          begin(p, "snake", "他照你教过的姿势翻腕，索头正落进掌心。");
        });
      if (f.sold && (f.taught || f.clasp || f.rope || j.support === "lantern"))
        add("strike", "挑松青线铜扣", (f.rope ? "渡口护篓的手法 · " : "") + "截住严策，直接迎蟒", () =>
          begin(p, "snake", "铜扣一响，索套滑开了。"),
        );
      if (cord)
        add("cord", "拴索护草", "稳住锚绳，迎战青蟒", () => begin(p, "snake"));
      add("deal", "答应只取叶片", "合力退蟒 · 叶可淬脉，母根归严策", () => {
        mark("deal", "ready");
        begin(p, "snake", "他先引开蛇头。“取叶，快！”");
      });
      break;
    case "roots": {
      if (!yanHere(s)) {
        add("gather", "收起母根和蟒蜕", "带走主株", () => {
          q.essence = true;
          mark("shed");
          go("yield", "银露连叶封进药篓。你从旧网里剥下整张蟒蜕，根须还缠在指上。");
        });
        break;
      }
      function pick(save: boolean) {
        q.essence = true;
        clear("ready");
        if (save) mark("help");
        else mark("shed");
        go(
          f.deal ? "home" : "yield",
          (f.deal ? "你依约只收了叶子。" : "根叶收妥。") +
            (save
              ? "蟒蜕顺水漂远。严策攥着你的手爬上岸。“这条命，我记下了。”"
              : "你捞起整张蟒蜕。严策攀着湿石爬上岸，腕上划开一条血口。"),
          "water-drop",
        );
      }
      if (!f.deal)
        add("kill", "趁他落水按住他的手", "药工正在岸上 · 会要他的命", () => {
          mark("yanDead", "blood");
          q.essence = true;
          go(
            "yield",
            "药工慢慢退开。“他都把剑放下了。我看得清清楚楚。”",
            "failure",
          );
        });
      add("pull", "先拉严策一把", "松手，蟒蜕就漂走了", () => pick(true));
      add("shed", "捞起完整蟒蜕", "可制护臂或卖 14 石 · 顾不上严策", () => pick(false));
      break;
    }
    case "yield":
      add("sell", "卖掉母根", "得 18 石 · 不留种", () => {
        transfer(s, 18);
        go("home", "药商切断须根，数出十八块灵石。淬脉的叶子还在篓里。");
      });
      link(
        "plant",
        "交许照岚留种",
        "初次育芝早收一年",
        "home",
        "许照岚拨开湿泥，埋好母根。“叶子收好，趁着银露还在，回去淬脉吧。”",
        "root",
      );
      link(
        "save",
        "调护脉药",
        main === "breath" ? "归元息已护首息，药力不叠加" : "筑基首息引错，可护脉一次",
        "home",
        "你封好药瓶，篓里还留着淬脉的叶子。",
        "potion",
      );
      break;
    case "stream":
      add("fern", "沿冷水摸向上游", "避开假影", () => {
        q.essence = true;
        go("home", "水下只剩一株旁草。叶片足够淬脉。");
      });
      link(
        "stone",
        "伸手去捞水面白光",
        "冒险探水",
        "home",
        "白光散作泡沫。下次沿冷水摸索。",
      );
      break;
    case "cave":
      link(
        "share",
        "轮流守绳，约定分抄",
        "先拉两下试绳",
        "rope",
        "卢雁回把另一头系在腰上。“扯两下，我就拉你。”",
        "duo",
        "signal",
      );
      link(
        "race",
        "踩住干石，争先下窟",
        "抢到石眼",
        "rope",
        "你先够到了蜡封。她停在半空。“给我抄一页，成么？”",
      );
      add("let", "让她先下，独开外渠", "原件归她", () => {
        v.book = "lu";
        go("sluice", "她抱走札记。你在外渠摸到一截朽木。");
      });
      break;
    case "rope":
      if (f.duo)
        link(
          "guard",
          "依约守夜",
          "察觉暗槽与刀屑",
          "notes",
          "石上有道新刀痕。她把干纸让给你。",
          "tunnel",
        );
      link(
        "take",
        f.duo ? "趁她换班独取" : "自己取书",
        "原件可开铜环",
        "notes",
        "蜡封一裂，末页压着一道圆痕。",
        f.duo ? "lied" : "keep",
      );
      link(
        "cut",
        "割断她的绳",
        "她会负伤",
        "notes",
        "落石声停了。她拄着半截木棍，收起断绳。",
        "cut",
      );
      break;
    case "notes":
      add("burn", "记下护脉法，焚去原札", "失去铜环图，留下纸灰", () => {
        v.book = "burn";
        mark("learn", "ash");
        if (f.duo) mark("lied");
        go("sluice", "灰烬落进水里。卢雁回收起白纸，一声不响地走了。");
      });
      for (const a of ["copy", "give", "own", "leave"] as const)
        add(
          a,
          {
            copy: f.cut ? "自己抄下护脉法，带走原札" : "各抄一份，我带原札",
            give: "把原件给她",
            own: "独占整本",
            leave: "留在药床",
          }[a],
          a === "copy"
            ? f.weed || f.lied || f.cut
              ? "能学护脉法，她不肯画图"
              : "学护脉法 · 留通往晴川的地脉图"
            : a === "own"
              ? "可预开铜环"
              : "失去原件",
          () => {
            v.book = a === "give" ? "lu" : a === "leave" ? "bed" : "me";
            if (a === "copy") {
              mark("learn", "copied");
              if (!f.cut && !f.lied && !f.weed) mark("shortcut");
            }
            if (f.duo && (a === "own" || a === "leave")) mark("lied");
            go(
              "sluice",
              f.cut
                ? "她把断绳塞回你手里，扶着石壁自己走了。"
                : f.weed
                  ? "“剖叶那天，许姑娘只剩干叶给我。水路的事，你自己看吧。”"
                  : f.lied
                    ? "她把纸折了又折。“昨晚说的话，你倒忘得快。”"
                    : a === "copy"
                      ? "你按图试通三处脉门。卢雁回又添了一道水线。“往后去晴川，沿着这条找。”"
                      : "水位涨了。得先开闸。",
            );
          },
        );
      break;
    case "sluice":
      link(
        "flow",
        main === "blade"
          ? "挑开阻水木"
          : main === "spring"
            ? "催根分开白沫"
            : "循回声开启下闸",
        "水往低处走",
        "knife",
        "横闩落地。山口打听蜡封的那人，已经拔刀。",
      );
      link(
        "study",
        "先听石栏后的动静",
        "辨刀痕，再开闸",
        "knife",
        "刀鞘碰石。你先摸清了暗槽的位置。",
        "tunnel",
      );
      break;
    case "knife":
      if (v.book === "burn") {
        link(
          "ash",
          "抖落指间的灰",
          "给他看烧焦的纸角",
          "door",
          "段厉捻了捻灰，抬刀让开了路。“那买主怕是要白等了。”",
          "cutoff",
        );
        break;
      }
      if (v.book === "bed") {
        add("point", "让他看空篓", "指回药床", () => {
          v.book = "duan";
          mark("cutoff");
          go("door", "他翻过横闩奔向药床。你趁机入了石道。");
        });
        break;
      }
      add(
        "fight",
        v.book === "lu" ? "替她挡刀" : "守书迎敌",
        "提防第二合钩带",
        () => begin(p, "duan"),
      );
      if (f.tunnel || (f.signal && !f.lied && !f.cut))
        link(
          "trick",
          f.tunnel ? "敲响暗槽，引开刀尖" : "拉两下绳，换手接书",
          "保书脱身",
          "door",
          "刀落空了。卢雁回循着水声退进石道。",
          "rescued",
          "cutoff",
        );
      if (v.book === "me")
        add("give", "交出原札", "保命 · 日后可讨", () => {
          v.book = "duan";
          mark("seized", "cutoff");
          go("door", "段厉让开半步。“青嶂关。要拿回来，去那儿。”");
        });
      else
        add("walk", "独自脱身", "她得自己应敌", () => {
          if (f.cut || !f.tunnel) v.book = "duan";
          mark("cutoff", "left");
          go(
            "door",
            v.book === "duan"
              ? "石阶上传来一声闷响。他带书去了青嶂。"
              : "她护住札记，走了另一条路。",
          );
        });
      break;
    case "blade":
      link(
        "bind",
        "缚送护路执事",
        "留下回执",
        "door",
        "刀鞘上刻着青嶂关的地名。执事收了刀。",
        "caught",
        "rescued",
      );
      link(
        "free",
        "退开一步，让他走",
        "留一条生路",
        "door",
        "他收刀入鞘，扶着石栏挪开半步。“这一刀，我欠你的。”",
        "forgiven",
        "rescued",
      );
      break;
    case "door":
      if (f.lied && !f.cut && v.book === "me" && !f.guardian && !f.accused)
        add(
          "honor",
          "交出原札，补上守夜的约",
          "她带路辨阵 · 失去开环原件",
          () => {
            v.book = "lu";
            clear("lied");
            mark("shortcut", "reconciled", "trace");
            go(
              "door",
              "卢雁回翻到最后一页。“你把后半夜还我，我就信你。往里走，认准碎石往哪儿滚。”",
              "reunion",
            );
          },
        );
      if (f.spar && !f.guardian && !f.betray)
        add("friend", "请裴逐风出剑", "他破巡廊，阵枢各取一半", () => {
          mark("guardian", "sharedCore");
          begin(
            p,
            "lord",
            "裴逐风挑落石傀的左枢。“这半边我拿了。小心守台的重拳！”",
          );
        });
      add(
        "enter",
        f.guardian ? "再战守台石傀" : f.map && !f.alone ? "我来破阵，陆迟接应" : "独闯青石内府",
        f.guardian ? "沿旧路入阵" : "连过两阵 · 独得阵枢",
        () => begin(p, f.guardian ? "lord" : "idol"),
      );
      link("back", "先回山养伤", "再入耗 2 石", "home", "水路已经打通。");
      break;
  }
}
