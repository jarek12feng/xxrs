import type { State } from "../world";
import type { High } from "./state";
import { canBestow } from "./bequest";
import { letterIn } from "./home-letter";

// Persist only decisions. Never copy the text, actor, or date out of the life record.
export interface Homeward {
  // Only the current visit is replayed. Keep the permanent decisions separately.
  path?: string[];
  pear?: string;
  // Which memory the player carried across the years in the orchard.
  petal?: "herbHand" | "herbBook" | "flowerHand" | "flowerBook" | "herbFamily" | "flowerFamily";
  reply?: string;
  cup?: string;
  tea?: "half" | "full";
  sword?: string;
  legacy?: string;
  offer?: string;
  relic?: string;
  answer?: string;
  child?: string;
  // Old saves at the gate did not distinguish taking the short road.
  settled?: true;
}
const choices = {
  pear: ["measure", "measurePear", "waterPear", "traceDoor", "keepPear", "nursePear"],
  cup: ["pour", "oldKnot", "oldPact", "traceSword", "nameSword"],
  sword: ["salute", "tryOldForm", "leaveLamp", "recordDuel", "takeStroke"],
  legacy: ["oldStep", "nextYear", "finishBook", "passArt", "bestow"],
};
const steps = ["pear", "cup", "sword", "legacy"] as const;
const scenes = ["oldHome", "oldFerry", "oldCourt", "oldHall", "oldRoad"];
export function onHomeRoad(v: High) {
  return scenes.includes(v.scene) || (v.scene === "one" && v.marks.includes("walkedHome"));
}

export function restoreHomeward(s: State) {
  const v = s.high;
  if (!v || v.power < 2399) return;
  if (v.power === 2400) {
    v.homeward = { settled: true };
    return;
  }
  const has = (id: string) => v.marks.includes(id);
  const done = v.scene === "one" && has("walkedHome");
  const child = has("taughtChild") ? "writeBack" : has("quietChild") ? "leaveSpace" : undefined;
  // A bare walkedHome could be the former skip. No answer, proof or gift is inferred.
  if (done && !child && !["tracedDoor","savedChisel","heldCup","namedFerry","handBack","returnAid"].some(has)) {
    v.marks = v.marks.filter(m => m !== "walkedHome");
    return;
  }
  const count = done ? 4 : scenes.indexOf(v.scene);
  if (count <= 0) return;
  const road: Homeward = {};
  for (const key of steps.slice(0, count)) road[key] = "prior";
  if (child) Object.assign(road, { answer: "prior", child });
  v.homeward = road;
}

export function validHomeward(s: State, version: number) {
  const v = s.high!;
  const present = Object.hasOwn(v, "homeward");
  if (version < 196) return !present;
  const r = v.homeward;
  const walked = v.marks.includes("walkedHome");
  const shore = v.scene === "one" && walked;
  const complete = v.power === 2400;
  if (present && (!r || typeof r !== "object" || Array.isArray(r))) return false;
  if (r?.settled === true) return complete && Object.keys(r).length === 1;
  if (walked !== (shore || complete) || (shore && v.power !== 2399)) return false;
  const index = scenes.indexOf(v.scene);
  const path = r?.path;
  if (r && Object.hasOwn(r, "path") && (version < 197 || !Array.isArray(path) ||
    !path.length || path.length > 40 || path.some(x => typeof x !== "string" || !x || x.length > 64) ||
    !(shore || (index >= 0 && index < 4)))) return false;
  const here = steps[index];
  const selected = !!(here && r?.[here]);
  if (selected && (!path || r?.[here] === "prior" || r?.offer)) return false;
  const count = shore || complete ? steps.length : index + Number(selected);
  if (count === 0 && path && r) return Object.keys(r).length === 1;
  if (count <= 0) return !present;
  if (!r || !v.marks.includes("openTrial") || (complete && !v.marks.includes("returnFire"))) return false;
  if (Object.hasOwn(r,"petal") && (version < 198 || !r.pear || r.pear === "prior" ||
    !(["herbHand","herbBook","flowerHand","flowerBook"].includes(r.petal!) ||
      (version >= 199 && !!r.reply && ["herbFamily","flowerFamily"].includes(r.petal!))))) return false;
  if (Object.hasOwn(r,"reply") && (version < 199 || !r.petal || typeof r.reply !== "string" ||
    (r.reply.endsWith("_open") && !r.petal.endsWith("Hand")) ||
    !letterIn(s,r.reply))) return false;
  if (Object.hasOwn(r,"tea") && (version < 199 || !r.cup || r.cup === "prior" ||
    (r.tea !== "half" && r.tea !== "full"))) return false;
  if (Object.entries(r).filter(([key]) => !["path","petal","tea","reply"].includes(key)).some(([key, value]) =>
    (!Object.hasOwn(choices, key) && !["relic","offer","answer","child"].includes(key)) ||
    typeof value !== "string" || !value)) return false;
  for (const [i,key] of steps.entries()) {
    const value = r[key];
    if (i >= count) {
      if (value !== undefined) return false;
    } else if (value === "prior") {
      if (i > 0 && r[steps[i-1]!] !== "prior") return false;
    } else if (!value || !choices[key].includes(value)) return false;
  }
  if (r.offer && (v.scene !== "oldHall" || !canBestow(s, r.offer))) return false;
  if ((r.legacy === "bestow") !== !!r.relic || (r.relic && !canBestow(s, r.relic))) return false;
  const has = (id: string) => v.marks.includes(id);
  if (r.pear !== "prior" && (
    (r.pear === "traceDoor") !== has("tracedDoor") ||
    (r.pear === "measurePear" || r.pear === "waterPear") !== has("savedChisel")
  )) return false;
  if (r.cup !== "prior" && (
    (r.cup === "pour") !== has("heldCup") ||
    (r.cup === "oldKnot") !== has("namedFerry") ||
    (r.cup === "oldPact" && !has("drugPact"))
  )) return false;
  if ((r.sword === "leaveLamp" && !has("taughtLamp")) ||
    ((r.sword === "tryOldForm" || r.legacy === "oldStep") && !has("handBack"))) return false;
  if (r.answer && ((!shore && !complete) ||
    !["renewVow","newRoad","boardAgain","prior"].includes(r.answer))) return false;
  if (r.answer === "prior" && (r.legacy !== "prior" || !r.child || r.child === "foldPaper")) return false;
  if (r.child && (!r.answer || !["writeBack","leaveSpace","foldPaper"].includes(r.child))) return false;
  return (!complete || !!r.child) &&
    (r.child === "writeBack") === v.marks.includes("taughtChild") &&
    (r.child === "leaveSpace") === v.marks.includes("quietChild");
}
