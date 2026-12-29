import { cash } from "../economy/holdings";
import { transfer } from "../economy/holdings";
import { draw } from "../combat";
import { life, rank, canHelp, type Pupil, type Lives } from "./lives";
import type { State } from "../world";
import type { Page } from "./page";
const titles = { blade: "听松剑经", spring: "长春诀", breath: "归元息" };
const phases = {
  held: "已擒",
  disabled: "丹田已废",
  exiled: "已交宗门看押",
  executed: "伏诛",
  dead: "寿尽",
  seeking: "寻药修行",
  retreat: "闭关",
  recovery: "养伤",
  brewing: "开炉",
  settled: "出关",
};
export function letters(s: State) {
  const l = s.high?.lives,
    notes: string[] = [];
  const qt = s.high?.bladeTrial;
  if (qt)
    notes.push(
      "秦照晚 · " +
        (s.high?.marks.includes("qinDead")
          ? "已殒命"
          : s.high?.marks.some((m) => ["qinCut", "qinDepart"].includes(m))
            ? "音信已断"
            : s.month >= 954 * 12
              ? "寿尽"
              : qt.formed
                ? "第 " + qt.formed + " 月结婴"
                : s.month >= 454 * 12
                  ? "金丹寿尽"
                  : qt.attempts >= 12
                    ? "刀脉已闭"
                    : qt.attempts
                      ? "封炉养伤"
                      : "备炉问雷") +
        " · 试雷 " +
        qt.attempts +
        " 次，耗 " +
        cash(qt.paid) +
        "。",
    );
  if (!l) return notes;
  const { lamp: a, frost: f, student: c } = l;
  if (a)
    notes.push(
      "罗敬川 · " +
        (a.made ? "第 " + a.made + " 月凝丹" : "筑基") +
        " · " +
        phases[a.stage] +
        (a.passed ? "于第 " + a.passed + " 月" : "") +
        "。" +
        {
          held: "主药还未入炉。",
          none: "没领到那份主药。",
          used: "药已入炉。",
          sold: "主药已售。",
          returned: "主药已归还。",
        }[a.medicine] +
        (a.attempts ? "叩关 " + a.attempts + " 次。" : "") +
        (a.evidence ? "灯座暗门已指认。" : ""),
    );
  if (f)
    notes.push(
      "骆清商 · " +
        (f.made ? "第 " + f.made + " 月结婴" : "金丹") +
        " · " +
        (f.passed
          ? "第 " + f.passed + " 月寿尽"
          : !f.lastNeedle
            ? "缺收针法"
            : phases[f.stage]) +
        "。" +
        (f.attempts
          ? "渡劫 " + f.attempts + " 次，过 " + f.waves + " 雷。"
          : "") +
        (f.copper ? "铜骨在照霜门。" : "") +
        (f.spring ? "已买下寒脉。" : "") +
        (f.payment ? "余款入缄山会。" : "余款未付。"),
    );
  if (c)
    notes.push(
      "沈砚舟 · " +
        rank(c) +
        " · " +
        titles[c.art] +
        " · " +
        (c.passed
          ? "第 " + c.passed + " 月寿尽"
          : c.mission === "away"
            ? "正往古渡"
            : phases[c.stage]) +
        "。" +
        [
          "第 " + c.since + " 月入门",
          c.foundation && "第 " + c.foundation + " 月筑基",
          c.golden && "第 " + c.golden + " 月凝丹",
          c.legacy && "第 " + c.legacy + " 月收徒",
          c.made && "第 " + c.made + " 月结婴",
        ]
          .filter(Boolean)
          .join("，") +
        "。" +
        (c.passed
          ? ""
          : "还余 " + cash(c.cash) + "，已用 " + cash(c.spent) + "。") +
        {
          none: "",
          away: "第 " + c.back + " 月封渡。",
          refused: "不肯再为师门争脉。",
          returned: "已为同门争到阵眼。",
          missed: "错失古渡阵眼。",
        }[c.mission],
    );
  return notes;
}
export function takePupil(p: Page) {
  const { s, v, main, b } = p;
  const gift = 1 + Math.floor(draw((s.birthSeed ?? s.seed) >>> 0).value * 6);
  (v.lives ??= {}).student = {
    ...life(s, 48, s.month + 84 * 12),
    art: main,
    gift,
    foundation: 0,
    golden: 0,
    foundationAttempts: 0,
    goldenAttempts: 0,
    instruction: false,
    patron: false,
    mission: "none",
    back: 0,
    legacy: 0,
  };
  p.mark("teacher");
  b.cue = "reunion";
  b.last =
    "“弟子沈砚舟，拜见师父。”" +
    (gift >= 4
      ? "他才行过一遍，江心已起细纹。"
      : "他照着你的手势试了七回，渡水终于动了一寸。") +
    "你将《" +
    titles[main] +
    "》交到他手里。";
}
export function pupilEnding(c: Pupil) {
  if (c.passed)
    return c.legacy
      ? "砚舟墓前，他的弟子将渡水分成两股。"
      : "渡口那卷旧经，停在砚舟最后一笔。";
  if (c.mission === "refused")
    return (
      "古渡传来" +
      rank(c) +
      "修士沈砚舟的消息。他把三峰失了修为的弟子接回了渡口。"
    );
  if (c.legacy)
    return (
      "砚舟已是" +
      rank(c) +
      "修士。渡口又有一双小手，跟着他比划《" +
      titles[c.art] +
      "》的第一式。"
    );
  return "渡口的沈砚舟已修至" + rank(c) + "。他把你当年批过的经卷贴身收好。";
}
function dispose(p: Page, a: NonNullable<Lives["lamp"]>) {
  const { add, b, v, s } = p;
  if (v.scene === "ash" && a.stage === "held") {
    p.frame.story +=
      " 旧灯里传出罗敬川的声音。“给我留一口气，我带你们找暗门。”";
    add("surrenderLamp", "押回戒律堂", "留口供，指认内山暗门", () => {
      a.stage = "exiled";
      a.evidence = true;
      b.last = "他伸指在灯腹划了两道。“别走正门。那儿还有六根。”";
    });
    add("disableLamp", "废去修为", "断他丹途，不留口供", () => {
      a.stage = "disabled";
      b.last = "灯芯垂下。罗敬川张了张嘴，没能再点亮它。";
    });
    if (p.has("needle"))
      add("executeLamp", "当场诛灭", "此后再无口供", () => {
        a.stage = "executed";
        b.last = "墙上那只手蜷了一下，散成了灰。";
        b.cue = "stone-echo";
      });
    for (const x of p.list)
      if (x.id === "trace" || x.id === "sell") x.hint += " 离开即交戒律堂";
  }
  if (
    v.scene !== "sea" ||
    a.passed ||
    a.stage === "executed" ||
    a.stage === "disabled" ||
    a.stage === "exiled"
  )
    return;
  if (a.medicine === "held" && !a.spent) {
    p.frame.story +=
      " 罗敬川托人送来的药瓶还未开封。再过 " +
      (a.due - s.month) +
      " 月就要入炉。";
    add("giveBack", "截下主药，归还被冒名的弟子", "罗敬川另寻主药", () => {
      a.medicine = "returned";
      a.stage = "seeking";
      a.due = s.month + 12;
      b.last = "那孩子两手捧住瓶口。“真写的是我的名？”";
    });
    add("auctionDrug", "截药转卖", "得 1200 石，原主拿不回药", () => {
      a.medicine = "sold";
      a.stage = "seeking";
      a.due = s.month + 12;
      transfer(s, 1200);
      b.last = "买手验了封蜡。那孩子站在廊下，一直等到空瓶送回来。";
    });
  } else if (!a.evidence) {
    add("traceLamp", "循灯追到买手", "问出内山暗门", () => {
      a.evidence = true;
      b.last = a.made
        ? "丹火烧穿药签，背面只剩两道门纹。"
        : "买手摸出一片灯座。“他说，看见第二道刻痕就停手。”";
    });
  }
}
export function encounters(p: Page) {
  const { s, v, b, has, buy, add } = p,
    l = v.lives;
  if (!l || v.duel || v.trip) return;
  if (v.scene === "oldBlade" && l.lamp) {
    const a = l.lamp;
    p.frame.story +=
      a.stage === "executed"
        ? " 罗敬川的灯座上刻着伏诛的年月。"
        : a.passed
          ? " 灯座上，罗敬川的名牌早已撤下。"
          : a.made
            ? " 铜钉后，罗敬川留下的丹火还在烧。"
            : a.evidence
              ? " 罗敬川指认的暗门就在山下。"
              : "";
  }
  if (v.scene === "peaks" && l.frost?.made && !l.frost.passed)
    p.frame.story += " 一缕寒气钻回阵眼。骆清商的元婴还守着最后那道针。";
  if (l.lamp) dispose(p, l.lamp);
  const f = l.frost;
  if (f && v.scene === "valley" && !has("betrayedPage")) {
    if (f.passed) p.frame.story += " 岸边封着骆清商生前用过的针匣。";
    else if (f.made)
      p.frame.story +=
        " 泉下探来第二道神念。纪闻霜抬手一挡。“骆长老，这一场我自己来。”";
    else if (f.stage === "recovery")
      p.frame.story += " 纪闻霜腕上缠着半截焦黑的针线。“她没渡过那道雷。”";
  }
  const c = l.student;
  if (!c || c.passed) return;
  if (
    v.scene === "keys" &&
    v.power === 600 &&
    c.foundation &&
    c.mission === "none"
  )
    p.frame.story += has("scar")
      ? " 砚舟把阵旗搁在门外，迟迟不肯进来。"
      : c.golden
        ? " 砚舟按住一面阵旗。“师父，我已结丹。古渡那一席，让我去争吧。”"
        : " 砚舟指尖凝出一缕真元。“师父，我筑基了。”";
  if (v.scene === "emerge")
    p.frame.story += c.instruction
      ? " 砚舟把经书收进怀里，又练了一遍。"
      : " 古渡少年把经书翻到第一行，指尖还在发颤。";
  if (v.scene === "verdict" && canHelp(c))
    p.frame.story += " 砚舟收起阵旗，站到了受针的弟子身旁。";
  if (
    ["emerge", "tea", "lands", "peaks", "keys", "note", "gate"].includes(
      v.scene,
    )
  ) {
    if (
      !c.instruction &&
      !c.made &&
      c.stage !== "retreat" &&
      c.mission !== "away" &&
      !has("scar")
    )
      add(
        "lesson",
        "替砚舟拆解" + titles[c.art],
        "指点运气，日后修行更快",
        () => {
          if (c.passed || c.stage === "retreat") {
            b.last = "传书落在紧闭的石门前。";
            return;
          }
          c.instruction = true;
          b.last = {
            blade: "砚舟不再追剑尖。松针落下时，剑风已在树后。",
            spring: "你让他松开掌心。那截枯根又抽出一寸青芽。",
            breath: "他随你停了一息。潮声过去，丹田里仍有余响。",
          }[c.art];
        },
        s.month + 3 >= c.end
          ? "他已无余寿再来听讲"
          : s.month + 3 >= c.due
            ? "他将动身，待他回来再授"
            : "",
        3,
      );
    if (
      !c.patron &&
      !c.made &&
      c.mission !== "refused" &&
      !has("scar") &&
      c.stage !== "retreat"
    )
      buy("sponsor", "给砚舟留一炉药钱", 2400, 0, "归他自行支用", () => {
        c.patron = true;
        c.cash += 2400;
        b.last =
          "砚舟把灵石分进两只袋子。“这一袋留到开炉，另一袋，我想自己去争一争。”";
      });
  }
  if (v.scene === "peaks" && canHelp(c))
    p.frame.story += " 砚舟把阵旗插在山脚。“师父，我守住这一角。”";
  if (
    ["keys", "note", "gate"].includes(v.scene) &&
    c.mission === "none" &&
    c.foundation
  ) {
    add(
      "requestFord",
      "请砚舟替同门争渡口阵眼",
      has("scar")
        ? "随信附上三峰裁决"
        : c.golden
          ? "他出 600 石，半年争阵 · 胜可助护婴"
          : "半年后封渡，须有金丹才能定阵",
      () => {
        if (has("scar")) {
          c.mission = "refused";
          b.last =
            "“师父，三峰那些人连引气都得重学。您叫我替谁去争？”阵旗随信退回。";
          return;
        }
        c.cash -= 600;
        c.spent += 600;
        c.mission = "away";
        c.back = s.month + 6;
        c.due += 6;
        b.last = "“照霜门的人已经上船了。师父，给我半年。”渡口的旗影一晃。";
      },
      has("scar")
        ? ""
        : !c.golden
          ? "尚未凝丹"
          : c.stage === "retreat"
            ? "正在闭关"
            : c.stage === "recovery"
              ? "尚在养伤"
              : c.cash < 600
                ? "他还缺 " + (600 - c.cash) + " 石"
                : s.month + 6 >= c.end
                  ? "他已无余寿远行"
                  : "",
    );
  }
}
