import type { State } from "./world";

/** The spoken turn and the written account recall the same choice, if recorded. */
export function rainMemory(s: State) {
  const su = s.social.gender === "male";
  switch (s.social.answers.walk) {
    case "care":
      return su
        ? "你还记得那天替药工敷过药的地方么？这回他自己走上去了，还背了一篓药。"
        : "那天你替药工敷过药。他后来走路还跛不跛？我接完阵纹，回头就没瞧见他了。";
    case "mark":
      return su
        ? "你补下的记号，我照样描在图上了。瞧，雨水冲不掉了。"
        : "顺着你补下的记号，我找着了断线的地方。只差半尺，险些拆错了阵眼。";
    case "stay":
      return su
        ? "那天众人走得很慢。我在后头数脚步，你怎么也越走越慢了？"
        : "那天众人走得很慢。最后一盏灯熄的时候，正好听见你在门外喊我。";
    default:
      return "";
  }
}

// Both companions share choices and costs; their speech and actions stay distinct.
export function companionScene(
  s: State,
  scene: "walk" | "night" | "watch" | "pledge",
) {
  const shen = s.social.gender === "male";
  if (scene === "walk")
    return shen
      ? "雨把苏婉宁刚画的路标冲掉了。她沿崖攀住绳索，想量清最后一段石阶，碎石却从脚下滚落。你伸手时，她先将你推回稳处，袖口被石角扯破。“别照旧图走，下面那级空了！”崖下的药工捂着伤腿，她咬住尺绳，将空出的手指向背风处：“我盯着这里。你看伤，或者替我标路。走不快就慢慢来。”"
      : "雨里，引路阵接连熄了两处。尹照川攀住绳索，探向断开的阵纹。崖下有人喊了一声，受伤的药工扶着石壁，正往那盏还亮着的灯挪。";
  if (scene === "night") {
    const memory = rainMemory(s);
    const echo = memory ? `“${memory}”` : "";
    return shen
      ? "苏婉宁摊开那张泡皱的图，指尖停在一处背风的石阶上。" + echo +
        "她用指腹抹去一团墨：“我从前想，把山都画下来就好了。那天挂在崖上，才知道纸画得再大，手撑不住也是白搭。我得闭关一阵。”她把剩下的半块饼推给你：“你呢？下次出关，想先去哪座山？”"
      : "尹照川拨开桌上的铜线，给你腾出地方。" + echo +
        "他把经书翻到夹了纸签的那一页，推过来给你看。那几行行气的口诀旁边全是小字。";
  }
  if (scene === "watch")
    return shen
      ? "苏婉宁在台阶下递来一块凉帕，另一只手藏着一张草图。你伸手去看，她先笑了：“本来想画你出招，结果只画成一团墨。你自己说，哪一招最得意？”她往旁边挪了一点，给你留出坐的位置。"
      : "尹照川把茶搁在台阶上，等你缓过气才挨着坐下。袖口露出他方才在台下记的几笔。";
  if(shen && s.foundationJourney.cliff?.end)
    return "苏婉宁把两张新船票叠在一起。“上回出海，我站在码头，眼巴巴地往来路上瞧。船家问我等谁，我竟不好意思说。”她捏着票角，抬眼看你。“这回若有人问，我就说，等我心上的人。你呢？”";
  if(shen && s.foundationJourney.heroine.map !== "none" && s.foundationJourney.reunion && !s.social.answers.night)
    return "苏婉宁拿来一张折得很小的归途图，图角留着你们曾一起改过的路标。“你上次按约回来了。”她用指尖压住折痕，“往后出关，也先来见我，好不好？”她没有替你说出答案，抬眼等你回应。";
  const promised = s.social.answers.night === "promise";
  return shen
    ? "苏婉宁拿来一张折得很小的归途图。" +
        (promised
          ? "“你说出关来找我，我就把这几条岔路又走了一遍。”"
          : "“你说不定什么时候回来。我还是把路画好了，哪天用得上就用。”") +
        "她指给你看图角的一扇小窗，那是刻印铺的后门。“别只交给别人问路。这张，是给你的。”她的手停在纸边：“下回回来，先来见我，好不好？”"
    : "尹照川摊开手，那枚引路木符上系着新绳。符搁在他掌中，他等着你来接。";
}
