import { saltField } from "../relationships/visits/inheritance";
import { breakRemnant } from "../progression/combat-gains";
import { thunderForce } from "./ordeals";
import { homeAudience } from "../household/reunions";
import { build } from "../abode/state";
import { canLend } from "../abode/cycles";
import { knows } from "../economy/holdings";
import { demand, specialty } from "../economy/livelihood";
import { active } from "../economy/peers/house";
import { meetAtlas } from "./atlas";
import { deadlines, gathering, recoveries } from "./contested";
import { takePupil } from "./letters";
import { lives } from "../timeline/cultivators";
import { wenEnd } from "../household/lifetime";
import type { Page } from "./page";
import { sky } from "./sky";

function contestCrystal(p: Page, again: boolean) {
  const { fight, go } = p;
  fight(
    "star",
    again ? "循余烬，再战阙行舟" : "从剑背夺回界源晶",
    "阙行舟",
    [405, 578],
    71,
    (w) => {
      if (!again) {
        go(
          "lands",
          w
            ? "阙行舟收剑。星火攀上你的器纹，界源晶沉入器心，日后裂界可承反震。"
            : "原晶落入他手。你从余烬里收回分念，掌上留了一道剑痕。合念入中期，可循痕再争。",
          "stars",
          w ? "iron" : "ashMark",
          w ? "flame" : "rivalFlame",
        );
      } else if (w) {
        go(
          "keys",
          "一念接剑，一念取晶。阙行舟看着空了的剑槽，笑了。“这回算你的。”界源晶入手，裂界时可承余震。",
          "iron",
        );
      } else {
        p.b.last = "剑背一翻，炉火隔断了两念。剑痕还在，定域前可再争。";
      }
    },
    again ? "胜夺回界源晶，星火仍归他 · 定域前可再战" : "胜得火与晶 · 退败皆失，中期可再争晶",
  );
}

export function soul(p: Page) {
  const {
    s,
    v,
    show,
    add,
    go,
    next,
    has,
    mark,
    fight,
    buy,
    train,
    su,
    he,
    qin,
  } = p;
  const wife = v.bond === "su",
    saved = has("wen") && s.month < wenEnd(s);
  const [forgeEnd, valleyEnd, steleEnd] = deadlines(p);
  function invite() {
    mark("northDone");
    v.due =
      v.opening === undefined
        ? s.month + (has("hePeace") ? 24 : 12)
        : deadlines(p)[0];
    go(
      "lands",
      v.due > s.month
        ? "天炉还有 " + (v.due - s.month) + " 月封炉。"
        : "钟声已落。三宗在云外留下封印。",
    );
  }
  if (!qin && ["ridgeEnd", "contract", "forgeHome"].includes(v.scene)) {
    show(
      "北岭 · 封炉",
      "炉门上的火纹一道道暗了下去。隔着三座山，再没有刀声传来。",
      "forge-terrace",
    );
    next("closeForge", "收起旧物，独自归山", "keys", "你拂去袖上的炉灰。");
    return;
  }
  switch (v.scene) {
    case "afterbolt": {
      const method = {
        blade: ["并指分剑", "千里外，另一道剑光已挑住渡钟。"],
        breath: ["分息引流", "千里外，江水托住渡钟，稳稳送上岸。"],
        spring: ["分枝结网", "千里外，老槐横生一枝，恰好接住渡钟。"],
      }[p.main];
      show(
        "元婴初成 · 一念千里",
        "那声钟响还在耳边。余雷一分为二，一道直奔眉心，一道劈断了千里外青石渡的钟索。钟下还有人！",
        "tribulation-platform-v1", "", "grand-thunder",
      );
      if (!s.nascentSoul.failures)
        add(
          "keepThunder",
          "劫后开天 · 借雷击钟",
          "分念两处，收雷推演下一战两重",
          () => {
            v.focus = Math.max(2, v.focus);
            go(
              "emerge",
              method[1] +
                "眉心的余雷随你一指，化作钟槌。铜钟连响两声，你已听清下一战的两重变化。",
            );
            p.b.cue = "discern";
          },
        );
      add("divideThunder", method[0] + "，两处同救", "神念留在台上，分身去青石渡 · 不耗年月", () => {
        const wave = thunderForce(3);
        const blow = breakRemnant(s, { realm: 2, stage: 3, hp: wave.hp, attack: wave.attack - 12 }, "金丹劫的末道余雷");
        go("emerge", blow + method[1] + "钟声传来，台上的你才睁开眼。");
        p.b.cue = p.main === "blade" ? "strike" : p.main === "spring" ? "guard" : "discern";
      });
      break;
    }
    case "emerge":
      show(
        "元婴初成 · 千里同见",
        su
          ? "分念顺江而下，岸边的潮图上便多了一道指印。苏婉宁拿笔杆点了点那道印子。千里外，你的指尖也跟着一麻。“轻些，墨还没干。”"
          : "一缕神念飞过听松。雷台上，你的指间已夹着一张北台战帖。",
        "spirit-landing",
        su ? "苏婉宁" : "",
        "sky-reply",
      );
      add(
        "split",
        "收回分念，赴门前茶约",
        has("teacher") || has("discipleLaw")
          ? "看清潮图与战帖"
          : "师门可先传艺或收徒 · 赴约便辞别少年",
        () => {
          if (
            !v.tide &&
            su &&
            !has("suLearn") &&
            (has("together") || has("pearlPact") || has("suTrade"))
          )
            mark("suLearn");
          go(
            "tea",
            su
              ? has("suLoss")
                ? "她独自重绘了第四渡。"
                : "她把图卷一展。海水越过纸边，停在你脚下。"
              : "五处灵地的封条都在风里颤动。",
            "stage1",
          );
        },
      );
      const letters = p.list.length;
      if (!has("teacher") && !has("discipleLaw")) {
        add("teachOne", "隔水传古渡少年一招", "授一式，不收徒", () => {
          mark("discipleLaw");
          p.b.last =
            "少年反复比着你的手势。人已经看不见了，渡口的水还在一圈圈荡开。";
        });
        const lineage = knows(s, "seeded");
        buy("apprentice", "收古渡少年为徒", lineage ? 12000 : 16000, 6,
          lineage ? "以旧坊器具开脉，省40中品 · 传本门功法" : "开脉，传本门功法", () =>
          takePupil(p),
        );
      }
      if (
        !has("masterSeal") && (!s.estate?.history || s.estate.history.duty==="none") &&
        (s.journey.branch !== "none" || has("sectSeat"))
      )
        add(
          "acceptSeal",
          has("sectSeat") ? "接下外海别院印" : "接下本脉长老印",
          "遣门人守阵 · 耗一季，掌印后不另任他职",
          () => {
            mark("masterSeal");
            p.b.last = "印落掌心，三峰的灯影同时一晃。";
          },
          "",
          3,
        );
      for (const letter of p.list.slice(letters)) {
        letter.section = "师门";
        letter.side = true;
      }
      break;
    case "tea": {
      const guest = qin && has("qinGift");
      show(
        "门外 · 一盏茶",
        guest
          ? wife && su
            ? "婉宁开门时，秦照晚已经把刀镡搁在石阶上。“我就不进去了。东西交给你，也是一样。”"
            : "秦照晚拎着一只刚补好的刀镡。“你这杯茶，从金丹等到元婴，还烫么？”"
          : saved
            ? "温蘅给两只茶盏里各放了一粒蜜枣。“你这回，能在山里住几日？”"
            : has("lostWen")
              ? "针匣里的青线仍是焦的。窗前的学徒也已白了头。"
              : "雷云散去，石桌上的茶还冒着热气。",
        "lamp-room",
        guest ? "秦照晚" : saved ? "温蘅" : "",
        "shared-tea",
      );
      add("open", "收念，展开战帖", "看北台落款", () => {
        s.nascentSoul.celebration = "simple";
        go(
          "north",
          has("trap")
            ? "帖上有两道脉搏，一道弱得几乎听不清。"
            : "一笔截潮，剑锋停在纸边。",
        );
      });
      if (v.opening !== undefined)
        add(
          "early",
          "先抢云外机缘",
          "封炉尚余 " + Math.max(0, forgeEnd - s.month) + " 月 · 可再赴北台",
          () => {
            s.nascentSoul.celebration = "simple";
            go("lands", "战帖留在茶盏下。", "earlyLand");
          },
        );
      homeAudience(p);
      break;
    }
    case "north":
      show(
        "北台 · 两封战帖",
        he
          ? has("taughtLamp")
            ? "贺崇把剑换到左手。阮芷拎着半截灯芯站在台下。“您教他的那一手，他练了许多年。可当心了。”"
            : has("trap")
              ? "贺崇一脚踩上雷纹。台下那张空椅猛地晃了一下。“阮芷，谁准你替我坐那儿的？”"
              : has("heBook")
                ? "“那半本截潮，你练了多少年？”贺崇把剑横过来。“让我看看。”"
                : "“当初你肯让出独传。今日若还让，我便不领这份情了。”"
          : "北台积雪三尺。剑痕旁留着一张没有署名的旧帖。",
        he ? "field" : "court-empty-v1",
        he ? "贺崇" : "",
        "last-banner",
      );
      if (he) {
        if (!v.tries) p.frame.story += "台边红旗无风自卷，剑尖凝出一滴水。";
        if (has("heHelp") && has("wick") && !has("taughtLamp"))
          add("oath", "让阮芷一同观火", "贺崇交出先入权，不必约斗", () => {
            mark("sworn", "hePeace");
            invite();
          });
        fight(
          "north",
          "应帖，堂堂正正一战",
          "贺崇",
          542,
          66,
          (w) => {
            if (w) go("disciple", "贺崇的剑落在台下。阮芷没有捡。", "hePeace");
          },
          "胜者先得天炉十二月",
        );
        if (
          qin &&
          has("qinGift") &&
          !has("rehearsed") &&
          (!v.bladeTrial || v.bladeTrial.formed)
        )
          fight(
            "practiceCut",
            "请照晚试一回收刀",
            "秦照晚",
            473,
            62,
            (w) => {
              if (w) {
                mark("rehearsed");
                p.b.last =
                  "听雪压住你的指节。“再早一息松开这根手指。试试，剑是不是就停了？”";
              }
            },
            "试出收势，可在三峰接第四刀",
          );
        fight(
          "pledgeBlades",
          "同签生死帖",
          "贺崇",
          584,
          72,
          (w) => {
            if (w)
              go(
                "reckoning",
                "贺崇把按过血印的帖子压在剑下。阮芷俯身，轻轻替他合上眼。",
                "heDead",
                "lifeDuel",
                "hePeace",
              );
            else {
              mark("heClosed");
              invite();
              p.b.last = "剑尖停在眉心。贺崇撕了战帖。“这回，我不取你的命。”";
            }
          },
          "胜则贺崇殒命，退败让出先机",
        );
        if (has("map") && !has("lifeDuel"))
          fight(
            "blindSide",
            "借潮图暗伏北台",
            "贺崇",
            482,
            62,
            (w) => {
              if (w) {
                mark("heDead", "ambushHe");
                go(
                  "reckoning",
                  "贺崇倒在退路上。阮芷从剑下揭起半张图。“这条路，只有你知道。”",
                );
              } else {
                mark("brokenVow");
                invite();
                p.b.last = "他挑开了暗桩，把断阵摔在台前。阮芷抽走了战帖。";
              }
            },
            "胜则取命 · 失去私图互援，阮芷追索",
          );
        if (has("trap"))
          next(
            "cut",
            "当众揭开替劫灯",
            "disciple",
            "灯线从阮芷身上脱落。贺崇丹上那道裂痕再没合拢。",
            "heClosed",
          );
      }
      add("pass", "留下回帖，先赴五地", "错过北台胜名", invite);
      break;
    case "disciple":
      show(
        "台下那把椅子",
        has("heClosed")
          ? "“我想学的是剑。”阮芷劈断椅背。师徒一人拿走半截木头。"
          : "阮芷挪开那张椅子。“师父，自己下来。”贺崇试了两次，才撑住剑柄。",
        "court-empty-v1",
        "阮芷",
        "one-brush",
      );
      add("peace", "收剑下台", "师徒自决", () => {
        mark("ally");
        invite();
      });
      if (!has("heClosed"))
        add("kill", "斩尽旧怨", "贺崇殒命，阮芷收下战帖", () => {
          mark("heDead");
          go("reckoning");
          p.b.last = "阮芷折起血帖。“这回，是我自己的名字。”";
        });
      break;
    case "reckoning":
      show(
        "阮芷 · 第二封战帖",
        has("ambushHe")
          ? has("suHe")
            ? "苏婉宁蹲下去，替贺崇拢好袖口。她揭走了图，没看你。"
            : "阮芷把断桩插在台心。“原来你要我师父看的，是另外一把剑。”"
          : has("lifeDuel")
            ? "阮芷按住两道血印。“是他自己签的。我只问，最后那一下，停得住么？”"
            : has("taughtLamp")
              ? "她用你教给贺崇的回灯式把那一剑送了回来。“走到这里，你那时还能收剑么？”"
              : "她把剑插在血帖上。“我问的是最后那一剑。换我站在这儿，你还下得去手么？”",
        "court-empty-v1",
        "阮芷",
        "one-brush",
      );
      if (has("paidLetter") && has("lifeDuel"))
        add("testify", "请方砚照出生死帖", "由他作证，阮芷收帖", () => {
          mark("cutLamp");
          invite();
          p.b.last = "方砚将玉简交到师姐手里。她看了三回，才把血帖收回袖中。";
        });
      if (!has("ambushHe"))
        fight(
          "rematch",
          "与她复演末剑",
          "阮芷",
          572,
          70,
          (w) => {
            if (w) {
              mark("cutLamp");
              invite();
              p.b.last =
                "剑锋擦过灯芯，没碰到她的手。她拾起灯。“原来那时也能停的。”";
            }
          },
          "胜后她将带走断剑，不再争雷髓",
        );
      add("refuse", "不接第二帖", "她将带断剑再来", invite);
      break;
    case "lands":
      gathering(p);
      break;
    case "forgeLand": {
      const left = forgeEnd - s.month;
      const temperMonths = 48;
      show(
        "天炉 · 先出鞘的剑",
        left < 0
          ? "炉门已经合上。灰里留着一道剑痕，一点火星。"
          : "虚空裂开，罡风撞上剑背那枚界源晶，竟没激起半分反震。阙行舟按住剑。“星火归你，晶归我。" +
            (left >= temperMonths ? "要换，替我养四年剑火。”" : "不服，接我一剑。”"),
        "forge-terrace",
        left >= 0 ? "阙行舟" : "",
        "iron-pass",
      );
      if (left >= 0) {
        contestCrystal(p, false);
        if (has("qinIron") && !has("ironUsed"))
          add(
            "tryIron",
            "用木匣里的玄铁试炉",
            "熔掉玄铁，与听雪分火 · 让出界源晶",
            () => go(
              "lands",
              "玄铁熔成一线。隔着千里，听雪也响了一声。星火入器，原晶归了阙行舟。",
              "stars",
              "flame",
              "ironUsed",
              "splitFire",
            ),
          );
        if (qin && has("qinGift") && v.funds.qin >= 12000)
          buy(
            "twinFire",
            "与照晚分炉",
            32000,
            2,
            "她另出一万二，同取星火 · 让出界源晶",
            () => {
              v.funds.qin -= 12000;
              go(
                "lands",
                "她先送听雪入火，火线却从刀尖折回来，攀上了你的器纹。",
                "stars",
                "flame",
                "splitFire",
              );
            },
          ).blocked = s.month + 2 > forgeEnd ? "来不及分炉" : p.cost(32000);
        add(
          "co",
          "应下，取星火",
          "攻势更强，定域时火随雷走 · 让出界源晶",
          () => go("lands", "阙行舟连剑带晶归鞘。星火附上你的器纹，锋芒又长了一寸。", "stars", "flame"),
        );
        add(
          "temperForCrystal",
          "替他养剑火，换界源晶",
          "分念守炉 · 裂界减轻反震，星火归他",
          () => {
            go(
              "lands",
              "第四年，火光走遍剑脊。阙行舟屈指一弹，界源晶落入你掌心。“试试，震得动么？”",
              "stars",
              "iron",
              "rivalFlame",
            );
            p.b.cue = "vault-bronze";
          },
          left < temperMonths ? "封炉前只余" + left + "月，养不满四年" : "",
          temperMonths,
        );
      } else next("trace", "循余烬收念", "lands", "炉门合拢。", "stars");
      break;
    }
    case "valley":
      show(
        "无春 · 一只老去的手",
        has("betrayedPage") && !has("settledPage")
          ? "纪闻霜将半页霜法递过来。接缝只有半道剑痕。“借你的那半页呢？”"
          : has("pageReturned")
            ? "纪闻霜翻开当年那一页。“她开第一炉的日子，我还记得。今天我替你按住这一头。”"
            : "根须刚搭上手背，指节就皱了。纪闻霜在泉对岸摊开掌心，一样的皱纹正往上爬。",
        "springless-valley",
        "纪闻霜",
        "split-echo",
      );
      if (has("betrayedPage") && !has("settledPage")) {
        buy(
          "repayPage",
          "从照霜门赎回残页",
          48000,
          3,
          "交还原页，争泉照旧计时",
          () => {
            mark("settledPage");
            p.b.last =
              "她对齐两道剑痕，许久才收起霜法。“这一回，我会自己拿着。”";
          },
        );
        next(
          "admitDebt",
          "向她认错，交出借脉权",
          "lands",
          "她把水引回药谷。你收回那一缕神念，衣袖干了。",
          "spring",
          "settledPage",
          "widow",
        );
      }
      if (
        has("publicSeat") &&
        !has("scar") &&
        (!has("betrayedPage") || has("settledPage"))
      )
        next(
          "borrowSpring",
          "持三宗公印借脉",
          "lands",
          "寒印从水底升起，泉脉穿过洞府，仍有一半流往谷中。",
          "spring",
          "vein",
          "share",
        );
      if (s.month <= valleyEnd) {
        add("fruit", "摘一季延寿果", "寿元增两年，泉脉转归照霜门", () => {
          s.limit += 24;
          go(
            "lands",
            "一道白发从鬓边落下。泉水越过你的手，流向对岸。",
            "spring",
            "medicineFruit",
            "widow",
          );
        });
        fight(
          "vein",
          "独占泉眼",
          "纪闻霜",
          583,
          67,
          (w) =>
            go(
              "lands",
              w
                ? "灵脉随你入府，今后行功更快。"
                : "泉眼转入照霜门。你沿母根收回了手。",
              "spring",
              w ? "vein" : "widow",
            ),
          "胜则加快修行，败则失泉",
        );
        if (!has("betrayedPage") || has("settledPage"))
          next(
            "share",
            "与她接回母根",
            "lands",
            "叶尖冒出新绿。两岸的手慢慢舒展。",
            "spring",
            "share",
          );
      } else next("trace", "循根收念", "lands", "只余一根嫩芽。", "spring");
      break;
    case "stele":
      if (meetAtlas(p)) break;
      show(
        "碑林 · 另一生",
        "碑阴刻着你还没走过的一生。那人先你一步踏过天门，回头叫出了你的名字。",
        "star-steles",
        "",
        "grand-ruins",
      );
      if (has("suSold"))
        p.frame.story =
          "苏婉宁留下的水路通到碑阴，尽头压着买家的宗印。原图已随守契转手。";
      if (has("suRubbing"))
        p.frame.story =
          "外碑上有苏婉宁的落款。她用水路换了拓片，阵心的真图还在。";
      if (s.month + 3 <= steleEnd)
        buy(
          "atlas",
          "两念合按丹田与天痕",
          p.b.shallows?.stele?.result === "won" ? 32000 : 64000,
          3,
          "刻下星位，取太虚古图",
          () =>
            go(
              "lands",
              "那一生碎成星屑，真星岿然不动。",
              "well",
              "atlas",
              "crystal",
            ),
        );
      if (s.month <= steleEnd)
        fight(
          "shadowMap",
          "截下衡璇院的星影",
          "碑中身",
          608,
          71,
          (w) =>
            go(
              "lands",
              w
                ? "影子退回石里。你从它袖中抽出了真图。"
                : "衡璇院揭走了拓纸，背风处还留着星影。",
              "well",
              "crystal",
              ...(w ? ["atlas"] : []),
            ),
          "胜取古图 · 败可另寻倒影峰",
          "array",
        );
      if (
        (has("sharedDraft") || has("publicSeat")) &&
        !has("closedTestimony") &&
        !has("scar")
      )
        next(
          "publicAtlas",
          "以公席印借阅原图",
          "lands",
          "星图挂在堂上。你拓下的每一笔，也有人在对岸跟着描。",
          "well",
          "atlas",
          "crystal",
          "sharedStars",
        );
      next(
        "trace",
        "抹去未曾走过的路",
        "lands",
        "你在碑阴认出了自己真正的影子。",
        "well",
        "crystal",
      );
      break;
    case "middle":
      show(
        "三峰齐鸣",
        "分念归窍的瞬间，听松三峰同时亮灯。灯下七道脉纹，正是古渡那七张引荐帖。",
        "tingsong-empty-v1",
        "",
        "split-echo",
      );
      const flowers = saltField(s);
      if (flowers) p.frame.story += " 隔山望去，" + flowers;
      if (s.estate?.peers && !s.estate.peers.deals.gem) {
        p.frame.story += " 商盟飞帖落在灯下。三峰事了，归墟晶心开拍，宜备六上品。买者得雷契，收网后仍可引髓。";
        const work = specialty(s);
        if (demand(s).orders && work.ready && s.estate.upper < 6)
          p.frame.story += " 集市" + work.name + "可得两上品。";
      }
      train(599, "onePlace");
      break;
    case "onePlace":
      show(
        "收念 · 咫尺千里",
        has("stars")
          ? has("flame")
            ? "天炉里的火随你呼吸。洞府里衣角刚被烧穿，千里外的火舌也舔到了同一处。"
            : has("iron")
              ? "千里外，炉壁轰然崩裂。你试着将界源晶按在掌中，震到一半的茶盏忽然落稳了。"
              : "炉里的余烬被风吹起。你屈指轻叩，千里外的炉壁上也响了一声。"
          : has("spring")
            ? "远处的泉水温了。掌心里，一截母根正随脉息起伏。"
            : "暗星藏在自己的影子里。你停步，它却还在走。",
        has("stars")
          ? "cloud-forge"
          : has("spring")
            ? "springless-valley"
            : "star-steles",
        "",
        "split-echo",
      );
      add("recall", "循旧痕召回分念", "合念至六百，试镇三峰", () => {
        v.power = 600;
        go(
          "oldBlade",
          "神念归身。三座山底埋着同一颗钉，钉上缠着一道旧剑气。",
          "firstDomain",
        );
      });
      break;
    case "peaks":
      show(
        "缄山会 · 三峰同镇",
        has("print")
          ? "药庐铜印在你手中发热，罗敬川盗走的暗记开了内山第一重门。"
          : "第一重门上有一道真禁。罗敬川当年带走的药庐铜印，如今就嵌在门里。",
        "tingsong-empty-v1",
        "",
        "sky-weight",
      );
      add(
        "mount",
        "亲入内山",
        knows(s, "keptRune")
          ? "循逆符针脚直入 · 可破母印"
          : has("oldFord")
            ? "从干涧直入"
            : has("oldFeud")
              ? "持阵旗直入"
              : v.lives?.lamp?.evidence
                ? "循口供走暗门 · 一月"
                : "破母印，追查收钱的人",
        () =>
          go(
            "release",
            saved
              ? "温蘅递来一只针匣。“替我问一句，那七个孩子呢？”"
              : "铜绿沿山道铺开。",
          ),
        "",
        knows(s, "keptRune") || has("oldFeud") || has("oldFord")
          ? 0
          : has("print") || v.lives?.lamp?.evidence
            ? 1
            : 9,
      );
      if (has("ally") && !has("heDead") && !has("brokenVow"))
        next(
          "send",
          "请阮芷代守",
          "confession",
          "一封回信到北岭。一峰已稳，另两处仍有寒针。",
          "pilot",
        );
      next(
        "cut",
        "斩断印中牵连",
        "confession",
        "三峰沉入云里。无春谷的泉水却从此逆流。",
        "broken",
        "shame",
      );
      break;
    case "release":
      show(
        "母印 · 七席",
        s.month < lives.qiao.end
          ? "乔砚抬起沾满铜绿的手。“澄渊宗出铜，照霜门给药。骆清商要试七针。你问我，谁肯先拿自家弟子试？”"
          : "乔砚已经坐化。母印里的留声念到骆清商时，七座试法席同时亮起。",
        "hall",
        "",
        "heavens-close",
      );
      if (qin && has("rehearsed"))
        fight(
          "fourthCut",
          "接听雪第四刀，放开被缚之影",
          "母印七火",
          576,
          69,
          (w) => {
            if (w)
              go(
                "verdict",
                "刀刃停在孩子肩前。影子往前多走了半步，七道火线齐断。",
                "altar",
                "original",
                "bladeRescue",
                "handPrint",
              );
          },
          "留住掌茧与人证",
          "array",
        );
      if (has("oldKnife"))
        next(
          "edgeMark",
          "沿段厉一脉留下的刀痕斩钉",
          "verdict",
          "铜钉齐根断开。第七个孩子跌进你怀里，手里还抓着半张旧帖。",
          "altar",
          "original",
          "handPrint",
        ).hint = "带回弟子和留影";
      if (has("masterSeal"))
        next(
          "decree",
          "遣门人守阵，独入印心",
          "verdict",
          "三处剑灯应令而起。你取下了母印。",
          "altar",
          "original",
        );
      if (has("frostWitness") || has("studentPin"))
        next(
          "pin",
          has("studentPin") ? "沿弟子的阵钉反穿三峰" : "沿霜法阵钉反穿三峰",
          "verdict",
          "阵钉没入铜眼，六重火从阵外熄灭。七名弟子各自走了出来。",
          "altar",
          "original",
        );
      if (has("stamp") && has("print") && has("wen"))
        next(
          "pull",
          "倒走温蘅的第七针",
          "verdict",
          "灯影齐灭。七人从阵中跌了出来。",
          "original",
          "altar",
        );
      fight(
        "trial",
        "分念镇三峰",
        "母印七火",
        has("cut") ? 564 : 638,
        (has("print") ? 66 : 72) -
          (v.lives?.frost && !v.lives.frost.payment ? 4 : 0),
        (w) => {
          if (w)
            go(
              "verdict",
              "母印翻转，出资的两方宗印都露了出来。",
              "original",
              "altar",
            );
        },
        "镇住火线，再还他们本名",
        "array",
      );
      break;
    case "verdict":
      show(
        "三宗碑 · 桑月",
        has("proof")
          ? "碑库石门一开，七笔入山钱依次亮起，落款是俞枭。写着桑月名字的那一栏，被人用铜印盖了两次。"
          : "碑库里只剩纸灰。活下来的人伸出双手，掌上各有一道针形的疤。",
        "hall",
        "",
        "one-brush",
      );
      if (
        !has("proof") &&
        (has("spareInk") || has("heTide") || has("sectSeat") || has("print"))
      ) {
        add(
          "restore",
          "请衡璇院复原七笔入山钱",
          "公开针纹，照霜门也能学会回针",
          () => {
            mark("proof", "proofDone", "sharedDraft");
            p.b.last = "七笔钱重新亮起。对岸也有人在纸上描你的第七针。";
          },
        );
      }
      if (!has("proof") && canLend(s) && !has("share"))
        add(
          "lease",
          "借泉一季，换澄渊宗出证",
          "失去灵脉的行功之益，保住针法",
          () => {
            v.marks = v.marks.filter((k) => k !== "vein");
            mark("proof", "proofDone", "widow", "leasedSpring");
            p.b.last = "澄渊宗揭开封条。七笔入山钱，落款是俞枭。";
          },
        );
      if (has("publicSeat"))
        p.frame.story = has("closedTestimony")
          ? "青岳收回针经，封泥完好。照霜门将受针的弟子护在身后。“他们学过这法。是要连他们也收走么？”"
          : "针纹铺满碑面，照霜门交回经卷。一个少年把手缩进袖中。“这六针，也要从我身上收走么？”";
      else {
        p.frame.story += has("proof")
          ? " 青岳索经。照霜门护住那七人。“卷能还，人不能交。”"
          : " 澄渊开口要借无春，衡璇院要看收针的全图。";
        if (
          !has("proof") &&
          !has("print") &&
          !has("heTide") &&
          !has("sectSeat") &&
          !has("spareInk") &&
          has("vein")
        )
          p.frame.story =
            "澄渊宗压着最后一纸证词。“借无春一季。针法你们留着。”";
      }
      if (has("proof") && !has("publicSeat"))
        add(
          "hearing",
          "当三宗之面出示原账",
          "公示针纹 · 照霜退席，可借脉或阅图",
          () => {
            mark("publicSeat", "sharedDraft");
            p.b.last = "衡璇院撤了俞枭的席，照霜门将一方借脉印推到案前。";
          },
        );
      if (
        has("original") &&
        has("proof") &&
        !has("sharedDraft") &&
        !has("publicSeat") &&
        (has("frostWitness") || v.lives?.lamp?.evidence || has("leasedSpring"))
      )
        add(
          "sealTestimony",
          "合母印与证词，封还针经",
          "让出公开拓图的便利，照霜不得回针法",
          () => {
            mark("publicSeat", "closedTestimony");
            p.b.last =
              "证人与母印各落一笔。衡璇院合上拓匣，照霜收起无春的阵旗。";
          },
        );
      if (has("handPrint")) {
        p.frame.story += " 碑上叠出同一个名字，两道掌影一左一右，恰如当年药庐灯下。";
        next(
          "witnessChild",
          "以当年掌茧辨清两人",
          "confession",
          has("proof")
            ? "钉痕只在内院的留影上。碑上刻回桑月的名字，两张帖各有了自己的落款。"
            : "捣药的手心里没有钉痕。两名弟子各归本名，桑月的账仍缺一页。",
          "saved",
          "twinTruth",
          has("proof") ? "proofDone" : "kept",
        );
      }
      next(
        "judge",
        "归还本名，留他们所学",
        "confession",
        has("proof")
          ? "碑上抹去了桑月的罪名。"
          : "立碑记下七道脉痕。桑月案仍缺原账。",
        has("proof") ? "proofDone" : "kept",
        "saved",
      );
      next(
        "strip",
        "连同功法一并剥去",
        "confession",
        "少年低头看着自己的手。“那我这百年，算谁的？”",
        "scar",
      );
      break;
    case "confession":
      if (!qin) {
        show(
          "北岭 · 旧鞘",
          "山风吹动一只空刀鞘。石头上那道浅痕还在。",
          "ridge-bank",
          "",
          "one-brush",
        );
        next("leave", "收好旧鞘", "keys");
        break;
      }
      show(
        "北岭 · 故人有罪",
        "“当年我筑基不成，火毒烧得握不住刀。他把寒髓给了我，自己的刀脉却伤了。”" +
          (has("proof")
            ? "她按住账尾。“十块灵石一张。我认得他写的十字，第一横总是翘起来。”"
            : "她把半片旧刀鞘搁在碑前。"),
        "ridge-bank",
        "秦照晚",
        "one-brush",
      );
      next(
        "admit",
        has("lie") ? "承认古渡那句谎话" : "把那一夜说完",
        "ridgeEnd",
        has("lie")
          ? "“这些年，你有多少次能告诉我？”她背过身，久久没有动。"
          : "“我欠他的，不能叫桑月来还。”",
        "forgive",
      );
      next("refuse", "不再谈俞枭", "duel", "她把刀鞘留在石上。“好。那就接帖。”").hint =
        "她会递来生死帖 · 仍可拒战";
      break;
    case "ridgeEnd": {
      const close =
        !s.social.bonded &&
        has("qinOpen") &&
        has("qinTrial") &&
        has("qinGift") &&
        !has("qinFriend") &&
        !has("lie");
      show(
        "三座山",
        has("lie")
          ? "她推回炉钥。“往后若是兵器坏了，自己找人修。”"
          : (has("kill")
              ? "“当年一路追你，是想取你性命。”"
              : has("proof") && !has("leasedSpring") && !has("widow")
                ? "“那页账，我翻来覆去看了多少回。总盼着有一笔，是我认错了。”"
                : "“当年一路追你，是想问清俞枭的事。”") +
              (close ? "她低头笑了笑。“后来一路追你……”"
              : has("qinGift") ? "她拿刀鞘在石上敲了两声。“那七夜的炉火，我记着。下回再来，带上你的剑。”"
              : "她把刀收入鞘中。“北岭的路我自己走。道友，后会有期。”"),
        "ridge-bank",
        "秦照晚",
        "shared-tea",
      );
      if (has("ambushHe") && has("rehearsed"))
        p.frame.story =
          "“北台之前，我陪你试了那一刀。你明明知道怎么停。”她把炉钥收回袖里。";
      if (close && !(has("ambushHe") && has("rehearsed")))
        next(
          "ask",
          "照晚，这回我走过来了",
          "contract",
          "她把听雪送回鞘里。“那就别站在门外。”",
        );
      next(
        "friend",
        "互留传书剑印",
        "keys",
        "“听雪该去试试北岭的风了。”她提刀下山。",
        "qinFriend",
      );
      next(
        "bye",
        "送她北去",
        "keys",
        "她走出很远才抬手挥了一下。",
        "qinDepart",
      );
      break;
    }
    case "duel":
      show(
        "北岭战帖",
        "“俞枭救过我一命。桑月那条命又该找谁讨？”秦照晚压住被风吹起的生死帖。“今日你若还是不肯说，就拔剑。”",
        "ridge-bank",
        "秦照晚",
        "heavens-close",
      );
      fight(
        "duel",
        "应生死帖",
        "秦照晚",
        662,
        74,
        (w) =>
          w
            ? go("surrender", "听雪脱手，刀尖钉进了雪里。")
            : go("keys", "她在你喉前三寸收刀，独自下山。", "qinDepart"),
        "胜后亲自定夺，败则永别",
      );
      next(
        "spare",
        "留下战帖，不决生死",
        "keys",
        "刀止三寸，各自下山。",
        "qinDepart",
      );
      break;
    case "surrender":
      show(
        "三寸雪",
        "她没去捡刀。你手中的锋芒停在她咽前三寸。",
        "ridge-bank",
        "秦照晚",
        "one-brush",
      );
      next(
        "spare",
        "收势，各自下山",
        "keys",
        "她拔起听雪。“往后若是兵器坏了，自己找人修。”",
        "qinDepart",
      );
      add("slay", "杀秦照晚", "此后永不相见", () =>
        go("keys", "听雪断了。山上再没人来取刀。", "qinDead"),
      );
      break;
    case "contract":
      show(
        "炉前 · 听雪归鞘",
        "“你可想好了？炉里只有一个好位置。以后你的剑碰上我的刀，我还得跟你争。”",
        "forge-terrace",
        "秦照晚",
        "shared-tea",
      );
      add("marry", "与秦照晚结契，共守一炉", "同炉共火，机缘各争", () => {
        v.bond = "qin";
        v.wedding = s.month;
        go(
          "forgeHome",
          "她把炉钥放进你掌心。“夫君。”你抬头，她把风箱推过来。“这回轮到你守火了。”",
          "qinBond",
        );
      });
      if(!has("keyWait"))
        add("no","暂不结契","留下炉钥，争雷髓前可再来",()=>go("keys","她将炉钥弹进你手心。“先去练你的分念。雷网一开，我可不等人。”","keyWait"));
      next("knifeFriend","与照晚只做刀友","keys","她拿刀柄碰了碰你的剑。“说好了。下回试锋，可不许留手。”","qinFriend");
      break;
    case "forgeHome":
      show(
        "两柄器 · 两把炉钥",
        "照晚在桌上划了三道山梁。“北岭还有十二笔订炉。把炉迁来，得给他们留火种。你若想住过去，那把钥匙别还我。”",
        "forge-terrace",
        "秦照晚",
        "shared-tea",
      );
      add(
        "northForge",
        "把炉留在北岭",
        "绕道十二月，听雪先淬火",
        () =>
          go(
            "keys",
            "她把你那枚钥匙也穿进了红绳。“走吧，三座山。”",
            "stoveNorth",
          ),
        "",
        12,
      );
      buy("moveForge", "留火种，迁炉同住", 64000, 6, "地火炉迁入洞府，可分火护婴 · 日后双器同开还需960中品", () => {
        build(s,"forge");
        go(
          "keys",
          "她抓起一把火星，扬进弟子的炉中。两只炉口一齐亮了。",
          "stoveHome",
        );
      });
      next(
        "separate",
        "各留洞府，互留剑印",
        "keys",
        "她把刀尖按在印里。“到雷眼见，别让我等。”",
        "stoveApart",
      );
      break;
    default:
      sky(p);
      if (
        v.scene === "keys" &&
        v.power === 600 &&
        has("firstDomain") &&
        has("ashMark") &&
        has("rivalFlame") &&
        !has("iron") &&
        active(s, "que")
      ) {
        p.frame.story += " 掌中余烬忽明。阙行舟的剑音从天炉传来。“界源晶还封在我剑下。上回那一剑，接得住了么？”";
        if (v.duel?.source === "star") p.frame.background = "forge-terrace";
        contestCrystal(p, true);
      }
  }
  recoveries(p);
}
