import type { State } from "../world";
import { learnedForm, signNames, type Sign } from "../combat";
import { relics } from "../equipment/catalog";
import { insightOf, signs, type Finding } from "./signs";

const hints = {
  rain: "一气分作两股。剑经里可借瓶回澜，归元息能以剑分雨。",
  edge: "锋芒藏在第二手。灵剑配剑经可追斩，配长春诀能让藤上生刃。",
  root: "满则外溢。灵瓶配长春诀能催刺，配归元息能吞劲。",
};
export function readSign(s: State, id: Finding) {
  const sign = signs[id];
  const depth = insightOf(s)[sign] ?? 0;
  return signNames[sign] + (depth === 3 ? " · 破影" : depth > 1 ? " · 融会" : " · 初悟") + "　" + hints[sign];
}
export function formReading(s: State, tool: string) {
  const marks = insightOf(s);
  const form = learnedForm(s.journey.main, tool, marks);
  if (!form) return;
  const sign: Sign = form.sign;
  const bonus = ((marks[sign] ?? 1) - 1) * 2;
  const effect =
    form.art === "vialStream"
      ? "满溢多削势"
      : form.art === "swordRush" && form.tool === "vial"
        ? "额外卸力"
        : form.art === "qiWave" && form.tool === "vial"
          ? "额外回气"
          : "额外削势";
  return (
    signNames[sign] +
    (marks[sign] === 3 ? " · 破影" : marks[sign] === 2 ? " · 融会" : "") +
    " · " +
    relics[form.tool].name +
    "「" +
    form.name +
    "」" +
    form.hint +
    (bonus ? effect + " " + bonus + "。" : "")
  );
}

// Project a possible pairing before the manual or the iron is committed.
// Always consult the same forms as the combat engine.
export function bookReading(s: State, main: string) {
  const marks = insightOf(s);
  return (["sword", "vial"] as const).map(tool => {
    const form = learnedForm(main, tool, marks);
    return form ? " · " + signNames[form.sign] + "配" + (tool === "sword" ? "剑" : "瓶") + "「" + form.name + "」" : "";
  }).join("");
}
