import type { State } from "../../world";
import {
  ids,
  active,
  tier,
  get,
  pay,
  change,
  credit,
  cast,
  school,
  marked,
  lifeOf,
  owns,
  note,
  burn,
  award,
  implement,
  type Peer,
  type Home,
} from "./house";

export function due(s: State, k: Peer) {
  if (k === "su") return s.high?.tide?.due ?? 0;
  if (k === "qin") return s.high?.bladeTrial?.due ?? 0;
  return lifeOf(s, k)?.due ?? get(s, k)?.trial ?? 0;
}
export function floor(s: State, k: Peer) {
  if (k === "student") return [240, 2400, 13200, 24000][tier(s, k)]!;
  if (k === "lamp") return 1200;
  if (k === "sect") return lifeOf(s, k) ? 13200 : 28800;
  if (k === "su" || k === "qin") return tier(s, k) === 3 ? 56000 : 18000;
  return tier(s, k) === 3 ? 24000 : 9600;
}
const returns = {
  su: 190,
  qin: 210,
  he: 160,
  sect: 220,
  lamp: 60,
  student: 70,
  ruan: 95,
  gu: 172,
  ji: 180,
  ye: 138,
  wen: 140,
  shen: 225,
  que: 212,
};
function manage(s: State, k: Peer, h: Home) {
  const rank = tier(s, k),
    art = school(s, k),
    r = lifeOf(s, k),
    stock = h.stock;
  const retreat = r && ["retreat", "brewing", "recovery"].includes(r.stage);
  const wage = rank < 2 ? 0 : returns[k] * (rank === 3 ? 5 : 1);
  const limit = floor(s, k) + (rank === 3 ? 54000 : 24000);
  const total =
    retreat || s.month < h.wound
      ? 0
      : Math.max(0, Math.min(wage, limit - change(s, k)));
  h.earned += total;
  credit(s, k, total);
  if (h.next > s.month || retreat || h.wound > s.month || rank < 2) return;
  const period = art === "spring" ? 60 : art === "blade" ? 36 : 48;
  h.next = s.month + period;
  const protect = floor(s, k);
  const spare = () => change(s, k) - protect;
  // A closed hut harvests nothing. A working one pays upkeep before selling a batch.
  if (h.level && (!h.invested || h.crystal) && pay(s, k, 300 * h.level)) {
    const keep = stock < 2 && (rank < 3 || change(s, k) >= limit - 2000);
    const sale =
      (art === "spring" ? 1700 : art === "blade" ? 1120 : 1400) * h.level;
    if (keep) h.stock++;
    else if (change(s, k) < limit) {
      credit(s, k, sale);
      h.earned += sale;
    }
  }
  if (
    h.level < 2 &&
    spare() >= (h.level ? 17200 : 3200) &&
    pay(s, k, h.level ? 7200 : 3200)
  ) {
    h.level++;
    note(
      s,
      k,
      cast[k][3] + (h.level === 1 ? "开了第一眼灵泉。" : "又辟出一间静室。"),
    );
  }
  // An ember, lotus marrow or river sand is the seed. Only the holder can raise it.
  if (h.invested && !h.crystal && s.month >= h.invested + 360) {
    h.crystal = true;
    award(s, k);
    note(s, k, cast[k][3] + "封泉三十年，今日凝出一枚极品。");
  }
  if (k !== "su" && k !== "qin" && rank === 3 && h.supreme && burn(s, k))
    note(s, k, "将一枚极品嵌进" + implement(s, k) + "，留作护身。");
  const reserve = art === "blade" ? 4 : art === "spring" ? 3 : 5;
  if (spare() >= 13200 && h.upper < reserve && pay(s, k, 12000)) {
    h.upper++;
    h.spent -= 10000;
  }
  if (
    rank === 3 &&
    h.level === 2 &&
    !h.invested &&
    (owns(s, k, "sand") || owns(s, k, "bud") || owns(s, k, "fire")) &&
    pay(s, k, 0, 3)
  ) {
    h.invested = s.month;
    note(s, k, "以三枚上品封住灵泉，待三十年后开泉取晶。");
  }
  if (!h.level || !h.upper) return;
  const toolFirst = art === "blade" || k === "su" || h.wound > 0;
  const improve = toolFirst ? h.tool <= h.art : h.art > h.tool;
  if (h.art + h.tool < 4 && pay(s, k, 0, 1)) {
    if (improve) h.tool++;
    else h.art++;
    note(
      s,
      k,
      improve
        ? "花一上品重炼" + implement(s, k) + "。"
        : "以一上品推演" + cast[k][4] + "。",
    );
  }
}
export function seasonOfPeers(s: State) {
  if (!s.estate?.peers || s.month % 3) return;
  for (const k of ids) {
    const h = get(s, k);
    if (!h || !active(s, k)) continue;
    manage(s, k, h);
  }
}
export function inheritLamp(s: State) {
  const teacher = get(s, "he"),
    heir = get(s, "ruan");
  if (
    !teacher ||
    !heir ||
    heir.inherited ||
    !marked(s, "heDead") ||
    !active(s, "ruan")
  )
    return;
  const money = change(s, "he");
  credit(s, "he", -money);
  credit(s, "ruan", money);
  heir.upper += teacher.upper;
  teacher.upper = 0;
  heir.tool = Math.max(heir.tool, teacher.tool);
  teacher.tool = 0;
  heir.inherited = true;
  heir.relation = -3;
  note(s, "ruan", "她把师父的剑和余下的灵石一同带走了。");
}
export function opinion(s: State, k: Peer, by: number) {
  const h = get(s, k);
  if (h) h.relation = Math.max(-5, Math.min(5, h.relation + by));
}
export function settlePast(s: State, old: State) {
  const v = s.high!;
  for (const [m, k, n] of [
    ["heHelp", "he", 1],
    ["heBook", "he", -1],
    ["taughtLamp", "ruan", 1],
    ["suLoss", "su", -1],
    ["suAid", "su", 1],
    ["qinHelp", "qin", 1],
    ["qinHurt", "qin", -1],
    ["suOriginal", "su", 1],
    ["handPrint", "sect", -1],
    ["splitFire", "qin", 1],
    ["lostPlate", "que", -1],
  ] as const)
    if (marked(s, m) && !old.high!.marks.includes(m)) opinion(s, k, n);
  for (const [m, k, n] of [
    ["gift", "student", 1],
    ["paid", "qin", 1],
    ["brokenWord", "qin", -3],
    ["gaveStar", "su", 1],
  ] as const)
    if (s.estate?.deeds.includes(m) && !old.estate?.deeds.includes(m))
      opinion(s, k, n);
  if (
    marked(s, "heDead") &&
    !old.high!.marks.includes("heDead") &&
    marked(s, "suHe")
  )
    opinion(s, "su", marked(s, "ambushHe") ? -5 : -2);
  if (marked(s, "cutLamp") && !old.high!.marks.includes("cutLamp"))
    opinion(s, "ruan", 2);
  if (v.bond !== "none" && v.bond !== old.high!.bond) opinion(s, v.bond, 1);
  inheritLamp(s);
}
export function prepareTrial(s: State, k: Peer, body: State) {
  const h = get(s, k);
  if (!h) return;
  const b = body.high!;
  // Until she recovers the final needle she cannot rehearse with the full set.
  const frost = s.high!.lives?.frost;
  if (
    k === "sect" &&
    frost?.lastNeedle &&
    s.month - frost.lastNeedle < 96 &&
    !owns(s, k, "bud")
  )
    return;
  const supply = h.stock > 0;
  if (supply) h.stock--;
  if (supply) body.herbs += 2;
  if (h.tool > 0) body.sense += h.tool * 3;
  if (h.art > 0) body.study += h.art;
  if (owns(s, k, "bud") || owns(s, k, "sand") || owns(s, k, "fire")) b.focus++;
  if (h.level >= 2 && supply) b.focus++;
}
