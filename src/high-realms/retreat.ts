import { freeSpring, retreatBonus } from "../abode/cycles";
import { built } from "../abode/state";
import { combatTools } from "../equipment/effects";
import { formatLifeMonths } from "../progression/cultivation";
import type { State } from "../world";
import { ascensionAge } from "./crossing-style";

// The first two retreats share the fifty-year assembly window. Six seals
// and the final thunder rehearsal take place after it.
export function retreatTerms(s: State, target: number) {
  const main = s.journey.main;
  const v = s.high!;
  const local = retreatBonus(s);
  const sword =
    main === "blade" &&
    local > 0 &&
    v.wins >= 8 &&
    combatTools(s).some((id) => id === "sword" || id === "tideBlade");
  const rate =
    (main === "spring" ? 1.65 : main === "blade" ? 1.3 : 1.48) +
    (sword ? 0.14 : 0) +
    (freeSpring(s) && !["sell", "crystal"].includes(s.abode?.mode ?? "")
      ? 0.32
      : 0) +
    (v.marks.includes("lore") || v.marks.includes("bloodLesson") ? 0.15 : 0) +
    (v.marks.includes("lesson-pear") ? 0.18 : 0);
  const depth =
    s.realm === 2
      ? target <= 599
        ? 1
        : target === 899
          ? 5.6
          : 7.4
      : target <= 599
        ? 1.6
        : target <= 1199
          ? 2.7
          : target <= 1799
            ? 3.65
            : 4.8;
  const need = Math.max(0, target - v.power);
  const mature =
    s.realm === 3 && target === 2399 ? Math.max(0, ascensionAge - s.age) : 0;
  const duration = (factor: number) =>
    Math.max(mature, Math.ceil((need * depth) / (rate * factor)));
  return {
    need,
    mature,
    sword,
    local,
    ordinary: duration(1 + local),
    quick: duration(built(s, "array") ? 1.3 : 1.2),
  };
}

export function horizon(s: State, time: number, mature: number, gain = 0) {
  const left = s.limit - s.age - time;
  if (left <= 0) return " · 尚差" + formatLifeMonths(1 - left) + "寿元";
  const remaining = left + gain;
  return (
    " · 出关约" +
    Math.floor((s.age + time) / 12) +
    "岁" +
    (left < 360 ? " · 余寿" + formatLifeMonths(remaining) : "") +
    (mature && time === mature ? " · 六百载后方能归一" : "")
  );
}
