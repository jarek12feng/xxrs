import { rubbed } from "../insights/lessons";
import { joinedCurrents } from "../puzzles/water-legacy";
import type { State } from "../world";
import { halls, isHall } from "./lineage";
import { traces } from "./traces";

// A rubbing records the outer half. The last opened seal supplies the rest.
// Derive both from the existing journal, including on return and after a reload.
function joined(s: State, place: string) {
  const inner = isHall(place) ? halls[place].at(-1)! : place;
  return rubbed(s, place) && s.high!.marks.includes("unsealed-" + inner);
}

const rooms = Object.keys(traces);
function study(s: State, include?: string) {
  let count = 0, affinity = false;
  for (const place of rooms) {
    if (place !== include && !joined(s, place)) continue;
    count++;
    if (s.journey.main === traces[place]!.way) affinity = true;
    if (affinity && count >= 3) break;
  }
  return {
    name: affinity ? "本命合纹" : "内外合纹",
    months: 6 * (Math.min(3, count) + Number(affinity)),
  };
}

export function weaveStudy(s: State) {
  return study(s);
}

function keeperHint(s: State, place: string) {
  return place === "headwater" || place === "hangingStone"
    ? "" : "识守阵首招，前两合破敌护身" +
      (joinedCurrents(s) >= 2 ? "，第三合回潮破阵" : "");
}

export function weaveHint(s: State, place: string) {
  if (!traces[place]) return "";
  const extra = s.realm === 3 && s.high!.power >= 2399
    ? 0 : study(s, place).months - weaveStudy(s).months;
  const effect = [
    extra ? "每次长关可再省至多" + extra + "月" : "",
    keeperHint(s, place),
  ].filter(Boolean).join("，");
  if (!effect) return "";
  const match = traces[place]!.way === s.journey.main ? "契合主修 · " : "";
  return match + (rubbed(s, place) ? "破尽内印" : "取拓破尽内印") + "，" + effect + "。";
}

export function weaveResult(s: State, place: string) {
  if (!traces[place] || !joined(s, place)) return "";
  const ongoing = s.realm === 2 || s.high!.power < 2399;
  const name = traces[place]!.way === s.journey.main ? "本命合纹" : "内外合纹";
  const effect = ongoing
    ? "往后每次长关至多省" + weaveStudy(s).months + "月" : keeperHint(s, place);
  return " " + name + (effect ? "，" + effect : "") + "。";
}

// The imprint works only against the keeper of the seal just understood.
export function keeperLegacy(s: State, turn: number) {
  const place = s.high?.trip?.place;
  if (turn > 2 || !place || !traces[place] || !joined(s, place)) return;
  // Any two completed pairs suffice. Missing one early sluice never locks
  // the player out of the response against a later seal's guardian.
  if (turn === 2) {
    const currents = joinedCurrents(s);
    if (currents < 2) return;
    return { name: "回潮破阵", damage: 32 * currents, incoming: -12 * currents };
  }
  const match = traces[place]!.way === s.journey.main;
  return {
    name: match ? "本命合纹" : "内外合纹",
    damage: match ? 24 : 16,
    incoming: match ? -18 : -12,
  };
}

// Trial and AI forecasts receive the same exchange. The relics still work
// without a rubbing, or if another sect arrived first.
export function canChannelThunder(marks: readonly string[]) {
  return marks.includes("sky-skyWall") && marks.includes("sky-thunderWell");
}

export function gateLegacy(s: State, key: string, turn: number) {
  if (turn > 2 || !s.high) return;
  const has = (id: string) => s.high!.marks.includes(id);
  const main = s.journey.main;
  const thunder = has("rushSky") && canChannelThunder(s.high.marks);
  // The third exchange coincides with the first backlash in each crossing.
  // Keep it separate from the two-turn star reveal and headwater recovery.
  if (turn === 2) {
    if (!thunder) return;
    switch (key) {
      case "split":
        return { name: "奔雷裂界", damage: 180, incoming: -50, recovery: 12, thunder };
      case "protect":
        return { name: "震雷护婴", damage: 140, incoming: -62, recovery: 34, thunder };
      case "mark":
        return { name: "落雷定星", damage: 195, incoming: -48, recovery: 0, thunder };
      default: return;
    }
  }
  if (key === "split" && has("sky-skyWall"))
    return {
      name: thunder ? "界骨蓄雷" : "界骨开锋",
      damage: (main === "blade" ? 51 : 33) + (thunder ? 48 : 0),
      incoming: thunder ? -24 : -12, recovery: 0, thunder,
    };
  if (key === "protect") {
    const water = has("sky-headwater");
    if (!water && !thunder) return;
    return {
      name: thunder ? "界骨引雷反击" : "源水续脉",
      damage: thunder ? 78 : 8,
      incoming: thunder ? -22 : -12,
      recovery: (water ? (main === "spring" ? 28 : 18) : 0) + (thunder ? 12 : 0),
      thunder,
    };
  }
  if (key === "mark") {
    // Excess lightning shields the crossing, but only the star reveals the tell.
    const star = has("sky-starSea");
    if (!star && !thunder) return;
    return {
      name: star ? "倒星照影" : "余雷护体",
      damage: (star ? (main === "breath" ? 47 : 28) : 0) + (thunder ? 68 : 0),
      incoming: (star ? -15 : 0) - (thunder ? 18 : 0),
      recovery: thunder ? 16 : 0,
      thunder,
    };
  }
}
