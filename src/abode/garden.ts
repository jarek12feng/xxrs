import { active, credit, note } from "../economy/peers/house";
import { season } from "../economy/livelihood";
import type { Page } from "../high-realms/page";
import type { State } from "../world";
import { built } from "./state";
import { book } from "../economy/market";
import { history, knows, remember, transfer } from "../economy/holdings";
import { bought, past } from "../economy/fortune";
export function plantAge(s: State) {
  return Math.floor((s.estate?.history?.age ?? 0) / 12);
}
export function needsGuard(s: State) {
  return (
    !!s.estate?.history?.planted && plantAge(s) >= 60 && !past(s, "flower")
  );
}
export function growRoot(s: State, months: number) {
  const h = s.estate?.history;
  if (!h?.planted || !months || s.abode?.mode !== "crop") return "";
  if (needsGuard(s))
    return months >= 12 ? "鹿蹄踏过池岸，莲根未能再长。须回府护花。" : "";
  const before = plantAge(s);
  h.age += months * (s.journey.main === "spring" ? 2 : 1);
  // An unguarded lotus stops at first bloom, even across a long retreat.
  // Older saves already past that point keep all their earned age.
  if (!past(s, "flower")) h.age = Math.min(h.age, 720);
  const after = plantAge(s);
  if (before < 60 && after >= 60 && !past(s, "flower") && !past(s, "wither"))
    return "霜角鹿循香而来，莲根停长。回府护花，或趁早取走莲心。";
  if (before < 120 && after >= 120 && !past(s, "orchardShare"))
    return "莲心凝出一线金光。药力已足一百二十年。";
  if (before < 100 && after >= 100)
    return "还神莲结了百年莲子，药园外多了一张求药帖。";
  if (before < 30 && after >= 30) return "莲叶已经铺满半池，莲心可以入丹了。";
  if (before < 10 && after >= 10) return "当年那株枯根，第一次舒开了叶子。";
  return "";
}
export function garden(p: Page) {
  const { s, v, b, main, has } = p,
    a = s.abode,
    h = s.estate?.history,
    add = book(p, "洞府");
  if (!a || !built(s, "garden")) return;
  const age = plantAge(s),
    spring = main === "spring";
  if (!past(s, "sown") && !knows(s, "tradeHeart")) {
    const wild =
      (has("root") && !has("rootUsed")) ||
      has("plantGift") ||
      bought(s, "seed") ||
      past(s, "splitRoot");
    const seed = spring && has("spring") && s.herbs >= 3;
    add(
      "sowLotus",
      "栽下还神莲",
      wild
        ? "栽下珍种 · 引泉育药时生长"
        : seed
          ? "三株灵草续活谷中枯根"
          : "离照留根、拍下莲子或争夺母株",
      () => {
        const t = remember(s, "sown");
        t.planted = s.month;
        if (!wild) s.herbs -= 3;
        if (
          has("root") &&
          !has("rootUsed") &&
          !bought(s, "seed") &&
          !has("plantGift") &&
          !past(s, "splitRoot")
        )
          p.mark("rootUsed");
        b.last =
          "你把最后一捧泥覆上莲根。" +
          (a.mode === "crop" ? "泉水漫过石阶。" : "须引泉育药，才能发芽。");
      },
      wild || seed ? "" : "还缺珍种",
      3,
    );
  } else if (h?.planted) {
    const ripe = past(s, "flower");
    const pick = () => {
      h.planted = 0;
      h.age = 0;
    };
    if (
      !ripe &&
      age >= 60 &&
      !past(s, "wither") &&
      p.v.marks.includes("spring") &&
      active(s, "ji")
    )
      add(
        "shareBlossom",
        "与纪闻霜分守莲池",
        "她取走半枚莲心 · 余下可救人，不能换极品",
        () => {
          remember(s, "flower", "orchardShare");
          b.last = "纪闻霜把半枚莲心收进袖中。“明年它还开。我替你记着日子。”";
          credit(s, "ji", 12000);
          note(s, "ji", "替你守过莲池，分得半枚莲心。");
          b.cue = "reunion";
        },
      );
    if (age >= 10)
      add(
        "pickLotus",
        "摘下还神莲",
        age +
          "年药力 · " +
          (age >= 100
            ? "增寿八年"
            : age >= 30
              ? "取十二草，疗伤"
              : "取六草，疗伤") +
          " · 母株耗尽",
        () => {
          if (age >= 100) s.limit += 96;
          else {
            s.herbs += age >= 30 ? 12 : 6;
            s.injury = 0;
          }
          pick();
          remember(s, "medicine");
          b.last = "玉匣合上，水面只剩一圈旧痕。";
        },
      );
    if (
      age >= 60 &&
      ripe &&
      !past(s, "orchardShare") &&
      s.realm === 3 &&
      v.power >= 1200 &&
      !knows(s, "tradeHeart") &&
      !knows(s, "skyDeal")
    ) {
      const goal = 120;
      add(
        "cropBarter",
        "用还神莲换老祖的极品",
        age + "年药力 · 连根交付，老祖只换一回",
        () => {
          pick();
          transfer(s, 0, 0, 1);
          s.estate!.deeds.push("tradeHeart");
          b.last =
            "白发老修捧起莲根，掌心微微发颤。“还赶得上。师弟，再等我三日。”";
        },
        age < goal ? "须养足一百二十年药力" : "",
      );
    }
    if (
      age >= 60 &&
      ripe &&
      !past(s, "giftWen") &&
      has("wen") &&
      active(s, "wen")
    )
      add(
        "sendWen",
        "把莲心送回药庐",
        "耗去母株 · 温蘅可再为你留一道护脉针",
        () => {
          pick();
          remember(s, "giftWen");
          b.last = "随药匣回来的，是一枚弯银针。纸上只写了四个字。“手别再抖。”";
        },
      );
    if (
      age >= 60 &&
      ripe &&
      v.lives?.student &&
      !v.lives.student.passed &&
      v.lives.student.mission !== "away" &&
      v.lives.student.mission !== "refused" &&
      v.lives.student.stage !== "retreat" &&
      !has("scar")
    )
      add(
        "leaveRoot",
        "以莲心给沈砚舟续脉",
        "母株耗尽 · 为弟子抵两枚上品丹资",
        () => {
          pick();
          v.lives!.student!.cash += 20000;
          remember(s, "leaveVein");
          b.last = "沈砚舟接过药盏。“这一炉，弟子自己守。”";
        },
      );
  }
  const student = v.lives?.student;
  if (
    student &&
    !student.passed &&
    student.stage === "seeking" &&
    student.mission !== "away" &&
    student.mission !== "refused" &&
    !has("scar") &&
    student.due + 12 < student.end &&
    !past(s, "steward") &&
    h?.planted &&
    a.mode === "crop"
  )
    add(
      "steward",
      "请沈砚舟守一季药园",
      "他的下次修行推迟一年 · 收成添一株",
      () => {
        student.due += 12;
        a.fruit = Math.min(3, a.fruit + 1);
        remember(s, "steward");
        b.last = "他在莲池边铺开蒲团。“师父，这一季换我守夜。”";
      },
      a.fruit === 3 ? "药匣已满" : "",
    );
  if (
    a.fruit &&
    spring &&
    v.power >= 300 &&
    h?.contract !== season(s) &&
    s.herbs >= 1
  )
    add(
      "elixir",
      "合炼回生丹",
      "耗一株园药、一草 · 交丹得" + (s.realm === 3 ? "三上品" : "一上品"),
      () => {
        a.fruit--;
        s.herbs--;
        history(s).contract = season(s);
        transfer(s, 0, s.realm === 3 ? 3 : 1);
        b.last = "丹师用玉匙挑开蜡封，第二日，炉外便排起了求药的人。";
      },
      "",
      9,
    );
}
