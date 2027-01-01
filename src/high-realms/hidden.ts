import { tideSchedule, tideSurveyMonths } from "../tide-survey/calendar";
import { senseLimit } from "../spirit/profile";
import { uses } from "./itinerary";
import { canGraft } from "./orchard";
import { secretAt, type SkySite } from "../nascent-journey/sky-road";
import type { Page } from "./page";

export function undercurrent(p: Page) {
  const { s, v, has, mark, b, add, show, fight } = p;
  const back = () => {
    delete v.trip;
  };
  if (has("heldJade")) {
    show(
      "潮隙 · 调息石台",
      "玉匣里一滴清光随着呼吸明灭。伸手一触，四周的浪声一层层分开了。",
      "under-current",
      "",
      "one-brush",
    );
    add(
      "absorb",
      "炼玉髓入识海",
      "半年 · 永久拓宽识海",
      () => {
        v.marks = v.marks.filter((k) => k !== "heldJade");
        mark("innerJade");
        s.spirit.jade = "refined";
        const before = s.sense;
        s.sense = Math.min(before + 6, senseLimit(s.realm, s.spirit));
        b.last =
          "一念听水，一念守心。神识 " +
          before +
          " → " +
          s.sense +
          "，上限增六。";
        b.cue = "minor-break";
        back();
      },
      "",
      6,
    );
  } else {
    const { opens, closes } = tideSchedule(s.month),
      wait = opens - s.month,
      left = closes - s.month;
    show(
      "古渡 · 潮隙深廊",
      wait > 0
        ? "两块拓本正好合成一道水纹。石壁还在海底，再过 " +
            wait +
            " 月，才有十二月退潮。"
        : "浪尖泛白，水下匣影一闪。鳞蛟盘在匣上，三股暗流正向它口中倒灌。还剩 " +
            left +
            " 月。",
      "under-current",
      wait > 0 ? "" : "内府守枢鳞蛟",
      "hollow-stone",
    );
    if (wait > 0)
      add(
        "awaitTide",
        "在潮口等退潮",
        "其间别处照常过月",
        () => {
          b.last = "潮线退过石门。";
        },
        "",
        wait,
      );
    else if (!v.trip!.step) {
      add(
        "sound",
        "循拓本顺潮潜入",
        "三月 · 借退潮卸去一层鳞甲",
        () => {
          v.trip!.step = 1;
          b.last = "鳞片同时翻转，腹下露出一道白线。";
        },
        left <= tideSurveyMonths.careful ? "潮隙即将合拢" : "",
        tideSurveyMonths.careful,
      );
      add("cutIn", "抢在合潮前直入", "正迎鳞蛟", () => {
        v.trip!.step = 2;
        b.last = "利爪将玉匣压进了淤泥。";
      });
    } else
      fight(
        "jadeGuard",
        "穿过蛟尾夺玉匣",
        "内府守枢鳞蛟",
        v.trip!.step === 1 ? 498 : 560,
        59,
        (w) => {
          if (w) {
            mark("heldJade");
            s.spirit.jade = "found";
            b.last = "乱流尽散。玉髓落入匣中，须炼化半年。";
          } else {
            v.trip!.step = 0;
            b.last = "乱流卷走了拓本上的水光。趁退潮还能再潜一次。";
          }
        },
        "退败须重新入水",
        "beast",
      );
  }
  add("back", "带回所得，收念离开", "可再来", back);
}

export function beyondSeal(p: Page, k: SkySite) {
  const { s, show, add, has, b, fight, v, mark, main } = p,
    site = secretAt(k);
  function earn() {
    mark("sky-" + k);
    delete v.trip;
    b.last =
      site.discovery +
      "　" +
      uses[k] +
      (canGraft(s) && ["starSea", "skyWall", "headwater"].includes(k)
        ? " 袖中梨枝长了新芽。可回药乡接枝。"
        : "");
    b.cue = "minor-break";
  }
  const exit = () =>
    add("back", "退回人界", "封印已解，仍可回来", () => {
      delete v.trip;
    });
  const scene = (line: string, who = "") =>
    show(site.name, line, site.art.split("/")[1]!, who, "sky-weight");
  if (k === "lastStep") {
    const [line, counter] = {
      blade: [
        "“你的剑还追得上么？”剑风从他袖间穿过，足下石阶却向他滑去。",
        "守住脚下再反击",
      ],
      spring: ["“借你三分生机。”青藤正沿你的根脉汲取婴元。", "辨清藤根再断脉"],
      breath: [
        "“还你。”背后万山一齐回声。你每送一息，他便送回两息。",
        "看清回声再守住本念",
      ],
    }[main];
    scene("归乡锚在门后轻轻碰着石阶。你刚伸手，青衣人便横袖拦住去路。" + line, "青衣人");
    fight(
      "threshold",
      "与青衣人争门槛",
      "青衣人",
      775,
      79,
      (w) => {
        if (w) earn();
      },
      counter + " · 胜得归乡锚",
    );
  } else if (k === "skyWall") {
    scene("一寸界骨夹在两道风里。你在界内抬手，界外那人却拔出了剑。", "界外身");
    fight(
      "bone",
      "错身取骨",
      "界外身",
      687,
      75,
      (w) => {
        if (w) earn();
      },
      "胜取界骨，裂界卸震",
      "array",
    );
    if (has("twinPlate"))
      add("pinBone", "双盘反转，错开两身", "借回星墟双盘取骨", earn);
  } else if (k === "thunderWell") {
    scene("雷脊上有十九道网影。一双蛟角挑开最底下的雷网，紫电沿着鳞片倒卷而上。", "劫雷");
    fight(
      "spine",
      "迎雷蛟，逆雷脊登顶",
      "双岸雷潮",
      682,
      75,
      (w) => {
        if (w) earn();
      },
      "悟雷脊 · 争髓与护婴皆可用",
      "array",
    );
  } else if (k === "headwater") {
    scene(
      "娘在河心喊你的乳名。你转过身，却看见她的影子逆着水流向天上。掌中那滴源水越来越烫。",
    );
    add("sendWater", "松开手，让水落回故乡", "舍掉眼前人影 · 源水续脉", earn);
    add("chaseWater", "跟着人影逆流", "强渡天河，失神伤身", () => {
      p.s.injury = Math.min(6, p.s.injury + 1);
      delete v.trip;
      b.last = "掌心一空。那声呼唤又从身后传来。";
    });
  } else {
    scene(
      "两轮星光浮在水上。星影追着你移动，另一颗却钉在原地。水下的你正伸手来抢。",
      "界外身",
    );
    fight(
      "inverted",
      "按住真星，挡下水中人",
      "界外身",
      562,
      68,
      (w) => {
        if (w) earn();
      },
      "定标前两合，照见虚招，借星影破敌",
      "array",
    );
    if (has("lesson-snow"))
      add("usePeak", "循雪峰背风线绕过倒影", "认出不动的星", earn);
  }
  exit();
}
