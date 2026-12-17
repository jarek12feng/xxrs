import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import { combatUnit } from "../../combat";
import { result } from "../../conclave/old-debt/record";
import { keptOrder, lines, type Line } from "./pilot";

export function greeting(s: State) {
  switch (s.conclave.bell?.choice) {
    case "carve":
      return "碑上添了我娘的名字，三条船的人都来我家磕头。喏，今儿他们都带了缆。";
    case "send":
      return "这半截红绳是您托贺叔送来的吧？娘打的活结，浸了多少年，轻轻一抽就开。您试试。";
  }
  if (s.conclave.bell?.choice === "join")
    return "刚才这两股水，一收一送……贺叔在渡口教过我。您竟能截住他那一步？三条船都听您的，单缆我也使得。";
  if (s.conclave.bell?.choice === "cut")
    return "石道上的浪，一截两断。贺叔拿根树枝比划过好几回，说铜符落到了一位故人手里。";
  if (result(s) === "shared")
    return "贺叔给我看过那半张符拓。您拿另半张，三条船都听您的。想用单缆，我也会打我娘的活结。";
  if (result(s) === "won")
    return "您腰间那枚铜符，我认得。贺叔回来那晚，把自个儿的缆绳一截截都剪了。";
  return "贺叔留了句话，若是归潮殿那位道友来了，叫我先把船钱收足。您瞧，这行字还是左手写的。";
}
export const lineRule = (line: Line) => {
  const a = lines[line];
  return a.power
    ? "首合守势、次合破枢反击，伤害 +" + a.power * combatUnit(2)
    : "第四、五合连用破枢反击，排毒 " + a.drain;
};
export function tied(line: Line) {
  return (
    (line === "crew"
      ? "三条船同时压舷，水面露出一道浅沟。"
      : line === "knot"
        ? "阿满把红结扣在你腕间，绳头留在他手里。"
        : "阿满将两份灵草捣出汁，沿着缆绳抹了一遍。") +
    "药池" +
    lineRule(line) +
    "。阿满把邵家的订签收进怀里。"
  );
}
export function allocationReply(s: State) {
  if (!s.lizhao.pilot || s.lizhao.allocation === "none") return "";
  return keptOrder(s)
    ? "阿满接过药瓶，隔着衣襟捂了捂。「这回我得叫贺叔自己写收条，看他还说手疼不疼。」"
    : "阿满捏住空签，半晌才松手。「您把缆绳留下吧。贺叔那边……我去说。」";
}
export function orderLetter(s: State, before?: State): MessageDraft[] {
  if (
    before?.lizhao.allocation !== "none" ||
    !s.lizhao.pilot ||
    s.lizhao.allocation === "none"
  )
    return [];
  return [
    {
      id: "old-debt:aman",
      received: s.month,
      kind: "reply",
      sender: "阿满",
      title: keptOrder(s) ? "收条背面" : "空药匣",
      body: keptOrder(s)
        ? "贺叔把药收下了。您看背面那两个歪字，贺崇。写到第二个字，他把笔从左手换到了右手。他问我，渡劫台上那一对铜环还在不在。"
        : "药匣空着，我没敢上岸。贺叔自己上船来接，把那张空签折成一只纸船，放回水里去了。",
      destination: "story",
      reliability: "personal",
      expires: null,
    },
  ];
}

export function pilotReply(s: State) {
  switch (s.conclave.bell?.choice) {
    case "carve": return "阿满，你娘当年牵住了三条船。今儿还得劳烦大伙儿拉我一把。";
    case "send": return s.lizhao.pilot === "knot"
      ? "你娘打的结，我在水底见过。来，我把手伸给你，你教教我。"
      : "你娘那截缆好好收着。用我的草药浸一条新缆吧。";
    default: return "递过来吧，阿满。我跟贺崇的事，留着我俩自己说。你别夹在中间为难。";
  }
}
