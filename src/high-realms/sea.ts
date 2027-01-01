import { offering } from "../insights/treasures";
import { swapNote } from "../equipment/volume-loadout";
import { cash, transfer } from "../economy/holdings";
import { lifeAt, lives } from "../timeline/cultivators";
import { auction, prepareBid, seats as auctionSeats } from "./bidding";
import type { Page } from "./page";
export function sea(p: Page) {
  const {
    s,
    v,
    b,
    show,
    add,
    go,
    next,
    has,
    fight,
    mark,
    buy,
    train,
    equip,
    main,
    su,
    he,
    qin,
  } = p;
  const o = s.outerSea,
    c = s.conclave,
    n = s.nascentSoul,
    wife = v.bond === "su",
    pledged = s.social.bonded;
  const shared = has("fordShared"),
    privateMap = has("fordKept");
  const sealOffer=offering(s,"tideSeal"), pearlOffer=offering(s,"spiritPearl");
  function temperSeal() {
    buy("temper", "温养镇潮印", sealOffer.price, sealOffer.months,
      (sealOffer.price < 2400 ? sealOffer.note + " · " : "") + swapNote(s, "tideSeal"), () => {
        o.attuned = true;
        const cast = equip("tideSeal");
        b.last = "方钮裂开，青玉从金壳中涌起，凝成一朵浪花。镇潮印已认主。" +
          (cast ? "一抬手，潮声便歇了。" : "御器已满，收回旧器再试。");
      });
  }
  function reach() {
    c.depth = 2;
    c.method = "inherit";
    o.cultivation = v.power = 600;
    c.stage = 2;
    go("bed", "两重潮声归一。金丹后期，神识已能探到沉钟底下。");
    s.sense = Math.max(s.sense, 36);
  }
  function marrow() {
    n.marrowClaimed = true;
    n.marrow = 1;
  }
  function seats(receipt = "") {
    go("ambush", receipt + "赴归潮的玉牌亮了。牌背的火纹却在逆行。");
    c.route = "current";
  }
  switch (v.scene) {
    case "shell":
      show(
        "退潮外府",
        "潮退到第一重石门。铜蟹背上嵌着一方印，印下三丈水面平如镜。浪尖浮着一页经书，竟随你的吐息起落。",
        "ruins",
        "镇潮铜蟹",
        "grand-ruins",
      );
      fight(
        "crab",
        "破铜甲",
        "镇潮铜蟹",
        275,
        40,
        (w) => {
          if (w) go("seal", "双螯顿住，铜甲裂开。浪头只容你伸手一次。");
        },
        "攻其开甲之隙",
        "beast",
      );
      break;
    case "seal":
      show(
        "镇潮印与澄息篇",
        "铜甲内壁刻着一行小篆，印镇外潮，经平内息。内府门只余一隙，另一件就要随潮卷进去了。",
        "inner",
        "",
        "grand-ruins",
      );
      for (const seal of [true, false])
        add(
          seal ? "seal" : "manual",
          seal ? "取镇潮印" : "先读《澄息篇》",
          seal
            ? "可先温印御蛟 · 另需" + cash(sealOffer.price) + "、" + sealOffer.months + "月"
            : "守后换手护身 · 暂停主修招",
          () => {
            o.cleared = 1;
            o.notice = s.month;
            o.reward = seal ? "seal" : "manual";
            o.seal = seal;
            o.manual = !seal;
            s.sense = Math.max(24, s.sense);
            if (!seal) o.method = "clear";
            go(
              "furnace",
              seal
                ? "镇潮印落掌，潮头顿住。经页从门缝滑了进去。方钮下透出一缕青光，正应着岸上的炉火。"
                : "经页贴上眉心，镇潮印沉进门后。四季潮生潮落，你换气时已能让开浪头。",
              seal ? "seal" : "still",
            );
          },
          "",
          seal ? 0 : 12,
        );
      break;
    case "furnace":
      show(
        "地火炉 · 两层火",
        qin
          ? "秦照晚把听雪横在内炉上。“两炉同开，若火往里走，先取你的东西。”她把备用炉材的价签翻过来。"
          : "内炉的火眼已裂。开炉时，须赶在火势蔓延之前取出外炉器材。",
        "forge-terrace",
        qin ? "秦照晚" : "",
        "heavens-close",
      );
      if (qin) {
        buy("help", "备材，开炉分火", 3600, 3, "护住听雪，另购炉材", () => {
          v.funds.qin += 1200;
          go(
            "forge",
            "火往内炉一扑，你抬手分开火舌。她攥住你烫红的手。“叫你别管。疼么？”",
            "qinHelp",
          );
        });
        if (main === "spring" && s.herbs >= 3)
          add("springFire", "长春引火", "耗三草，同护两炉", () => {
            s.herbs -= 3;
            go("forge", "火沿草根退尽。两只炉盖同时打开。", "qinHelp");
          });
        if (has("print") && !has("broken"))
          buy(
            "saveSeal",
            "以铜印分镇两炉",
            4800,
            3,
            "保住听雪和炉材，铜印熔毁",
            () => {
              v.marks = v.marks.filter((x) => x !== "print");
              go(
                "forge",
                "印角熔在炉底。秦照晚用刀鞘托住你的手腕。“别动。还烫。”",
                "qinHelp",
                "slowFire",
              );
            },
          );
      }
      add("mine", "先取外炉", "保住器材，省下另购花费", () => {
        transfer(s, 1200);
        go(
          "forge",
          qin ? "听雪焦了一寸。她把左手藏进袖里。" : "余火淬成一块器髓。",
          qin && s.month < 176 * 12 ? "qinHurt" : "kept",
        );
      });
      break;
    case "forge":
      show(
        "内府 · 回流",
        o.seal
          ? "鳞蛟顶起半扇门。失落的经页夹在两片金鳍间，鳍尖已穿透纸背。"
          : "门后那片水静得出奇。鳞蛟腹下一方沉印，正压住奔涌的暗流。",
        "inner",
        "内府守枢鳞蛟",
        "grand-ruins",
      );
      if (o.seal && !o.attuned) temperSeal();
      fight(
        "shell",
        "抢回潮底遗宝",
        "内府守枢鳞蛟",
        320,
        43,
        (w) => {
          if (w) {
            o.seal = o.manual = true;
            o.cleared = 2;
            go("imprint", o.reward === "seal"
              ? "经页飞回印上，水渍褪尽，露出《澄息篇》全文。"
              : "你接住镇潮印。方钮下三道水线，恰与《澄息篇》的行气图重合。");
          }
        },
        o.seal ? "破蛟取经 · 退败可再战" : "破蛟取印 · 退败可再战",
        "beast",
      );
      break;
    case "imprint":
      show(
        "澄息篇",
        "印底浮出一张沧澜拍帖。丹元将过第二道水线时，乔家仅存的一副引雷铜骨开拍。试雷可省三十六中品，渡劫可卸雷。",
        "inner",
      );
      if (!o.attuned) temperSeal();
      else if (o.method === "none")
        for (const keep of [true, false])
          add(
            keep ? "keep" : "change",
            keep ? "沿用本门心法" : "转修守中",
            keep ? "保留主修招" : "收起主修招，守后换手护体",
            () => {
              o.method = keep ? "continue" : "clear";
              b.last = "海潮平了。";
            },
            "",
            12,
          );
      else train(299, "auction");
      prepareBid(p);
      break;
    case "auction":
      show(
        "沧澜 · 引雷铜骨",
        su
          ? wife
            ? "“家里那袋石头别全押上。我也得留一根铜骨，试第四渡。”"
            : pledged
              ? "“说好各凭本事的。”她把两人的牌分开。"
              : "苏婉宁递上押金。“铜骨我也要。价高者得。”"
          : "铜骨上泛起的青火，与你在药庐所见如出一辙。",
        "golden-hall",
        su ? "苏婉宁" : "",
        "trade-moves",
      );
      auctionSeats(p);
      break;
    case "bid":
      auction(p);
      break;
    case "assembly": {
      const left = Math.max(0, o.notice! + 600 - s.month);
      show(
        "会谷 · 潮期将至",
        "潮声从谷外传来。还有 " + left + " 月开山，渡口已有各宗的飞舟。",
        "cliff",
        "",
        "last-banner",
      );
      if (v.power < 599) train(599, "assembly");
      else
        add(
          "attend",
          "乘舟入谷",
          "候至开山，途中温养神识",
          () => {
            s.sense = Math.max(30, s.sense);
            go("ford", "飞舟掠过古渡，一截青铜从逆流里翻了上来。");
          },
          "",
          left,
        );
      break;
    }
    case "witness":
      show(
        "诸宗会 · 场外第七针",
        has("wen")
          ? "你俯身探脉，一针落下，伤者的气息稳了。你认得温蘅的收势，可此人只走六针。山外一盏灯猛地亮起。"
          : "你伸手去扶。最后一针刚拔出，伤者自己站了起来。远处试法席上却有七个人同时弯下腰。",
        "court-empty-v1",
        "",
        "split-echo",
      );
      next(
        "watch",
        "循针望向试法席",
        "trade",
        su ? "苏婉宁把潮图倒过来。七道水线都通向归潮。" : "脉纹倒流进了归潮。",
        has("needle") ? "stamp" : "ink",
      );
      break;
    case "trade": {
      if (s.month >= 3960) {
        show(
          "阶下旧刻",
          "针痕还在，骆清商早已寿尽。照霜门封起了试法席。",
          "court-empty-v1",
          "",
          "one-brush",
        );
        next("refuse", "收起旧刻", "contest");
        break;
      }
      const spare =
        has("wen") &&
        s.fieldPractice?.golden?.choice !== "seek" &&
        !has("tradedShell");
      show(
        "阶下 · 一命换一针",
        spare
          ? "骆清商把一枚避雷蜕搁在你面前。壳里还有心跳。“你要结婴，拿它去。借我看一遍她收针时的手。就一遍。”"
          : "骆清商把受伤的弟子扶到廊下。“那一针，你能拔么？”弟子的手死死捂着丹田。",
        "court-empty-v1",
        "",
        "split-echo",
      );
      next("refuse", "收起药匣，赴擂", "contest", "她没再拦你。", "noSale");
      add("borrow", "向纪闻霜借半页霜法", "可在归潮护脉，约好离照归还", () =>
        go(
          "contest",
          "纪闻霜把残页折了两折。“借到离照。那页的背面，写着我师妹第一次开炉的日子。”",
          "borrowPage",
        ),
      );
      if (spare)
        next(
          "sellPrint",
          "交出回针拓本，换避雷蜕",
          "contest",
          "她当即临摹了一遍。蜕里那颗心在你手里跳了一下。",
          "tradedShell",
        );
      buy(
        "healStudent",
        "借灵材拔钉",
        main === "spring" ? 1200 : 3600,
        1,
        "只救眼前人，留下阵钉",
        () =>
          go(
            "contest",
            "弟子把阵钉推给你。“在下还要上台，若碰见了，我不会留手。”",
            "studentPin",
          ),
      );
      if (has("proof"))
        next(
          "charge",
          "当众展开桑月的账",
          "contest",
          "她撤去私炉。灯下的脉案一张张摊开。",
          "frostDebt",
        );
      break;
    }
    case "champion": {
      const here = s.month < lives.gu.end;
      show(
        "诸宗会 · 最后一席",
        here
          ? shared
            ? "顾沧遥将公图压在掌下。“古渡第三痕，你画得准。回舟的下游归我守。这一掌，敢不敢赌潮眼？”"
            : privateMap
              ? "顾沧遥掌心三道水痕，与你袖里的私图严丝合缝。“原来你也摸清了这一路。来，赌一回潮眼！”"
              : lifeAt(lives.gu, s.month).stage === "元婴"
                ? "顾沧遥将潮铃悬在掌上，满谷水声一静。“就用金丹后期的掌力。你若接得住，便请先择。”"
                : "顾沧遥卷起衣袖，掌心三道裂口。“你已能入谷。这一掌，赌的是下一回碎丹用的潮眼。”"
          : "前代擂主的掌痕还在。一波回潮压下，紧接着又是一波。",
        "court-empty-v1",
        here ? "顾沧遥" : "",
        "last-banner",
      );
      fight(
        "champion",
        "争魁首",
        here ? "顾沧遥" : "回潮掌印",
        472,
        54,
        (w) => {
          if (w) {
            c.wins = 3;
            go(
              "prize",
              "第三道掌风没能落地。满谷飞剑翻转，剑尖齐齐朝下。",
              "peak",
            );
          } else {
            seats();
            b.last = "你仍能入谷。首选权归了别席。";
          }
        },
        "胜选凝神原卷或还神莲种，退败皆失" + (has("fordRule") ? " · 铜尺旧印可拆前三合" : ""),
        here ? "human" : "array",
      );
      if (s.journey.branch === "none")
        add(
          "pledgeSea",
          "应澄渊宗之邀，入外海别院",
          "让出头名，得阵材与宗库席位",
          () => {
            transfer(s, 2400);
            mark("sectSeat");
            seats();
            b.last =
              "执事接下玉牌。你的名字落进外海别院的名册，案上多了一匣阵材。";
          },
        );
      add("retire", "持牌入谷", "保留正门资格，放弃原卷和莲种", seats);
      break;
    }
    case "prize":
      show(
        "诸宗会 · 魁首",
        s.name +
          "的名字高悬榜首。潮眼只结了一颗还神莲子。凝神原卷仅展半幅，余下的字，竟随潮汐一笔笔浮在莲叶背面。",
        "court-empty-v1",
        "",
        "honoured-guests",
      );
      add("prizeArt", "先参凝神原卷", "长关行功更快，莲种留给下席", () => {
        mark("bloodLesson", "windTheory");
        seats("卷中潮息沉入丹田。隔席伸来一只手，摘走了莲子。");
      });
      add("prizeRoot", "收莲种，认下药床", "可栽还神莲，失丹后有药重炼 · 让出原卷", () => {
        mark("plantGift", "windTheory");
        seats("药床落了你的印。莲子入匣，原卷传向下一席。");
      });
      buy(
        "tideScript",
        "留守潮眼，以莲叶参经",
        2400,
        60,
        "守阵五年 · 得莲种与行功法，温珠省一半灵石",
        () => {
          mark("bloodLesson", "plantGift", "windTheory");
          seats("第五年大潮，叶背最后一笔写尽。你收起莲种，丹田里也有了潮声。");
          b.cue = "discern";
        },
      );
      break;
    case "contest": {
      const absent =
        !c.wins && s.month >= lives.ye.end && v.duel?.name !== "叶问苓";
      const name = absent
        ? "倒潮遗阵"
        : c.wins === 0
          ? "叶问苓"
          : he
            ? "贺崇"
            : "纪闻霜";
      show(
        "争席 · " + c.wins + " 胜",
        absent
          ? "叶问苓的席位已空。十二支潮尺仍依她生前的手法结阵。破阵算一胜，两胜得引路牌。"
          : !c.wins && shared && s.month < lives.ye.end
            ? "叶问苓轻敲尺背。“第三痕在这儿。台上我可要先借它一步。台下的约，照旧。”两胜得引路牌。"
            : !c.wins && privateMap && s.month < lives.ye.end
              ? "叶问苓一眼认出你袖口的潮痕。“那一笔，你到底没肯落在公图上。”两胜得引路牌。"
              : (name === "叶问苓"
                  ? "叶问苓将潮尺往台上一搁。“两胜得引路牌。头一场，我来。”"
                  : name === "贺崇"
                    ? "贺崇的剑鞘压住了牌角。“你还差一胜。我也想赶这趟船。”"
                    : "纪闻霜拂去牌上的薄霜。“你我之间，谁赢，谁持牌入谷。”") +
                (privateMap ? "袖底第三痕转亮，不必等末舟了。" : "若让席，须等退潮时的末舟。"),
        "court-empty-v1",
        absent ? "" : name,
        "last-banner",
      );
      fight(
        "contest",
        "登台争席",
        name,
        c.wins ? 409 : 338,
        c.wins ? 49 : 45,
        (w) => {
          if (w) {
            c.wins++;
            transfer(s, 2400);
            if (c.wins === 2) {
              go("champion", "两胜在手，谷门已开。有人仍站在擂上等你。");
            } else b.last = "取首胜，收下本场灵石。";
          }
        },
        !c.wins && shared && s.month < lives.ye.end
          ? "她借潮抢先一合 · 胜得 2400 石"
          : "每胜得 2400 石，败可再约",
        absent ? "array" : "human",
      );
      if (privateMap)
        add(
          "slipCurrent",
          "按私图逆行三步",
          "三月入谷 · 让席，无赏，失去内府先手",
          () => go("ambush", "第三道水痕尽头，藏着一线火光。", "spare"),
          "",
          3,
        );
      add(
        "wait",
        "让席走退潮水路",
        "无赏，失去内府先手",
        () => {
          go("ambush", "末舟已至。有人正沿炉纹追来。", "spare");
        },
        "",
        18,
      );
      break;
    }
    case "ambush":
      show(
        "回舟 · 火纹",
        (shared
          ? s.month < lives.gu.end && s.month < lives.ye.end
            ? "上游尺鸣，下游掌响。叶问苓和顾沧遥依约分开两道火索。"
            : "古渡公图还在传抄。两岸守渡人循第三痕，分开了两道火索。"
          : "") +
          (has("qinHelp") && qin
            ? "烈火刚扑到后颈，听雪已从你肩上斩过去。“一命还一命。愣什么，走！”"
            : shared
              ? "最后一道火索循炉纹绞来，另一头没入水下的蚌壳。"
              : "水下蚌壳一开，三道火索穿透船底，沿你在外府沾过的炉纹绞上来。"),
        "cliff",
        has("qinHelp") && qin ? "秦照晚" : "",
        "iron-pass",
      );
      fight(
        "ambush",
        "循火索破蜃影",
        "七火阵",
        401,
        49,
        (w) => {
          if (w && su) v.diveBy = s.month + 36;
          if (w)
            go(
              "pearl",
              "火索一断，蜃母松开长腕。定神珠滚进你掌心，蚌壳沉入水底。",
              has("qinHelp") && qin ? "qinReturn" : "ink",
            );
        },
        shared ? "公图合守，前两合减轻火势" : "破开追火纹",
        "array",
      );
      break;
    case "pearl": {
      const lotus = has("bloodLesson") && has("plantGift");
      const saved = lotus ? pearlOffer.price / 2 : 0;
      show(
        "归潮 · 定神珠",
        (lotus
          ? "珠心的《抱元凝神录》亮了。潮眼守了五年才读完的那一行，恰好补上珠心的缺口。"
          : "你托起定神珠，水里同时抬起两只手。《抱元凝神录》刻在珠心。") +
          (v.diveBy
            ? "婉宁约你第 " + v.diveBy + " 月前到石盏。温珠须" + pearlOffer.months + "个月。"
            : ""),
        "vault",
        "",
        "grand-ruins",
      );
      for (const keep of [true, false])
        buy(
          keep ? "inherit" : "still",
          keep ? "承接现行功法" : "转抱元守神法",
          pearlOffer.price - saved,
          pearlOffer.months,
          (lotus ? "莲文合珠，阵费减半 · " : "") +
            pearlOffer.note + (keep ? "，保留现行招式" : "，辨后守护心念") + " · " + swapNote(s, "spiritPearl"),
          () => {
            if (has("spare")) {
              c.route = "shelter";
              mark("pearl");
            }
            c.depth = 1;
            c.attuned = true;
            equip("spiritPearl");
            go(
              "mirror",
              (lotus ? "叶脉没入珠心，省下" + cash(saved) + "。" : "") + "水下传来一声沉钟。",
              keep ? "lore" : "ward",
            );
          },
        );
      break;
    }
    case "mirror":
      if (v.diveBy && s.month > v.diveBy && su) {
        show(
          "归潮 · 灯尽",
          "水面飘着纸灰。烧焦的图角还压在尺下。“我自己上来了。石盏已空，不用再下去。”",
          "infant-mirror",
          "",
          "one-brush",
        );
        add("dive", "捡起烧断的图角", "错过勘脉，须另寻灵髓", () => {
          delete v.diveBy;
          go("bell", "她用最后一张图斩开了那道影子。", "suLoss", "suMissed");
        });
        break;
      }
      show(
        "归潮 · 两岸",
        su
          ? wife
            ? "“你答慢些。我摸得出你的手，底下那东西也学得会。”"
            : pledged
              ? "“回来有句话要同你说。若两点都亮了，先别拉。”"
              : "“我要留下七盏灯的位置。你取灵髓，我画完这笔就走。”"
          : "石盏下有七根线。水下亮起了与岸上一模一样的灯。",
        "infant-mirror",
        su ? "苏婉宁" : "",
        "shared-tea",
      );
      add("dive", "守住石盏", "分辨两岸的灯影", () => {
        delete v.diveBy;
        go("echo", "第一滴灵髓落下。两点一齐亮了。");
      });
      if (su)
        add("outside", "从另一岸入阵", "她自行脱身，失去首瓶", () => {
          delete v.diveBy;
          go(
            "bell",
            "你截断外阵，纸火从水底浮了上来。她烧掉潮图，独自上岸。",
            "suLoss",
          );
        });
      break;
    case "echo":
      show(
        "空瓶",
        su
          ? "“拿到了。走吧。”她晃了晃空瓶。石盏底下，刻着她名字的瓶子还在。水底有人把尺横了过来。"
          : "一只空瓶浮出水面，水底还压着一只。瓶身上有七个人名。",
        "infant-mirror",
        su ? "苏婉宁" : "",
        "split-echo",
      );
      next(
        "tap",
        "多叩半拍",
        "rescue",
        su
          ? "脚下回了半拍。她抹掉亲手画的水路，把盘按到底。七盏灯逐一暗了。"
          : "七道脉影各自散开。",
        "map",
      );
      next(
        "pull",
        "拉紧岸上的绳",
        "rescue",
        "整条手臂骤然发麻。绳下传来七道脉搏。",
        "broken",
      );
      break;
    case "rescue": {
      show(
        "最后一根线",
        su
          ? "尺锋划开了婉宁左腕。一根线从鸦面铁判指间垂下，死死咬住她的影子。石盏满了。"
          : "鸦面铁判抬起铁掌，七根线牵着七道脉影浮出水面。灵髓只够灌满一瓶。",
        "infant-mirror",
        su ? "苏婉宁" : "",
        "heavens-close",
      );
      const both =
        has("map") &&
        !has("broken") &&
        (has("innerJade") ||
          has("copper") ||
          (has("suTrade") && wife) ||
          (main === "breath" && s.sense >= 30));
      fight(
        "mirror",
        su ? "下水断线" : "斩断铁判牵丝",
        "照神阵",
        422,
        50,
        (w) => {
          if (!w) {
            if (su) mark("suLoss");
            go(
              "bell",
              su
                ? "水里腾起纸灰。她烧了图，自己斩断了最后一根线。灵髓沿断线沉到钟底，神识已探不到了。"
                : "石盏已碎。灵髓沿断线沉到钟底，神识已探不到了。",
              "broken",
            );
            return;
          }
          if (both) marrow();
          if (su) mark("suAid");
          go(
            "bell",
            "铁指一松，丝线尽断。" + (su ? "脚下一空，婉宁反手拉住了你。" : "石盏裂开。") +
              (both ? "两道水光交错，灵髓封进瓶底。" : "灵髓沉到了神识探不到的钟底。"),
            "saved",
          );
        },
        both ? "胜可兼收灵髓，败则失药" : "灵髓会沉入钟底，离照另有主药",
        "array",
      );
      add("first", "先封灵髓", su ? "她须烧图自救" : "七道脉影涌入深处", () => {
        marrow();
        go(
          "bell",
          su ? "纸灰浮起来。她独自游上岸，把断尺收进袖里。" : "灵髓入瓶。",
          "suLoss",
        );
      });
      break;
    }
    case "bell":
      show(
        "第四声钟",
        has("echoArt")
          ? "第四声回响直抵钟腹。替劫灯中，一点火正顺着水往上烧。"
          : "三舟碑上只刻了三个名字。碑下一大两小三口钟，却响了四声。分潮符飘向玉简，大钟腹里亮起一盏替劫灯。",
        "sea-doors",
        "沉钟阵",
        "split-echo",
      );
      fight(
        "bell",
        has("echoArt") ? "循回响震出灯芯" : "追分潮符，先破三应铜钟",
        "沉钟阵",
        [367, 460],
        52,
        (w) => {
          if (w) {
            if (has("spare")) {
              o.cultivation = v.power = 599;
              go("bed", "三钟声歇，水底另有一块石碑，刻着破关的心诀。", "bell");
            } else {
              reach();
              if (has("ward")) c.method = "still";
            }
          }
        },
        has("echoArt") ? "循钟耳水纹辨真响" : "争截潮先手，放弃钟下旧事",
        "array",
      );
      if (!has("undertow"))
        next(
          "listen",
          "潜入钟下听第四声",
          "tomb",
          "分潮符被人抢去。碑下红缆一紧，露出半艘沉舟。",
          "undertow",
        );
      break;
    case "bed":
      show(
        "岸上 · 第四渡",
        su
          ? has("suLoss")
            ? (n.marrow ? "“你那瓶，收好了。”" : "") + "她摊开空白的图纸。“往后这一段，我自己重画。”"
            : wife
              ? "“这回是我先握住你的。”她笑了一下，又低头看那截断尺。"
              : pledged
                ? "“我想过了。等我把这张图画完，你还愿不愿意同我回去？”"
                : "“落款留两行吧。你破阵，我画图。谁也别占谁的。”"
          : "岸边的灯已熄了。灯座下刻着阮芷的名字。",
        "cliff",
        su ? "苏婉宁" : "",
        "one-brush",
      );
      if (has("spare") && c.stage < 2) {
        fight(
          "current",
          "以散修身试破关碑",
          "归潮碑灵",
          462,
          53,
          (w) => {
            if (w) {
              mark("second");
              reach();
              if (has("ward")) c.method = "still";
              go("he", "孤身走通退潮水道。", "stage2");
            }
          },
          "未夺席，走退潮古道",
          "array",
        );
        break;
      }
      next(
        "shore",
        "翻看灯座",
        "he",
        "灯座下刻着阮芷的名字。",
        su && !has("suLoss") ? "together" : "suClosed",
      );
      break;
  }
}
