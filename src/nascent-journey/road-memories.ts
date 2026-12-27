import {inkYears} from "../timeline/ink-years";
import { wenStory } from "../sect-return/mentor";
import { wenTitle } from "../recognition/mentors";
import { authority, holds } from "../sect-return/records";
import { pearRecord } from "../proof-chronicle/rules";
import { lastAnswer } from "../qi-journey/first-answer";
import type { State } from "../world";
import type { RealmEffect } from "../presentation/realm-effects";
import { shrineBed } from "../world-revisits/seasons";

interface Memory {
  reply?: string;
  title: string;
  text: string;
  image: string;
  sound: RealmEffect;
}

// Fragments are independent. A migrated save may only know the later chapters.
export function roadMemories(s: State) {
  const pages: Memory[] = [];
  const j = s.nascentJourney;
  if (j.ending.outcome === "none") return pages;
  const answer =
    s.social.gender === "male" &&
    lastAnswer(s.qiJourney.narrative.motive, j.ending.outcome);
  if (answer)
    pages.push({
      title: "临上船那句话",
      text: answer.memory,
      reply: answer.now,
      image: "/art/initiation/herb-ferry-arrival.webp",
      sound: "ferry-reprise",
    });
  const pear = pearRecord(s);
  if (pear)
    pages.push({
      title: "一丈二尺",
      image: "/art/nascent-journey/pear-orchard.webp",
      sound: "linen-knot",
      text:
        pear.fact === "pearKnot"
          ? "药囊翻过来，量梨树的那道结还在。"
          : "药乡族谱里，阿禾名字旁的墨早已干透。后面那条白纸还等着下一笔。",
      reply: "“阿禾，一丈二尺。过了这么久，我还记得。”",
    });
  const debt = s.proofChronicle?.entries.find(
    (e) => e.fact === "bloodEdge" || e.fact === "bloodInk",
  );
  const wen = wenStory(s),
    incense = holds(s, "wenIncense"),
    tea = holds(s, "wenReunion");
  if (wen.saved || wen.lost || incense || tea)
    pages.push({
      title: incense
        ? "又一双小手"
        : tea
          ? "杯底的蜜枣"
          : wen.saved
            ? "那一针"
            : "七步之外",
      image: "/scenes/apothecary.jpg",
      sound: "linen-knot",
      text:
        (wen.lost
          ? "那夜追回来的印，搁在她没能合上的针匣里。"
          : wen.saved
            ? "毒焰灭了，她把那一针走到了底。"
            : "") +
        (tea ? "茶喝到最后，一粒蜜枣滚到杯沿。" : "") +
        (incense
          ? "山脚下，新来的孩子用两只手捧着你写的引荐帖。"
          : wen.gone && !wen.lost
            ? "雪落了一夜。次日，掌药人把温蘅的针匣交给了小徒弟。"
            : ""),
      reply:
        "“" +
        wenTitle(s) +
        (incense
          ? "，这回我也把印折在里头了。”"
          : tea
            ? "，茶是甜的。”"
            : wen.lost
              ? "，那七步，我走了这么多年。”"
              : "，手给您。还摸得出我的脉么？”"),
    });
  const judged = holds(s, "judgeInk"),
    cut = holds(s, "cutInk"),
    service = authority(s);
  if (judged || cut || service.seat)
    pages.push({
      title: judged ? "三宗碑下" : cut ? "七扇暗门" : "听松山印",
      image: judged || cut ? "/art/secret-realms/ink-vault.webp" : "/art/sect-return/hall.webp",
      sound: "bronze-crack",
      text:
        (service.raider
          ? "印坊里拖出的七张刻板排在阶下。"
          : service.defender
            ? "当年截脉的青旗已褪了色。"
            : "") +
        (judged
          ? (inkYears(s).sealEcho?"母印下，七笔私账在三宗碑前浮现。":"乔砚在三宗碑前按下手印。") +
            (debt?.fact === "bloodInk"
              ? "石匠依着古渡的账册，在证人一栏刻下桑月的名字。"
              : debt
                ? "桑月的名字从罪榜上划去了。"
                : "石匠一笔笔刻回受诬者的姓名。")
          : cut
            ? "剑光散去，弟子们从塌落的暗门里走了出来。"
            : "护山印下，添了一行你的名字。"),
    });
  if (debt && !judged)
    pages.push({
      title: "纸角的小字",
      image: "/art/outer-sea/ferry.webp",
      sound: "linen-knot",
      text:
        debt.fact === "bloodEdge"
          ? "古渡换了新榜。旧榜上桑月的名字被雨水泡烂，罪状还看得清。"
          : "古渡新来的小弟子把帖子朝里折。纸角印着一行小字，『依桑月旧式』。",
      reply:
        debt.fact === "bloodEdge"
          ? "“刀断了。可那天的火，我再没能扑灭。”"
          : "“这回印没花。你看。”",
    });
  const bed = shrineBed(s);
  if (bed)
    pages.push({
      title: bed.choice === "roots" ? "山祠的护根结" : "下山的四株药",
      text: bed.text,
      image: "/scenes/shrine-relit.jpg",
      sound: "linen-knot",
    });
  const o = s.outerSea;
  if (o.cleared === 2 && o.pact !== "none")
    pages.push({
      title: o.pact === "share" ? "两宗的潮图" : "独留的支路图",
      text:
        o.pact === "share"
          ? "当年取回的观潮记录上，顾沧遥用朱笔圈过一段旧堤。水退下去，堤上补过的石头露了出来。"
          : "叶问苓收走了内府原卷。你把图翻到背面，沿着那条没交出去的支路，指尖一直划到了水边。",
      image: "/art/outer-sea/ruins.webp",
      sound: "tide-still",
    });
  const gate = (title: string, text: string, sound: RealmEffect) =>
    pages.push({
      title,
      text,
      sound,
      image: "/art/nascent-journey/half-gate.webp",
    });
  switch (j.gate.witness) {
    case "shearCog":
      gate(
        "半枚铜齿",
        "旧档最后一行，连墨点都在。剑锋斩下的半枚铜齿卡住了门轴，那一日，探舟搁在了浅滩。",
        "bronze-crack",
      );
      break;
    case "rootCradle":
      gate(
        "抽芽的担架",
        "远岸浮标没入水下。石阶的灯火里，担架上钻出两片嫩叶，药师把一粒青种按进你掌心。",
        "vein-flow",
      );
      break;
    case "twinSounding":
      gate(
        "船帮上两声回响",
        "你把一息落在测针上，一息绕过船篷。舟离涡眼，针还完好。掌篙人隔着一江水，敲了两下船帮。",
        "bamboo-answer",
      );
      break;
    default:
      if (j.oldSites?.bank === "both" && j.oldSites.ward)
        gate(
          "灯下的副索",
          "一声「低半掌」，绳索绷直，灯钩从担架上头掠过。舟工借着光把人抬上船。",
          "boat-home",
        );
      else if (j.oldSites?.bank === "dark")
        gate(
          "滩上的断灯",
          "你抢到担架时，水扭断了灯架。黑暗里，舟工隔着急流互报篙声。",
          "lamp-snap",
        );
  }
  return pages;
}
