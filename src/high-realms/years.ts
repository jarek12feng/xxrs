import { learned } from "../insights/lessons";
import { oldPractice, saltField } from "../relationships/visits/inheritance";
import { prior } from "../relationships/visits/record";
import { headName } from "../household/head";
import { done, hasAct } from "../household/record";
import { inheritanceEcho } from "../household/kin";
import { doorMemory } from "../abode/inscriptions";
import { get } from "../economy/peers/house";
import { pearGateMemory, pearRecord } from "../proof-chronicle/reflection";
import { formatLifeMonths } from "../progression/cultivation";
import { luLife } from "../timeline/cultivators";
import { worldSeason } from "../world-revisits/landscapes";
import { chiRoad } from "../second-volume/return-visits";
import { pupilEnding } from "./letters";
import type { Page } from "./page";

function orchardReturn({ s, b, has }: Page) {
  const first = b.trail?.pear;
  const interval = first != null && first < s.month
    ? "距你初回旧园，已过 " + formatLifeMonths(s.month - first) + "。"
    : "";
  const tree = has("graftHome")
    ? "你摸到接枝的刀口，眉心便浮起那一缕梨香。"
    : has("graftSpring")
      ? "你按住老树的根。隔着千山，洞府里那枝梨也轻轻一颤。"
      : has("lesson-pear")
        ? "你拨正过的水渠旁，新根已把青石板拱起一角。"
        : "树根吞了半级石阶。最矮的旧刻旁，那个「禾」字只露出一撇。";
  return interval + (pearGateMemory(s) || tree);
}

function ferryReturn({ s, b, has }: Page) {
  const elapsed = s.month - luLife(s).end;
  const since = elapsed
    ? "陆迟故去已有 " + formatLifeMonths(elapsed) + "。"
    : "陆迟这个月寿尽了。";
  const blade = s.story.luchi === "foundation";
  const relic = blade
    ? "断剑磨成的裁信刀压着旧纸。末页四个字，「别等满潮」。"
    : "他练剑的石墩上，船工新刻的短痕一行叠着一行。";
  const tea = b.flags.chiDebt
    ? "茶水洇开，字据上两枚指印还在。你用袖口一点点吸干了水。"
    : has("inkLetter")
      ? "你把茶盏往旁边挪了挪。那封未寄的信上，露出他父亲的名字。"
      : s.journey.maps.sea === 3
        ? "你把茶放在陆家的信匣边。副联上还认得出那句「转交母亲」。"
        : blade
          ? "你把杯子倒扣在裁信刀旁。船已离岸，潮还没满。"
          : "你往石墩上洒了半盏茶。水沿着剑痕，一道道流进江里。";
  return { story: since + relic, tea };
}

export function homecoming(p: Page) {
  const { s, v, show, has, next, he, su, qin } = p;
  const c = v.lives?.student;
  const f = p.b.flags,
    older = s.second!.flags;
  const keptHalf = !!f.betray && !f.peiPaid && !has("oldDebt");
  switch (v.scene) {
    case "oldHome": {
      show(
        pearRecord(s) ? "梨树下 · 一丈二尺" : "梨树下 · 旧刻",
        orchardReturn(p),
        "pear-orchard",
        "",
        "crooked-stroke",
      );
      if (learned(s, "headwater") && has("lesson-pear")) {
        p.add(
          "waterPear",
          "引三瓶源水，润旧梨根",
          "留刻给后来人 · 下战推演两重",
          () => {
            v.focus = Math.max(2, v.focus);
            p.go(
              "oldFerry",
              "你将三滴水分在旧刻两边。树根下渗出一条细泉，远处渡钟响了两下。石阶上多了几行光脚丫的水印。",
              "savedChisel",
            );
            p.b.cue = "water-drop";
          },
        );
      }
      const field = saltField(s);
      if (field) p.frame.story += " " + field;
      if (doorMemory(s))
        next(
          "traceDoor",
          "拓下府门的刻痕，压在老树旁",
          "oldFerry",
          doorMemory(s)! + "风过时，拓纸贴上了老树。",
          "tracedDoor",
        );
      if (has("lesson-pear"))
        next(
          "measurePear",
          "照梨园的旧尺添一笔",
          "oldFerry",
          "你的指尖停在「禾」字旁。树干又粗了两臂，刻痕只长高了一点。",
          "savedChisel",
        );
      next(
        "measure",
        "把手放回旧刻上",
        "oldFerry",
        {
          spring: "花瓣落进旧刻。你屈膝蹲下，头顶才又碰到那道横线。",
          summer: "叶影遮住了旧刻。你蹲下身，树皮里还摸得出那道横线。",
          autumn: "一枚早梨滚下石阶。你俯身去捡，额头恰好挨着旧刻。",
          winter: "掌心化开一层薄霜。幼时量身高的旧刻，如今只到腰间。",
        }[worldSeason(s.month)] + "渡钟响了。",
      );
      break;
    }
    case "oldFerry": {
      const lu = chiRoad(s),
        memorial = lu.lost ? ferryReturn(p) : undefined,
        together = !lu.lost && !lu.traveling && !lu.distant && !lu.retreating;
      show(
        "青石渡 · 茶已温",
        memorial?.story ?? lu.tale +
          (together
            ? has("inkLetter")
              ? "陆迟把那封信从怀里取出来。“那回我念到哪儿了？”"
              : "陆迟伸手抢过茶壶。“还是我来。你斟的茶，凉得太快。”"
            : lu.message),
        "ferry",
        together ? "陆迟" : "",
        memorial ? "parting" : together ? "shared-tea" : "one-brush",
      );
      const banner = prior(s, "banner");
      if (banner) {
        p.frame.story += banner.pick
          ? " 六道活扣一齐绷紧，最小的飞舟从风眼里荡了出来。"
          : " 渡钟一响，领舟却没走。等到云后末舟的铃声传来，七盏阵灯才一齐亮起。";
      }
      if (has("cable") || has("carved"))
        next(
          "oldKnot",
          has("cable") ? "解一解渡边的红绳" : "去摸第四舟的碑",
          "oldCourt",
          has("cable")
            ? "红绳换过许多回。十来岁的孩子衔住绳尾，轻轻一抽。“阿满师父传下来的。您也会？”"
            : "碑上的字浅了。唯有「槐娘」二字，年年有人用细刀新刻一回。",
          "namedFerry",
        );
      next(
        "pour",
        together ? "斟两杯茶" : "斟一杯茶",
        "oldCourt",
        together
          ? "杯沿碰了一下。"
          : memorial?.tea ?? "余茶收进青竹筒，留在他门前。",
        "heldCup",
      );
      if (has("drugPact"))
        next(
          "oldPact",
          "翻开渡口的旧药签",
          "oldCourt",
          has("drugRestored")
            ? "两张押了剑印的收条叠在一起，赔进的那一炉，韩砺舟也记了。"
            : has("drugStolen")
              ? "当年那一签，红字还没褪。你伸手，丹房的门还是没开。"
              : has("furnaceToken")
                ? "韩砺舟留下的炉符，竟还能点着火。有人往炉里添了一把药。"
                : "签尾有个小小的「清」字。",
        );
      break;
    }
    case "oldCourt": {
      const blood = has("heDead");
      const line = blood
        ? has("ambushHe")
          ? "北台立着两块碑。一块刻着贺崇的名字，一块只刻了你当年埋伏阵的位置。"
          : has("cutLamp")
            ? "断剑旁缀着一截完好的灯芯。阮芷在剑鞘上刻了一行极小的字。「这一剑，可以停。」"
            : has("lifeDuel")
              ? "生死帖还压在台下，贺崇签过名的那半边已被人摩挲得发白。"
              : "剑架上空着一格。阮芷的血帖还压在剑下。"
        : has("heClosed")
          ? "台上空着一张椅子。椅背绕了半圈断掉的铜环。"
          : he
            ? has("taughtLamp")
              ? (get(s, "he")?.made
                  ? "贺崇并指引剑，剑尖挑起一缕灯火。"
                  : "贺崇用左手点起一盏灯。") +
                "“我教了七个徒弟，没有一个肯把手松开。你再来一次？”"
              : "贺崇把酒搁在台阶上。“喝了再抢，还是抢完再喝？”"
            : "碑前放着一截磨旧的木剑。那一步截潮，剑院的孩子们还在练。";
      show(
        "北台 · 旧剑",
        line +
          (has("heNote")
            ? he
              ? " 贺崇从袖里抖出一张旧帖。“上回隔着纸，不算。今日你先出剑。”"
              : " 剑架上钉着当年的回帖。磨损最深的，正是你落笔的那半招。"
            : "") +
          (get(s, "ruan")?.made
            ? " 灯座下刻着阮芷结婴的年月。" +
              (get(s, "ruan")?.inherited
                ? "沉月剑的剑穗，换成了她当年握过的灯芯。"
                : "")
            : get(s, "he")?.made
              ? " 石阶上又多了一道剑痕，落款是贺崇结婴那年。"
              : ""),
        "court-empty-v1",
        he ? "贺崇" : "",
        "hollow-stone",
      );
      const lesson = oldPractice(s);
      if (lesson) {
        p.frame.story += " " + lesson.scene;
        next("tryOldForm", lesson.label, "oldHall", lesson.result, "handBack");
      }
      if (he && has("taughtLamp"))
        next(
          "leaveLamp",
          "与他再演一次回灯",
          "oldHall",
          "他松开灯芯。余雷落在你的袖中，暖了好一阵。",
          "returnAid",
        );
      next(
        "salute",
        blood ? "向断剑一揖" : "辞过北台",
        "oldHall",
        has("paidLetter")
          ? "药房里，两双鞋靠在门槛旁。鞋尖各补着半朵梅。"
          : "听松山下，验脉灯又亮了。",
      );
      break;
    }
    case "oldHall": {
      const frost = v.lives?.frost,
        lamp = v.lives?.lamp;
      const line =
        lamp?.stage === "executed"
          ? "旧灯座上留着罗敬川伏诛的年月。"
          : lamp?.passed
            ? "罗敬川的名牌已撤。新弟子拿小刀刮掉了灯座上最后一点铜绿。"
            : lamp?.made
              ? "验脉灯底下，刻着罗敬川凝丹的日子。"
              : "七张旧帖摆在灯下。";
      show(
        "听松 · 有人接灯",
        line +
          (frost?.passed
            ? "照霜门退回一只针匣。里头的银针还有余霜。"
            : frost?.made
              ? "千里外，骆清商又落下一针。灯焰抖了一下。"
              : "") +
          (c
            ? pupilEnding(c)
            : has("discipleLaw")
              ? "古渡那一式，已有人在这里教给孩子。"
              : ""),
        "hall",
        "",
        "shared-tea",
      );
      p.frame.story += inheritanceEcho(s);
      if (keptHalf || older.fourth || f.beltKnot || older.dryBed)
        next(
          "oldStep",
          keptHalf
            ? "把欠裴逐风的半式刻在石上"
            : older.fourth
              ? "重走裴逐风的第四剑"
              : f.beltKnot
                ? "教他们巩砚的活扣"
                : "描出卢雁回的干涧",
          "oldRoad",
          keptHalf
            ? "你刻完最后一划，在旁边添上「裴逐风」三个字。山门下无人应声。"
            : older.fourth
              ? "木剑从足下挑起。小弟子得意地笑了。“上台时，可别再这么退。”"
              : f.beltKnot
                ? "孩子们一齐咬住腰带，门前响起一片笑声。"
                : "水退下去，那条细细的线竟一直通向山外。",
          "handBack",
        );
      next("nextYear", "去看山门外的两道光", "oldRoad", "一道像刀，一道像月。");
      if (!hasAct(s, "legacy"))
        p.add(
          "finishBook",
          hasAct(s, "advice")
            ? "补全陆怀真留下的空页"
            : "为听松留下一卷凝婴心得",
          "传下亲历，供后辈参详 · 不收徒亦可",
          () => {
            done(s, "legacy");
            p.b.cue = "reunion";
            p.b.last =
              (hasAct(s, "archive")
                ? "你在半张旧潮图旁，写下凝婴时的第一道雷。"
                : "你摊开一卷新纸。") +
              headName(s) +
              "捧卷长揖。“往后青岳的孩子问起金丹之后，咱们有书可翻了。”";
          },
        );
      break;
    }
    case "oldRoad": {
      const moon = !su
        ? "照水盘边，旧墨已经干透。"
        : has("suHe")
          ? he
            ? "苏婉宁把笔递给贺崇。两人一左一右，在同一张图上落款。"
            : "苏婉宁收起贺崇那一侧的图。"
          : has("jointSky")
            ? "婉宁收起潮图。“夫君，等门开的时候，咱们各自数到三。”"
            : has("teachMap")
              ? "婉宁在井边刻下第三十七里，一群孩子围着她的手。"
              : has("suLearn")
                ? "苏婉宁的第二轮月，已经映上界壁。"
                : "第四渡那一头，照水盘还亮着。";
      const edge = has("qinDead")
        ? "北岭雪埋了旧鞘。"
        : has("qinDepart") || has("qinCut")
          ? "往北的那条路，再没捎来过炉信。"
          : !qin
            ? "北岭的炉火早已熄了。"
            : v.bond === "qin"
              ? "照晚把两把炉钥系在一根绳上。“三座山。还差最后一座。”"
              : has("qinGift")
                ? "北岭寄来一枚新刀镡。上面只刻着「刀友」二字。"
                : "北岭有刀鸣。";
      show(
        "山门 · 月与刀",
        moon + edge,
        "tingsong-empty-v1",
        v.bond === "su" && su
          ? "苏婉宁"
          : v.bond === "qin" && qin
            ? "秦照晚"
            : "",
        "one-brush",
      );
      if (v.wedding && (v.bond === "qin" ? qin : su)) {
        const winters = Math.floor((s.month - v.wedding) / 12);
        if (winters > 0)
          p.frame.story +=
            v.bond === "qin"
              ? " 她摸了摸旧钥上的缺口。“都" + winters + "年了，还没舍得换。”"
              : v.wedding === v.started
                ? " 婉宁把手伸进你的袖里，像当年在潮图背面落印的那一晚。"
                : " 婉宁把手伸进你的袖里，十指相扣。像" +
                  winters +
                  "年前那一晚。";
      }
      next(
        "homeLetter",
        "回身看最后一张帖",
        "one",
        "山门刚开，一个少年跑上石阶。手里那张纸已经攥破了。",
        "walkedHome",
      );
    }
  }
}
