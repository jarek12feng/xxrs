import type { State } from "../world";
import { page, type Page } from "./page";
import { legs } from "./years";
import { pearRoad } from "./road-pear";
import { letterKey } from "./home-letter";
import { ferryRoad } from "./road-ferry";
import { courtRoad } from "./road-court";
import { hallRoad } from "./road-hall";
import { boyRoad } from "./road-boy";

type Option = readonly [id: string, label: string, next: string, feedback?: string, hint?: string];
export interface Road {
  readonly path: readonly string[];
  at: string;
  last?: string;
  picked(id: string): boolean;
  beat(title: string, text: string, actions: readonly Option[]): void;
  decide(title: string, text: string): void;
  leave(label: string, title: string, text: string): void;
}

const stations = {
  oldHome: [pearRoad, "oldFerry"],
  oldFerry: [ferryRoad, "oldCourt"],
  oldCourt: [courtRoad, "oldHall"],
  oldHall: [hallRoad, "oldRoad"],
  one: [boyRoad, undefined],
} as const;
type Scene = keyof typeof stations;

function cue(id: string, p: Page): Page["b"]["cue"] {
  if (id === "tutorShowRight" || id === "tutorFreeRight") return p.main === "blade" ? "sword-passing" :
    p.main === "spring" ? "water-drop" : "routine-cultivate";
  if (id === "tutorUnseal") return p.v.homeward?.relic === "tideSeal" ? "water-drop" : "stone-echo";
  if (id === "orchWood" || id === "orchHand" || id === "brookPalm" || id === "brookReach") return "water-drop";
  if (id === "orchFather" || id === "orchFlower" || id === "orchTurn" || id === "brookMap") return "cloth-lift";
  if (id === "duelDiscern" || id === "duelRewind") return "stone-echo";
  if (/^duel(?:Switch|Near|Across)$/.test(id)) return "sword-passing";
  if (/Wave|Tea|River|Ripple|Water|Drop|Tide|Rain/.test(id)) return "water-drop";
  if (/Strike|Sweep|Blade|Sword|Parry|Slash/.test(id)) return "sword-passing";
  if (/Stone|Etch|Chisel|Bell/.test(id)) return "stone-echo";
  if (/Ink|Slip|Page|Cloth|Paper|Book|Letter|Knot|Fold|Bag|Sleeve/.test(id)) return "cloth-lift";
  return "minor-settle";
}

// Only the current place needs a trail. A decision keeps its own command,
// inventory consequences and feedback. Its aftermath is still played on site.
function readBeat(p: Page, path: string[]): {
  mode: "beat" | "decide" | "leave" | undefined;
  actions: readonly Option[];
  to: keyof typeof legs | undefined;
} {
  const [chapter, to] = stations[p.v.scene as Scene];
  const at = path.at(-1)?.split(":")[1] ?? "start";
  let mode: "beat" | "decide" | "leave" | undefined;
  let actions: readonly Option[] = [];
  const show = (title: string, story: string) => Object.assign(p.frame, { title, story });
  if (at === "confirm") mode = "decide";
  else chapter(p, {
    at, path, last:path.at(-1)?.split(":")[0], picked: id => path.some(item => item.startsWith(id + ":")),
    beat(title, story, options) {
      show(title, story);
      mode = "beat";
      actions = options;
    },
    decide(title, story) { mode = "decide"; show(title, story); },
    leave(label, title, story) {
      show(title, story);
      mode = "leave";
      actions = [["leave", label, ""]];
    }
  });
  return { mode, actions, to };
}

function tea(path: string[]) {
  if (path.includes("staffHalfTea:tribute")) return "half";
  if (path.includes("staffTea:tribute")) return "full";
}
function petal(path: string[]) {
  if (!path.includes("orchWood:years") && !path.includes("orchWood:garden")) return;
  const herb = path.includes("orchFather:carry");
  if (path.includes("orchFamily:choose")) return herb ? "herbFamily" : "flowerFamily";
  return path.includes("orchHand:choose")
    ? herb ? "herbHand" : "flowerHand"
    : herb ? "herbBook" : "flowerBook";
}

export function playRoad(p: Page) {
  const { v, b } = p;
  const path = v.homeward?.path ?? [];
  const advance = (entry: string) => {
    v.homeward = { ...v.homeward, path: [...path, entry] };
  };
  if (v.homeward?.offer) {
    const give = p.list.find(a => a.id === "bestow")!;
    const handOver = give.run;
    give.run = () => { handOver(); advance("@:after"); };
    return;
  }
  const { mode, actions, to } = readBeat(p, path);
  if (mode === "decide") {
    for (const a of p.list) {
      if (a.id.startsWith("offer-")) continue;
      const commit = a.run;
      a.run = () => {
        commit();
        const carried = v.scene === "oldHome" && petal(path);
        if (carried) {
          v.homeward!.petal = carried;
          const letter = letterKey(path);
          if (letter) v.homeward!.reply = letter;
        }
        const poured = v.scene === "oldFerry" && tea(path);
        if (poured) v.homeward!.tea = poured;
        if (a.id === "sign") delete v.homeward!.path;
        else advance(to || v.homeward?.child ? "@:after" : "@:answered");
      };
    }
    return;
  }
  p.list.length = 0;
  for (const [id, text, next, result, hint] of actions) {
    p.add("road-" + id, text, hint ?? "", () => {
      if (mode === "leave" && to) {
        delete v.homeward!.path;
        p.go(to, legs[to][1]);
        b.cue = "cloth-lift";
      } else {
        advance(id + ":" + next);
        b.last = result ?? "";
        b.cue = cue(id,p);
      }
    });
  }
}

// v196 may be at the second confirmation, between the two replies or at the
// seal. Do not invent earlier gestures or repeat an irreversible action.
export function resumeRoad(s: State) {
  const v = s.high, h = v?.homeward;
  if (!h || v?.power !== 2399) return;
  if (h.offer) h.path = ["~:confirm"];
  if (v.scene === "one" && h.answer) h.path = [h.child ? "~:after" : "~:answered"];
}

// Check action -> destination against the same branch table used by the UI.
// Replaying a trail never invokes a command or changes the save.
export function validRoad(s: State) {
  const v = s.high, h = v?.homeward;
  if (!v || !h || v.power !== 2399) return true;
  if (!h.path) return !h.offer && !h.answer;
  if (!Object.hasOwn(stations, v.scene)) return false;
  const to = stations[v.scene as Scene][1];
  const expected = to ? Number(!!h[legs[to][0]]) : Number(!!h.answer) + Number(!!h.child);
  let decisions = 0;
  const p = page(s);
  const prior: string[] = [];
  for (const entry of h.path) {
    if (!prior.length && entry.startsWith("~:")) {
      if (entry === "~:confirm" && v.scene === "oldHall") decisions = 0;
      else if (!to && entry === "~:answered") decisions = 1;
      else if (!to && entry === "~:after") decisions = 2;
      else return false;
    } else {
      const { mode, actions } = readBeat(p, prior);
      if (mode === "decide") {
        if (entry !== (!to && !decisions ? "@:answered" : "@:after")) return false;
        decisions++;
      } else if (v.scene === "oldHome" && !prior.length && entry === "orchWood:years") {
        // v198 already entered the orchard. Its last gesture led straight to the tree.
      } else if (mode !== "beat" || !actions.some(([id,, next]) => entry === id + ":" + next)) return false;
    }
    prior.push(entry);
  }
  if (decisions !== expected) return false;
  if (v.scene === "oldHome" && decisions && h.petal !== petal(prior)) return false;
  if (v.scene === "oldHome" && decisions && h.reply !== letterKey(prior)) return false;
  if (v.scene === "oldFerry" && decisions && h.tea && h.tea !== tea(prior)) return false;
  const { mode } = readBeat(p, prior);
  return !!mode && (!h.offer || mode === "decide");
}
