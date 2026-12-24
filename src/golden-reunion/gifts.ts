import type { State } from "../world";
import { companionIntimacy } from "../companion-voice";
import { realmPrice, materialText } from "../economy/realm";
import { formatStones } from "../economy/stones";

export const surveyHerbs = 4;
export const surveyPay = realmPrice(8, 2);
export const publicThanks = materialText(2, surveyHerbs);
export const privateThanks = formatStones(surveyPay) + "灵石";
export const knotEffect = "每趟异象可卸一次失手，其他护持优先。逆炼除外。";
export const gifts = {
  lamp: {
    name: "照虚灯",
    art: "/art/items/spirit-lantern.webp",
    price: realmPrice(8, 2),
    use: "旧驿破幻，深廊顺流时神识 +4。异象每重一次，辨影破招后下合反击破常招。",
    reply:
      "这两个孔，是咱们约好的双点？你看，水里的假月亮只映出了一点。把手伸过来，我把这道光也留给你。",
    letter:
      "刚才神游潮隙，一抬头，天上竟有九轮月亮。我点起你送的照虚灯，只有一轮映出了双星。你腕上的结可也亮了？",
  },
  seal: {
    name: "镇渊印",
    art: "/art/treasures/seal.webp",
    price: realmPrice(8, 2),
    use: "旧驿镇潮，深廊逆流不减神识。异象每重一次，守势破招后下次术法破招反震。",
    reply:
      "好沉。你瞧，潮水压得越狠，印底的纹路越亮。这一笔借我，给你的结也添一重。",
    letter:
      "我潜到潮眼下三百丈，才见着那块倒悬的石碑。镇渊印借水压震落了石衣。等你来，咱们一起读碑。",
  },
} as const;
export type SuGift = keyof typeof gifts;
export function giftVoice(s: State, text: string) {
  return (companionIntimacy(s) === "spouse" ? "夫君，" : "") + text;
}
export function giveLine(s: State, id: SuGift) {
  const g = gifts[id];
  const call = companionIntimacy(s) === "ordinary" ? "苏道友" : "婉宁";
  return (
    "你把" +
    g.name +
    "放到她掌心。「" +
    call +
    "，下次入潮隙，把这个带上。」苏婉宁低头试了试。「" +
    giftVoice(s, g.reply) +
    "」"
  );
}
export const knotVoice = (s: State) =>
  giftVoice(
    s,
    "别动，快系好了。你我各执一结。再遇上拦不住的灵压，记得顺着这股劲儿往回引。",
  );
