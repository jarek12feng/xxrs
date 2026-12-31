import type { State } from "../world";
import { lives } from "../timeline/cultivators";
import { wenEnd } from "./lifetime";
import { hasAct } from "./record";

export const needleReturn = "药庐寄回了温蘅用旧的针囊。";
export const sheathReturn = "剑院寄来了季衡剑鞘上的断绳。";

type Keepsake = {
  title: string;
  art: string;
  notice: string;
  text: string;
  month: number;
  school?: boolean;
};

// Only dated departures are eligible. The receipt selects what lies in
// front of the player this step. The archive survives the rolling log.
export function keepsakes(s: State): Keepsake[] {
  const h = s.high;
  if (!h || s.social.gender !== "male") return [];
  const list: Keepsake[] = [];
  const member = s.journey.branch;
  if (
    h.marks.includes("wen") &&
    !h.marks.includes("lostWen") &&
    s.month >= wenEnd(s)
  ) {
    const memory =
      member !== "dan"
        ? "夹层里有一张药方。你将纸举到天光里，针尖扎出的九个小孔还透着光。"
        : hasAct(s, "returnForm")
          ? "两道脉，一强一弱。你当年托住的那一道，后来有人用极细的青线绣在了内衬上。"
          : hasAct(s, "vowGuard")
            ? "你把两指搭上腕脉。一下，又一下。耳边仿佛还有她那句“后头这道弱得很”。"
            : "你循着旧折痕把针囊卷好，递向身侧。“师父，针收好了。”风从空袖边穿了过去。";
    list.push({
      title: "温蘅的针囊",
      art: "initiation/ferry-herb-pouch",
      notice: needleReturn,
      text: "青线已经褪白。" + memory,
      month: wenEnd(s),
      school: member === "dan",
    });
  }
  if (member === "jian" && s.month >= lives.ji.end)
    list.push({
      title: "季衡的断绳",
      art: "treasures/cord",
      month: lives.ji.end,
      notice: sheathReturn,
      school: true,
      text: hasAct(s, "returnForm")
        ? "绳结压在拓纸的最后一个脚印上。揭开一看，正是你留给后辈的回身步。"
        : "结里还夹着一点白。你摊开手，雪早已化尽，掌心剩下半寸磨白的剑穗。",
    });
  const f = h.lives?.frost;
  if (f?.passed)
    list.push({
      title: "照霜门的封匣帖",
      art: "items/family-letter",
      notice: "骆清商寿尽。",
      month: f.passed,
      text:
        (f.lastNeedle
          ? "帖尾，七点针痕排成了一线。"
          : "纸上六个针眼，第七处只有一圈浅浅的压痕。") +
        (f.made
          ? "结婴那年，骆清商用的也是这七根针。"
          : "落款处的墨还很新。写信的人已经换了。"),
    });
  const pupil = h.lives?.student;
  if (pupil?.passed)
    list.push({
      title: "沈砚舟的旧经",
      art: "items/manual-" + pupil.art,
      notice: "沈砚舟寿尽。",
      month: pupil.passed,
      text: pupil.legacy
        ? "砚舟挤在书眉上的小字旁，又添了几行更小的字。末页写着“弟子谨记”。"
        : "你翻到最后一页。砚舟把书角折了一折，那一行还只抄到一半。",
    });
  return list.sort((a, b) => a.month - b.month);
}
