import type { State } from "../world";
import { hasMainlineMeeting } from "./heroine";

export const wellApproaches = ["rope", "measure"] as const;
export type WellApproach = typeof wellApproaches[number];

export const wellEntryClue = "井栏的旧绳槽磨得发白。水每退一阶，井壁便先后露出三道刻缝。";

export const wellEntryChoices = {
  rope: { label: "请苏婉宁守归绳", detail: "失手有人接回，败退只添一层伤势。" },
  measure: { label: "请苏婉宁量水", detail: "找出石偶抬臂前的刻缝，首合有机会抢攻。" },
  solo: { label: "独自下井", detail: "循石阶进退，照常辨清石偶来势。" },
};

export function companionAtWell(s: State) {
  const q = s.foundationJourney;
  return s.realm === 1 && q.location === "ferry" && q.ferry === 1 && hasMainlineMeeting(s);
}

export function validWellApproach(s: State, approach: unknown): approach is WellApproach {
  return (approach === "rope" || approach === "measure") && companionAtWell(s);
}

export function lineHeldAtWell(s: State) {
  const d = s.foundationJourney.duel;
  return d?.id === "well" && d.wellApproach === "rope";
}

export function wellOpeningWindow(s: State) {
  const d = s.foundationJourney.duel;
  return d?.id === "well" && d.wellApproach === "measure" && d.turn === 0;
}

export const wellOpening = {
  cue: "井口传来两声敲尺。右臂下第三道刻缝一亮，石偶的手掌还压在膝上。",
  note: "第三道刻缝方亮，你先一步击入臂轴，截住了石偶抬臂。",
  result: "击中臂轴，截住了石偶抬臂。",
  damage: 12,
  protection: 10,
};
