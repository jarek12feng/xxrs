import type { Adventure } from "../adventure";
import type { SoundCue } from "../sound-cues";

type Method = Exclude<Adventure["method"], "none">;
export const rescueBeats = {
  medicine: [
    "药工　“石门又落了……我出不去！”",
    "你捏碎甜叶，药香飘进门缝。阵铃慢了下来。",
    "你扶起药工。“靠着我，慢慢下。”",
  ],
  guide: [
    "守祠妖修　“我撑着门！快把药工带出去！”",
    "陆迟　“我来收绳！你去扶他！”",
    "你架起药工，一步步退下石阶。",
  ],
  ward: [
    "守祠妖修　“搭把手！他还在门底下！”",
    "你沉肩抵住断门。第三声铃响，石门停了。",
    "药工攀住你的肩，终于跨过门槛。",
  ],
} satisfies Record<Method, string[]>;
export const rescueAccents: Record<Method, SoundCue> = {
  medicine: "water-drop",
  guide: "ward-cord",
  ward: "stone-echo",
};
export function rescueBeat(method: Adventure["method"], caption: string) {
  return method === "none" ? -1 : rescueBeats[method].indexOf(caption);
}
