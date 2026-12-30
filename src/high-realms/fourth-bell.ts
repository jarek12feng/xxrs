import { warning } from "../proof-chronicle/volume-vows";
import { transfer } from "../economy/holdings";
import type { Page } from "./page";

// The inscription, the pursuit of the manual and the disciple's letter
// are separate decisions. Only the first costs the lead at the shrine.
export function oldDebts(p: Page) {
  const { v, s, b, show, has, go, mark, add, next, buy, fight } = p;
  switch (v.scene) {
    case "tomb":
      show(
        "三舟碑 · 第四舟",
        "船头刻着「肆」。缆下传来一个女人的声音。“小贺，别拽。你一只好手，怎么拖得动四条船？把我这头解了。回去告诉阿满，娘替他把船灯点上了。”",
        "sea-doors",
        "",
        "one-brush",
      );
      next(
        "carve",
        "在三个人名下补刻槐娘",
        "bell",
        "最后一划刻完，四声钟合成一响。你听见了水下阵眼的方位。",
        "carved",
        "echoArt",
      );
      next(
        "cord",
        "解下红缆，带给阿满",
        "bell",
        "指尖轻轻一抽，活结松开了。潮声里浮出一缕回响，直指阵心。",
        "cable",
        "echoArt",
      );
      return true;
    case "snowYard":
      show(
        "照玄 · 雪中留影",
        "“方砚是我师弟。那年他偷了续脉丹，只留下张字条。”阮芷指向两行鞋印。月门前的浅，药房那行却踩露了青砖。架上挂着半朵红梅。",
        "courtyard",
        "阮芷",
        "hollow-stone",
      );
      next(
        "followHeavy",
        "循重印照药房",
        "snowEcho",
        "方砚撞开门，背上伏着阮芷。她指尖的半朵红梅，恰与药架上的拼成一朵。",
      );
      add("followLight", "循浅印追出月门", "只够再照一次", () =>
        go("wick", "空巷尽头只剩一行足印。留影玉碎在掌心。", "heardTrial"),
      );
      return true;
    case "snowEcho":
      show(
        "照玄留影 · 最后一息",
        "贺崇的声音穿过风雪。“药给她。手废了，我还有左手。”方砚哽了一下。“她醒了要问，就说我偷的。”阮芷捏紧了玉。“我还给他补过鞋底。后来每张追索帖上，我都画了那块补丁。”",
        "courtyard",
        "阮芷",
        "one-brush",
      );
      next(
        "seekFang",
        "追半朵梅，寻方砚",
        "wick",
        "离照港，乙九。阮芷撕下追索帖，翻过来写了第一行。",
        "snowTrail",
        "heardTrial",
      );
      next(
        "keepNeedle",
        "照清师父落下的末针",
        "wick",
        "阮芷隔着玉按住师父的右手。你看清了那一针如何续住断脉。",
        "snowNeedle",
        "heardTrial",
      );
      return true;
    case "pactPort": {
      const red = has("cable"),
        letter = has("snowTrail") && !has("paidLetter");
      show(
        "离照 · 一支药签",
        letter
          ? "阮芷站在水边，把写了十二遍的信递了出去。对面伸来一只手，袖口绣着半朵红梅。“师姐，鞋还合脚。”"
          : red
            ? "阿满接过半截红绳。“娘打的活结，浸了多少年，轻轻一抽就开。您试试。”他把绳头系在药签上。“韩前辈出钱订了半盏莲汁。您肯分么？”"
            : has("carved")
              ? "“我跟贺叔去看过那块碑。娘的名字，我摸到了。”阿满拿出药签。“韩前辈想订半盏莲汁，您肯分么？”"
              : "“贺叔教我截潮时用的那根树枝，还在这儿呢。”阿满摊开药签。“韩前辈预付三千六百石，订半盏莲汁。您留自己的蕊。”",
        "cliff",
        letter ? "阮芷" : "阿满",
        letter ? "one-brush" : "trade-moves",
      );
      if (letter)
        add("deliver", "等方砚拆开赔罪书", "留作北台见证", () => {
          mark("paidLetter");
          b.last =
            "“十二年了，师姐。你把我的画像揭了吧。”阮芷点头，眼泪掉在那只旧鞋上。";
        });
      else {
        add("noPact", "自备炉资，不接药签", "莲汁归自己", () =>
          go("pool", "阿满把空签对折，退了回去。"),
        );
        add(
          "signPact",
          "接下韩砺舟的药签",
          "预收 3600 石 · 取药后交半盏",
          () => {
            transfer(s, 3600);
            go(
              "pool",
              "韩砺舟的剑印扣住瓶口。“蕊归你，汁分我。莫误了开炉。”",
              "drugPact",
            );
          },
        );
      }
      return true;
    }
    case "assay":
      if (!has("drugPact") || has("drugPaid") || has("drugStolen"))
        return false;
      show(
        "半盏之约",
        "韩砺舟用剑鞘稳住药瓶。“我那炉丹只缺这半盏。道友，要添价，趁火还没熄，开口便是。”",
        "lotus-pool",
        "韩砺舟",
        "trade-moves",
      );
      add("divide", "依约分汁，留下花蕊", "往后合炉少付 1200 石", () => {
        mark("drugPaid", "furnaceToken");
        b.last = "韩砺舟把炉符压在瓶下。“哪天要用我那座炉，拿这个来。”";
      });
      buy(
        "redeem",
        "退回订金，另补炉火",
        4800,
        0,
        "保住药汁，凝成两株灵草",
        () => {
          mark("drugPaid");
          s.herbs += 2;
          b.last = "他收下灵石，撤了剑印。半盏药汁中的灵芽舒展开来。";
        },
      );
      fight(
        "breakPact",
        "斩断契印，独占莲汁",
        "韩砺舟",
        542,
        59,
        (w) => {
          if (w) {
            mark("drugStolen");
            s.herbs += 2;
            b.last = "药汁凝成两株灵草。他收回炉符。“往后丹房里，你我两清。”";
          } else {
            mark("drugPaid");
            b.last = "他接住半盏药汁，留下你那一份。药签从中裂开。";
          }
        },
        "胜得两株灵草，失信加价"+warning(s,"drug")+" · 败仍交药",
      );
      return true;
  }
  return false;
}
