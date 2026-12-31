import { prior } from "../relationships/visits/record";
import { journeyMonths } from "./competition";
import { distance, knowsPlace, raceNotice, readTrail } from "./expeditions";
import type { Page } from "./page";

// The wall reflects the tide, the pool reflects the mountain. The real opening
// alone moves against the current. Looking and reconsidering never start a race.
export function risingSign(started: number, pool: boolean) {
  return (started + Number(pool)) % 2;
}

export function waterSigns(p: Page, site: "inkstone" | "undercurrent") {
  if (knowsPlace(p.s, site)) return false;
  const { s, b, has, v } = p;
  const pool = site === "inkstone";
  const ruler = has("lesson-ruler") || has("fordRule");
  const roots = prior(s, "seed");
  const shadow = prior(s, "margin");
  const banner = prior(s, "banner");
  const method = pool
    ? roots?.pick === 0
      ? "循林穗药签上的根纹"
      : roots
        ? "借林穗的聚露阵凝水"
        : s.journey.main === "spring"
          ? "以长春诀唤醒石根"
          : b.shallows?.well?.result === "won"
            ? "照沉井三镜叠影"
            : "弹一线丹火入潭"
    : ruler
      ? "用古渡尺痕校潮"
      : banner?.pick === 0
        ? "听末舟阵铃的回声"
        : banner
          ? "试一试舟索上的活扣"
          : s.journey.main === "breath"
            ? "运归元息听潮"
            : "以丹火烘开盐霜";
  // Either orientation can occur. The same life always sees the same sign,
  // even on a reload or after opening a menu. Never draw during projection.
  const rise = risingSign(v.started, pool);
  const marks = pool ? ["东峰", "西峰"] : ["上痕", "下痕"];
  const still = marks[1 - rise]!;
  const moving = marks[rise]!;
  p.frame.story = pool
    ? "雷台下，两峰倒悬，岸上只有一座山。雨打潭面，" +
      still +
      "随波碎了，" +
      moving +
      "却顶着水纹往上长。"
    : "六印下渗出咸水。潮落时，" +
      still +
      "渐干，" +
      moving +
      "却又高了一寸。石缝里隐约有玉光。";
  if (pool && shadow)
    p.frame.story += shadow.pick
      ? " 你想起邵平撑地反挑的那一剑。"
      : " 那道逆影只走了三步，恰似邵平的短剑。";
  const start = s.month;
  const alert = raceNotice(s, site, distance(s, site, journeyMonths[site]) - 1);
  for (const [i, name] of marks.entries()) {
    const correct = name === moving;
    p.add(
      "seek-" + site + "-" + i,
      method + "，探" + name,
      "不耗年月 · 探明后路程减一月" + (alert ? " · " + alert : ""),
      () => {
        if (correct) {
          readTrail(p, site, start, "read");
          b.last = method + "。" + b.last;
        } else {
          b.cue = "water-drop";
          b.last = pool
            ? "一圈水纹散去，只见一块寻常山石。对岸的山也在这里。再看那道迎水而生的影子。"
            : "白痕一抹就散了。潮已退尽，石上还有一处湿着。";
        }
      },
    );
  }
  return true;
}
