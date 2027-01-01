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
import { artifactIds } from "../equipment/control";
import { canBestow } from "./bequest";
import { arts, items, type Page } from "./page";

const echoes: Record<string, Page["b"]["cue"]> = {
  waterPear: "water-drop", nursePear: "water-drop", measure: "cloth-lift",
  measurePear: "stone-echo", traceDoor: "cloth-lift", keepPear: "cloth-lift",
  pour: "water-drop", traceSword: "cloth-lift", nameSword: "stone-echo",
  oldKnot: "cloth-lift", oldPact: "cloth-lift", salute: "cloth-lift",
  recordDuel: "stone-echo", takeStroke: "sword-passing", tryOldForm: "sword-passing",
  leaveLamp: "reunion", nextYear: "stone-echo", finishBook: "cloth-lift",
  passArt: "routine-cultivate", bestow: "reunion",
};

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
  return interval + (pearGateMemory(s) || tree) + "神念浸入年轮，树影一圈圈往回缩。旧刻亮了起来，耳畔又响起离家那日的风声。";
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
  const memory = b.flags.mail
    ? "渡边一个少年翻腕回锋，和当年陆迟跟你学的那一式分毫不差。"
    : b.flags.arm
      ? "你还记得他扣上你给的护腕，朝雾岭去的背影。"
      : b.flags.invited
        ? "壶嘴斜过来。那年他替你添了半盏茶，约了十年后在这里见。"
        : "";
  return { story: since + relic + memory, tea };
}

export const legs = {
    oldFerry: ["pear", "树下那一点微光，落回你掌心。"],
    oldCourt: ["cup", "江上的一缕分念随潮而归。"],
    oldHall: ["sword", "剑鸣歇了。袖中又收回一念。"],
    oldRoad: ["legacy", "验脉灯一亮，散在山中的神念尽数归窍。"],
  } as const;
export function homecoming(p: Page) {
  const { s, v, show, has, he, su, qin } = p;
  function next(id: string, text: string, to: keyof typeof legs, last: string, ...marks: string[]) {
    const [field] = legs[to];
    return p.add(id, text, "", () => {
      if (id === "waterPear") v.focus = Math.max(2, v.focus);
      if (id === "finishBook") done(s, "legacy");
      if (id === "bestow") {
        const tool = v.homeward?.offer;
        if (!tool || !canBestow(s, tool)) return;
        s.treasures.artifacts = s.treasures.artifacts.filter(k => k !== tool);
        v.homeward = { ...v.homeward, relic: tool };
        delete v.homeward.offer;
      }
      p.b.cue = echoes[id] ?? "minor-settle";
      v.homeward = { ...v.homeward, [field]: id };
      p.b.last = last;
      p.mark(...marks);
    });
  }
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
        const water = next(
          "waterPear",
          "引三滴源水，润旧梨根",
          "oldFerry",
          "树根下渗出一条细泉。石阶上多了几行光脚丫的水印。",
          "savedChisel",
        );
        water.hint = "留刻给后来人 · 下战推演两重";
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
        "把手放回旧刻上，坐到日落",
        "oldFerry",
        {
          spring: "花瓣落进旧刻。你屈膝蹲下，头顶才又碰到那道横线。",
          summer: "叶影遮住了旧刻。你蹲下身，树皮里还摸得出那道横线。",
          autumn: "一枚早梨滚下石阶。你俯身去捡，额头恰好挨着旧刻。",
          winter: "掌心化开一层薄霜。幼时量身高的旧刻，如今只到腰间。",
        }[worldSeason(s.month)] + "渡钟响了。",
      );
      next(
        "keepPear",
        "拓下幼时的身量，收入袖中",
        "oldFerry",
        "你把拓纸对折，再对折。最后一折时，那道短横恰好落在掌纹里。",
      );
      if (!learned(s, "headwater") || !has("lesson-pear"))
        next(
          "nursePear",
          "渡一缕生机，留给明春",
          "oldFerry",
          "你把手按在树根上。隔着几层枯皮，一枚新芽轻轻顶了顶指尖。",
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
        together ? "斟两杯茶" : memorial ? "替他斟一杯，坐到潮落" : "斟一杯茶",
        "oldCourt",
        together
          ? "杯沿碰了一下。"
          : memorial?.tea ?? "余茶收进青竹筒，留在他门前。",
        "heldCup",
      );
      if (memorial) {
        const blade = s.story.luchi === "foundation";
        next(
          "traceSword",
          blade ? "拓下裁信刀上的断纹" : "拓下石墩上的旧剑痕",
          "oldCourt",
          blade
            ? "墨过断口，纸上空了半寸。你把这半寸也一并折了进去。"
            : "拓纸从石上揭起，三道深痕透了光。你在纸角写下「陆迟」。",
        );
        next(
          "nameSword",
          blade ? "在渡边刻下听潮十二式与陆迟的名字" : "在最深的剑痕旁刻下陆迟的名字",
          "oldCourt",
          blade
            ? "你指尖拂过石壁，十二道人影一齐收剑。船上的孩子伏在舷边，一笔笔描着「陆迟」二字。"
            : "一个船工把篙靠在石墩边，蹲下来念了两遍。“原来头三道，是他刻的。”",
        );
      }
      if (has("drugPact"))
        next(
          "oldPact",
          "翻开渡口的旧药签",
          "oldCourt",
          has("drugRestored")
            ? "两张压着刀印的收条叠在一起，赔进的那一炉，韩砺舟也记了。"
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
        he ? "long-reunion" : blood ? "empty-yard" : "parting",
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
        blood ? "向断剑一揖" : he ? "把剑收回，敬他一盏" : "向空台一揖",
        "oldHall",
        (he ? "贺崇也收了手。两只酒盏碰在一起。"
          : blood ? "你俯身一揖。起身时，一片落叶从断剑上滑了下去。"
            : "山风穿过剑架，带起一声低啸。") +
          (has("paidLetter") ? "从台边望去，药房门边两双鞋，鞋尖各补着半朵梅。" : ""),
      );
      next(
        "recordDuel",
        blood ? "把那一战刻在台上，署上自己的名字" : "留一道剑影，给后来登台的人拆招",
        "oldHall",
        blood
          ? (has("ambushHe") ? "你从布下第一道阵纹刻起。" : "剑势刻到最后一划，石粉沾满了衣襟。") +
            "你在末尾一笔一划刻下自己的名字。"
          : "剑影停在离地三寸的地方。台下有人脱了鞋，踩着你的脚印，一步步走上来。",
      );
      next(
        "takeStroke",
        blood ? "以神念记下他最后的剑势" : "收一线剑意入袖",
        "oldHall",
        blood
          ? "神念沿着剑痕走到尽头。最后那一下偏锋，你在掌中演了三遍。"
          : he
            ? "贺崇一抖剑尖，削去你半幅衣袖。“给你带去天外。有人破了，记得捎句话。”"
            : "你用两指拂过剑架。木纹轻颤，旧日的收势在掌心走完。",
      );
      break;
    }
    case "oldHall": {
      const offer = v.homeward?.offer;
      if (offer && canBestow(s, offer)) {
        const name = items[offer];
        const sign = {
          tideSeal: "玉钮上的浪头轻轻一动，阶下的松涛便静了。",
          tideBlade: "剑身青纹游到锋尖，阶下的木剑一齐应声。",
          spiritPearl: "珠心浮起一痕青光。阶下弟子的呼吸渐渐齐了。",
        }[offer];
        show(
          "听松 · 解印传宝",
          headName(s) + "双手托着空匣。" + name + "悬在你掌中。" + sign + "还剩最后一道神识。",
          "hall",
          "",
          "last-manuscript",
        );
        p.add("keepRelic", "收回" + name + "，再想一想", "保留法宝，重选传承", () => {
          delete v.homeward!.offer;
          p.b.last = name + "应声而回。";
          p.b.cue = "cloth-lift";
        });
        next(
          "bestow",
          "解去神识，传下" + name,
          "oldRoad",
          name + "落入匣中。掌门率众弟子向你长揖。你抬起手，那道灵光留在了阶下。",
        ).hint = "永久失去" + name + "，叩门时也无法再用";
        break;
      }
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
        "last-manuscript",
      );
      p.frame.story += inheritanceEcho(s) +
        (s.journey.branch === "none" ? "演法台下，一个散修正踮脚看台上的起手式。" : "演法台下，新入门的孩子正排着队等验脉。");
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
      next("nextYear", "只在题名石上留名", "oldRoad", "你收起随身的经卷。有人仰头认字，手指还够不着最后一笔。");
      next(
        "passArt",
        "在演法台留下《" + arts[p.main] + "》心得",
        "oldRoad",
        {
          blade: "你借来一把木剑，一剑分光。最后一道剑光放得极慢，等台下的孩子赶上了，才收势。",
          breath: "你散开护身灵光。山风随吐纳来去，满台的人听见了彼此的呼吸。",
          spring: "你在木剑上演了一遍行功的经络。剑尖生出两片小叶，台下一双双手跟着舒展开来。",
        }[p.main],
      );
      if (!hasAct(s, "legacy"))
        next(
          "finishBook",
          hasAct(s, "advice")
            ? "补全陆怀真留下的空页"
            : "为听松留下一卷凝婴心得",
          "oldRoad",
          (hasAct(s, "archive") ? "旧潮图旁，" : "新纸上，") +
            (s.nascentSoul.failures
              ? "你先写下凝婴失手的那一刻。"
              : "你用朱笔勾出第一道雷劈下的位置。") +
            headName(s) + "捧卷长揖。“往后青岳的孩子问起金丹之后，咱们有书可翻了。”",
        );
      for (const tool of artifactIds) {
        if (!canBestow(s, tool)) continue;
        const name = items[tool];
        p.add("offer-" + tool, "取出" + name + "，考虑传宝", "另行确认 · 传下后永久失去", () => {
          v.homeward = { ...v.homeward, offer: tool };
          p.b.last = name + "浮出袖口，神识仍与它相连。";
          p.b.cue = "cloth-lift";
        });
      }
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
        (v.bond === "su" && su) || (v.bond === "qin" && qin) ? "two-brushes" : "one-brush",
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
      p.next(
        "homeLetter",
        "循橹声回听松渡",
        "one",
        "山影在脚下退去。最后一缕分念，停在听松渡的江心。",
        "walkedHome",
      );
    }
  }
}
