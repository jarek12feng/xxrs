import { riteFor, readRite } from "./vein-rites";
import type { State } from "../world";
import { settleResources, quoteSettlement, resourceNames } from "../economy";
import { advanceMonths } from "../timeline";
import { activityInterruption } from "../scene-activity";
import { absorb, practiceRoom } from "./field-practice";
import {
  returnSites,
  siteRealm,
  returnName,
  type ReturnCommand,
} from "./revisit";

type Site = ReturnCommand["site"];
export type Renewals = Partial<Record<Site, { last: number; visits: number }>>;
export type RenewalCommand = {
  type: "followVein";
  site: Site;
  visit: number;
  path: number[];
  id: string;
};
const signs: Record<Site, [string, string]> = {
  dew: ["露珠沿叶缘滚动，照见地下盘成一团的白须。", "露髓"],
  vein: ["干涸的泉眼传出叩石声，石隙生出一线青苔。", "地乳"],
  chamber: ["蒲团上无人，凹下去的坐痕里却有光。", "坐忘真意"],
  furnace: ["旧炉无火，三足下的灰烬里游走着细小的赤蛇。", "离火"],
  tide: ["蜃楼倒悬。水下的宫灯逐盏点亮，映出另一层潮路。", "蜃气"],
  eye: ["潮眼中冰与火碰在一起，海面半寸不动。", "寒焰"],
  shadow: ["镜中婴影抢在你前头结印，指尖落下几点清光。", "婴光"],
  husk: ["空蜕依然挂在枝上，蝉声却从界壁另一头传来。", "蝉息"],
  starSea: ["群星在倒海中换位，分神沿星芒涉水。", "星髓"],
  hangingStone: ["碑上多出一道陌生剑刻，剑意一直穿过山腹。", "天外剑意"],
  skyWall: ["断层合拢又裂开，一缕灵界清气挤进来。", "灵界清气"],
  thunderWell: [
    "井底有雷光无雷声。婴身每走一步，余雷便往井壁深处退一寸。",
    "劫雷余韵",
  ],
  headwater: ["两界源水交汇片刻，水中有一点灵光逆行。", "两界源息"],
  lastStep: ["风从灵界吹过天阶，最后一阶外传来一声玉磬。", "天门清音"],
};
const cycles = [12, 18, 24, 36];
// Only movement in the world changes readiness. Old saves that already
// collected a site's echo get their first vein without a fabricated date.
export function nextVein(s: State, k: Site) {
  if (!s.revisited?.[k] || s.version < 148) return;
  const entry = s.renewals?.[k];
  return entry ? Math.max(0, entry.last + cycles[s.realm]! - s.month) : 0;
}
export function validRenewals(s: State, version: number) {
  if (!Object.hasOwn(s, "renewals")) return true;
  const entries = s.renewals;
  if (
    version < 148 ||
    !entries ||
    typeof entries !== "object" ||
    Array.isArray(entries) ||
    !Object.keys(entries).length
  )
    return false;
  return Object.entries(entries).every(([key, item]) => {
    const k = key as Site;
    return (
      Object.hasOwn(signs, k) &&
      !!s.revisited?.[k] &&
      !!item &&
      Number.isSafeInteger(item.last) &&
      item.last >= 0 &&
      item.last <= s.month &&
      Number.isSafeInteger(item.visits) &&
      item.visits >= 0 &&
      item.visits <= Math.floor(item.last / cycles[siteRealm(k)]!)
    );
  });
}
export function neighbors(a: number, b: number) {
  return (
    Math.abs((a % 3) - (b % 3)) +
      Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) ===
    1
  );
}
// Generate a pair of reachable destinations by laying out the paths first.
// The player sees only the total and the strength of each crossing.
const routes = [
  [
    [0, 1, 4, 5, 8],
    [0, 3, 6, 7, 4],
  ],
  [
    [1, 0, 3, 4, 7],
    [1, 2, 5, 4, 3],
  ],
  [
    [0, 3, 4, 1, 2],
    [0, 1, 4, 3, 6],
  ],
  [
    [3, 0, 1, 2, 5],
    [3, 4, 5, 8, 7],
  ],
  [
    [4, 1, 2, 5, 8],
    [4, 7, 6, 3, 0],
  ],
];
export function vein(s: State, k: Site) {
  if (nextVein(s, k) !== 0) return;
  const visit = (s.renewals?.[k]?.visits ?? 0) + 1;
  const seed = ((s.birthSeed ?? 1) + 17 * Object.keys(signs).indexOf(k)) >>> 0;
  const n = (seed + visit * 7) >>> 0;
  const transform = (v: number) => {
    for (let i = 0; i < n % 4; i++) v = (v % 3) * 3 + 2 - Math.floor(v / 3);
    return n % 8 < 4 ? v : Math.floor(v / 3) * 3 + 2 - (v % 3);
  };
  const [a, b] = routes[n % routes.length]!.map((line) =>
    line.map(transform),
  ) as [number[], number[]];
  const values = Array.from(
    { length: 9 },
    (_, i) =>
      1 +
      (((Math.imul(seed + i + visit, 1664525) +
        Math.imul(i * i + visit * i, 1013904223)) >>>
        11) %
        5),
  );
  const sum = (path: number[]) =>
    path.slice(1).reduce((x, j) => x + values[j]!, 0);
  if (sum(a) === sum(b)) {
    const unique = b.find((point) => !a.includes(point))!;
    values[unique] = (values[unique]! % 5) + 1;
  }
  const months = [1, 2, 3, 4][s.realm]!;
  const gift = (
    ["healing", n % 2 ? "ward" : "clarity", "spirit", "spirit"] as const
  )[s.realm]!;
  const gain = Math.min(practiceRoom(s), [6, 17, 32, 60][s.realm]!);
  const reward = { [gift]: 1 };
  const target = (path: number[]) => ({ end: path[4]!, value: sum(path) });
  const [scene, essence] = signs[k];
  return {
    scene,
    rite: riteFor(k, seed, visit),
    essence,
    visit,
    values,
    start: a[0]!,
    months,
    gain,
    reward,
    medicine: resourceNames[gift],
    period: cycles[s.realm]!,
    unit: ["修为", "修为", "丹元", "婴元"][s.realm]!,
    sum,
    focus: target(a),
    pill: target(b),
    error: quoteSettlement(s, {}, reward).error,
  };
}
export type Vein = NonNullable<ReturnType<typeof vein>>;
export function veinResult(q: Vein, path: number[]) {
  if (q.rite) {
    if (
      !Array.isArray(path) ||
      path[0] !== q.start ||
      path.length < 2 ||
      path.length > 5
    )
      return;
    const value = readRite(q.rite, path);
    if (value === q.rite.focus && q.gain > 0) return "focus";
    if (value === q.rite.pill && !q.error) return "pill";
    return;
  }
  if (
    !Array.isArray(path) ||
    path.length !== 5 ||
    path[0] !== q.start ||
    new Set(path).size !== 5 ||
    Array.from(path).some(
      (x, i) =>
        !Number.isInteger(x) ||
        x < 0 ||
        x > 8 ||
        (i > 0 && !neighbors(path[i - 1]!, x)),
    )
  )
    return;
  const matches = (t: Vein["focus"]) =>
    t.end === path[4] && t.value === q.sum(path);
  if (matches(q.focus) && q.gain > 0) return "focus";
  if (matches(q.pill) && !q.error) return "pill";
}
export function followVein(
  s: State,
  c: RenewalCommand,
  tick: (s: State) => State,
  log: (s: State, msg: string) => void,
) {
  if (!returnSites(s).includes(c.site) || s.seen.includes(c.id)) return s;
  const q = vein(s, c.site);
  if (!q || c.visit !== q.visit || s.limit - s.age <= q.months) return s;
  const take = veinResult(q, c.path);
  if (!take) return s;
  const out = advanceMonths(structuredClone(s), q.months, {
    tick,
    interrupt: activityInterruption,
  });
  const n = out.state;
  n.seen = [...s.seen, c.id].slice(-512);
  if (out.remaining || activityInterruption(n))
    log(n, "灵脉未尽，归来可再寻。");
  else {
    const gain = take === "focus" ? Math.min(q.gain, practiceRoom(n)) : 0;
    if (take === "pill" && settleResources(n, {}, q.reward).error) return s;
    if (gain) absorb(n, gain);
    (n.renewals ??= {})[c.site] = { last: n.month, visits: q.visit };
    log(
      n,
      returnName(c.site) +
        " · " +
        q.essence +
        (take === "pill"
          ? "入炉，炼成" + q.medicine + "一枚。"
          : "归体，" + q.unit + " +" + gain + "。") +
        "再过" +
        q.period +
        "个月，灵脉将复苏。",
    );
  }
  return n;
}
