import type { State } from "../world";
import { hasAct } from "./record";

// 按开篇后经过的年月交印，交印不等于身故。
export const luRetires = 2400;
export const headName = (s: State) =>
  s.month < luRetires ? "陆怀真" : "继任掌门";
export function steps(s: State) {
  const local = s.journey.branch !== "none";
  if (s.month >= luRetires)
    return "山门换了新印。继任掌门拂去丹经上的灰。“陆掌门交印那年，嘱我把这一卷留给后来人。”三道剑光忽然折向无名渡。";
  return (
    "青岳掌门陆怀真按住你腰间的飞剑。“" +
    (local
      ? "恭喜筑基。你的名帖已移入内门。"
      : "小友，山外筑基，想必比我当年更难。") +
    "听，剑在催你了。”三道剑光折向无名渡。"
  );
}
export function welcome(s: State) {
  const old = s.month >= luRetires;
  if (old)
    return "继任掌门下阶，双手捧灯，灯座下还压着陆怀真的旧签。“真人，七道剑符都在这里了。”";
  if (s.journey.branch === "none")
    return "金钟声歇。陆怀真下阶还礼。“道友，又见面了。请与我同看这七道符。”";
  return (
    "弟子们躬身让开石阶。陆怀真把" +
    (s.journey.branch === "jian" ? "当年的内门剑牌" : "丹堂那盏主灯") +
    "递给你。“" +
    (hasAct(s, "advice")
      ? "还记得丹经末页么？如今你我翻到同一页了。"
      : "当年我按住你的飞剑，今日该你与我并肩了。") +
    "”"
  );
}
