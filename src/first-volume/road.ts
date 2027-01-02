import { techniques } from "../techniques/catalog";
import { bookReading } from "../field-signs/reading";
import { transfer } from "../economy/holdings";
import { pay, yanHere } from "./ledger";
import { stoneGate } from "../progression/trial-preparation";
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
        "伏低身子，抓牢船舷",
        "江心两名修士凌空争夺一株灵草，剑光直逼船头",
        "wave",
        "你刚伏下，青衣人便一收袖。剑风擦过头顶，缆绳应声而断！船撞上石岸，船工和药篓一齐滑向舷外。",
      );
      break;
    case "wave":
      link(
        "boat",
        "抓住船工的手",
        "长篙撑不住了，他的手还够得着",
        "shore",
        "你攥住船工的手腕，拼命往回拽。青岳宗修士一拂袖，头顶的浪墙落回江里。船工扶着篙才站稳。",
        "boat",
      );
      link(
        "basket",
        "扑过去护住药篓",
        "篓子挂在舷边，只剩一根青线绷着",
        "shore",
        "你一把抱住药篓，青线勒进掌心。青岳宗修士一拂袖，浪头落回江里。船工撑篙站稳，帮你托住篓底，你才挑松青线铜扣。",
        "rope",
      );
      break;
    case "shore":
      link("ashore", "扶稳药包，上岸", "趁船身靠稳，先离开船头", "opening");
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
            "你收好《" + name + "》。书里夹着半张灯帖，上写“日暮，演武场，凭帖观《照夜篇》”。",
            "cloth-lift",
          );
        });
      break;
    case "lamp": {
      const gap = p.cost(8, 2);
      link("settleIn", "回洞府，准备初研《" + techniques[main!].name + "》",
        (gap || "用料已齐") + " · 放下灯帖，不接押车", "home",
        "你把灯帖留在台上，沿松径找到自己的洞府。窗前有张小案，恰好摆得下一册书。", "lamp", "left");
      add("fight", "接他三剑", "破两招可先读《照夜篇》", () =>
        begin(p, "pei", "裴逐风将《照夜篇》压在灯下。“三剑，破我两剑就让你先读。”"));
      add("pledge", "约好胜者回演", "比三剑 · 输了也能跟他学步法", () => {
        mark("vow");
        begin(p, "pei", "裴逐风把剑横过来。“说定了，谁都不许藏私。”");
      });
      link(
        "pass",
        "下山看押车帖",
        "放下灯帖 · 可挣灵石，也可不接",
        "cart",
        "你放下灯帖，循着车铃走到山下。一个汉子正给药篓打结，听见脚步声便抬起头来。",
        "lamp",
      );
      break;
    }
    case "promise":
      link(
        "teach",
        "慢演落脚那一步",
        "换回锋 · 双方学招",
        "cart",
        "你把脚步放慢，裴逐风也依约拆开了回锋。两人收剑时，灯油刚好燃尽。",
        "taught",
      );
      link(
        "leave",
        f.vow ? "背约离开" : "留一手",
        "他记得这一剑",
        "cart",
        f.vow
          ? "裴逐风拦住你。“慢着！你答应过什么？”你把剑诀收回袖中。"
          : "你收起剑诀。裴逐风看了你一眼，也把剑收回鞘中。",
        f.vow ? "betray" : "keep",
      );
      break;
    case "cart":
      add("push", "与巩砚试三掌", "胜了押头车，输了守尾车", () =>
        begin(p, "gong", "巩砚一掌按住滚动的车轮。“想押头车，先让我看看你能不能稳住这车药！”"));
      link(
        "brace",
        "先帮忙加固车辕",
        "免试掌 · 押头车，约定留索",
        "cross",
        "你俯身补好车辕下的横撑。巩砚递过押帖。“你领头，我断后。说好了，索归药队。”",
        "press",
        "pledge",
      );
      link(
        "tail",
        "我守尾车",
        "免试掌 · 交妥领 6 石",
        "cross",
        "巩砚背过身，给你系紧了腰带。",
        "joint",
      );
      link(
        "pass",
        "回洞府修炼",
        "不接这趟差事",
        "home",
        "山道上，药车的铃声渐渐远了。你循松径回到洞府，把功法摊在案上。",
        "left",
      );
      break;
    case "cross":
      add(
        "save",
        art,
        (f.press ? "两月 · 头车工钱 16 石" : "两月 · 尾车工钱 6 石") +
          (j.support === "lantern" ? " · 护身诀替下照夜篇" : " · 学护身诀"),
        () => {
          mark("saved");
          if (!f.press) pay(s, "cart", "me", 6);
          go(
            f.press ? "wage" : "home",
            "车轮停稳，你赶紧挑开绳套。巩砚擦了把汗，把方才护身的步子又走了一遍。",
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
        "两月 · 弃货，领 6 石",
        () => {
          pay(s, "cart", "me", 6);
          go("home", "绳套一松，车夫滚回路上。药箱连着车子坠下了山崖。");
        },
        "",
        2,
      );
      break;
    case "wage":
      add("wage", "领工钱，回洞府", "16 石 · 索留药队", () => {
        pay(s, "cart", "me", 16);
        mark("cart");
        go("home", "巩砚把青线绕紧。“以后要用，来借。”");
      });
      for (const sell of [false, true])
        add(
          sell ? "sell" : "keep",
          sell ? "转卖给严策" : "以工钱抵索",
          (sell ? "得 22 石，严策得索" : "裂扣待修 · 另付 6 石") +
            (f.pledge ? " · 失约" : "") + " · 回洞府",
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
              ? "你替他按住伤口。陆迟用牙咬紧布结。“血止住了……多谢，手可以松开了。”"
              : "他咬着布条，一手裹住伤口。",
          );
        } else if (v.scene === "tea") {
          s.memories.letter = true;
          s.memories.confided = yes;
          if (yes) mark("invited");
          go(
            "home",
            yes
              ? "两张残图拼出一道暗渠。陆迟在渡口画了个圈。“潮退那年，咱们在这棵老树下碰头。”"
              : "他把半页水图折了回去。“后会有期。”",
          );
        } else if (v.scene === "visit") {
          s.memories.visit = true;
          if (yes) mark("arm");
          else mark("shield");
          go(
            "home",
            yes
              ? "你替他扣紧护腕。陆迟紧了紧背带。“等我回来，再去你那儿喝茶。”"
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
          v.last = "你用回锋挑开图上的绳结。陆迟学着翻腕，试到第三回才笑了。“成了。青石渡，潮退前见。”";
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
      add("go", "沿爪印上坡", "当心岩獾扑身", () =>
        begin(p, "badger", "一只幼獾钻回石缝。赤背岩獾把它掩在身后，弓背堵住了上山的窄道。"));
      break;
    case "spring":
      if (!yanHere(s)) {
        add("fight", "绕过旧网取药", "只剩青蟒守泉", () =>
          begin(p, "snake", "网底一松，青鳞蟒从泉下探出头来，身子还盘着那株凝露草。"));
        break;
      }
      add("fight", f.sold ? "抢断索头" : "抢上游", "连斗严策、青蟒 · 破两招可多回气", () =>
        begin(p, "yan", "你伸手去够凝露草，严策的袖剑横在你腕前。“叶子给你，别动我的母根！”"),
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
        add("cord", "拴索护草", "稳住锚绳，迎战青蟒", () =>
          begin(p, "snake", "你把凝露草拢进索圈。绳下青鳞一动，蟒头从泉中昂起。"));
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
      add("fern", "沿冷水摸向上游", "避开假影，击退青蟒取旁草", () =>
        begin(p,"snake","冷水漫过手腕。你拨开细根，青鳞蟒猛地从旁草下弹起！"));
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
        "你扯了两下，腰间的绳索立刻绷紧。卢雁回在上头稳稳拉住了你。",
        "duo",
        "signal",
      );
      link(
        "race",
        "踩住干石，争先下窟",
        "抢到石眼",
        "rope",
        "你踩住干石，抢先攀到药床边。脚下绳索一沉，卢雁回悬在石眼下。",
      );
      add("let", "让她先下，独开外渠", "原札与解环图归她", () => {
        v.book = "lu";
        go("sluice", "你松绳放她下去。卢雁回将蜡封札记揣入怀里，指了指脚下。“水快漫过药床了，外渠还能走么？”");
      });
      break;
    case "rope":
      if (f.duo)
        link(
          "guard",
          "依约守夜",
          "察觉暗槽与刀屑",
          "notes",
          "换班时，你摸到石栏背后的暗槽，指尖沾了新鲜的铁屑。天亮时，卢雁回捧上了札记。",
          "tunnel",
        );
      link(
        "take",
        f.duo ? "趁她换班独取" : "自己取书",
        "原件可开铜环",
        "notes",
          f.duo ? "你趁卢雁回换班取出札记。蜡封才裂，身后便响起了脚步声。" : "你从药床下抽出札记，揭开蜡封。末页压着一道铜环的印子。",
        f.duo ? "lied" : "keep",
      );
      link(
        "cut",
        "割断她的绳",
        "她会负伤",
        "notes",
          "绳索一断，卢雁回摔在石阶上。你取出札记时，她才撑着石壁站起身。",
        "cut",
      );
      break;
    case "notes":
      add("burn", "记下护脉法，焚去原札", "失去铜环图，不能解倒流闸", () => {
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
              : a === "leave" ? "不能解倒流闸" : "失去原件",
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
                ? a === "give"
                  ? "她接过原札，一瘸一拐走在前头。断绳扔在了你脚下。"
                  : "她把断绳塞回你手里，扶着石壁自己走了。"
                : a === "give"
                  ? "你把原札递过去。卢雁回拭去封皮上的水珠，把书贴身收好。"
                : a === "leave"
                  ? "你将原札塞回药床底下。水已漫到石眼边，卢雁回收起了纸笔。"
                : f.weed
                  ? "“剖叶那天，许姑娘只剩干叶给我。水路的事，你自己看吧。”"
                  : f.lied
                    ? "她把纸折了又折。“昨晚说的话，你倒忘得快。”"
                    : a === "copy"
                      ? "你按图试通三处脉门。卢雁回又添了一道水线。“往后去晴川，沿着这条找。”"
                      : "你合上札记收入怀中。卢雁回把两张空纸叠好，收回袖里。",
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
        "朽木冲出闸口。水声一低，石栏上便映出一道刀光。“从药床上来的？把札记留下。”",
      );
      link(
        "study",
        "先听石栏后的动静",
        "辨刀痕，再开闸",
        "knife",
        "你循着回声摸清暗槽，推开横闩。石栏后刀鞘一响。“那本札记，带出来了吧？”",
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
          "段厉把焦纸翻了两遍，半道铜环纹在他指间碎了。“二十块灵石……”他收刀让路。",
          "cutoff",
        );
        break;
      }
      if (v.book === "bed") {
        add("point", "让他看空篓", "指回药床，原札归他", () => {
          v.book = "duan";
          mark("cutoff");
          go("door", "段厉翻过横闩，从药床下抽出原札。趁他低头验看铜环纹，你闪进了石道。");
        });
        break;
      }
      add(
        "fight",
        v.book === "lu" ? "替她挡刀" : "守书迎敌",
        "提防第二合钩带 · 败退失札",
        () => begin(p, "duan", v.book === "lu"
          ? "你挡在卢雁回身前，架住段厉的刀。“带着札记，往后退！”"
          : "段厉刀尖一挑，直指药篓。你把藏着原札的那一侧转到身后。"),
      );
      if (f.tunnel || (f.signal && !f.lied && !f.cut))
        link(
          "trick",
          f.tunnel ? "敲响暗槽，引开刀尖" : "拉两下绳，换手接书",
          "保书脱身",
          "door",
          v.book === "lu"
            ? "段厉一刀劈在空处。卢雁回抱紧原札，抢进石道。"
            : "刀尖擦过衣襟。你护着原札闪进石道，身后传来一声懊恼的低骂。",
          "rescued",
          "cutoff",
        );
      if (v.book === "me")
        add("give", "交出原札", "失去解环图 · 转卖前可追", () => {
          v.book = "duan";
          mark("seized", "cutoff");
          go("door", "段厉验过铜环纹，收刀下山。刀鞘上刻着青嶂关的路引印。趁书还没转手，能追上他。");
        });
      else
        add("walk", "独自脱身", "留下她独自护书", () => {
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
        () => f.guardian
          ? begin(p, "lord", "你绕过倒地的石傀。石台震动，守台石傀再度合掌，挡在晶髓前。")
          : begin(p, "idol", "脚下青砖一沉，巡廊石傀横过身来。通往晶髓的路只剩它身后那一道窄缝。"),
      );
      for (const a of p.list) if (a.id === "enter" || a.id === "friend") a.blocked = stoneGate(s);
      link("back", "先回山养伤", "再入耗 2 石", "home", "水路已经打通。");
      break;
  }
}
