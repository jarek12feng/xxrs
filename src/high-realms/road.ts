import { waterSigns } from "./water-signs";
import { canGraft } from "./orchard";
import { arrival, distance, raceNotice } from "./expeditions";
import { lives } from "../timeline/cultivators";
import { oldPromises } from "./old-promises";
import type { Page } from "./page";
import { rank } from "./lives";
import { doorstep } from "./council";
import { places } from "./itinerary";
import { chiRoad } from "../second-volume/return-visits";
import { peiAtFord } from "../arena/pei-path";

// A fork on the road uses the same site, clock, seals and retreat as a later visit.
function fork(
  p: Page,
  site: string,
  text: string,
  hint: string,
  months: number,
) {
  if (!places(p.s).includes(site)) return;
  const span = distance(p.s, site, months),
    alert = raceNotice(p.s, site, span);
  p.add(
    "follow-" + site,
    text,
    hint + (alert ? " · " + alert : ""),
    () => arrival(p, site, hint + "。", span),
    "",
    span,
  );
}
export function signs(p: Page) {
  const { v, has, s } = p;
  if (v.duel || v.trip) return;
  switch (v.scene) {
    case "assembly":
      if (v.power === 300)
        fork(p, "palace", "随霜纹潜入归潮深殿", "纪闻霜也在寻那半卷霜法", 6);
      else
        fork(p, "forgeEcho", "趁开山前接引器雷", "丹火无风自明，失手会裂器", 0);
      break;
    case "forgeRace":
      fork(
        p,
        "twinRiver",
        "追入两界河，争一盏灯",
        "灯下有蛇影，先破两重河禁",
        4,
      );
      break;
    case "seals":
    case "test": {
      const pool = v.scene === "test";
      const site = pool ? "inkstone" : "undercurrent";
      if (v.power !== (pool ? 900 : 600) || !places(s).includes(site)) break;
      p.frame.actor = "";
      if (waterSigns(p, site)) break;
      p.frame.story = pool
        ? "一线丹光凝在倒峰下。山壁间现出四方砚池，池边有新踩过的足印。"
        : "潮线退到第三痕，六印下映出一条深廊。寒阵深处，一滴玉髓正往下落。";
      fork(p, site, pool ? "沿倒峰潜入砚池" : "循玉光下潮隙深廊",
        pool ? "四火封阵，池下有器灵" : "入寒阵寻玉髓，错潮须再等", 3);
      break;
    }
    case "lands":
      if (!has("stars") || (!has("iron") && !has("splitFire") && !has("flame")))
        fork(
          p,
          "starRuins",
          "顺断链追入回星墟",
          "双盘可探天炉冰窑，封炉不等人",
          6,
        );
      break;
    case "imprint":
      fork(p, "letter", "渡口旧匣里露出一角信纸", "重看青石渡旧事", 2);
      break;
    case "one":
      if (v.power === 1800)
        fork(
          p,
          "pear",
          "循梨香重访旧园",
          canGraft(s) ? "一枝两地，回园接枝" : "试一试树下那把旧尺",
          3,
        );
      break;
    case "middle":
      fork(
        p,
        has("spring") ? "snow" : "shed",
        has("spring") ? "追上倒影峰的第二道影子" : "看清泉下蜕影",
        has("spring") ? "背风处有路通碑阴" : "蛇蜕迎着冰针浮起，母根在它身后",
        3,
      );
      break;
    case "keys":
      if (v.power === 600)
        fork(
          p,
          "heavenScale",
          "追阙行舟入天衡遗府",
          "三道禁制，剑图只剩一卷",
          8,
        );
      break;
    case "note":
      if (v.power === 1799)
        fork(
          p,
          "stranger",
          "循门外那道脚印追去",
          "一串墨迹从门槛直通山壁，半页残经在风里翻动",
          0,
        );
      if (v.power === 1200)
        fork(
          p,
          "lamp",
          "听见旧剑院的灯钩在响",
          "回剑托灯，或能勾回界桩上的神石",
          3,
        );
      break;
    case "late":
      if (s.treasures.ascendant?.active === "jade")
        fork(p, "shuttle", "以山河砚定住断门", "试取天外梭，门后还有守阵者", 9);
      break;
  }
}
export function road(p: Page) {
  const { s, b, v, fight, go, show, add, next, has, buy } = p;
  const early = b.flags,
    older = s.second!.flags;
  switch (v.scene) {
    case "ford": {
      const found = has("lesson-ruler") || has("fordRule");
      const together = s.month < lives.ye.end && s.month < lives.gu.end;
      show(
        found ? "古渡 · 尺背第三痕" : "古渡 · 水往高处流",
        found
          ? together
            ? "顾沧遥举铃定浪。叶问苓转动铜盘，桩边的潮尺上浮出第三道水痕。“这段暗流，你肯画在公图上么？回舟时，咱们各守一头。”"
            : "尺背第三痕正对着一道旧掌印。渡口的潮图换了新纸，那条回流还无人落笔。"
          : early.beltKnot
            ? "拴在礁上的正是巩砚的活扣。绳尾沉在水里，一条灵虺衔着铜尺逆流而上。"
            : "水往东去，尺上的刻痕却一道道往西亮。一条灵虺衔住尺尾，钻进飞舟下的倒影。",
        "ferry",
        found ? (together ? "叶问苓" : "") : "衔月灵虺",
        found ? "two-brushes" : "split-echo",
      );
      const pei = !found && peiAtFord(s);
      p.frame.story += pei
        ? "剑光贴浪而来，挑起尺尾。裴逐风立在舟头，追风剑穗绕指一转。“结丹以后，我把雪下那一剑藏进水里了。还听得出么？”"
        : "峡口剑光掠过，飞舟已升起诸宗会的旗。";
      function enter(shared = false) {
        s.conclave.introduced = true;
        go(
          "witness",
          (shared
            ? "潮图上多了一行小字，回程共守。"
            : found
              ? "你将第三痕拓入袖中。"
              : "") + "飞舟过峡。台上一剑撞上掌风，台下却有人应声跪倒。",
          ...(found ? [shared ? "fordShared" : "fordKept"] : []),
        );
        if (found) b.cue = "cloth-lift";
      }
      if (!found) {
        fight(
          "wake",
          "入水夺尺，试走逆流",
          "衔月灵虺",
          early.beltKnot ? 338 : 378,
          55,
          (w) => {
            if (w)
              go(
                "ford",
                "灵虺松口。你逆行三步，堤桩上浮起一道旧掌印。",
                "fordRule",
              );
          },
          "胜则学会逆水寻隙，失手仍能入谷",
          "beast",
        );
        fork(p, "ruler", "沿两岸旧刻校尺", "寻对水痕，再破两岸的分水印", 0);
        if (pei) {
          fight(
            "fordPei",
            "接裴逐风的水下剑",
            "裴逐风",
            378,
            55,
            (won) => {
              if (won) go("ford", "你一脚踏住倒流的浪尖，剑光破水，铜尺正落在你手中。裴逐风收剑一笑。“第三痕，往回看。”", "fordRule");
              else b.last = "裴逐风翻腕收剑。铜尺落回水中，灵虺又衔住了尺尾。";
            },
            "胜得铜尺，悟逆水寻隙。落败伤身，仍可随舟入谷",
          );
        }
      }
      if (found && together)
        add(
          "shareSounding",
          "三尺合校，同署公图",
          "叶问苓能借流抢先 · 回舟有人分担火阵",
          () => enter(true),
        );
      add(
        "sail",
        found ? "只拓私图，入谷" : "随舟过峡",
        found ? "争席可独走暗流，不能借公图迎敌" : "暂且舍下铜尺",
        () => enter(),
      );
      return true;
    }
    case "oldBlade": {
      const { debt, knife, ford, cart } = oldPromises(s);
      const text = debt
        ? "一柄木剑横在阵前。“裴前辈留了半式。他说，余下的半式，得向您讨。”"
        : older.fourth
          ? "第四剑贴地挑起。你抬了抬脚。阵里的小弟子睁大了眼睛。“您也接过裴前辈的剑？”"
          : early.beltKnot
            ? "一条磨白的腰带系着阵旗，活扣还是巩砚的打法。守阵的青年用牙一咬，接住了断旗。"
            : older.dryBed
              ? "谷底浮出卢雁回画过的干涧。岸上的新弟子循那条细线，把阵旗插回泉眼。"
              : knife
                ? "刀鞘上系着一张发黄的纸。「欠一刀。」落款是段厉。守阵人解下刀鞘。“我这一脉，等了您许久。”"
                : ford
                  ? "两声轻响。有人在山的另一头拉了两下绳。绳结里夹着卢雁回那本旧札的抄页。"
                  : cart
                    ? "一队弟子踩着同一个步子退开三尺。脚尖一转，你忽然想起了巩砚和那辆快要翻下山的药车。"
                    : early.hiredDuan && !older.duanClosed
                      ? "旗上有段厉当年押下的手印。守阵人翻到背面。“这一笔，前辈还认得么？”"
                      : early.taught
                        ? "照夜步。领剑的少年退到第三步，回头看你。“裴前辈说，这儿还有半步。您知道么？”"
                        : "山门下有人演剑。木剑起落，正是你初入山门时学的架势。领剑的孩子已换了几代。";
      show("三峰山下 · 旧剑新徒", text, "court-empty-v1", "", "one-brush");
      add(
        "handSword",
        debt
          ? "把欠裴逐风的半式补全"
          : early.beltKnot
            ? "替他们续上活扣"
            : "入阵，亲授收势",
        "三月 · 门下替你守一处阵脚",
        () =>
          go(
            "peaks",
            debt
              ? "少年将两页合拢，朝山门下拜了三拜。"
              : "三月后你收手。山下那一剑，稳稳托住了分念。",
            "oldAlly",
            ...(debt ? ["oldDebt"] : []),
          ),
        "",
        3,
      );
      if (!debt) {
        if (knife)
          next(
            "callKnife",
            "接下段厉留下的那一刀",
            "peaks",
            "刀光劈在钉上。守阵人收鞘，郑重划掉了那一笔。",
            "oldKnife",
            "oldAlly",
          ).hint = "还清旧债 · 可循刀痕断母印";
        if (ford)
          next(
            "callFord",
            "照卢雁回的旧约，拉两下绳",
            "peaks",
            "山那头也拉了两下。一条路顺着干涧显出来，直入内山。",
            "oldFord",
            "oldAlly",
          ).hint = "走干涧入山，不费年月";
        if (cart)
          next(
            "callCart",
            "踩回巩砚教的第三步",
            "peaks",
            "山下脚步齐齐一顿。新弟子笑了。“原来这一脚，要踩实了。”",
            "oldCart",
            "oldAlly",
          ).hint = "山门同守 · 定域时稳住雷势";
      }
      next(
        "pullFlag",
        "抽走阵旗，带入内山",
        "peaks",
        "山门空出一角。守阵人将断剑插回原处，背过身去。",
        "oldFeud",
      ).hint = "省下三月，入山有捷径，定域时山门缺守";
      next(
        "leaveSword",
        "照旧阵绕行",
        "peaks",
        "阵旗从指间掠过去。山中传来一声钟响。",
      );
      return true;
    }
    case "petition":
      doorstep(p);
      return true;
    case "windLetter": {
      const years = Math.floor(s.month / 12),
        c = v.lives?.student,
        lu = chiRoad(s);
      const after = c
        ? c.passed
          ? c.legacy
            ? "渡口的碑前，一名小弟子练到半途，朝碑上那三个字喊了一声师父。"
            : "砚舟的经卷随信寄回。夹在初页的那张拜师帖，已经薄得透光。"
          : c.mission === "refused"
            ? "砚舟没来。拆开信，里面夹着三峰那些弟子重新引气的脉图。"
            : c.legacy
              ? "砚舟在教一个孩子执剑。孩子问起师祖，他忽然抬头，隔着千里向你行了一礼。"
              : "信上写着「弟子沈砚舟」。落款已是" +
                rank(c) +
                "修士，起笔那一捺还和当年一样重。"
        : has("oldDebt")
          ? "渡口的孩子们把两张剑谱钉在一起。最后一笔，写着裴逐风的名字。"
          : has("oldKnife")
            ? "刀鞘已经换过，段厉的欠条还在。「一刀」两字上，横着你亲眼见过的那道墨。"
            : has("oldFord")
              ? "干涧里有个小姑娘扯了两次绳。山那头也轻轻回了两下。"
              : has("oldCart")
                ? "梨树下教步法的人已经白头。队尾的孩子瞧了你一眼，第三步，落得很稳。"
                : has("oldFeud")
                  ? "三峰下的断剑仍在。新弟子绕着走，谁也不肯把它拔出来。"
                  : has("oldAlly")
                    ? "山门下那一式又有了传人。最小的孩子拿梨枝作剑，收势分毫不差。"
                    : lu.tale;
      show("离渡已过" + years + "年", after, "pear-orchard", "", "one-brush");
      next(
        "openLetter",
        "打开夹着梨花的旧帖",
        "one",
        lu.lost
          ? "纸上沾着旧茶渍。陆迟的那只杯子，已经许久没人用过。"
          : lu.message,
      );
      if (
        p.qin &&
        v.bond === "qin" &&
        v.bladeTrial?.formed &&
        has("sharp") &&
        !has("qinThunder") &&
        v.funds.qin >= 24000
      ) {
        p.frame.story +=
          " 照晚横过听雪。“刀昨夜自己出了鞘。你那颗石头，肯给我试一回么？”";
        p.frame.actor = "秦照晚";
        add(
          "giveBladeStone",
          "把神石嵌上听雪",
          "自己少一道定标，她可先渡",
          () => {
            v.marks = v.marks.filter((m) => m !== "sharp");
            go(
              "one",
              "她捧着刀，拇指在石头上慢慢抹了一圈。“等我给你敲三下。”",
              "bladePlan",
            );
          },
        );
      }
      if (has("shame") || has("pilot"))
        buy(
          "restorePost",
          "留下阵石，重立三峰阵脚",
          48000,
          6,
          "六个月 · 叩门时有人接住余震",
          () => go("one", "石缝里的剑灯一盏接一盏地亮起。", "postGuard"),
        );
      return true;
    }
  }
  return false;
}
