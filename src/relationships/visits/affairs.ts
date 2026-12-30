import type { State } from "../../world";
import type { VolumeCommand } from "../../first-volume/rules";
import { meetingNow, type Meeting } from "./meetings";
import { names, prior, type Visit, type Window } from "./record";

const captions: Record<Window, readonly [string, string]> = {
  feet: ["试过踩影追锋", "留了一寸回身的空处"],
  bell: ["裂铃两短一长", "双铃连着活扣"],
  shoot: ["碎瓦引水给细根", "分渠种下两棵芝"],
  ford: ["请老领队守尾车", "让接旗的人试断索"],
  soil: ["给瘪籽留一只盆", "拓根纹，放归山涧"],
  fourth: ["给旧帖续了斜锋", "在旧帖末尾留白"],
  margin: ["劝邵平缩七步为三步", "从跌倒处起剑"],
  seed: ["寻盐地下的活根", "教林穗聚雾成露"],
  banner: ["末舟的铃接进了阵眼", "舟索之间留了活扣"],
  test: ["为邵平正名", "把错招也传了下去"],
  return: ["给药田题了穗字", "留出一畦容人失手"],
  pupil: ["让初执教的人先宽心", "请后辈也教自己一回"],
  night: ["一封旧信", "一夜小事"],
  pass: ["剑院先起阵", "丹堂先引水"],
  last: ["旧谱写满了授业之人的名字", "留一页给后来人"],
};
export function keepsake(row: Visit) {
  const night = {
    su: ["留住了昨日的潮声", "两只螺壳摆反了"],
    qin: ["许她一盏新茶", "两只纸碗各留一只"],
    he: ["剑匣上多了一个针眼", "末笔护住了后半张纸"],
    school: ["旧灯留在演法台", "山脚多了一盏灯"],
  };
  return (
    "第 " +
    row.month +
    " 月 · " +
    (row.at === "night" && row.who in night
      ? night[row.who as keyof typeof night]
      : captions[row.at])[row.pick] +
    "。"
  );
}
function ready(s: State, pick: number) {
  if (!s.high || s.high.focus >= 4) return false;
  // One benefit, at the rehearsal, only from the branch actually practised.
  return pick === 0
    ? !!prior(s, "margin") && !!prior(s, "test")
    : !!prior(s, "seed") && !!prior(s, "return");
}
export function replies(s: State, m: Meeting) {
  return m.answers.map(({ text }, pick) => ({
    id: "fellow-" + m.at + "-" + pick,
    text,
    months: 0,
    blocked: "",
    hint:
      m.at === "pass" && ready(s, pick) ? "循旧课合阵 · 下场推演加一重" : "",
  }));
}
export function answerVisit(input: State, c: VolumeCommand) {
  const m = meetingNow(input);
  if (!m || input.qiJourney.volume!.step !== c.step) return input;
  const pick = replies(input, m).findIndex((x) => x.id === c.action);
  if (pick !== 0 && pick !== 1) return input;
  const s = structuredClone(input),
    b = s.qiJourney.volume!;
  (b.visits ??= []).push({ at: m.at, who: m.who, pick, month: s.month });
  b.step++;
  s.seen = [...s.seen, c.id].slice(-512);
  b.cue = m.portrait ? "reunion" : "cloth-lift";
  b.last = m.answers[pick].result;
  b.feedback = "";
  if (m.at === "pass" && ready(input, pick)) {
    s.high!.focus++;
    b.feedback = "旧课合阵 · 推演 +1";
  }
  s.log.unshift({
    kind: "story",
    month: s.month,
    text: [names[m.who] + " · " + m.answers[pick].text, b.last, b.feedback]
      .filter(Boolean)
      .join("　"),
  });
  s.log.length = Math.min(180, s.log.length);
  return s;
}
// A quiet change on coming out of seclusion, even for players who never reply.
// No timer, no interrupt, and never a live message from a departed person.
function change(old: State, s: State) {
  const v = s.high;
  if (!v) {
    if (s.second?.scene === "roads")
      return "窗纸上有一圈壳裂的芝籽，风一吹就散开了。";
    if (s.second?.scene === "invite")
      return prior(old, "soil")?.pick === 0
        ? "叶笺里的小盆图上，顶出一弯青芽。"
        : "旧灯帖里掉出一片干透的叶子。";
    if (s.second?.scene === "flow")
      return prior(old, "fourth")?.pick === 1
        ? "留白的剑帖上多了一枚小手印。"
        : "旧帖上的剑痕，在窗纸上投出第四道影。";
    if (s.second?.scene === "core")
      return "院里的小竹凳换过两回，凳脚仍垫着那片旧瓦。";
    return "";
  }
  switch (s.realm === 2 ? v.power : -v.power) {
    case 299:
      if (!prior(old, "margin"))
        return "门外压着一叠拓纸。最底下那张沾着七个小脚印。";
      return prior(old, "margin")?.pick === 1
        ? "一张倒画的剑谱夹在门缝里。"
        : "剑院的拓纸上，七步缩成了三步。";
    case 599:
      if (!prior(old, "seed")) return "夹在药匣里的小字签上，结了一层细盐。";
      return prior(old, "seed")?.pick === 1
        ? "药签上聚起一滴夜露。"
        : "旧药签的绳孔里长出了一截细根。";
    case 899:
      if (!prior(old, "banner"))
        return "飞舟上的旧旗补过许多回，旗结还是从前的样子。";
      return prior(old, "banner")?.pick === 1
        ? "远处的飞舟换了帆，索上还系着活扣。"
        : "飞舟远去，末舟铃响了两短一长。";
    case 1200:
      if (!prior(old, "test")) return "山门送来的剑谱，拓墨已从黑换成了青。";
      return prior(old, "test")?.pick === 1
        ? "山下有人照着废稿教剑，先教怎么摔。"
        : "剑院换了新匾，角上刻着一柄短木剑。";
    case -599:
      return prior(old, "return")?.pick === 0
        ? "药匣的产地一栏，头一回填了穗田。"
        : "药圃的界碑下，新旧字迹叠了好几层。";
    case -1199:
      return prior(old, "pupil")?.who === "student"
        ? "砚舟的课帖已被翻得起了毛边。"
        : "窗下两排小脚印，一排深一排浅。";
    case -1799: {
      const n = prior(old, "night");
      if (n?.who === "su")
        return n.pick ? "螺壳还是反着的。" : "匣里的旧潮声听着竟像昨日。";
      if (n?.who === "qin")
        return n.pick ? "那只纸碗还在，碗沿已经泛黄。" : "茶碗的缺口被磨圆了。";
      if (n?.who === "he") return "北台的空剑匣还压在案角。";
      return "山路的旧灯又换了一回灯芯。";
    }
    case -2399:
      if (!prior(old, "pass")) return "山中换了几代守阵人，阵脚的灯仍在原处。";
      return prior(old, "pass")?.pick === 1
        ? "山门灯下，最弱的灵脉也亮了起来。"
        : "山门前，最矮的弟子正领众人起剑。";
    default:
      return "";
  }
}
export function afterYears(old: State, s: State, action: string) {
  const b = s.qiJourney.volume;
  if (
    !b ||
    s.status !== "alive" ||
    s.month - old.month < 36 ||
    !s.second ||
    s.social.gender !== "male"
  )
    return;
  if (s.high ? s.high.power === old.high?.power : action !== "practice") return;
  const line = change(old, s);
  if (!line) return;
  if (b.last.length + line.length < 110) b.last += " " + line;
  s.log.unshift({ month: s.month, kind: "story", text: "出关 · " + line });
  s.log.length = Math.min(s.log.length, 180);
}
export function schoolEcho(s: State) {
  const close = prior(s, "last");
  if (!close) return "";
  return close.pick
    ? " 那本旧谱的末页上，第一笔墨迹还没干。"
    : " 青岳旧谱一页页展了开去，署名排过了山门。";
}
