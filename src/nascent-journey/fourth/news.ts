import type { MessageDraft } from "../../correspondence/sources";
import type { State } from "../../world";
import { distant, relation } from "./consequence";
import { noticeMonth, stillHere, type Fourth } from "./record";
export const titleOf = (f: Fourth) =>
  ({ ally: "化敌为友", rival: "各行其道", enemy: "同探帖已裂" })[relation(f)];
export function afterword(f: Fourth) {
  if (distant(f))
    return f.tie === "beloved"
      ? "你房里的灯我添过油了。今日掌第四舟的，是上次落水的那个孩子。你若想来教他，先来听一回他怎么说。"
      : "渡工把你回来的消息递给了我。我在公簿上勾了平安。私下的那一栏，就留白吧。";
  if (f.reply === "regret")
    return "贺崇把那只裂杯锔好了。我问他还留着做什么。他说，下回那个人过渡口，总得有个杯子喝水。";
  if (f.reply === "bless")
    return "船头三盏酒，贺崇喝得最急。你那盏我用小火温着。今日过了潮还有一班船。";
  if (f.tie === "former")
    return f.invitation === "word"
      ? "那天你没说话。贺崇想问，问了半句，自己去添了盏灯。今夜两盏都亮着。一盏照你回来，一盏照他回家。"
      : "贺崇在试那道回流，我在一旁给他计时。你过桥时，他把我的沙漏翻了个个儿。说等你上岸，再比一局。";
  if (f.tie === "beloved")
    return "你落回桥头那一刻，我把信上第二个名字划了。余下的空白留给你。来写吧，明日咱们一起去看第四条船。";
  if (f.tie === "past")
    return "我把旧信摊平了。水痕干透以后，背面恰好能画完你的归路。信就留在渡口，给后来的船看。";
  return "第四舟的小徒弟画出了你走的那段水路。他在图上留了三个位置，要我们分别落名。";
}
export function fourthMail(s: State, before?: State): MessageDraft[] {
  if (
    !before ||
    s.life !== before.life ||
    s.status !== "alive" ||
    s.realm !== 3
  )
    return [];
  const f = s.nascentJourney.fourth,
    prev = before.nascentJourney.fourth;
  const out: MessageDraft[] = [];
  function send(id: string, title: string, body: string, sender = "贺崇") {
    out.push({
      id: "fourth:" + id,
      sender,
      title,
      body,
      received: s.month,
      expires: null,
      kind: id === "invite" ? "invitation" : "reply",
      destination: "story",
      reliability: "personal",
    });
  }
  if (
    before.nascentSoul.ability !== "done" &&
    s.nascentSoul.ability === "done" &&
    noticeMonth(s) !== undefined
  )
    send(
      "invite",
      "澄渊宗新任长老的同探帖",
      "新印还没用过，先盖在你这张帖上。古渡归舟，第四条船。照玄府那次，一枚简只够一个人拿。今日再试一次。",
    );
  if (!f?.end) return out;
  const tie = relation(f);
  if (!prev?.end)
    send(
      "result",
      titleOf(f),
      tie === "ally"
        ? "北桥前三道缆由我来接。你若还不信，亲自来试。"
        : tie === "enemy"
          ? "澄渊宗今日收回了你的联舟帖。断下来的半角，留在我袖里。"
          : f.end === "share"
            ? "学徒领了拓本。下一趟船，还是各走各的。"
            : f.end === "keep"
              ? "原简归你，北岸还留着我比过的招。空了再看。"
              : "原简留在澄渊宗。渡口会挂出我校过的潮图。",
    );
  if (f.returned !== undefined && prev?.returned === undefined) {
    if (f.tie !== "absent" && stillHere(s))
      send("reply", "第四舟 · 灯下回信", afterword(f), "苏婉宁");
    else
      send(
        "reply",
        "第四舟 · 靠岸",
        tie === "enemy"
          ? "师父收走了两宗的联舟帖。只留给我一张旧单子，上头七个名字，一个也没划掉。"
          : "第四条船到了。师父坐在船头，低头数了七遍鞋子。",
        "阮芷",
      );
  }
  return out;
}
