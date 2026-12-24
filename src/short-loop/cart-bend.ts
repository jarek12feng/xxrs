import type { State } from "../world";
import { techniqueCombatProfile } from "../techniques";
import { SHORT_LOOP_STUDY_MAX } from "./state";

// This is the first successful crossing of the bend. The saved completion
// count, not the wording of the previous step, determines eligibility.
const bend = {
  blade: {
    id: "cart:cut",
    pose: "attack",
    clue: "听松剑经可抢道挑绳，磨炼剑意",
    label: "听松剑经 · 抢入两车之间，挑开缠绳",
    hint: "不耗月 · 压力 +2",
    months: 0,
    strain: 2,
    line: "两车将擦肩，你一剑挑起缠绳。车把式回头时，绳头还在半空，两副车辕已错开了。",
    gain: "mastery",
    amount: 1,
    cap: 12,
    unit: "剑意",
  },
  spring: {
    id: "cart:nurse",
    pose: "guard",
    clue: "长春诀可随车养根，得两株灵草",
    label: "长春诀 · 先让两车错开，随队养根",
    hint: "护苗至渡口一月 · 不增压力",
    months: 1,
    line: "你先指了指内弯，等头车过了才放后车。拾回的散根裹上湿苔，随队温养了一个月。到渡口时，两株药苗已抽出新叶。车把式连苔带根捧给了你。",
    gain: "herbs",
    amount: 2,
    unit: "灵草",
  },
  breath: {
    id: "cart:listen",
    pose: "meditate",
    clue: "归元息可借灵石听风，领悟心得",
    label: "归元息 · 引灵石共鸣，听风隙放车",
    hint: "不耗月 · 不增压力",
    months: 0,
    cost: { stones: 1 },
    line: "你把灵石贴在车轴上，屏息听那丝颤音。声一歇，两车贴着刻线过弯。余音又从山壁折回来，迟了半息。",
    gain: "study",
    amount: 1,
    cap: SHORT_LOOP_STUDY_MAX,
    unit: "心得",
  },
} as const;

export function firstBend(s: State) {
  if (s.realm !== 0 || s.shortLoops.completed.cart) return;
  const { main, mainActive } = techniqueCombatProfile(s);
  if (
    !mainActive ||
    (main !== "blade" && main !== "spring" && main !== "breath") ||
    !s.journey.known.includes(main)
  )
    return;
  const way = bend[main];
  const amount =
    "cap" in way ? Math.min(way.amount, way.cap - s[way.gain]) : way.amount;
  const benefit = way.unit + (amount ? " +" + amount : "已满");
  return { ...way, lesson: { gain: way.gain, amount, benefit } };
}
