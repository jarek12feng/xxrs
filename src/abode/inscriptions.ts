import type { State } from "../world";
import type { Page } from "../high-realms/page";
import { rank } from "../high-realms/lives";
import { book } from "../economy/market";
import { short, transfer } from "../economy/holdings";
import { active, credit } from "../economy/peers/house";

const carvings = {
  pear: [
    "梨花",
    "手指循着梨树的旧刻划过。府门开了第一朵白花。",
    "梨花下，最矮的那道刻痕恰好到你腰间。",
  ],
  su: [
    "双潮",
    "传音玉里响起一声轻笑。“夫君，别把两道潮刻齐了。我走得快，你还能认得出哪道是我。”",
    "两道潮痕，一道总比另一道长出一寸。",
  ],
  qin: [
    "刀背",
    "玉符一颤，耳边响起磨刀声。“你磨剑时也留一寸钝的。将来我回来，好靠在一处。”",
    "刀背留下的浅痕，正挨着你的剑。",
  ],
  student: [
    "渡旗",
    "玉符上浮起一道旗影。“师父，我试了七次，终于把旗立在了水心。”",
    "小旗旁多了一行歪斜的小字。「沈砚舟立」。",
  ],
} as const;
type Hand = keyof typeof carvings;
export type Inscription = { month: number; hand: Hand; spent: boolean };
export function validInscriptions(s: State, version: number) {
  const v = s.high!;
  if (!Object.hasOwn(v, "inscriptions")) return true;
  const rows = v.inscriptions,
    c = v.lives?.student;
  return (
    version >= 183 &&
    !!s.abode?.built?.length &&
    Array.isArray(rows) &&
    rows.length > 0 &&
    rows.length <= 4 &&
    rows.every(
      (row, i) =>
        !!row &&
        Object.hasOwn(carvings, row.hand) &&
        Number.isSafeInteger(row.month) &&
        row.month >= v.started &&
        row.month <= s.month &&
        (i === 0 || row.month >= rows[i - 1]!.month + 1200) &&
        typeof row.spent === "boolean" &&
        (row.spent || i === rows.length - 1) &&
        (row.hand === "pear" ||
          (row.hand === "student"
            ? c && c.since <= row.month && (!c.passed || row.month < c.passed)
            : row.hand === v.bond && row.month >= v.wedding)),
    )
  );
}
export function doorMemory(s: State) {
  const last = s.high?.inscriptions?.at(-1);
  return last && carvings[last.hand][2];
}
export function doorName(r: Inscription) {
  return carvings[r.hand][0];
}
export function pupilSeat(s: State) {
  const c = s.high?.lives?.student;
  if (!c) return "空蒲团";
  if (c.passed)
    return c.legacy ? "砚舟的旧经已传到下一代" : "砚舟的蒲团上落了一层灰";
  return (
    "沈砚舟 · " +
    rank(c) +
    " · " +
    (c.mission === "refused"
      ? "退还了师门的阵旗"
      : c.mission === "away"
        ? "在外守阵"
        : c.stage === "retreat"
          ? "闭关"
          : c.stage === "recovery"
            ? "养伤"
            : c.legacy
              ? "授徒"
              : c.mission === "returned"
                ? "已归渡口"
                : "修行")
  );
}
export function inscribe(p: Page) {
  const { s, v, b } = p,
    a = s.abode,
    last = v.inscriptions?.at(-1);
  if (
    !a?.built.length ||
    (last && (!last.spent || s.month - last.month < 1200)) ||
    (v.inscriptions?.length ?? 0) >= 4
  )
    return;
  const add = book(p, "洞府"),
    c = v.lives?.student;
  function offer(hand: Hand, text: string, hint: string) {
    add(
      "engrave-" + hand,
      text,
      hint +
        " · 下场首合" +
        (hand === "qin"
          ? "出手更重"
          : hand === "student"
            ? "攻守皆强"
            : "护身") +
        " · 百年一刻",
      () => {
        transfer(s, -1200);
        if (hand !== "pear") credit(s, hand, 1200);
        (v.inscriptions ??= []).push({ hand, month: s.month, spent: false });
        b.last = carvings[hand][1];
        b.cue = hand === "pear" ? "stone-echo" : "reunion";
      },
      short(s, 1200),
    );
  }
  if (v.bond === "su" && p.su && active(s, "su"))
    offer("su", "寄阵资，请婉宁落潮纹", "给婉宁十二中品");
  if (v.bond === "qin" && p.qin && active(s, "qin"))
    offer("qin", "寄炉资，请照晚留刀痕", "给照晚十二中品");
  if (
    c &&
    !c.passed &&
    c.stage !== "retreat" &&
    c.mission !== "away" &&
    c.mission !== "refused" &&
    !p.has("scar")
  )
    offer("student", "寄阵资，请砚舟拓旗印", "给砚舟十二中品");
  offer("pear", "照故乡的梨枝刻府门", "磨玉用十二中品");
}
