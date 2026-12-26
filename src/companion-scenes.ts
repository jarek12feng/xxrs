import type { State } from "./world";

export function cliffPledge(s: State) {
  const cliff = s.foundationJourney.cliff;
  if (s.social.gender !== "male" || !cliff?.end) return;
  if (s.social.answers.pledge === "later") {
    const lines = ["上回你说还要再想想。今日来，可是有话要告诉我？"];
    return { lines, body: "苏婉宁把写着船期的纸条放到一旁，抬头看你。“" + lines[0] + "”" };
  }
  const lines = [
    cliff.end === "reprint" ? "你按手印那一晚，我在窗外坐到了天亮。" : "贺师兄那两张船票，我都还回去了。",
    cliff.token === "thread" ? "我轻轻牵你那一下，你还记得么？"
      : cliff.token === "print" ? "咱们合刻的那方小印，我一直带在身上。"
      : "图上我留了一处空白，没让铺子刻。",
    "我心悦你。这回再有人问我在渡口等谁，我就说，等我心上的人。你呢？",
  ];
  return { lines, body: "苏婉宁把写着船期的纸条铺在灯下。“" + lines[0] +
    "”她抬起头。“" + lines.slice(1).join("") + "”" };
}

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
        ? "你瞧，我把你补下的记号描到图上了。这下可不怕雨冲了。"
        : "顺着你补下的记号，我找着了断线的地方。只差半尺，险些拆错了阵眼。";
    case "stay":
      return su
        ? "那天众人走得很慢。你陪着最后那位大哥，连步子都跟他迈得一样小。他后来还问我，你是不是也崴了脚呢。"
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
      ? "雨把苏婉宁刚画的路标冲掉了。她沿崖攀住绳索，想量清最后一段石阶，碎石却从脚下滚落。你伸手时，她先将你推回稳处，袖口被石角扯破。“别照旧图走，下面那级空了！”崖下的药工捂着伤腿，她把尺绳在腕上绕了一圈，指向崖下：“我抓得住！快看看底下那位大哥，他好像伤着腿了。”"
      : "雨里，引路阵接连熄了两处。尹照川攀住绳索，探向断开的阵纹。崖下有人喊了一声，受伤的药工扶着石壁，正往那盏还亮着的灯挪。";
  if (scene === "night") {
    const memory = rainMemory(s);
    const echo = memory ? `“${memory}”` : "";
    return shen
      ? "苏婉宁摊开那张泡皱的图，指尖停在一处背风的石阶上。" + echo +
        "她用指腹抹去一团墨：“从前我总嫌纸小，恨不得把整座山都画进去。那天吊在崖上，我倒盼着自己能多长出一只手来。等回去，我得好好闭关一阵。”她把剩下的半块饼推给你：“你呢？下次出关，想先去哪座山？”"
      : "尹照川拨开桌上的铜线，给你腾出地方。" + echo +
        "他把经书翻到夹了纸签的那一页，推过来给你看。那几行行气的口诀旁边全是小字。";
  }
  if (scene === "watch")
    return shen
      ? "苏婉宁在台阶下递来一块凉帕，另一只手藏着一张草图。你伸手去看，她先笑了：“别抢呀！本想画你出招的样子，你一转身，我差点把你画成了三条腿。”她往旁边挪了一点，给你留出坐的位置。"
      : "尹照川把茶搁在台阶上，等你缓过气才挨着坐下。袖口露出他方才在台下记的几笔。";
  const pledge = cliffPledge(s);
  if (pledge) return pledge.body;
  if(shen && s.foundationJourney.heroine.map !== "none" && s.foundationJourney.reunion && !s.social.answers.night)
    return "苏婉宁拿来一张折得很小的归途图，图角留着你们曾一起改过的路标。“你上次按约回来了。”她用指尖压住折痕，“往后出关，也先来见我，好不好？”她捏着图角，抬眼望着你。";
  const promised = s.social.answers.night === "promise";
  return shen
    ? "苏婉宁拿来一张折得很小的归途图。" +
        (promised
          ? "“你说出关来找我，我就把这几条岔路又走了一遍。”"
          : "“你说不准归期，我还是把回来的路画好了。其实……我盼你来。”") +
        "她指给你看图角的一扇小窗，那是刻印铺的后门。“瞧见这扇小窗了么？你来敲两下，我就知道是你。”她的手停在纸边：“下回出关，先来见我，好不好？”"
    : "尹照川摊开手，那枚引路木符上系着新绳。符搁在他掌中，他等着你来接。";
}
