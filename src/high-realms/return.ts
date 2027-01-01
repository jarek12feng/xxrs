import { visitTutor } from "../household/reunions";
import { headName, welcome } from "../household/head";
import { hasAct, done } from "../household/record";
import { transfer } from "../economy/holdings";
import { recordFact } from "../proof-chronicle/rules";
import { wenRescue, wenStory } from "../sect-return/mentor";
import { lives } from "../timeline/cultivators";
import type { Page } from "./page";

export function returnHome(p: Page) {
  const { s, v, show, add, go, next, has, fight, mark, buy, qin } = p;
  const memory=s.second!.flags;
  const wen = wenStory(s),
    alive = s.month < lives.xiao.end;
  const luo = s.month < 1320;
  const help = wenRescue(s);
  const who =
    s.journey.branch === "none"
      ? "温前辈"
      : s.journey.branch === "dan"
        ? "师父"
        : "温师叔";
  const save = (both: boolean, lost = false) => {
    recordFact(s, lost ? "loseWen" : both ? "wenSeal" : "saveWen");
    if (both || lost) mark("print");
    go(
      "chase",
      lost
        ? "学徒跌出门槛。回身时，窗纸已被火照透了。"
        : both
          ? "温蘅一把扣住你的脉门。“别动。你也沾了一点。”"
          : luo
            ? "青线带出一点铜绿。罗敬川已经不见了。"
            : "青线带出一点铜绿。灯影又缩回了墙里。",
      lost ? "lostWen" : "wen",
      "needle",
    );
  };
  switch (v.scene) {
    case "return":
      show(
        "无名渡 · 逆剑",
        "药船上的孩子还仰着头。青岳传剑折回，悬在你面前，线头沾着铜绿。你一拂剑脊，听松的钟声竟从剑里传来。",
        "wuming-riverbank",
        "",
        "split-echo",
      );
      add(
        "home",
        "接剑回山",
        "循剑中钟声，回青岳听松峰",
        () => {
          recordFact(s, "goldWard");
          go("lamp", welcome(s));
        },
        "",
        2,
      );
      break;
    case "lamp":
      show(
        "听松 · 七道剑符",
        headName(s) +
          (hasAct(s, "archive")
            ? "收起潮图，指向灯芯。"
            : "指着灯芯。“你看这孩子的手。”") +
          (!luo
            ? "罗敬川的名牌已落满灰，灯里的手却还在替孩子验脉。"
            : "灯中映出罗敬川的脸。“来，把手搁上去。”孩子还没碰到灯，灯里先亮了一道脉。"),
        "tingsong-empty-v1",
        headName(s),
        "split-echo",
      );
      next(
        "light",
        "举灯向日",
        "twins",
        "两道同名的脉。你悄悄把一缕丹火留在墙里。",
        "lamp",
      ).hint = "借日光细看孩子的手与墙上的影子";
      next(
        "fire",
        "焚去七道符脚",
        "needle",
        "倒悬的剑尖齐齐低了下去。袖中留下一枚符芯。",
        "ember",
      ).hint = "先断剑符，留下符芯追查";
      if (!hasAct(s, "archive"))
        add("showScroll", "与掌门合看残页", "查凝婴旧线索 · 记下海路", () => {
          done(s, "archive");
          p.b.cue = "discern";
          p.b.last =
            headName(s) +
            "把两页残经合在灯下。“我宗的凝婴篇只剩半张潮图。海上古渡有另一半。等山里这桩事了结，你去。山门，我守。”";
        });
      break;
    case "twins":
      show(
        "同名 · 两双手",
        "孩子把右手藏进袖子。墙上的弟子也藏起右手。灯往下一照，孩子虎口全是捣药的茧，影子手里却攥着一颗窃阵钉。",
        "tingsong-empty-v1",
        "",
        "split-echo",
      );
      next(
        "wrist",
        "按住影子的腕脉",
        "needle",
        "阵钉落地。两张帖同时烧去半边，药庐里响了一声脆响。",
        "handPrint",
      );
      next(
        "name",
        "封住两张同名帖",
        "needle",
        "两只手一同垂下。案上的银针却还在颤。",
        "sealedName",
      );
      break;
    case "needle":
      if (wen.gone || wen.saved) {
        show("后山旧庐", wen.trace, "/scenes/apothecary.jpg", "", "one-brush");
        next(
          "trace",
          "细看旧病案",
          "ash",
          "纸背的印，和孩子手里的引荐帖一模一样。",
        );
        break;
      }
      show(
        "药庐 · 一根银丝",
        "“" +
          who +
          "！”你快步赶到药庐。温蘅闻声抬头，忽然盯住了你身后的窗纸。“外头是谁？抬手给我瞧瞧。”窗外只一声应，墙上却举起两只手。银针从影里射进她腕脉，青焰顺着银丝爬向学徒。",
        "/scenes/apothecary.jpg",
        "温蘅",
        "heavens-close",
      );
      next(
        "look",
        "按住银丝",
        "answer",
        luo
          ? "罗敬川收去药庐铜印，身子已隐入灯中。"
          : "灯中残念卷走铜印，墙上的手又多了一只。",
      );
      if(!memory.oldLetter)add("unfold","翻开当年入山的引荐帖","对照折缝里的朱印",()=>{
        memory.oldLetter=true;
        p.b.last="松针尖藏在折缝里。温蘅按住纸背。“这张是我的字。灯下那一张，谁给你的？”";
        p.b.cue="cloth-lift";
      });
      break;
    case "answer":
      show(
        "七步之遥",
        luo
          ? "“追！他抄走了进山的暗记。”她用左手扶住了右手。那根针还在往下沉。"
          : "温蘅将腕脉翻过来。“灯里的手早就没了脉。循着这根线，烧回去！”",
        "/scenes/apothecary.jpg",
        "温蘅",
        "heavens-close",
      );
      add(
        "both",
        help.tactic || "分心两救",
        "救温蘅，夺铜印",
        () => save(true),
        help.tactic ? "" : help.need,
      );
      if (help.ward)
        add("ward", "喂下护脉丹", "耗一丹，救人夺印", () => {
          s.workshop.ward--;
          save(true);
        });
      add("stay", "丹火吞毒", "温蘅得救，铜印落入内山", () => save(false));
      if (luo)
        add("chase", "追出七步", "夺回铜印，温蘅会死", () => save(false, true));
      break;
    case "chase":
      show(
        "后墙的影子",
        !luo
          ? "七条线从旧灯座里爬出来，牵起一双鹤翅，石壁上印着罗敬川生前最后一次验脉的指痕。"
          : has("lamp")
            ? "罗敬川撞回你布下的灯影，怀中飞出一只白羽金甲的机关鹤。"
            : "山腰又起青火。云鹤背后的灯里，罗敬川正把七人的脉纹往一处合。",
        "tingsong-empty-v1",
        "窃阵傀儡",
        "iron-pass",
      );
      fight(
        "chase",
        "断云鹤七线",
        "窃阵傀儡",
        200,
        33,
        (w) => {
          if (w)
            go(
              "ash",
              !luo
                ? "残念散尽。灯腹里露出六张旧针图。"
                : has("lamp")
                  ? "灯灭，人落。罗敬川袖里掉出六张针图。"
                  : "云鹤折翼坠地。枪杆上刻着古渡的潮刻。",
              has("lamp") ? "cut" : "ink",
            );
        },
        "灯影里有第二根线",
        "array",
      );
      break;
    case "ash":
      show(
        "一张帖，两回进山",
        has("wen") && !wen.gone
          ? "温蘅蘸着药汁收了最后一针。“他们学去六针。你看好，这第七针，往回走。”"
          : has("lostWen")
            ? "针匣底下映出半道回钩。学徒没接你的手，自己站了起来。"
            : "旧帖迎光一照，竟有两道入山的暗记。",
        "/scenes/apothecary.jpg",
        has("wen") && !wen.gone ? "温蘅" : "",
        "one-brush",
      );
      if (has("ember"))
        add("sell", "交符芯解阵", "得 2400 石，符芯交还", () => {
          transfer(s, 2400);
          go("sea", "剑阵恢复了。山下有人拿着同样的帖。", "spent");
        });
      next("trace", "带旧帖往古渡", "sea", "纸背一行小字，桑月手抄。");
      if(!memory.wenCup && !memory.wenMourn){
        if(has("wen") && !wen.gone) add("pourWen","奉一盏热茶","听她说起第一张引荐帖",()=>{
          memory.wenCup=true;p.b.cue="reunion";
          p.b.last="温蘅掀开茶盖。“那年你捧着药篓来，手一直在抖。”茶盖在盏沿碰了两下。你伸手，替她托住了盏底。";
        });
        else if(has("lostWen") || wen.gone) add("incenseWen","在温蘅灵前拈香","把旧帖留在针匣旁",()=>{
          memory.wenMourn=true;p.b.cue="cloth-lift";
          p.b.last="你俯身三拜。香烟掠过那张纸，折缝里透出一点朱红。";
        });
      }
      visitTutor(p);
      break;
    case "sea":
      show(
        "古渡 · 第七张帖",
        "七个求师的人，七张温蘅署名的帖。按进水里，纸上却是同一道陌生的脉。最后那张底下压着一把断刀。",
        "ferry",
        "",
        "split-echo",
      );
      buy("cross", "以丹火烘出底印", 2400, 3, "租下古渡潮眼", () =>
        go(
          "blood",
          alive
            ? "七张帖下透出半页账。末笔的朱印还没显全，一只靴子踩住了纸角。俞枭反手拔刀。"
            : "俞枭已故。断刀上的火正往账页上爬。",
        ),
      );
      if(!memory.readWrit)add("compareWrit","将原帖与七帖迎光相叠","辨朱印在折缝内外",()=>{
        memory.readWrit=true;p.b.cue="discern";
        p.b.last=(s.second!.flags.sealOutside?"和炉边的退帖一样。":"")+"真帖只露松针尖。另七张的朱印越过折缝，连缺口都一模一样。";
      });
      break;
    case "blood":
      show(
        "古渡血帖",
        alive
          ? "俞枭刀背上浮出三道白线，刀尖挑向账页。“桑月认出了重印，非要把七个人的名字念完。你也想跟她一样？”"
          : "刀中余念一动，纸上显出桑月临死前写的七个名字。",
        "ferry",
        alive ? "俞枭" : "",
        "heavens-close",
      );
      if (alive)
        fight("blood", "截住逆水刀，抢下账页", "俞枭", 255, 39, (w) => {
          if (w) go("question", "刀落，火沿纸角烧起。");
        }, "击落他的刀，再救火里的东西 · 败可再战");
      else next("trace", "按住刀意", "question");
      break;
    case "question":
      show(
        "火里两件东西",
        "刀背上显出逆水刀最后一式。旁边一页账，写着七笔入山钱，末尾有半枚宗印。火已经舔到署名。",
        "ferry",
        "",
        "heavens-close",
      );
      next(
        "proof",
        "保住桑月的账",
        "cross",
        alive
          ? "俞枭被押上渡舟。账尾的铜绿和药庐的一样。"
          : "桑月没有收这笔钱。",
        "account",
        "proof",
      ).hint = "抢出整页，刀意随火散去";
      next(
        "blade",
        alive ? "斩俞枭，取刀意" : "取刀中余意",
        "cross",
        "七个名字烧没了。逆水刀的回势留在你掌中。",
        "skill",
        alive ? "kill" : "ink",
      ).hint = "留下回势，账上七个名字会烧掉";
      next(
        "copyInk",
        "拓下半印，留刀归鞘",
        "cross",
        "刀意随火散去。拓纸上留下印角和七处焦洞，尚辨不出名字。",
        "spareInk",
      ).hint = "只留半印，名字和刀意都保不住";
      break;
    case "cross":
      if (!qin) {
        show("炉牌", "渡头只剩一枚褪色的秦家炉牌。海风忽从高处吹来，云壁裂开一线。", "ferry");
        next("sail", "翻越云壁", "moon", "你循风穿过云隙。身后，古渡没入云中。");
        break;
      }
      show(
        "云壁将开 · 红衣问刀",
        !alive
          ? "秦照晚拾起断刀，拇指一点点抹去积灰。“他死了这么多年，火里还藏着什么？”"
          : has("proof")
            ? "秦照晚追到岸边，望着押走俞枭的渡舟。断刀还在火里，她一把挑了出来。“你方才抢下的那页账，能给我看看么？”"
            : has("kill")
              ? "秦照晚捡起断刀，指腹被烫红了也没松手。“俞枭最后说了什么？”"
              : s.second!.flags.furnace
                ? "秦照晚从火里挑起断刀。“我补过这道裂纹。俞枭人呢？”"
                : "火里伸来一只手，拇指抹过刀背。“这道纹是我补的。拿刀的那个人呢？”",
        "ferry",
        "秦照晚",
        "split-echo",
      );
      p.frame.story += "一阵海风卷走纸灰。云壁裂开一线。";
      next(
        "truth",
        has("proof") ? "摊开桑月的账，再越云壁" : "把火里的事说完，再越云壁",
        "moon",
        has("proof")
          ? "她的指尖停在那个十字上。“他写十，第一横总是翘起来。”"
          : "“你说完了？好。余下的，我自己去问。”",
        "qinOpen",
      );
      next(
        "lie",
        "只说刀毁在火里，动身出海",
        "moon",
        "她捡起半片刀鞘，没再问你。",
        "lie",
      );
      fight(
        "qin",
        "拒谈俞枭，拔剑逼她让路",
        "秦照晚",
        289,
        39,
        (w) =>
          go(
            "moon",
            w
              ? "听雪归鞘。她收走炉牌，独自入海。"
              : "她收刀让路。“再见时，把话说清楚。”",
            w ? "qinCut" : "qinTrial",
          ),
        "胜则与她决裂 · 交手后越过云壁",
      );
      break;
    case "moon": {
      const wife = v.bond === "su",
        promised = s.social.bonded;
      show(
        "云壁外 · 两轮月",
        "云壁在身后合拢。海上两轮月，一前一后浮出水面。" + (p.su
          ? wife
            ? "“剑穗给我。”婉宁把两道穗子系到一处。“一人守一岸，慢半拍再答。”"
            : promised
              ? "“你那一半图还在么？我的画到这儿了。”她把你的手按在第二轮月上。"
              : "苏婉宁压住潮图。“道友，第二轮月是我先找到的。你占外府，我要它的回声。”"
          : "你展开旧图，第二轮月迟了半拍。"),
        "heaven-river",
        p.su ? "苏婉宁" : "",
        "shared-tea",
      );
      for (const share of [true, false])
        add(
          share ? "share" : "own",
          share ? "循图试半拍" : "独抢第一潮",
          share ? "记下回声，先让出器髓" : "先取器髓，得 3600 石",
          () => {
            s.goldenCore.farShore = true;
            Object.assign(s.outerSea, {
              met: true,
              pact: share ? "share" : "private",
            });
            recordFact(
              s,
              has("kill")
                ? "bloodEdge"
                : has("proof")
                  ? "bloodInk"
                  : "bloodHand",
            );
            if (!share) transfer(s, 3600);
            go(
              "shell",
              share
                ? "真月先沉，回声晚了半拍。"
                : "第一潮到手。第二轮月隐入水下。",
              share ? "map" : "seize",
            );
          },
          "",
          4,
        );
      if (p.he && p.su && !promised && !has("greetHe"))
        add(
          "giveName",
          "请贺崇护住她的落款",
          "他若应允，须让出先验潮眼的名额",
          () => {
            mark("greetHe");
            if (!s.second!.flags.scar) {
              mark("heTide");
              v.funds.su += 1800;
              p.b.last =
                "贺崇把自己的玉牌还给执事，将旧图上的名字裁下，压在新图上。“她画的，写她。”苏婉宁收了勘脉的酬金，把半张潮图递给他。";
            } else
              p.b.last =
                "贺崇把右手拢进袖中。“我要用那眼潮水续脉。”苏婉宁卷起图。“那我就自己刻。”";
          },
          "",
          3,
        );
      break;
    }
  }
}
