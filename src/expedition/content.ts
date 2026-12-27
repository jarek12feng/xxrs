import { roles } from "../combat/ordinary";
import type { Move } from "../combat";
import { arrayCues } from "./array-cues";
import { yuArchive } from "../timeline/cultivators";
export { moves, type Move } from "../combat";
export const arrayTagRecognition = "郁青握紧了图夹：“这是我姐姐的字。她失踪前，让我别再跟着药队。”";
export const readArrayTag = (s: {month: number}) => yuArchive(s)
  ? "渡尺传人取出压在尺匣底下的旧信：“字迹对得上。郁师傅找了那么多年，这张药签是他姐姐写的。”"
  : arrayTagRecognition;
export function escortStory(s: {month: number}, index: number) {
  if (!yuArchive(s)) return encounters[index]!.story;
  if (index === 0) return "渡尺传人伸手去扶倾斜的药箱。蒙面人越过钱袋，刀尖直取箱底的旧账：“名单不能进山。”";
  if (index === 1) return "阵眼下压着一枚旧药签。" + readArrayTag(s);
  return "青嶂指着正用双镰刨起药根的木魈：“有人把守路之物改成了杀人之物。”渡尺传人收好药签，退到阵外。";
}
export const escortResponses: Record<Move, { met: string; missed: string }> = {
  guard: { met: "你架开砸向肩头的刀背。", missed: "刀背抢在你前头落了下来。" },
  strike: { met: "他一刀落空，你趁胸前露空抢了一招。", missed: "他胸前只露了一瞬空当，再出手时刀已收回。" },
  discern: { met: "你循着滚动的碎石找准了真身。", missed: "你盯住了残影，他已绕到侧面。" },
};
const pauseCost = "筹备已用一月，未扣补给灵石，也未计入挑战。再次动身须另备一月。";
export const departurePause = {
  meeting: "渡口与陆迟重逢，行程暂缓。" + pauseCost,
  other: "另有要事，行程暂缓。" + pauseCost,
};
// Only recall the saved receipt for display. Eligibility and costs always come from the current quote.
export function pausedDeparture(last: string) {
  return last === departurePause.meeting || last === departurePause.other;
}
export const expeditionHerbReward = 2;
export const encounters = [
  {
    realm: 0,
    stage: 0,
    name: "山道护送",
    foe: "劫药客",
    hp: roles.劫药客.hp,
    attack: roles.劫药客.attack,
    cost: 2,
    reward: 4,
    pattern: ["guard", "strike", "discern"] as Move[],
    tells: [
      "长刀高举，刀背迎着日光，正朝你肩头砸下。",
      "一刀落空，他踉跄半步，胸前门户大开。",
      "脚边分出两道残影，碎石只在右侧滚动。",
    ],
    story:
      "郁青扶住倾斜的药箱。蒙面人却越过灵石，直取箱底那页旧账。你挡在车前，听见他低声说：“名单不能进山。”",
  },
  {
    realm: 0,
    stage: 0,
    name: "古阵寻踪",
    foe: "逆流阵眼",
    hp: 0,
    attack: 0,
    cost: 2,
    reward: 6,
    pattern: [] as Move[],
    tells: [],
    story:
      "阵眼下压着一枚旧药签，笔迹与账册中的失踪者相同。" + arrayTagRecognition,
  },
  {
    realm: 1,
    stage: 0,
    name: "守阵交锋",
    foe: "蚀阵木魈",
    hp: 64,
    attack: 12,
    cost: 40,
    reward: 120,
    pattern: ["discern", "guard", "strike", "guard"] as Move[],
    tells: arrayCues.map(cue => cue.tell),
    story:
      "青嶂没有拦你。他指向正用双镰刨起药根的木魈：“有人把守路之物改成了杀人之物。”郁青护住药签退到阵外，等你斩断木魈与旧阵的联系。",
  },
] as const;
