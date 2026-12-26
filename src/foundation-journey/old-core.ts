import { personError, settlePerson, shopKeeper } from "../qi-journey/people";
import type { State } from "../world";

export type WakeCore = {kind:"wakeCore"; tooth:0|1|2; reward:"training"|"money"};

export function coreAtBench(s: State) {
  const p = s.qiJourney.people;
  return s.realm === 1 && s.foundationJourney.location === "home" && p.smith && p.core
    && p.smithReward === "none" && s.secretPact.site === "away"
    && !s.wayfaring.trip && !s.wayfaring.passage;
}

// 首次以筑基灵元催动时的偏转取自破境月份，旧档缺记时沿用正位。
export function bearingTooth(s: State):WakeCore["tooth"] {
  const month = s.proofChronicle?.entries.find(entry => entry.fact === "foundation")?.month ?? 0;
  const offset = month % 3;
  return offset === 1 || offset === 2 ? offset : 0;
}

export function wakeCoreError(s: State, a: WakeCore) {
  if (!coreAtBench(s)) return `筑基后带上失灵阵枢，到行前居找${shopKeeper(s, "smith")}。`;
  if (a.tooth !== bearingTooth(s)) return "只拨到虚齿，外环没动。";
  if (a.reward !== "training" && a.reward !== "money") return "同一枚阵枢，只能交付一次。";
  return personError(s, `reward:core-${a.reward}`);
}

export function wakeCore(s: State, a: WakeCore) {
  if (!settlePerson(s, `reward:core-${a.reward}`)) return false;
  s.foundationJourney.last = s.qiJourney.last =
    `你以筑基灵元带动外环。${shopKeeper(s, "smith")}屈指一弹，三齿齐鸣。“省了整整一月！”` + s.qiJourney.last;
  return true;
}
