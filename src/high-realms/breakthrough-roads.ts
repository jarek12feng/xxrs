import {
  highVessel,
  carriedArt,
  trialForms,
  practiced,
} from "../progression/trial-preparation";
import {
  skyNeed,
  skyShortage,
  skyVessel,
  skyArts,
  trialResistance,
  sacrificed,
} from "../progression/trial-strength";
import { lessons, learned } from "../insights/lessons";
import { canPrepare, carryInsight } from "../insights/prepare";
import type { Page } from "./page";

// A rubbing teaches a move. Only the inner reward can anchor a tribulation.
// Kept and shared inheritances both count, including those taken years earlier.
const thunder = [
  ["frostPage", "归潮霜纹"],
  ["etched", "器中雷纹"],
  ["riverTaken", "归灯诀"],
  ["riverShared", "归灯诀"],
  ["innerJade", "澄神玉髓"],
  ["relicJade", "山河砚"],
] as const;
const heaven = [
  ["sky-starSea", "倒星"],
  ["sky-hangingStone", "碑阴古篆"],
  ["sky-skyWall", "界骨"],
  ["sky-thunderWell", "雷脊"],
  ["sky-headwater", "源水"],
  ["sky-lastStep", "归乡锚"],
  ["scaleTaken", "归窍剑图"],
  ["scaleShared", "归窍剑图"],
  ["relicSky", "太虚梭"],
  ["twinPlate", "回星双盘"],
] as const;

export function inheritance(p: Page) {
  return (p.s.realm === 2 ? thunder : heaven).find(([key]) => p.has(key))?.[1];
}

// Keep older saves and retries playable even after the player has
// put the required vessel away. Only player pages can offer a retreat.
export function crossingExit(p: Page) {
  const { s, v, b } = p;
  const action = p.list.find((a) => a.id === v.scene);
  if (!action || v.council?.visit || v.trip || v.raid) return;
  const missing = skyShortage(s);
  if (!missing) return;
  action.blocked = missing;
  if (missing === "未携元婴秘法") offerArt(p, skyArts(s), "续关");
  p.add(
    "returnGate",
    "收回分念，退至天门",
    "三关从头再过 · 保留秘境所得，可重选秘法与法宝",
    () => {
      v.residual = 0;
      v.marks = v.marks.filter(
        (m) =>
          ![
            "knock",
            "slowSky",
            "rushSky",
            "splitDone",
            "protectDone",
            "starTrue",
            "starMiss",
          ].includes(m),
      );
      if (b.mantra === "gate") delete b.mantra;
      p.go("gate", "你沿裂痕倒行，三道阶影在身后合拢。器上的裂光渐渐熄了。");
    },
  );
}

export function offerArt(p: Page, keys: string[], goal = "入阵") {
  if (!canPrepare(p.s)) return;
  for (const k of keys.slice(0, 3).reverse()) {
    const art = lessons[k]!;
    const a = p.add(
      "insight-" + k,
      "携「" + art.name + "」" + goal,
      art.site + " · " + art.gift + " · 替换携式，不耗年月",
      () => carryInsight(p.b, k),
    );
    p.list.pop();
    p.list.unshift(a);
  }
}

function checkTrial(p: Page, key: string) {
  const { s, list, frame } = p;
  const trials = list.filter((a) =>
    key === "storm1"
      ? ["break", "severHeart"].includes(a.id) ||
        (a.id.startsWith("burnGear") && !practiced(s) && !carriedArt(s, 2))
      : a.id === key,
  );
  if (!trials.length || !trialResistance(s, key)) return;
  const gear = highVessel(s) || (key === "storm1" && sacrificed(s));
  for (const a of trials) {
    delete a.funding;
    a.blocked = gear ? "行功不稳，先换秘法" : "未御法宝";
  }
  if (!gear) {
    frame.story += " 掌心空空，先在行装中御使法宝。";
    return;
  }
  const options =
    s.realm === 3
      ? [...skyArts(s), "domain", "storm"]
      : [
          ...trialForms(s, false),
          "palace",
          "undercurrent",
          "inkstone",
          "twinRiver",
          "pearl",
          "marrow",
          "frost",
        ];
  offerArt(
    p,
    options.filter((k) => learned(s, k)),
  );
}

export function breakthroughRoad(p: Page) {
  const { v, s, list, frame } = p;
  if (v.trip || v.duel || v.raid || v.council?.visit || frame.puzzle) return;
  if (v.scene === "seals" && list.some((a) => a.id === "seals" && !a.blocked))
    return checkTrial(p, "seals");
  if (v.scene === "twoPlaces") return checkTrial(p, "domain");
  if (v.scene === "echoSky") return checkTrial(p, "fourth");
  if (v.scene === "heart") return checkTrial(p, "storm1");
  if (v.scene === "half") return checkTrial(p, "testSky");
  const gold = s.realm === 2;
  const door = gold ? "test" : "gate";
  const paths = list.find((a) => a.id === "paths");
  if (!paths && v.scene !== door) return;
  const known = inheritance(p);
  const earlier = gold
    ? ["assembly", "seals", "promise"]
    : ["keys", "note", "late", "one"];
  if (paths && earlier.includes(v.scene) && !known) {
    paths.hint =
      (gold
        ? "试雷前取霜页、借砚或炼雷纹"
        : "叩门要有天外真纹、元婴秘法与法宝 · 碑下先探苔下丹室") +
      " · " +
      paths.hint;
  }
  if (v.scene !== door) return;
  const trials = list.filter((a) =>
    gold ? a.id === "test" : ["knock", "rush"].includes(a.id),
  );
  if (known) {
    if (!trials.length) return;
    if (gold && trialResistance(s, "test")) return checkTrial(p, "test");
    const need = gold ? "" : skyShortage(s);
    if (!need) {
      const intro = gold
        ? "以" + known + "引雷"
        : (known === skyVessel(s)
            ? known + "定界"
            : "以" + known + "定界 · " + skyVessel(s) + "承风") +
          " · 携「" +
          carriedArt(s, 3)!.name +
          "」";
      for (const a of trials) a.hint = intro + " · " + a.hint;
      return;
    }
    for (const a of trials) a.blocked = need;
    if (need === "未御法宝") {
      frame.story = "真纹在掌中浮起，却无器接引。先在行装中御使法宝。";
      return;
    }
    if (need === "法宝未承界力") {
      frame.story =
        "第一阶刚刚凝实，宝光却被罡风吹散了。" +
        (p.has("sky-hangingStone")
          ? "双峰间有一寸界骨，可镇住器身。"
          : skyNeed + "。");
      if (paths) {
        paths.hint = "界外双峰夺界骨，或入山河砚池降服砚灵";
        list.unshift(...list.splice(list.indexOf(paths), 1));
      }
      return;
    }
    const choices = skyArts(s);
    frame.story = choices.length
      ? "风穿过器心，吹散了掌中旧式。换一门元婴秘法再试。"
      : "器身承得住罡风，还缺一门元婴秘法。回歪桩演武场，循旧剑路解灯阵。";
    offerArt(p, choices, "叩门");
    return;
  }
  if (!trials.length && (!gold || v.power >= 1200)) return;
  const hint = gold
    ? "入归潮深殿取霜页，或降服砚灵、引雷炼纹"
    : "寻天外真传 · 携定神珠先探苔下丹室再解四篆，或争界骨";
  if (paths) {
    paths.hint = hint;
    list.unshift(...list.splice(list.indexOf(paths), 1));
  }
  if (!trials.length) return;
  frame.story = gold
    ? "一缕青雷擦过指尖，沿旧痕散尽。须有能引雷的真纹，旁室拓片承不住。"
    : "你落足时，第一阶穿过了鞋底。风从阶心的缺口涌出，须得一道真纹才能定住此界。";
  for (const a of trials) a.blocked = gold ? "缺引雷真纹" : "缺定界真纹";
}
