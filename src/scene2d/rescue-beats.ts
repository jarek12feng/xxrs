import type { Adventure } from "../adventure";
import type { SoundCue } from "../sound-cues";

type Method = Exclude<Adventure["method"], "none">;
export const rescueBeats = {
  medicine: [
    "逆水步 · 踏入回流",
    "药工　“闻到了……是甜叶！”",
    "扶住药工，循水痕退回",
  ],
  guide: [
    "陆迟　“绳给我，等第二声！”",
    "归绳截阵 · 收绳！",
    "陆迟　“接住了！往这边走！”",
  ],
  ward: [
    "伏肩劲 · 沉肩抵门",
    "守祠者　“撑住！我来拉他！”",
    "石门落定，两人脱险",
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
