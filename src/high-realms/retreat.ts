import { blossom } from "./orchard";
import { weaveStudy } from "./relic-weave";
import { waterStudy } from "../puzzles/water-legacy";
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
    (v.marks.includes("lore") || v.marks.includes("bloodLesson") ? 0.15 : 0);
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
  const ordinary = Math.max(
    mature,
    Math.ceil((need * depth) / (rate * (1 + local))),
  );
  const quick = Math.max(
    mature,
    Math.ceil(
      (need * depth) / (rate * (local && built(s, "array") ? 1.3 : 1.2)),
    ),
  );
  const study = waterStudy(s);
  const weave = weaveStudy(s);
  const saving = (time: number) => {
    // Never spend the same month twice or erode the age floor at the last gate.
    const room = Math.max(0, time - Math.max(1, mature));
    const bloom = Math.min(blossom(s), room);
    const tide = Math.min(Math.floor(time * (study?.percent ?? 0) / 100), room - bloom);
    const seals = Math.min(weave.months, room - bloom - tide);
    const note = [
      tide && study?.name + "省" + formatLifeMonths(tide),
      seals && weave.name + "省" + formatLifeMonths(seals),
    ].filter(Boolean).join("，");
    return { time: time - bloom - tide - seals, bloom, note };
  };
  const slow = saving(ordinary), fast = saving(quick);
  return {
    need,
    mature,
    sword,
    local,
    bloom: slow.bloom,
    ordinary: slow.time,
    study: slow.note,
    rapidBloom: fast.bloom,
    quick: fast.time,
    rapidStudy: fast.note,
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

export const isRetreat = (id: string) =>
  [
    "grow",
    "fast",
    "insight",
    "rushCrystal",
    "nurture",
    "schoolRetreat",
  ].includes(id);

// A retreat occupies this whole step, just like ordinary cultivation. The
// house supplies the technique. Buying materials never changes spring use.
export function schoolRetreat(s: State, ordinary: number, mature: number) {
  if (s.realm !== 3 || ordinary <= mature) return;
  const main = s.journey.main;
  const blade = main === "blade",
    spring = main === "spring";
  if (!built(s, blade ? "pool" : spring ? "garden" : "stars")) return;
  const saved = Math.min(
    ordinary - mature,
    Math.floor(ordinary * (blade ? 0.08 : spring ? 0.06 : 0.12)),
  );
  if (!saved) return;
  const focus = blade && s.high!.focus < 4;
  const life = spring ? 72 : 0;
  const text = blade
    ? "剑池炼煞，百锋归一"
    : spring
      ? "药园炼露，枯枝回春"
      : "观星台引星入双流";
  const benefit = blade
    ? focus
      ? "下场推演添一重"
      : "推演已满"
    : spring
      ? "耗园药一株，增寿六年"
      : "双流并行";
  return {
    text,
    benefit,
    saved,
    life,
    price: blade ? 36000 : spring ? 20000 : 24000,
    blocked: spring && !s.abode?.fruit ? "须留一株园药，引泉育药可得" : "",
    finish() {
      if (blade) {
        if (focus) s.high!.focus++;
        return focus
          ? "百道残锋在池底合成一剑。你记下了破绽，下场推演添一重。"
          : "剑池水落，百道残锋已合为一剑。";
      }
      if (spring) {
        s.abode!.fruit--;
        s.limit += life;
        return "一株灵药化作三滴清露。枯枝抽芽，你也添了六年寿元。";
      }
      return "斗柄西转，两道星河同时流入紫府。";
    },
  };
}
