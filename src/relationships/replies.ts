import type { Page as Foundation } from "../second-volume/page";
import type { Page } from "../high-realms/page";
import { eligible } from "../ties/record";
import { freshCovenant } from "../nascent-soul/covenant";
import {
  parting,
  kept,
  rescued,
} from "../foundation-journey/tide-cliff/record";
import type { State } from "../world";

export function canPromise(s: State) {
  const c = s.foundationJourney.cliff,
    f = s.second!.flags;
  return (
    !!c &&
    !parting(s) &&
    !f.snatch &&
    rescued(c) &&
    kept(c) &&
    !f.cut &&
    s.age >= 216
  );
}
export function answerLamp(p: Foundation) {
  const { s, q, b, add } = p;
  if (
    s.social.answers.pledge !== "later" ||
    s.social.bonded ||
    !canPromise(s) ||
    s.ties
  )
    return;
  p.frame.story +=
    " 窗前那盏灯亮了。灯下压着婉宁的字：“我明日去探潮。水图背面，你可有话留给我？”";
  add("lampYes", "在灯下补上那句许诺", "与婉宁相许，结丹前可结契", () => {
    s.social.answers.pledge = "yes";
    s.social.bonded = true;
    q.bond = "promised";
    b.last =
      "“你闭关多久，我都等。”墨迹还湿，一行小字便浮了起来。“好。换你出关，我也等你。”";
    b.cue = "reunion";
  });
  add("lampFriend", "回信，往后以同道相待", "把那晚的话说完", () => {
    s.social.answers.pledge = "friends";
    b.last = "灯芯轻轻爆了一声。“那就说定了。下回探潮，还是你掌灯。”";
  });
  for (const a of p.list) if (a.id === "start") a.hint += " · 不答便各自求丹";
}
export function releaseSu(p: Page, scene: string) {
  const { s, mark, go } = p;
  s.ties = { choice: "release", decided: s.month };
  s.foundationJourney.bond = "none";
  s.social.bonded = false;
  s.nascentSoul.covenant = freshCovenant();
  s.nascentSoul.ceremony = "solitary";
  mark("separateSu");
  go(
    scene,
    scene === "brew"
      ? "她展平被你捏皱的约书，轻轻折起。“道友，愿你此去，丹成婴立。”"
      : "她替你把湿透的约书晾在石上。“这张图还留两个人的名字。约书，就到这儿吧。”",
  );
}
export function marrySu({ s, v, mark }: Page) {
  v.bond = "su";
  v.wedding = s.month;
  s.foundationJourney.bond = "covenant";
  s.nascentSoul.ceremony = "married";
  mark("suPromise");
}
export function fourthAnswer(p: Page) {
  const { s, v, b, has, mark, add } = p;
  if (
    !p.su ||
    v.bond !== "none" ||
    !s.social.bonded ||
    s.foundationJourney.bond !== "promised" ||
    s.ties ||
    has("separateShores")
  )
    return;
  p.frame.story =
    "婉宁将两张水图翻过来，背面正是当年的约书。“说好各自渡劫。如今你我都回来了。这最后一笔，你怎么落？”";
  for (const a of p.list)
    if (["publish", "archive", "private"].includes(a.id))
      a.hint += " · 此去不再合契";
  add("riverVow", "牵她的手，一起落印", "与苏婉宁结契，仍由她自择渡法", () => {
    marrySu(p);
    b.cue = "reunion";
    b.last =
      "她挪开遮字的手。“下半句，归我。”两道印在潮声里叠成一枚。“夫君，这次没叫你久等吧？”";
  });
  add("riverWait", "约在天门外再见", "保留相许，各走一道，不再合契", () => {
    mark("separateShores");
    b.last = "“好。先到的那个，替另一个人留个记号。”她在第三十七里点了一星。";
  });
  if (eligible(s))
    add("riverPart", "把约书还给她", "解去婚约，仍合绘潮图", () =>
      releaseSu(p, "truthSky"),
    );
}
export function secondKey(p: Page) {
  const { has, v, qin, s, next } = p;
  if (
    !has("keyWait") ||
    has("qinFriend") ||
    !qin ||
    v.bond !== "none" ||
    s.social.bonded ||
    v.duel ||
    has("thunder") ||
    (v.thunderBy !== undefined && s.month > v.thunderBy) ||
    has("scarLight")
  )
    return;
  const last = v.power === 1200;
  p.frame.story += last
    ? " 腰间炉钥发烫。“我就问这最后一回。你来不来？”"
    : " 窗边传来敲铁声。“炉钥在你手里。想好了就来，别等雷髓见了天光。”";
  next(
    "returnKey",
    "循炉钥回北岭，答照晚",
    "contract",
    "你在炉钥上敲了两声。炉门应声而开。",
  );
  if (last)
    for (const a of p.list)
      if (a.id !== "returnKey" && !a.side) a.hint += " · 离开便不再议婚";
}
