import type { State } from "../world";
import { sharedRouteRecall } from "./continuity";

/** Compose the encounter from recorded choices; reading it grants no new history. */
export function reunionReceipt(s: State): string {
  if (s.social.gender !== "male")
    return "尹照川带回一册改过的阵图，末页添了几行旁人的字。“最后一段我没跟去。说好在岸上等船，手却老往阵盘上摸。你瞧，这几行都是他们自己添的。”他摊开灯谱，与你重试一遍接应的灯号。";
  const h = s.foundationJourney.heroine;
  const purpose = {
    none: "",
    longevity: "“你在井边说过，想看看百年之外的天地。”她将杯子推过来，“我还没走出这几座山。等你走得更远，带张新图回来，我们对着看。”",
    strength: "“你说过，不想再被一道旧阵挡住。”她将新图转向你，“我这回也绕过了一处没把握的断崖。先回来，下回才有得试。”",
    private: "她没有追问你在井边未说出口的打算，只将自己的新图摊开：“那就先说我的吧。你哪天想告诉我了，我再听。”",
  }[h.purpose];
  const map = {
    none: "",
    public: "她拿出的公开图仍只画干道，井口与住处没有刻进去。“走到岔路，还得问轮值的药工。我没把人家的门口画成近路。”",
    detour: "她用指甲点着绕行的那笔：“多走这一截，不会把过路人引到人家门口。新标记还在，我这回又看了一遍。”",
  }[h.map];
  return [
    "苏婉宁进门先解下尺绳，绳结里还夹着草屑。“旧图少算了一道坡。我照着赶路，险些错过落脚的地方。”她把修正的里程摊给你看，笑着摇头，“这次是我自己走过的。”",
    sharedRouteRecall(s),
    map,
    purpose,
    "你替她压住卷起的图角，她倒掉杯底凉茶，重新添水。你们把短线止步、双点回讯的记号又对了一遍；这回没有急着收图。",
  ].filter(Boolean).join("\n");
}

export function departureReceipt(s: State): string {
  if (s.social.gender !== "male")
    return "尹照川将值夜簿交给渡工，随修阵队出山查验旧阵。临行前，他指了指簿上的名字：“有人接手了。这三个月，你安心修行，到时我来找你。”";
  return "苏婉宁独自去补测渡口以外的旧路。" +
    (s.foundationJourney.aid ? "你们共同配好的护脉药还未用上，她将药包收进行囊。" : "她将尺绳与路图收进行囊。") +
    "“三个月后，咱们在行前居碰头！你也把图带来，看看谁走得远。”临行时，她朝你晃了晃那截路标绳。";
}
