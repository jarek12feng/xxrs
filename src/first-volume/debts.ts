import type { State } from "../world";
import type { Page } from "./actions";
import { activityInterruption } from "../scene-activity";
import { firstRosterEnds } from "../timeline/first-roster";
import { pay, stock, names } from "./ledger";
import { begin } from "./combat";

export function settle(s: State, old: State, id: string) {
  const v = s.qiJourney.volume!,
    f = v.flags,
    e = v.economy,
    b = old.qiJourney.volume!,
    m = s.month;
  if (
    (b.scene === "cart" && id === "pass") ||
    (b.scene === "cross" && !b.flags.press && id === "save")
  )
    pay(s, "cart", "gong", 16);
  if (b.scene === "flight" && id === "cart" && f.broken) f.beltKnot = true;
  if (b.scene === "cross" && id === "cut") e.cord = "cart";
  if (b.scene === "wage") {
    if (id === "keep") e.cord = "me";
    if (id === "sell") e.cord = "yan";
  }
  if (id === "mend" || (id === "pei" && b.scene !== "flight")) f.peiPaid = true;
  if (id === "loan") e.cord = "me";
  if (
    (b.scene === "forge" && id !== "contest") ||
    (b.scene === "duel" && b.foe === "smith" && v.scene !== "duel")
  ) {
    if (f.order) e.iron = "me";
    else if (id === "vialFirst") {
      e.iron = "xu";
      pay(s, "xu", "smith", 24);
      e.poison = 1;
    } else {
      e.iron = "pei";
      pay(s, "pei", "smith", 24);
    }
  }
  if (v.book === "duan" && b.book !== "duan") e.bookSale = m + 12;
  if (b.scene === "rope" && id === "cut") {
    e.hurt = m + 6;
    pay(s, "lu", "xu", 8);
  }
  if (b.scene === "roots" && id === "shed") {
    e.yanHurt = m + 6;
    pay(s, "yan", "xu", 6);
  }
  if (b.scene === "split" && f.lost && !f.dropped && !e.swallow && !f.yanDead)
    e.swallow = m + 12;
  if (b.scene === "split" && id === "self" && f.offer && !f.lost)
    f.chiDebt = true;
  if (v.scene === "home" && f.broken && !f.report && s.qiJourney.gates) {
    f.report = true;
    v.last +=
      " 巩砚送回一张空押帖。“伤员要下山，我手里没索。那趟差事先别来了。”";
  }
  if (f.sworn && id === "pill" && !s.pills) {
    delete f.sworn;
    f.chiDebt = true;
    s.story.trust = 0;
    s.story.luchi = "distant";
    v.last += " 瓶口的双印裂了。陆迟留在案上的那页字据还在。";
  }
  if (b.scene === "duel" && b.foe === "heron" && f.paid)
    e.north = s.pills > old.pills ? "used" : "disciple";
  if (f.herb && !b.flags.herb && !b.flags.mature && e.north === "none")
    e.north = "me";
  if (!f.herb && e.north === "me") e.north = "used";
  if (!b.flags.lostRace && f.lostRace) v.last += " " + stock(s);
  if (!b.flags.race && f.lostRace && e.ready && id !== "fundBottle")
    v.last +=
      " 北坡双叉芝已送到" +
      (e.north === "shop" ? "药行" : "宗门") +
      "，第" +
      e.ready +
      "月出炉。";
  if (e.seller === "duan" && b.economy.seller !== "duan")
    v.last += " 书商捎话，段厉刚拿走二十石，原札在铺里。";
  if (
    b.economy.north === "shop" &&
    e.north !== "shop" &&
    b.scene !== "auction" &&
    id !== "open" &&
    e.north !== "burn"
  )
    v.last += e.north === "pei" || e.north === "yan" || e.north === "chi"
      ? " 药行落槌，" + names[e.north] + "取走了封瓶。" + (s.pills || f.herb || f.crop ? "" : "药圃还可育芝。")
      : " 无人应价，药行收回了封瓶。";
  if (f.studyAway && !b.flags.studyAway)
    v.last += " 裴逐风付了二十四石，随剑队出海访师去了。";
  if (f.fail && !b.flags.fail)
    v.last += " 陆迟的信纸上沾着血。“旧伤压不住，药力散了。我得再找一株芝。”";
  if (e.exit && !b.economy.exit)
    v.last +=
      m <= 240
        ? " 飞剑带来陆迟的字条。“我成了。去黑风岭时，记得等我。”"
        : " 陆迟来信。“我成了。雾岭见。”";
  if (e.exit && m >= e.exit && old.month < e.exit) v.last += " 陆迟已往雾岭。";
  if (e.swallow && m >= e.swallow && old.month < e.swallow)
    v.last += " 渡口捎信，严策已经服丹。";
}
export function hasDebts(s: State) {
  const v = s.qiJourney.volume!,
    f = v.flags,
    e = v.economy;
  return !!(
    f.sworn ||
    (f.cut && !f.luPaid) ||
    f.broken ||
    (f.betray && !f.studyAway) ||
    f.chiDebt ||
    (f.blood && !f.atoned) ||
    v.book === "me" ||
    v.book === "vendor" ||
    v.book === "duan" ||
    (e.swallow && s.month >= e.swallow + 12 && !f.settled) ||
    (f.caught && !f.witness) ||
    (!s.realm && f.forgiven && !f.escort && !f.due) ||
    (f.fail && !f.repaid) ||
    (f.yanDead && !f.buried) ||
    (s.realm &&
      !f.delivered &&
      f.map &&
      (!e.exit || s.month < e.exit) &&
      s.story.luchi === "companion" &&
      !f.chiDebt &&
      !f.repaid &&
      !f.gift) ||
    (s.realm && f.sold && !f.yanDead && !f.boughtBack && !e.swallow)
  );
}
export function mayRevisit(s: State) {
  return (
    s.realm === 1 &&
    s.qiJourney.volume?.scene === "done" &&
    s.month < firstRosterEnds &&
    s.foundationJourney.location === "home" &&
    s.rift?.phase !== "active" &&
    !activityInterruption(s) &&
    hasDebts(s)
  );
}
export function debts(p: Page, atPass = false) {
  const { s, v, q, add, mark, f, go, link, cost, clear } = p,
    e = v.economy;
  function returnBook() {
    if (q.narrative.notes !== "claimed") return;
    if (!f.cut && !f.weed && !f.accused && !f.lied) {
      mark("reconciled", "shortcut");
      clear("lied");
    }
    q.narrative.pursuit = s.realm && f.reconciled ? "returned" : "escaped";
  }
  const after = atPass || v.scene === "reckon",
    dest = after ? "land" : "home";
  if (!atPass && v.scene === "done" && mayRevisit(s))
    link(
      "revisit",
      "循旧帖故地重游",
      "走访故人",
      "reckon",
      "你沿旧路落回山口。",
      "revisit",
    );
  if (v.scene === "blade") {
    if (!f.duanPaid)
      add("execute", "斩杀已弃刀的段厉", "关口药工会作证", () => {
        mark("blood", "duanDead");
        go("door", "刀落在石壁下。挑担人退到路口，记下你的模样。", "failure");
      });
    add(
      "ask",
      "先问收书人",
      "记下书铺与价钱",
      () => {
        mark("tracked");
        go(
          "blade",
          "“西街青布幌子，二十石一本。刀口都对着我了，你还怕我哄你？”",
        );
      },
      f.tracked ? "已留下口供" : "",
    );
    if (!f.duanPaid)
      add("restitution", "让他赔医药钱", "段厉交出 8 石，归还伤者", () => {
        pay(s, "duan", f.cut || v.book === "lu" ? "lu" : "me", 8);
        mark("duanPaid");
        go(
          "blade",
          f.cut || v.book === "lu"
            ? "段厉把药钱放到卢雁回脚边。“是我先拔的刀。”"
            : "他从刀柄里抠出八枚灵石，推到你面前。",
        );
      });
    if (f.duanPaid && f.tracked)
      add("escort", "叫他带路赎过", "只替你断后一次", () => {
        mark("forgiven", "rescued", "escort");
        go("door", "段厉反握刀柄。“我开路。过了这一关，刀就得还我。”");
      });
    return;
  }
  if (v.scene === "home" || v.scene === "flight") {
    if (hasDebts(s))
      link(
        "debts",
        v.scene === "home" ? "循旧事访人" : "御剑去赴旧约",
        e.seller === "duan"
          ? "西街书商有原札"
          : f.chiDebt
            ? "陆迟还留着字据"
            : f.cut && !f.luPaid
              ? "断绳与药钱"
              : "查旧物，问故人",
        v.scene === "home" ? "debts" : "reckon",
      );
  }
  if (
    (v.scene === "debts" || (v.scene === "door" && !f.guardian)) &&
    f.forgiven &&
    !f.escort &&
    !f.due
  )
    add(
      "guard",
      v.scene === "door" ? "叫住段厉，雇他断后" : "雇段厉护一次山路",
      "付 8 石 · 拦严策或护芝一次",
      () => {
        pay(s, "me", "duan", 8);
        mark("escort", "hiredDuan");
        if (v.scene === "door")
          go(
            "door",
            "段厉接住钱袋，又往回走了两步。“那一刀我记着。你去开匣，敢伸手的交给我。”",
          );
        else go(dest, "他掂了掂钱袋。“山口等你。过了山口，咱们就各走各的。”");
      },
      cost(8),
    );
  if (v.scene === "door" && v.book === "duan" && e.bookSale > s.month)
    add(
      "chase",
      "追到青嶂关",
      "趁原札还没转手 · 2 月",
      () => {
        e.bookSale = 0;
        v.book = "me";
        q.narrative.pursuit = "escaped";
        mark("tracked");
        begin(p, "duan", "关口，段厉把原札压在刀下。“还来？”");
      },
      e.bookSale <= s.month + 2 ? "已赶不上" : "",
      2,
    );
  if (
    (v.scene === "home" && f.chiDebt && s.pills > 0) ||
    ((after || v.scene === "debts") && (f.chiDebt || (f.fail && !f.repaid)))
  ) {
    add(
      v.scene === "home" ? "keepWord" : "chi",
      f.chiDebt ? "兑现旧约，交丹给陆迟" : "补给陆迟一枚丹",
      "一枚丹 · 另觅主药",
      () => {
        s.pills--;
        if (f.fail) mark("healed");
        clear("chiDebt", "fail");
        mark("repaid");
        s.story.luchi = "companion";
        v.deadline = s.month + (f.injured ? 24 : 12);
        go(
          dest,
          "他把旧信铺在膝上，过了许久才接瓶。“这回，等我出关。”",
          "reunion",
        );
      },
      s.pills ? "" : "须有一枚筑基丹",
    );
  }
  if (v.scene !== "debts" && !after) return;
  if (f.sworn) {
    add(
      "waitSeal",
      "等到开封之约",
      Math.max(0, v.deadline - s.month) + " 月 · 再议归属",
      () => go(v.scene, "陆迟如约到了。“瓶口还好好的。你先说。”"),
      s.month >= v.deadline ? "已经到期" : "",
      Math.max(0, v.deadline - s.month),
    );
    if (s.month >= v.deadline) {
      add("keepSeal", "商定我先服药", "解除封印 · 陪他求药", () => {
        clear("sworn");
        go(dest, "陆迟亲手揭下封条。“那我等你出关。别忘了捎我一程。”");
      });
      add(
        "giveSeal",
        "依约给陆迟",
        "交出一丹",
        () => {
          s.pills--;
          clear("sworn");
          mark("gift");
          s.story.choice = "gift";
          v.deadline = s.month + 12;
          go(dest, "他把两枚指印收在一起。“我先走这一步。”");
        },
        s.pills ? "" : "须有筑基丹",
      );
    }
  }
  if (f.blood && !f.atoned && (!f.yanDead || f.buried))
    add(
      "atone",
      "去关口认下旧案",
      "付 24 石抚恤，证词留案",
      () => {
        pay(s, "me", "cart", 24);
        mark("atoned");
        go(dest, "执事把钱交给了苦主。“往后的路，你自己好好走。”");
      },
      cost(24),
    );
  if (
    after &&
    f.map &&
    (!e.exit || s.month < e.exit) &&
    s.story.luchi === "companion" &&
    !f.chiDebt &&
    !f.delivered &&
    !f.repaid &&
    !f.gift
  )
    add("flyChi", "载陆迟过雾岭", "送他去寻父", () => {
      mark("delivered");
      go(
        dest,
        "山尖没入云雾。陆迟扯紧你的袖子。“慢点……底下那间屋，我认得！”",
        "sword-passing",
      );
    });
  if (after && f.sold && !f.yanDead && !e.swallow && !f.boughtBack)
    add(
      "buy",
      "向严策买回缚风索",
      "原价加修扣钱 · 28 石",
      () => {
        pay(s, "me", "yan", 28);
        mark("boughtBack", "hired", "repair");
        e.cord = "me";
        s.treasures.owned.cord = 1;
        go(dest, "严策拆掉青线。“当年我付了二十二，修扣又赔了六。如今两清。”");
      },
      cost(28),
    );
  if (f.broken)
    add(
      "cart",
      "补一根缚风索",
      "16 石 · 交给车行",
      () => {
        pay(s, "me", "cart", 16);
        clear("broken");
        if (after) mark("beltKnot");
        go(
          dest,
          after
            ? "巩砚解下接绳的腰带，慢慢拆开活扣。“结要朝外。手冻僵了，咬着也能解。”"
            : "巩砚试过绳结，才把押帖还给你。“下趟，还敢站头车么？”",
        );
      },
      cost(16),
    );
  if (f.betray && !f.studyAway)
    add("pei", "当众补演那半步", "失约的旧事当众说清", () => {
      clear("betray");
      mark("taught", "peiPaid");
      go(
        dest,
        "裴逐风盯着你的鞋尖。“那晚我等到灯油都干了……再走一遍，我跟着你。”",
        "reunion",
      );
    });
  if (f.cut && !f.luPaid)
    add(
      "lu",
      "还她药钱和一段新绳",
      "8 石 · 旧伤难消",
      () => {
        pay(s, "me", "lu", 8);
        mark("luPaid");
        go(
          dest,
          "卢雁回收下药钱，退回新绳。“山里摔过那一回，我就只用自己结的绳了。”",
        );
      },
      cost(8),
    );
  if (v.book === "me")
    add(
      "return",
      "把原札还给卢雁回",
      f.learn ? "所学仍在" : "交还唯一原件",
      () => {
        v.book = "lu";
        returnBook();

        go(
          dest,
          f.cut
            ? s.month < e.hurt
              ? "她用左手接书，右臂还没抬起来。"
              : "她接了书。袖口退下去，露出腕上的一圈旧疤。"
            : f.weed || f.lied || f.accused
              ? "她把书贴在胸口，独自走下石阶。"
              : "她仔细抚平最后一页。“往北走，沿干涧。这里，我替你补两笔。”",
          "reunion",
        );
      },
    );
  if (v.book === "vendor") {
    if (e.seller === "me" && !f.accused)
      add("lie", "告诉她，札子被抢了", "书铺留有收据", () => {
        mark("accused", "lied");
        clear("shortcut");
        go(
          dest,
          "她抽出一张收条。“二十石。那贼连你的落款也抢去了？”",
          "failure",
        );
      });
    add(
      "redeem",
      "循收据赎回原札",
      "24 石 · 物归卢雁回",
      () => {
        pay(s, "me", "dealer", 24);
        v.book = "lu";
        e.seller = "none";
        returnBook();

        go(
          dest,
          f.accused || f.lied || f.cut || f.weed
            ? "她隔着门收了书，没再请你进去。"
            : "“你真把它找回来了？”卢雁回挑亮灯芯，在图上勾出一条干涧。",
        );
      },
      cost(24),
    );
  }
  if (v.book === "duan" && (after || e.bookSale > s.month + 2))
    add(
      "trace",
      "截住卖书的段厉",
      after ? "御剑拦路 · 归还失主" : "两个月 · 在转手前追回",
      () => {
        e.bookSale = 0;
        v.book = "lu";
        returnBook();
        if (!f.cut && !f.weed && !f.lied && !f.accused) mark("shortcut");
        go(
          dest,
          "你堵住书铺的门。段厉看了眼街口的执事，把原札塞回卢雁回手里。",
        );
      },
      "",
      after ? 0 : 2,
    );
  if (e.swallow && s.month >= e.swallow + 12 && !f.yanDead && !f.settled)
    add(
      "yan",
      "赴严策的渡口之约",
      after ? "同辈相见" : "问前辈出关心得",
      () => {
        mark("settled");
        s.sense = Math.max(s.sense, 8);
        go(
          dest,
          (after ? "两人并肩落在渡头。" : "严策御剑落下，按住你的脉门。") +
            (f.sold
              ? "“这索当年花光了我全部家底，连船钱都得再挣。”"
              : "“还记得那座石台么？”") +
            "他把行气的次序演了一遍。",
        );
      },
    );
  if (f.yanDead && !f.buried)
    add(
      "bury",
      "送遗物回渡口",
      "付 12 石安葬 · 证词仍在",
      () => {
        pay(s, "me", "cart", 12);
        mark("buried");
        go(dest, "药工把遗物放在碑前。“我只说亲眼看见的。”");
      },
      cost(12),
    );
  if (f.caught && !f.witness)
    add("witness", "去青嶂作证", "替失主认刀", () => {
      mark("witness");
      go(
        dest,
        "老药工从一排刀鞘里认出缺口，指着它，手还在发抖。执事收好了两份证词。",
      );
    });
  link(
    "back",
    "收起旧帖",
    "改日再说",
    f.revisit ? "done" : after ? "flight" : "home",
  );
}
