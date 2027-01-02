import { forgeBlade, lotusWindow } from "./tide-blade";
import { wield } from "../insights/combat";
import { oldPractice } from "../relationships/visits/inheritance";
import { trialBeat } from "../combat";
import { thunderLesson } from "../combat/thunder-pressure";
import { thunderForce, wardHint } from "./ordeals";
import { releaseSu, marrySu } from "../relationships/replies";
import { answerHeart, heartMemory } from "./heart-mirror";
import { items } from "./page";
import { transfer } from "../economy/holdings";
import { oldDebts } from "./fourth-bell";
import { frostAlive } from "./lives";
import { eligible } from "../ties/record";
import {
  hasThunderShell,
  thunderShellBenefit,
} from "../nascent-soul/thunder-shell";
import { nascentLifespanGain } from "../nascent-soul/thunder-state";
import type { Page } from "./page";

export function formation(p: Page) {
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
    main,
    su,
    he,
    qin,
  } = p;
  const l = s.lizhao,
    n = s.nascentSoul,
    t = n.thunder,
    c = s.conclave,
    o = s.outerSea;
  const wife = v.bond === "su",
    promised = s.social.bonded && !wife;
  const affordBoth = has("root") && !has("rootUsed") && s.herbs >= 2;
  function enter() {
    v.due = s.month + lotusWindow;
    l.route = "independent";
    l.outerCleared = true;
    s.itemGrowth.golden.heard = true;
    go("pactPort", "六个月后，净莲开第一炉。");
  }
  function harvest() {
    l.cleared = true;
    l.reagent = 1;
    go("assay", "药液入瓶。瓶底的旧刻上还留着半滴试液。");
  }
  if (oldDebts(p)) return;
  switch (v.scene) {
    case "he":
      show(
        "替劫灯 · 末席",
        has("echoArt")
          ? he
            ? "贺崇已取走独传。听到第四声，他把玉简收进袖里。“她说……灯点上了么？”"
            : "水底传来一声回响，石龛空了。"
          : he
            ? "贺崇翻过石龛，截潮独传只有一份。灯芯另一头连在他弟子的腕骨上。阮芷开口道：“师父，说好是我自己上台。”"
            : "龛里的独传已被取走，只剩阮芷亲手掐断的半截灯芯。",
        "vault",
        he ? "阮芷" : "",
        "split-echo",
      );
      if (he && has("echoArt")) {
        next(
          "hearHe",
          "告诉他，第四舟回来了",
          "wick",
          "他按住右手。阮芷放下灯，去扶他的剑。",
          "heHelp",
        );
      } else if (he) {
        fight(
          "he",
          "与贺崇争独传",
          "贺崇",
          499,
          55,
          (w) => {
            if (w) go("wick", "截潮剑横在手里，阮芷的灯却更亮了。", "heBook");
          },
          "守后攻可用截潮，败可再争",
        );
        add("give", "让出独传，换他撤灯", "贺崇保有剑诀", () =>
          go("wick", "他把灯递到阮芷手里。“自己砸。”", "heHelp"),
        );
        add("copyBook", "一人拓半卷", "只得截流步，贺崇也能学会", () =>
          go(
            "wick",
            "他把符从中一折。“你让过第一步，我收第二步。”",
            "sharedBook",
            "heHelp",
          ),
        );
      } else add("pass", "循灯火赴离照", "", enter, "", 3);
      if (
        v.power === 600 &&
        !n.marrowClaimed &&
        !has("suMissed") &&
        (has("broken") || has("saved"))
      ) {
        const contested = he && !has("echoArt");
        p.frame.story += " 这一回，神识直抵钟底。石盏里流走的灵髓，正贴着钟唇打转。";
        add(
          "recoverMarrow",
          "御定神珠，收回钟底灵髓",
          contested ? "得灵髓一瓶 · 截潮独传归贺崇" : "得灵髓一瓶 · 离照可留活根",
          () => {
            n.marrowClaimed = true;
            n.marrow = 1;
            const text = "珠光照到底，散开的灵髓一缕缕飞回瓶中。离照的莲根可以留下了。";
            if (contested)
              go("wick", text + "贺崇已收了玉简，阮芷腕上的灯芯还亮着。", "heHelp");
            else b.last = text;
            b.cue = "water-drop";
          },
          wield(s, "spiritPearl") ? "" : "先在行装御使定神珠",
        );
      }
      break;
    case "wick":
      if (!has("heardTrial")) {
        show(
          "灯座 · 半朵梅",
          "一块留影玉从灯座滚了出来。阮芷蹲下去，手指停在玉里那行足印上。“师弟？你怎么还穿着这双鞋……”",
          "vault",
          "阮芷",
          "one-brush",
        );
        next(
          "snow",
          "照开雪中旧事",
          "snowYard",
          "玉中飘起雪，落在她的手背上。",
        );
        next(
          "skipSnow",
          "将玉交还，先解劫线",
          "wick",
          "她将玉紧紧攥在掌心。",
          "heardTrial",
        );
        break;
      }
      show(
        "阮芷 · 一盏灯",
        (he ? "贺崇的剑尖刚触到灯芯，一缕余雷便窜上阮芷的手腕。" : "") +
          "她把灯举过头顶。“师父，当初您问我愿不愿意学剑，怎么这一回不问我了？”",
        "vault",
        "阮芷",
        "one-brush",
      );
      if (he)
        buy(
          "teachLamp",
          "教贺崇把余雷送还天上",
          2400,
          6,
          "同习回灯式，他今后也能用来对付你",
          () =>
            go(
              "forgeRace",
              "他换左手托剑，阮芷手上的灯灭了。贺崇没收剑。“北台上，再破给我看。”",
              "taughtLamp",
              "wick",
              "ally",
            ),
        );
      buy("free", "以器髓代受反噬", 3600, 2, "断开师徒的劫线", () =>
        go("forgeRace", "灯灭。贺崇把自己的剑鞘递给她。", "wick", "ally"),
      );
      next(
        "leave",
        "把灯交还他们",
        "forgeRace",
        "师徒两人隔着石龛，谁也没有动。",
        "trap",
      );
      break;
    case "forgeRace":
      show(
        "离照潮图",
        su && !s.social.bonded && he && has("heHelp")
          ? "贺崇把刚得的潮诀压在图角。苏婉宁将另一半推回去。“先说好，图上要有阮芷的名字。”"
          : "潮碑上的青光退了一寸，海峡深处露出两处火眼。器室三月封门，净莲六月初开。",
        "cliff",
        su && !s.social.bonded && has("heHelp") ? "苏婉宁" : "",
      );
      add(
        "enter",
        "赴离照",
        "两处同时开禁",
        () => {
          if (
            su &&
            !s.social.bonded &&
            he &&
            has("heHelp") &&
            has("wick") &&
            has("heTide") &&
            has("together")
          )
            mark("suHe");
          enter();
        },
        "",
        3,
      );
      break;
    case "pool": {
      const left = v.due - s.month;
      show(
        "离照 · 剑胚与净莲",
        has("lotusLost")
          ? "首采已失。池底的赤莲还没开，吞毒炉蟾伏在根下。"
          : left >= 0
            ? (left === 0
                ? "莲心托起一滴露，正是首采。"
                : (has("blade")
                    ? "炉口的火光贴上剑纹。"
                    : left >= lotusWindow ? "旧器室已起地火。" : "器室石门已经合拢。") +
                  "距首采还余 " + left + " 月。") +
              (su
                ? "婉宁把药瓶压在莲叶上。“过了这一潮，莲露归我。”"
                : "先温剑，岸上的人就能先取药。")
            : su
              ? "婉宁收起莲露。“这一滴，我要留着渡劫。毒池里还有一朵，你看第二根茎。”"
              : "石匣空了。第一炉已归别人，毒池底下还留着一朵。",
        "lotus-pool",
        su ? "苏婉宁" : "",
        "trade-moves",
      );
      forgeBlade(p, true);
      if (!has("lotusLost") && left >= 0 && su && wife)
        add(
          "shareLotus",
          "把莲露留给婉宁",
          "她先渡劫，你用残根合药",
          () => {
            mark("pearlPact");
            harvest();
          },
          "",
          left,
        );
      if (!has("lotusLost") && left >= 0)
        add(
          "lotus",
          "守住净莲",
          left ? "等到花开，争首采" : "趁莲露未落，争首采",
          () => go("lotusDuel", "花开的一瞬，另一股灵力也缠住了莲梗。"),
          "",
          left,
        );
      fight(
        "pool",
        "下毒池取莲",
        "吞毒炉蟾",
        514,
        56,
        (w) => {
          if (w) {
            transfer(s, 3600);
            harvest();
          }
        },
        "取莲并售出毒囊，得 3600 石",
        "beast",
      );
      break;
    }
    case "lotusDuel": {
      const rival = su ? "苏婉宁" : "吞毒炉蟾";
      show(
        "首采 · 两道灵力",
        su
          ? wife
            ? "婉宁绕开你的手，拿小瓶接住叶尖。“夫君，护神莲露只这一滴。我要自己赢。”"
            : promised
              ? "她把两只药瓶并排放下。“一滴莲露，两个瓶子。这一回，看谁先收住火。”"
              : "苏婉宁将量药的尺横在叶下。“我也要护神莲露。只剩一滴，道友，咱们各凭本事。”"
          : "池底一声闷响。炉蟾伸舌去卷莲心。",
        "lotus-pool",
        rival,
        "trade-moves",
      );
      fight(
        "dew",
        "争一滴护神莲露",
        rival,
        su ? [346, 532] : 532,
        su ? 59 : 56,
        (w) => {
          if (w) {
            mark("leaf");
            harvest();
          } else
            go(
              "pool",
              su
                ? "她接走莲露，替你照亮池下的药根。"
                : "炉蟾吞了首露。毒池深处还留着药根。",
              "lotusLost",
            );
        },
        "退败失首采，须下毒池另取药",
        su ? "human" : "beast",
      );
      if (su)
        next(
          "yieldLotus",
          "让她先渡",
          "pool",
          "她收起莲露。“第二根茎，我替你按着。”",
          "pearlPact",
          "lotusLost",
        );
      else
        next(
          "yieldLotus",
          "避开毒舌，舍去莲露",
          "pool",
          "炉蟾吞了首露。池下还有一株赤莲。",
          "lotusLost",
        );
      break;
    }
    case "assay": {
      show(
        "离照 · 瓶底的药性",
        has("sample")
          ? "铜片在冷液中发黑，挪近火口，黑色反而褪了。旧方上被抹去的最后一笔，落在沸腾之前。"
          : "瓶壁上刻了三种火候。取下来的辅药只够一炉，瓶底另有一滴前人留下的试液。",
        "lotus-pool",
        "",
        "hollow-stone",
      );
      if (!has("sample"))
        add("sample", "以铜片试寒热", "只用旧液，不动辅药", () => {
          mark("sample");
          b.last = "瓶底的药液爬上铜片。";
        });
      else {
        add("warmTest", "温至将沸，撤火", "验方，封住药性", () => {
          l.recipeVerified = true;
          go("root", "铜片透亮。莲下另有一茎，割取灵髓便不能再生。");
        });
        if (!has("poisoned"))
          add("coldTest", "以冷泉激出药性", "毒性未散会伤脉", () => {
            s.injury = Math.min(6, s.injury + 1);
            mark("poisoned");
            b.last = "铜色骤黑。毒沿指尖上行，须在黑色褪尽时撤火。";
          });
      }
      break;
    }
    case "root":
      if (has("borrowPage") && !has("pageReturned") && !has("betrayedPage")) {
        show(
          "离照 · 半页霜法",
          !frostAlive(s)
            ? "纪闻霜翻过旧页。“她已经不在了。这张纸，我想带回去。”"
            : "纪闻霜伸出手。骆清商却将一匣护炉玉推到你面前。“只换你手里那半页。”",
          "lotus-pool",
          "纪闻霜",
          "split-echo",
        );
        next(
          "returnPage",
          "照约还她",
          "root",
          "她抚平那道折痕，把袖口的阵钉卸给你。“开炉时记得先定火。”",
          "pageReturned",
          "studentPin",
        );
        if (frostAlive(s))
          next(
            "sellPage",
            "交给骆清商",
            "root",
            "纪闻霜收回了手。“那一日，我还特意替你留着这一页。”护炉玉可挡第一雷。",
            "betrayedPage",
          );
        break;
      }
      show(
        "第二根茎",
        n.marrow
          ? "瓶中已有归潮灵髓。莲底的活根还能养一炉药。"
          : "归潮空瓶还在。割下母茎便够一炉，留根取髓要分神压住毒火。",
        "lotus-pool",
        "",
        "grand-ruins",
      );
      if (!n.marrow) {
        add("cut", "割断母茎", "得灵髓，失去活根", () => {
          n.marrowClaimed = true;
          n.marrow++;
          go("mend", "瓶子满了，莲影沉入池底。");
        });
        buy(
          "save",
          main === "spring" ? "长春分根" : "借定神珠分根",
          main === "spring" ? 1200 : 4800,
          5,
          "兼取灵髓与活根",
          () => {
            n.marrowClaimed = true;
            n.marrow++;
            go("mend", "活根在你手心里卷了起来。", "root");
          },
        );
      } else
        next("keep", "留根入匣", "mend", "灵髓仍在，活根另收一匣。", "root");
      break;
    case "mend":
      if (!qin) {
        show("冷炉", "炉边的火纹已经断了。", "forge-terrace");
        next("alone", "独自登台", "seals");
        break;
      }
      show(
        "离照旧器室 · 第二只石匣",
        has("qinHurt")
          ? "旧器室里，她左手试了两次，还是拎不起那只石匣。刀脉里的旧火已结成硬块。"
          : "秦照晚拨开器架上的积灰，把听雪横到炉前。“我得守七夜。你要用炉，就在我旁边坐。”",
        "forge-terrace",
        "秦照晚",
        "shared-tea",
      );
      buy("warm", "守七夜炉火", 2400, 2, "分担听雪炉耗", () => {
        mark("helpedQin");
        if (has("qinHurt") && s.month < 176 * 12) mark("qinOffer");
        if (has("qinHelp") && v.funds.qin >= 1200) {
          v.funds.qin -= 1200;
          mark("qinIron");
        }
        go("parcel", "天亮时，她已经走了。", "qinGift");
      });
      next(
        "apart",
        "收匣辞行",
        "seals",
        "她把火往自己那边拨了拨，没再留你。",
        "qinFriend",
      );
      break;
    case "parcel":
      show(
        "无名木匣",
        has("qinIron")
          ? "木匣里，两株灵草压着一块眼熟的玄铁。她平日拿它压刀谱。底下那张纸只写了一行。“多出来的，扔了可惜。”"
          : "门槛外多了一只匣子。里头两株灵草，字条被火烤卷了一角。“多出来的，扔了可惜。”",
        "lamp-room",
        "",
        "shared-tea",
      );
      add(
        "take",
        "收草去北岭",
        "得两株灵草",
        () => {
          s.herbs += 2;
          go("ridge", "山崖上，听雪正一寸寸收去余晖。");
        },
        "",
        2,
      );
      break;
    case "ridge":
      show(
        "山崖晚照",
        "“今日又是来讨债的？”她摇头。“不是。”你问：“那是？”她拇指一拨，听雪轻响一声，落回鞘里。“路过。陪我看会儿落日吧。”你往山下望了望。从她的铺子到这里，得绕过三座山。",
        "ridge-bank",
        "秦照晚",
        "shared-tea",
      );
      if (!s.social.bonded)
        next(
          "wait",
          "下回，换我走那三座山",
          "seals",
          "她拿刀鞘在石上轻轻敲了一下。“别叫我等太久。”",
          "qinTrial",
        );
      next(
        "friend",
        "与她并肩看完日落",
        "seals",
        "“道友，回去吧。炉火还热。”",
        "qinFriend",
      );
      break;
    case "seals":
      show(
        "六印合流",
        v.power < 899
          ? "六道古印沉在石壁里。第五印下，盐霜凝成一弯白线，时高时低。"
          : v.lives?.frost?.made
            ? "闭关前那道寒针还在。针上多了一道元婴的气息。骆清商先你一步。"
            : v.lives?.frost?.passed
              ? "出关时，霜针已经折作两截。照霜送来讣帖，骆清商的名字落在头一行。"
              : "六处灵眼依次亮起，最后一印压在你自己的金丹上。缺一口气，余下五印就会反噬。",
        "chamber",
        "六印阵",
        "sky-weight",
      );
      if (v.power < 899) train(899, "seals");
      else
        fight(
          "seals",
          "引六印入丹",
          "六印阵",
          580,
          57,
          (w) => {
            if (w) {
              n.trialWon = true;
              c.stage = 3;
              v.power = o.cultivation = 900;
              go("promise", "六印归位，金丹圆满。");
            }
          },
          "先辨影，再反击。第三合守势化震，往后留心印势变换",
          "array",
        );
      break;
    case "promise":
      show(
        "碎丹前夜",
        !su
          ? "灯下只余一幅未尽的图。"
          : wife
            ? "婉宁把茶放在你惯坐的位置。“喝完再走。明早那一盏，我等你回来。”"
            : promised
              ? "“这张图落了两回款。还有一处，我想同你一起写。”她把约书放到你手边。"
              : has("suHe")
                ? "她与贺崇的两把剑搁在同一处。“道友，合籍那天你在闭关。这杯酒，今日补上。”"
                : "苏婉宁摊开新图。“我先去试第四渡。你有你的雷台，别误了时辰。”",
        "lamp-room",
        su ? "苏婉宁" : "",
        "shared-tea",
      );
      if (su && promised)
        next("pledge", "铺开婚契", "vow", "两盏灯都移到了窗前。");
      add(
        "apart",
        !su ? "卷起未尽的图" : wife ? "与她饮尽这盏茶" : "约定各自渡劫",
        !su ? "独自赴劫" : promised ? "保留相许，若都归来，第四渡后再议" : "不误彼此修行",
        () => {
          n.ceremony = wife ? (su ? "renewed" : n.ceremony) : "solitary";
          go(
            "brew",
            su ? "她把窗子推开。远处的雷云已连成一线。" : "雷云连成一线。",
          );
        },
      );
      if (su && promised && eligible(s) && !s.ties)
        add(
          "releasePledge",
          "交还约书，往后各自修行",
          "放下旧约，不能再结契",
          () => releaseSu(p, "brew"),
        );
      break;
    case "vow":
      if (!su) {
        show("灯下 · 旧图", "灯芯已尽。水图上，约书只落了半枚印。", "lamp-room");
        add("foldMap","把约书收回匣里","独自赴劫",()=>{
          n.ceremony="solitary";
          go("brew","你将灯盏留在了窗边。");
        });
        break;
      }
      show(
        "灯下合契",
        "“你念上半句。”她用手掩住下半张纸。“余下的，归我。”",
        "covenant-courtyard",
        "苏婉宁",
        "shared-tea",
      );
      add("vow", "与苏婉宁结契", "结为道侣", () => {
        marrySu(p);
        go("brew", "她把两人的手按在一处。墨还没干。");
      });
      break;
    case "brew":
      show(
        "凝婴丹 · 一炉",
        "一瓶灵髓，一份辅药。丹火若太急，母根会先烧断。",
        "forge-terrace",
        "",
        "sky-weight",
      );
      if (has("drugStolen") && !has("drugRestored"))
        buy("atone", "赔他一炉灵药", 3000, 2, "丹房恢复旧价", () => {
          mark("drugRestored");
          b.last = "韩砺舟收下药。“炉可以借。签，就免了。”";
        });
      for (const self of [true, false]) {
        const price = self
          ? 1200
          : has("furnaceToken")
            ? 3600
            : has("drugStolen") && !has("drugRestored")
              ? 8400
              : 4800;
        const a = buy(
          self ? "self" : "hire",
          self ? "以活根稳火" : "请丹师合炉",
          price,
          self ? 6 : 2,
          self ? "用活根、两草与主辅药" : "用尽主辅药，保留活根",
          () => {
            if (self) {
              s.herbs -= 2;
              mark("spent", "rootUsed");
            }
            l.reagent--;
            n.marrow--;
            n.brews++;
            n.auxiliaryUsed++;
            n.pills++;
            go("thunder", "丹香收尽，瓶底只有一颗。");
          },
        );
        if (self && !affordBoth) a.blocked = "需活根、两株灵草";
      }
      break;
    case "thunder": {
      const bone = has("copper");
      show(
        "试雷台",
        bone ? "七根铜丝扣入引雷柱，柱上两篇续诀一齐亮了。守台人退回灵石。“有乔家的引雷骨，三个月就够。”"
          : "黑云下，两行刻字被雷光映亮。一行贯穿台面，一行绕住心口。",
        "tribulation-platform-v1",
        "",
        "sky-weight",
      );
      for (const hard of [true, false])
      {
        const id = hard ? "hard" : "safe";
        const text = hard ? "抱元归一诀" : "太素守神诀";
        const hint = hard ? "换势破招，压制敌器" : "守势减伤，替念护身";
        const learn = () => {
          t.discovered = true;
          t.method = hard ? "continuity" : "stillness";
          go("test", bone ? "铜丝引下第一道青光。省了三十六中品与九个月，先试一道引雷。" : "先试一道引雷。");
        };
        if (bone) add(id, text, "以铜骨引雷，免阵费 · " + hint, learn, "", 3);
        else buy(id, text, 3600, 12, hint, learn);
      }
      break;
    }
    case "test":
      show(
        "试雷 · 云底青光",
        v.power < 1200
          ? "引雷柱下积了厚厚一层白灰。云底青光忽明忽灭，照出潭里一重倒峰。"
          : "掌心贴上引雷柱，云底青雷循柱游走。潭中倒影却先你一步，摊开了手。",
        "tribulation-platform-v1",
        "",
        "heavens-close",
      );
      if (v.power === 1200) {
        const lesson = oldPractice(s);
        if (lesson) p.frame.story += " " + lesson.rehearsal;
      }
      if (v.power < 1200) train(1200, "test");
      else
        fight(
          "test",
          "催动引雷柱，试接雷光",
          "试雷阵",
          515,
          58,
          (w) => {
            if (w) {
              t.practiced = true;
              go("heart", "试雷已过。你收掌入定，倒影却托起一颗金丹。丹中映出" + heartMemory(s).name + "。");
            }
          },
          "试过这一雷才能服丹",
          "array",
        );
      buy(
        "switchThunder",
        "换修另一篇续诀",
        3600,
        12,
        t.method === "continuity" ? "改守神，须重新试雷" : "改归一，须重新试雷",
        () => {
          t.method = t.method === "continuity" ? "stillness" : "continuity";
          t.practiced = false;
          b.last = "你抹去台上原来的雷痕。";
        },
      );
      break;
    case "refill": {
      const seed = has("plantGift") || (has("root") && !has("rootUsed"));
      show(
        "雷台下 · 第二炉",
        has("plantGift")
          ? "药匣上，诸宗会那方潮印亮了。当年认下的药床又熟了一茬，恰够重开一炉。"
          : seed
            ? "药匣还在跳。第一炉耗尽的药力，沿一丝活根攀了回来。"
            : "丹壳掉进空瓶。毒池已经干了，地底还听得见一线水声。",
        "lotus-pool",
        "",
        "one-brush",
      );
      function second() {
        n.brews++;
        n.auxiliaryUsed++;
        n.pills++;
        go(
          "heart",
          "第二颗丹入瓶。这一炉藏了一道回气，若再散功，可守着余药重聚。",
          "newPill",
        );
      }
      if (seed)
        buy("rootBrew", "取留药，重炼一炉", 3600, 6, "用尽留药", () => {
          if (!has("plantGift")) mark("rootUsed");
          second();
        });
      buy(
        "paidBrew",
        "向离照购齐灵髓辅药",
        10800,
        12,
        "连炉火一起买下",
        second,
      );
      fight(
        "another",
        "入地火争第二炉",
        "吞毒炉蟾",
        595,
        61,
        (w) => {
          if (w) second();
        },
        "夺回灵髓与辅药，当场开炉",
        "beast",
      );
      break;
    }
    case "heart":
      show(
        "碎丹 · 心魔",
        has("newPill") && n.pills
          ? "药香浓得化不开。上一炉留下的裂痕还在。"
          : has("storm")
            ? "药力仍在丹田回旋，劫云还未散。疗好伤，再接三道雷。"
            : heartMemory(s).story,
        "chamber",
        "",
        "split-echo",
      );
      p.frame.reading = ["首雷", "次雷", "末雷"]
        .map((name, i) => name + " " + trialBeat("storm" + (i + 1), 0)!.sequence)
        .join("。");
      p.frame.tidings = (wardHint(s, "storm1") ?? "") +
        (v.focus ? " · 已推演" + v.focus + "重，过一雷散一重" : " · 可先推演，过一雷散一重");
      add(
        "break",
        !has("storm") ? "认下旧事，服丹引雷" : n.pills ? "服丹，放开掌心" : "再引劫雷",
        (n.pills ? "耗凝婴丹，" : "余药护脉，") +
          (!has("storm") ? "每道雷与护界首合减伤" : "三雷连渡") + (!n.failures?" · 初渡无败可悟劫后开天":"") +
          (n.brews === 1 ? "，退败须重炼" : "，败可重聚") +
          (hasThunderShell(s) ? "。" + thunderShellBenefit(s) : ""),
        () => {
          if (n.pills) n.pills--;
          n.land = "independent";
          go("storm1", answerHeart(s,"carry") + "丹壳裂开。第一道雷落在脚边。", "storm");
        },
        s.injury ? "先疗伤" : "",
      );
      if (!has("storm") && n.pills)
        add("severHeart", "斩破幻影，服丹引雷",
          "耗凝婴丹，每道雷与护界首合增伤，自己也受反震" + (n.brews === 1 ? "，退败须重炼" : "，败可重聚"),
          () => {
            n.pills--;
            n.land = "independent";
            go("storm1", answerHeart(s,"cut") + "一道雷光钻进剑痕。", "storm");
          }, s.injury ? "先疗伤" : "");
      if (
        !has("forceStorm") &&
        s.treasures.artifacts.length &&
        n.pills &&
        !s.injury
      )
        for(const tool of s.treasures.artifacts) add(
          s.treasures.artifacts.length === 1 ? "burnGear" : "burnGear-"+tool,
          "压尽" + items[tool] + "的灵力",
          (has("storm") ? "" : "认下旧事，") + "耗丹过三雷，法宝撤下，须修复才能再御" + (n.brews === 1 ? "，退败须重炼" : "，败可重聚"),
          () => {
            const reply = answerHeart(s, "carry");
            v.spentTool = tool;
            s.treasures.artifacts = s.treasures.artifacts.filter(k=>k!==tool);
            mark("forceStorm", "scarTool", "storm");
            n.pills--;
            n.land = "independent";
            go("storm1", reply + "裂纹爬满器身，第一道雷沿裂纹分开。");
          },
        );
      break;
    case "storm1":
    case "storm2":
    case "storm3": {
      const i = Number(v.scene.at(-1));
      show(
        "雷劫 · " + ["", "裂丹", "守神", "出窍"][i],
        [
          "",
          "雷光顺着丹纹游走。",
          "婴形忽明忽暗。第二道雷在识海里响了。",
          "最后一片丹壳悬在眉间。两道雷锁骤然绷紧，元婴动弹不得。千里外渡钟一响，锁扣也跟着轻轻一颤。",
        ][i]!,
        "tribulation-platform-v1",
        "劫雷",
        "heavens-close",
      );
      fight(
        "storm" + i,
        "迎第" + i + "雷",
        "劫雷",
        thunderForce(i).hp,
        thunderForce(i).attack,
        (w) => {
          if (!w) {
            n.failures++;
            v.residual = 0;
            if (n.brews === 1) {
              go("refill", "婴形散去，须重炼凝婴丹。入劫前可推演至四重，逐雷卸力。");
              return;
            }
            go("heart", "婴形散去，余药仍在。疗伤后可推演再引雷。");
            v.tries = Math.min(n.failures, 4);
            return;
          }
          if (i < 3) {
            go("storm" + (i + 1), "余势未散，气息还剩 " + v.residual + "。");
            return;
          }
          t.cleared = true;
          n.emerged = true;
          s.realm = 3;
          s.limit += nascentLifespanGain;
          s.cultivationRemainder = 0;
          v.formed = s.month;
          v.opening = s.month;
          v.due = s.month + 60;
          v.power = 0;
          go("afterbolt", "雷云裂开，元婴出窍。你低头一看，自己还坐在雷台上。" +
            (n.failures ? "" : "三雷一气渡尽，悟得「劫后开天」。往后第四合换招破敌，可借雷还击。"));
          b.cue = "promotion";
        },
        (i === 1 ? "三雷连渡，推演每过一雷减一重" : "承前雷余势 " + v.residual) +
          " · " + thunderLesson(v.scene) +
          (has("copper") ? " · 首合铜骨卸雷" : ""),
        "array",
      );
      break;
    }
  }
}
