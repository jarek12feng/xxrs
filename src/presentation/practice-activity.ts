import type { Activity } from "../core";
import type { Pose } from "./art";

// Existing actions only: these beats never advance time or grant resources.
export const practiceBeats: Record<Activity, readonly { text: string; pose: Pose }[]> = {
  cultivate: [{ text: "敛息入定", pose: "settle" }, { text: "灵息循周天流转", pose: "meditate" }, { text: "收功归元", pose: "awaken" }],
  meditate: [{ text: "静坐守一", pose: "settle" }, { text: "凝神察照内息", pose: "meditate" }, { text: "神念收回识海", pose: "awaken" }],
  study: [{ text: "展卷寻章", pose: "meditate" }, { text: "翻阅对照经义", pose: "meditate" }, { text: "合卷记下所得", pose: "awaken" }],
  work: [{ text: "整理松畦药圃", pose: "idle" }, { text: "俯身松土理苗", pose: "idle" }, { text: "收拾工具，验看劳作", pose: "idle" }],
  gather: [{ text: "循草木辨认药性", pose: "idle" }, { text: "俯身取下成熟药株", pose: "settle" }, { text: "封好药篓，带药归来", pose: "idle" }],
  train: [{ text: "持剑立势", pose: "guard" }, { text: "踏步行剑", pose: "attack" }, { text: "收剑调息", pose: "idle" }],
  rest: [{ text: "安坐缓下伤处气息", pose: "settle" }, { text: "调息温养，平复气血", pose: "meditate" }, { text: "收功察看伤势", pose: "awaken" }],
};
