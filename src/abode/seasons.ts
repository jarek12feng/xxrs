import { needleReturn, sheathReturn } from "../household/keepsakes";
import { gardenPreview } from "../household/grove";
import {wenEnd} from "../household/lifetime";
import {oldSchool} from "../household/record";
import type { State } from "../world";
import { lives } from "../timeline/cultivators";
import { formatLifeMonths } from "../progression/cultivation";
import { active } from "../economy/peers/house";
import { past } from "../economy/fortune";
import { knows } from "../economy/holdings";
import { pupilSeat } from "./inscriptions";
import { needsGuard } from "./garden";

export function waiting(s: State, months: number) {
  const c = s.high?.lives?.student;
  const names = [];
  if (s.journey.branch === "jian" && s.month < lives.ji.end && s.month + months >= lives.ji.end)
    names.push("季衡");
  const frost = s.high?.lives?.frost;
  if (frost && !frost.passed && s.month + months >= frost.end) names.push("骆清商");
  if (c && !c.passed && s.month + months >= c.end) names.push("砚舟");
  if (
    s.high?.marks.includes("wen") &&
    active(s, "wen") &&
    s.month + months >= wenEnd(s)
  )
    names.push("温蘅");
  if (
    s.high?.marks.includes("spring") &&
    active(s, "ji") &&
    s.month + months >= lives.frost.end
  )
    names.push("纪闻霜");
  return names.length ? " · 恐再见不到" + names.join("、") : "";
}
export function lotusTime(s: State) {
  const h = s.estate?.history;
  if (!h?.planted) return "";
  if (needsGuard(s))
    return "鹿蹄已踏到池边，先护住莲根才会再长。也可趁早摘药。";
  if (s.abode?.mode !== "crop") return "泉水未入药畦，药力停在此刻。";
  const goal = past(s, "flower") ? (past(s, "orchardShare") ? 100 : 120) : 60;
  const months = Math.ceil(
    (goal * 12 - h.age) / (s.journey.main === "spring" ? 2 : 1),
  );
  const shared = past(s, "orchardShare");
  if (months <= 0 && (knows(s, "tradeHeart") || knows(s, "skyDeal")))
    return "老祖已换过极品。莲心可自用或赠人。";
  if (months <= 0)
    return shared
      ? "分过莲心，只可自用或赠人。"
      : "莲心已熟。整株可留待元婴中期换极品。";
  return (
    "还须引泉" +
    formatLifeMonths(months) +
    (goal === 60
      ? "才开花"
      : shared
        ? "可延寿，分过莲心，不能整换"
        : "可养足一百二十年药力") +
    waiting(s, months) +
    "。"
  );
}
export function beforeRetreat(s: State, months: number) {
  const h = s.estate?.history;
  const note = waiting(s, months)+gardenPreview(s,months);
  if (!h?.planted || s.abode?.mode !== "crop") return note;
  const age = h.age + months * (s.journey.main === "spring" ? 2 : 1);
  if (needsGuard(s)) return note + " · 未护花，莲药停长";
  if (!past(s, "flower") && age >= 720)
    return note + " · 莲开引鹿，药力止于六十年";
  if (age >= 1440 && h.age < 1440 && !past(s, "orchardShare"))
    return note + " · 莲足一百二十年";
  if (age >= 1200 && h.age < 1200) return note + " · 莲熟可延寿";
  return note;
}
export function oldThings(s: State) {
  const c = s.second?.claim;
  const place = {
    blade: "崖下的剑痕",
    spring: "药谷的石畦",
    breath: "回风涧的阵槽",
    plain: "静室的木窗",
  }[s.second?.home ?? "plain"];
  if (c?.deal === "shared")
    return "那半面旧旗还在。双月，" + place + "边总留着一条小路。";
  if (c?.deal === "bought") return "旗角缝着当年买泉的契纸，印泥早已褪色。";
  if (c?.deal === "exposed")
    return "那层假苔早已干透。" + place + "上，倒真长出了青苔。";
  if (knows(s, "seeded"))
    return {
      blade: "筑基时那块磨锋石，已经磨出一道深槽。",
      spring: "旧药匣的木缝里，又冒出两片嫩芽。",
      breath: "当年的量水签上，墨痕淡得几乎看不见了。",
    }[
      oldSchool(s) ?? "blade"
    ];
  return place + "旁，石阶已磨得发亮。";
}
export function afterRetreat(s: State, old: State) {
  if (s.month - old.month < 120 || !s.high) return "";
  const mail = [];
  if (s.high.marks.includes("wen") && active(old, "wen") && !active(s, "wen"))
    mail.push(needleReturn);
  if (s.journey.branch === "jian" && old.month < lives.ji.end && s.month >= lives.ji.end)
    mail.push(sheathReturn);
  if (!s.abode?.built.length) return mail.length ? " " + mail.join("") : "";
  const v = s.high!,
    c = v.lives?.student;
  const news = mail;
  if (c && pupilSeat(old) !== pupilSeat(s))
    news.push(pupilSeat(s).replaceAll(" · ", "，") + "。");
  if (v.bond !== "none" && active(old, v.bond)) {
    if (!active(s, v.bond)) news.push("茶案上只剩一只杯子。");
    else if (v.bond === "su")
      news.push("茶盏下压着婉宁的新图，河道又拐了个弯。");
    else if (s.abode.firstFire)
      news.push(s.abode.firstFire === "saber"
        ? "照晚在炉沿添了半招，紧挨着当年听雪映出的那道破绽。"
        : "炉前刻着两道火痕。听雪的那一道，仍比你的浅半寸。");
    else news.push("一枚温热的刀坠压着照晚的信。");
  }

  return " " + (news.join("") || oldThings(s));
}
