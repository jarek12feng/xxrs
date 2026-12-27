import { adultAgeMonths } from "../hero-age";
import { companionIntimacy, suPromiseGreeting, surveyTerms } from "../companion-voice";
import { poolHere } from "./moon/record";
import { reunionCompanionPresent } from "./presence";
import type { State } from "../world";
import { ferryCompanionPresent, ferryPurposeReplies } from "./heroine";

export function yinGreeting(s: State) {
  const q = s.foundationJourney;
  const intimacy = companionIntimacy(s);
  if (intimacy === "spouse") return q.sharedMoment
    ? "娘子，你听，桌子不响了吧？上回咱俩修得还真牢。"
    : "娘子，来搭把手。这几根铜线一收，桌上就能摆饭了。";
  if (intimacy === "beloved") return q.bond === "promised"
    ? "我平常拿刻刀，手可没这么抖。你再看看约书，还有什么想添的？"
    : "先坐会儿吧。嗯，灯早就修好了……我想多陪你待一会儿。";
  return s.social.answers.walk
    ? "还记得雨里那盏灯么？来，看看我新改的灯谱。"
    : "道友，哪一处灯讯看不清？我把灯谱摊开，咱们一起瞧瞧。";
}

export function companionSpeech(s: State): string {
  const q = s.foundationJourney;
  if (ferryCompanionPresent(s)) return q.heroine.purpose === "none"
    ? "师父说，筑基就能走遍人间。可这一路，我去不得的地方也太多了。我想结丹。你呢？"
    : ferryPurposeReplies[q.heroine.purpose]+(s.age>=adultAgeMonths&&!s.social.bonded&&!q.cliff?.token?" 手伸过来，给我量一量。":"");
  const terms = surveyTerms(s);
  if (terms === "formal") return "公图我会照常校的。劳道友把量好的那段放在桌上吧。";
  if (terms === "unsettled") return "先把副图拿出来吧。断潮崖那一段，我还有话问你。";
  if (reunionCompanionPresent(s)) return "回来了？坐下说。我带回几处新量的里程，也想听听你这一路。";
  const promise = q.location === "home" && suPromiseGreeting(s);
  if (promise) return promise;
  if(q.location==="home" && companionIntimacy(s) === "spouse")
    return q.cliff?.token==="thread"?"夫君，你怎么还跟那年一样呀？我轻轻一牵绳子，你就回头了。":"夫君，过来瞧瞧我新画的路。最险的那段还空着，等你得了空，咱们一起去，好么？";
  if(q.location==="home" && s.social.answers.pledge==="friends")return "那条山道还缺个认路的。我说有位老友眼力好，你哪日有空？";
  if(q.location==="home" && s.social.answers.pledge==="later")return "上回的话，等你想好了再说。来，先帮我认一认图上这条小路。";
  if (q.location === "home" && companionIntimacy(s) === "beloved")
    return !q.epilogue && q.whereabouts === "rescued" && q.target === "companion" && q.cliff?.turns?.includes("rope")
      ? "过来些，让我瞧瞧你的手。接住归绳的时候，勒得疼不疼？"
      : "方才听见脚步声，我就猜是你。还站那么远做什么呀？";
  if (q.location === "home" && q.cliff?.end === "reprint")
    return "那两张图都晾干了。你过来些，看看咱们两个人的名字还在不在。";
  if (q.epilogue && q.location === "home") return "窗边那张图，我又添了两笔。你来看看，这条路眼熟么？";
  if (!q.moon && poolHere(s)) return "别急着收绳。我在石阶下找到一处地方。等你敲两下，我来开水门。";
  if (q.whereabouts === "rescued" && q.target === "companion")
    return "你也坐下歇会儿吧。这回要是没听见你那头的动静，我还真有些怕了。";
  if (q.reunion)
    return q.heroine.expedition
      ? "那套路标，我已认熟了。倒是你，要是真瞧见了我留的记号，可别一头就往里闯啊。"
      : q.cultivation >= 400
        ? "出关了？闻岑约我再探古道，我正理行装。过来认认这套路标，往后接应时用得上。"
        : "你走的那段路如何？我的旧图有几处量错了，正好摊开比一比。";
  if (q.heroine.map !== "none")
    return q.contact === "none"
      ? (q.heroine.map === "public" ? "图总算交出去了。" : "绕山那段路，咱们总算走通了。") +
        "咱俩这一走，我要是想给你捎封信，往哪儿寄呀？"
      : q.contact === "letters"
        ? "就托药队递信。路上若有耽搁，留几句话便好，不必赶着回来。"
        : "路上若要改道，就把信留在云栈旅亭。回来还在这儿见，好么？";
  if (q.growth.refined)
    return "那家人来找我了。你瞧，井口旁边这棵果树，认得的人一眼就能找到他们家。咱们把这段路改一改吧。";
  if (q.ferry === 4) return "渡口的路通了。你接下来往哪儿去？我带着尺绳，正好再量一段。";
  if (q.inheritance !== "none")
    return "刚学会井里的法门，别急着再试呀。你先调息，我去探探回程的路。";
  return "这张旧图有几处对不上，我还得看看。你呢，接下来想往哪里走？";
}
