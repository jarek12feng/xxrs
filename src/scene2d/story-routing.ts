import { inlandViewAvailable } from "../wayfaring/inland-view";
import { hasCultivationKit } from '../initiation/rules';
import { sceneOwner } from "../scene-activity";
import type { State } from "../core";
export type StoryChapter =
  | "nascentJourney"
  | "lizhao"
  | "nascent"
  | "admission"
  | "opening"
  | "road"
  | "mist"
  | "qi"
  | "foundation"
  | "contest"
  | "golden"
  | "sea"
  | "conclave"
  | "rewards"
  | "practice";
export function storyChapters(
  s: State,
  showRoad = false,
): { id: StoryChapter; label: string }[] {
  if(!hasCultivationKit(s))return s.adventure.step === 'done' ? [{id:'admission',label:'药坪求学'}] : [{id:'opening',label:'药乡启程'}];
  const seeking: {id:StoryChapter;label:string}[] = s.journey.branch === 'none' && (s.realm === 0 || s.foundationJourney.location === 'home') && s.outerSea.location === 'home' ? [{id:'admission',label:'听松药坪 · 再议师承'}] : [];
  // Earned but unclaimed gifts remain accessible after realm advancement.
  const rewards: { id: StoryChapter; label: string }[] =
    (s.adventure.step === "done" && !s.journey.learning.book) ||
    (s.expedition.cleared >= 1 && !s.journey.learning.relic)
      ? [{ id: "rewards", label: "归来谢礼" }]
      : [];
  const inland: {id:StoryChapter;label:string}[] = s.realm >= 2 && inlandViewAvailable(s)
    ? [{id:"foundation",label:"内陆旧游"}] : [];
  if (s.realm === 3) return [...(s.nascentSoul.ability === "done" ? [{id:"nascentJourney" as const,label:"天门有归舟"}] : []), {id:"nascent",label:"元婴初成"}, ...(s.nascentSoul.ability === "done" ? [{id:"sea" as const,label:"外海归路"}] : []), ...inland, ...rewards,...seeking];
  if (s.realm === 2) {
    if (!s.goldenCore.farShore)
      return [{ id: "golden", label: "云壁之外" }, ...rewards];
    const choices: { id: StoryChapter; label: string }[] = [
      { id: "sea", label: "外海行旅" },
    ];
    if (s.outerSea.notice !== null || s.outerSea.cleared === 2)
      choices.push({ id: "conclave", label: "来信与诸宗会" });
    if (s.conclave.stage >= 2) choices.push({id:"lizhao",label:"离照洞天"},{id:"nascent",label:"圆满与凝婴"});
    return [...choices, ...inland, ...rewards,...seeking];
  }
  if (s.realm === 1) {
    const choices: { id: StoryChapter; label: string }[] = [
      { id: "foundation", label: "筑基行旅" },
    ];
    if (s.adventure.mist.stage !== "dormant") {
      const mist = { id: "mist" as const, label: "雾海寻信" };
      if (!showRoad) choices.unshift(mist);
      else choices.push(mist);
    }
    if (
      ["invited", "preparing", "entered", "finished"].includes(
        s.sectContest.stage,
      )
    )
      choices.push({ id: "contest", label: "宗门邀约" });
    if (s.foundationJourney.cultivation >= 200)
      choices.push({ id: "golden", label: "凝丹筹备" });
    choices.push({ id: "road", label: "青嶂旧路" });
    return [...choices, ...rewards,...seeking];
  }
  if (s.adventure.step !== "done")
    return [{ id: "opening", label: "寻人入山" }];
  const choices: { id: StoryChapter; label: string }[] = [
    {
      id: !showRoad && s.adventure.mist.stage !== "dormant" ? "mist" : "road",
      label: "当前行旅",
    },
    { id: "qi", label: "炼气历练" },
  ];
  if (choices[0].id === "mist") choices.push({ id: "road", label: "青嶂旧路" });
  choices.push(...rewards);
  if (s.journey.learning.book && s.journey.main)
    choices.push({ id: "practice", label: "药坪试招" });
  return [...choices,...seeking];
}
export function storyChapter(
  s: State,
  preferred: string,
  showRoad = false,
): StoryChapter {
  const owner = sceneOwner(s);
  if (owner) return owner;
  const available = storyChapters(s, showRoad);
  const chosen = available.find((x) => x.id === preferred);
  if (chosen) return chosen.id;
  if (s.realm === 1 && s.foundationJourney.location !== "home" && available.some((x) => x.id === "foundation"))
    return "foundation";
  return available[0].id;
}
