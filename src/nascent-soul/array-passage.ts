import type { State } from "../world";

// The old array taught the cultivator to read a current. Neither relic is cast here.
const passages = {
  sever: {
    object: "current",
    focus: "main",
    sign: "主潮里一前一后两道白沫，像极了青嶂取签时的双涌。",
    held: "浪墙压低了，水底却还有一股劲。掌尺的从船舷上掰了块薄木。",
    reading: "掌尺的把木片抛进浪里。头一道白沫打了个空，第二道追上来时，木片才猛地一沉。",
    lines: [
      { id: "crest", label: "截头浪发舟", position: "eddy",
        note: "头浪散了，后劲却从船底顶上来。掌尺的横过测杆，招呼后舟一同退入回水湾。" },
      { id: "surge", label: "截后浪发舟", position: "shore",
        note: "你让过浮沫，截住追来的第二重浪。主涌一断，侧岸也跟着退潮，舟队赶在下一涌合拢前靠岸设标。" },
    ],
  },
  return: {
    object: "landing",
    focus: "shore",
    sign: "侧岸的芦苇斜向两边，根下露出一道浅槽，和青嶂取签那处一样。",
    held: "护持落在侧岸，两股回流一上一下分开。掌尺的把测杆探进芦丛。",
    reading: "两缕芦絮从测杆上落下。浮在水面的绕回了湾里，沾在根须上的却贴着水底往岸边走。",
    lines: [
      { id: "root", label: "引根下水发舟", position: "shore",
        note: "你沿芦根引出一道回水。舟底微微一抬，船队贴着主潮外沿一路滑进浅槽，直抵彼岸设标。" },
      { id: "foam", label: "引水面浮流发舟", position: "eddy",
        note: "浮流托起船头，沿主潮外沿转了半圈，又绕进回水湾。掌尺的拿测杆一撑，后舟也稳稳泊住了。" },
    ],
  },
} as const;
export type PassageLine = (typeof passages)[keyof typeof passages]["lines"][number]["id"];

export function arrayPassage(s: State) {
  const { ability, crossing } = s.nascentSoul;
  const approach = s.expedition.arrayApproach;
  if (!approach || !["surveyed", "sheltered"].includes(ability) ||
      crossing.position !== "near" || crossing.seal) return;
  const passage = passages[approach];
  return { ...passage, ready: crossing.focus === passage.focus };
}
