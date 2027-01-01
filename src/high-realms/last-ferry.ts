import type { State } from "../world";
import { vows, type Vow } from "../proof-chronicle/content";
import { swornVow } from "../proof-chronicle/rules";
import { homeMemory } from "../proof-chronicle/home-years";
import { firstAnswer } from "../qi-journey/first-answer";
import { items, type Page } from "./page";

// The wish on the sword and the answer at the river may differ. Keep the
// original oath intact, including any promises the player failed to keep.
const renew: Record<Vow, string> = {
  longLife: "我还想看看，千年以后的江月。",
  unbound: "再远的路，去留仍由我。",
  inquiry: "再往前，便是古卷上空着的那一页了。",
  devotion: "若有人伸手，我还接得住。",
  summit: "天外第一剑，我也想领教。",
  shelter: "再走一程，也得给身后的人留条路。",
  witness: "我走过的险处，总得有人提笔记下。",
  keeping: "纵能一剑取尽，我也只取约好的那一份。",
};

function firstCrossing({ b }: Page) {
  if (b.flags.boat) return "当年断缆，你在这里拽住了船工的手腕。";
  if (b.flags.rope) return "当年断缆，你扑去护篓，青线铜扣勒得掌心生疼。";
  return "雨落在当年上岸的青石上。";
}

function ashore({ s, v }: Page) {
  const trip = s.proofChronicle?.entries.find(
    (e) => e.fact === "returnHome" || e.fact === "leaveHome",
  );
  if (trip) return "你想起了那张船票。" + homeMemory(s, trip)!.detail;
  // The longer visit has already recalled the departure beside the old tree.
  const farewell = !v.homeward?.path && firstAnswer(s.qiJourney.narrative?.motive, "ferry");
  if (farewell) return "那年临行，" + farewell;
  if (v.homeward?.pear === "keepPear")
    return "风吹开袖中拓纸。幼时那道横线，恰好贴着船舷。";
  return "船头的人卸下药包。白芷的香气和故乡晒场上一样。";
}

// A single selection supplies the choice, the receipt and the two columns
// written on the recommendation. Only use things witnessed in this life.
export function recommendation({ s, v, has }: Page) {
  const home = v.homeward;
  const note = (subject:string, first:string, last:string) => ({subject, lines:[first,last]});
  if (has("namedFerry")) return has("carved")
    ? note("槐娘与第四舟","过江时记得去看","槐娘与第四舟")
    : note("第四舟的活扣","到渡口去","学一学第四舟的活扣");
  if (has("handBack")) return note("旧人传下的那一式","旧人传下的那一式","你也试试");
  if (home?.cup === "nameSword" || home?.cup === "traceSword")
    return s.story.luchi === "foundation"
      ? note("陆迟的听潮剑","陆迟的听潮剑","第三式须有两个人")
      : note("陆迟练剑的石墩","过青石渡时","替我看看陆迟练剑的石墩");
  if (home?.sword === "leaveLamp") return note("贺崇的回灯","北台若逢贺崇","请他再点一盏灯");
  if (home?.sword === "recordDuel") return note("北台那场交锋","行至北台","且看我当年如何接招");
  if (has("tracedDoor")) return note("梨树旁的府门拓印","若回药乡","树下有我的府门拓印");
  if (has("proofDone")) return note("桑月的旧帖","你手里这张帖","还留着桑月的字");
  if (has("lostWen")) return note("药庐里没能收回的针","那年药庐里","有一针我没能收回");
  if (has("wen")) return note("温蘅回针的手势","温蘅回针的手势","至今我还记得");
  if (has("savedChisel") || home?.pear === "keepPear")
    return note("梨树下的刻痕","若回药乡","替我看看梨树下的刻痕");
  return note("当年一袖平江的事","当年我在这里","见过一袖平江");
}

function askHeart(p: Page) {
  const { s, v, b, show, add } = p;
  const vow = swornVow(s);
  const oath = vow ? "试剑坡上的旧愿又响在耳边。“" + vows[vow].words + "”" : "";
  const trace =
    (vow === "keeping" || vow === "witness") && p.has("drugStolen")
      ? p.has("drugRestored")
        ? "你还记得韩砺舟收下赔药时，签上那一深一浅的两道印痕。"
        : "当年扣药那一签上的红字，你还记得。"
      : vow === "keeping" && s.second?.flags.snatch
        ? "当年留给自己的器髓，原说好先修婉宁的照水盘。"
        : vow === "witness" && s.second?.flags.cut
          ? "那道被你剪去的私印，缺口还记得分明。"
          : "江上又来了一艘药舟。";
  show(
    "听松渡 · 若再启程",
    firstCrossing(p) + oath + trace,
    "tingsong-ferry",
    "",
    "one-brush",
  );
  function answer(
    id: "renewVow" | "newRoad" | "boardAgain",
    line: string,
    result: string,
  ) {
    add(id, "“" + line + "”", "", () => {
      v.homeward = { ...v.homeward, answer: id };
      b.cue = "water-drop";
      b.last = result;
    });
  }
  answer(
    "renewVow",
    vow ? renew[vow] : "我还想沿着这条江走下去。",
    v.homeward?.sword === "takeStroke"
      ? "你在水面演完北台带回的那一剑。剑气散时，雨丝正落进掌心。"
      : "你并指在江面轻轻一拂。满江风浪平了，船头有人仰起脸来。",
  );
  answer(
    "newRoad",
    "往后的路，容我换个走法。",
    v.homeward?.cup === "pour"
      ? "你收住剑光，像在青石渡斟茶时那样，慢慢俯下身去。"
      : "你收回神念，踏着湿漉漉的青石，一步步走到船边。",
  );
  answer("boardAgain", "若再来一次，我仍会上那条船。", ashore(p));
}

function answerBoy(p: Page) {
  const { v, b, has, show, add, mark } = p;
  const paper = has("proofDone")
    ? "少年摊开引荐帖。纸角临摹的那行小字，落款仍是桑月。"
    : "少年抱着药包跳上岸。攥在手里的引荐帖，纸角都湿了。";
  show(
    "听松渡 · 山上可有长生",
    paper + "“前辈，山上……真有长生么？”",
    "tingsong-ferry",
    "持帖少年",
    "one-brush",
  );
  add(
    "writeBack",
    "“有。只是这条路，比你想的长。”",
    "把" + recommendation(p).subject + "写在帖背",
    () => {
      v.homeward = { ...v.homeward, child: "writeBack" };
      mark("taughtChild");
      b.cue = "cloth-lift";
      b.last = "你写下" + recommendation(p).subject + "。他取出半张包药的纸，照着抄了起来。";
    },
  );
  add("leaveSpace", "“先上山吧。往后的事，自己去看。”", "把笔交给他", () => {
    v.homeward = { ...v.homeward, child: "leaveSpace" };
    mark("quietChild");
    b.cue = "cloth-lift";
    b.last = "少年接过笔。“那我先把今日上山的日子写下来。”";
  });
  add("foldPaper", "替他把湿透的纸角折好", "把空白的帖背留给他", () => {
    v.homeward = { ...v.homeward, child: "foldPaper" };
    b.cue = "cloth-lift";
    b.last = "你以指尖焐干了那一角。少年学着你的样子，把另一角也折了起来。";
  });
}

export function lastFerry(p: Page) {
  const { v, b, show, add, go, su } = p;
  if (!v.homeward?.answer) return askHeart(p);
  const child = v.homeward.child;
  if (!child) return answerBoy(p);
  const gesture =
    child === "leaveSpace"
      ? "他吹了吹墨。“等我从山上回来，再把后头写完。”"
      : child === "writeBack"
        ? "他写得慢，末了又对着你的字看了一遍。"
        : "他望着石阶尽头的灯。“我自己去瞧瞧。”";
  show(
    "听松渡 · 最后一张帖",
    gesture + "药舟摇了一下。水中那缕分念随你抬手，悬在帖上。",
    "tingsong-ferry",
    "持帖少年",
    "one-brush",
  );
  add(
    "sign",
    child === "foldPaper" ? "落印，将帖子还给他" : "替他折好纸角，落印",
    "心境圆满 · 婴元归一",
    () => {
      v.power = 2400;
      b.cue = "stone-echo";
      go(
        v.bond !== "su" && su ? "separateTide" : "gate",
        "印落，万念归一。心境圆满，元婴圆满。少年收好帖子。江上天门重现，当年从船头仰望的石阶，已在你脚下。",
        "returnFire",
      );
    },
  );
}

export function homewardEcho(s: State): string {
  const h = s.high?.homeward;
  if (!h?.child || h.answer === "prior") return "";
  const paper =
    h.child === "foldPaper"
      ? "多年以后，那张引荐帖上还留着两道折痕。"
      : "";
  if (h.relic)
    return (
      paper +
      "演法台上，" +
      items[h.relic as keyof typeof items] +
      "在后辈掌中亮了起来。"
    );
  if (h.legacy === "finishBook")
    return paper + "那卷凝婴心得的页边，添了好几种笔迹。";
  if (h.legacy === "passArt")
    return paper + "听松山下，少年把演法台上学来的起手式比给船工看。";
  if (h.answer === "boardAgain")
    return paper + "少年又搭了几回药舟。每回下船，江图上就多了一两笔。";
  if (h.answer === "newRoad")
    return paper + "少年御剑过了上游第一道弯。图上添了两条水线，一条涨水，一条落水。";
  if (swornVow(s) === "longLife")
    return paper + "又一年中秋，有人回到江边，在旧船头摆了一张望月的竹椅。";
  if (h.sword === "takeStroke")
    return paper + "少年常来江边，拿树枝比画水上那一剑。";
  return paper + "听松渡的船家还记得，那天一人拂袖，满江风浪俱平。";
}
