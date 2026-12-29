import { past } from "../economy/fortune";
import { traces } from "../nascent-journey/war/discoveries";
import { fronts } from "../nascent-journey/war/record";
import type { Page } from "./page";

export function fordTrace(has: Page["has"]) {
  return has("fordRule")
    ? {
        hint: "网下有一道水往高处流。古渡那条灵虺，走的就是这条路。",
        action: "循古渡逆流下网",
        intro: "你逆流走了三步。网底浮起二十四道旧刻，四枚水印恰好能合出水深。",
        result:
          "你照着古渡的尺痕逆行三步。头顶的网绳一齐绷紧，雷髓却顺着逆流，撞进你掌心。",
      }
    : {
        ...traces.trialBank,
        intro:
          "侧尺没入雷泽。网底的旧刻恰有二十四道，须用四枚水印合出真正的深度。",
        result:
          "两岸的刻痕在尺背重合。你往下一探，十九张雷网同时收空。掌中一烫，雷髓已经到手。",
      };
}

export function deadlines({ v, has }: Pick<Page, "v" | "has">) {
  if (v.opening === undefined) return [v.due, v.due + 12, v.due + 24] as const;
  return [
    v.opening + fronts.furnace.deadline + (has("hePeace") ? 12 : 0),
    v.opening + fronts.valley.deadline,
    v.opening + fronts.steles.deadline,
  ] as const;
}
export function sitesKnown({ has }: Page) {
  return ["stars", "spring", "well"].filter(has).length;
}
export function gathering(p: Page) {
  const { has, v, s, show, add, go, next } = p,
    count = sitesKnown(p);
  const limits = deadlines(p);
  const late = v.power === 600;
  show(
    "三宗会帖 · 已收念 " + count + " 处",
    late
      ? "天炉有余烬，谷底有母根，碑林有暗星。即使宝物易主，也能循旧痕再证一念。"
      : "澄渊封炉，照霜引泉，衡璇拓碑。任取一地合念，日后定域还须另一处亲证。",
    "cloud-forge",
    "",
    "grand-ruins",
  );
  if (has("suOriginal") && !has("well"))
    p.frame.story += " 碑阴第一席已落款。苏婉宁。";
  for (const [i, [flag, id, label, sect]] of (
    [
      ["stars", "forgeLand", "铸天炉", "澄渊宗"],
      ["spring", "valley", "无春药谷", "照霜门"],
      ["well", "stele", "无字碑林", "衡璇院"],
    ] as const
  ).entries()) {
    if (has(flag)) continue;
    const left = limits[i]! - s.month;
    add(
      id,
      "分念入" + label,
      left >= 5 ? sect + " · 尚余 " + left + " 月" : sect + "先到 · 可循遗痕",
      () => go(id, "肉身仍在洞府。另一双眼已在千里外睁开。"),
      "",
      5,
    );
  }
  if (has("earlyLand") && !has("northDone")) {
    next(
      "toNorth",
      "赴北台应帖",
      "north",
      "剑气压住三宗的朱印。贺崇那一笔，深得几乎割破纸背。",
    );
  } else if (late && count >= 2)
    next("resume", "带两处亲证回府", "keys", "两念在千里外彼此相望。");
  else if (!late && count >= 1)
    next(
      "join",
      "收念合一，回府修行",
      "middle",
      "山河渐远，掌心那道痕却越来越烫。",
    );
}

// Reclaim only an object still held by a rival. A voluntary sale or a
// companion's already tempered marrow cannot be collected a second time.
export function recoveries(p: Page) {
  const { v, has, b } = p;
  if (
    !["lands", "middle", "keys", "note", "late", "one", "gate"].includes(
      v.scene,
    )
  )
    return;
  for (const [k, proof, skill, treasure, record, allowed, label] of claims(
    v,
    has,
    p.s,
  )) {
    if (!allowed || !has(proof) || has(treasure) || has(record)) continue;
    const clue = k === "trialBank" && has(skill) ? fordTrace(has) : traces[k];
    if (!has(skill)) {
      if (k !== "furnace" || (!has("lostPlate") && !has("starPlate"))) {
        const place = {
          furnace: "回星墟侧盘",
          valley: "蜕皮泉",
          steles: "倒影峰",
          trialBank: "古渡侧尺",
          gate: "旧剑院",
        }[k];
        if (v.scene === "lands" || v.scene === "late" || v.scene === "note")
          p.add(
            "trace-" + k,
            "探听" + label + "下落",
            place + " · 查一查旧痕",
            () => {
              b.last = clue.hint;
              v.trip = { place: "paths", step: 0, side: 0 };
            },
          );
      }
      continue;
    }
    p.add("recover-" + k, clue.action, "潜入守阵 · 破印后再夺" + label, () => {
      v.raid = k;
      b.last = clue.hint;
    });
  }
}
export function claims(v: Page["v"], has: Page["has"], s: Page["s"]) {
  return [
    [
      "furnace",
      "stars",
      "twinPlate",
      "iron",
      "oldCrystal",
      !has("splitFire") && !has("flame"),
      "界源晶",
    ],
    [
      "valley",
      "spring",
      "lesson-shed",
      "vein",
      "oldSpring",
      !has("medicineFruit") &&
        !has("settledPage") &&
        !has("share") &&
        !has("leasedSpring") &&
        !has("scar"),
      "灵脉",
    ],
    [
      "steles",
      "well",
      "lesson-snow",
      "atlas",
      "oldAtlas",
      !has("suOriginal"),
      "太虚古图",
    ],
    [
      "trialBank",
      "scarLight",
      has("fordRule") ? "fordRule" : "lesson-ruler",
      "thunder",
      "oldBolt",
      !has("qinThunder"),
      "雷髓",
    ],
    [
      "gate",
      "open",
      "lesson-lamp",
      "sharp",
      "oldAnchor",
      !past(s, "gateGem") &&
        !has("gaveStone") &&
        !has("firstSu") &&
        !has("starGift") &&
        !has("sentChart") &&
        !has("bladePlan") &&
        v.power >= 1799 &&
        v.scene !== "note",
      "定界神石",
    ],
  ] as const;
}
