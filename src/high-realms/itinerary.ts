import { canGraft, orchardMarks, validOrchard } from "./orchard";
import { validRoutes } from "./expeditions";
import { lives } from "../timeline/cultivators";
import { halls, hallDone, isHall, lineageMarks } from "./lineage";
import { allKeys, validDraft } from "./puzzles";
import type { State } from "../world";
import {
  discoveries,
  reflection,
  type OldSite,
} from "../nascent-journey/old-sites";
import {
  type SkySite,
  skySites,
  secretAt,
  isSkySite,
} from "../nascent-journey/sky-road";

export const old = { ...discoveries, chime: reflection };
export type Lesson = OldSite | "chime";
export const lessons = Object.keys(old) as Lesson[];
export const highStops = [
  "ford",
  "imprint",
  "assembly",
  "forgeRace",
  "seals",
  "promise",
  "test",
  "heart",
  "lands",
  "middle",
  "keys",
  "note",
  "late",
  "one",
  "gate",
];
export const fieldMarks = [
  ...lineageMarks,
  ...orchardMarks,
  ...allKeys.map((k) => "unsealed-" + k),
  ...lessons.map((k) => "lesson-" + k),
  ...skySites.map((k) => "sky-" + k),
  ..."lotusLost sample poisoned handPrint sealedName twinTruth firstDomain twoDomains etched cooled cracked repaired shadowTaken shadowLost shadowShared relicJade relicSky lostPlate starPlate twinPlate inkLetter bloodLesson frostPage studentPin frostWitness frostTrade tradedShell brokenShell noSale taughtLamp cutLamp stoveHome stoveNorth stoveApart firstSu newPill missedGate rushSky slowSky choseStar starMiss starTrue splitFire rivalFlame medicineFruit frostDebt qinStayed qinLed qinShared plantGift".split(
    " ",
  ),
];
export interface Trip {
  place: string;
  step: number;
  side: 0 | 1;
  detour?: true;
}
export function places(s: State) {
  const v = s.high!,
    h = (k: string) => v.marks.includes(k);
  if (!highStops.includes(v.scene)) return [];
  const soul = s.realm === 3,
    list: string[] = [];
  if (
    !s.treasures.ascendant &&
    (soul || v.power >= 300 || s.treasures.artifacts.length)
  )
    list.push("inkstone");
  if (!soul) {
    if (v.scene === "ford" && !h("lesson-ruler")) list.push("ruler");
    if (
      v.power >= 600 &&
      s.month < lives.frost.end &&
      !hallDone("twinRiver", h)
    )
      list.push("twinRiver");
    if (v.power >= 300 && !h("etched") && !h("cooled") && !h("cracked"))
      list.push("forgeEcho");
    if (v.power >= 300 && !h("frostPage")) list.push("palace");
    if (
      (v.power >= 600 || h("frostPage")) &&
      !h("innerJade") &&
      (s.spirit.jade === "none" || h("heldJade"))
    )
      list.push("undercurrent");
    if (!h("inkLetter")) list.push("letter");
  } else {
    if (h("heldJade")) list.push("undercurrent");
    if (v.power >= 600 && !hallDone("heavenScale", h)) list.push("heavenScale");
    if (
      v.power >= 600 &&
      s.treasures.ascendant?.active === "jade" &&
      !s.treasures.ascendant.won.includes("sky")
    )
      list.push("shuttle");
    if (
      v.power >= 600 &&
      !h("shadowTaken") &&
      !h("shadowLost") &&
      !h("shadowShared")
    )
      list.push("stranger");
    if (!h("starPlate") && !h("lostPlate")) list.push("starRuins");
    for (const k of skySites)
      if (secretAt(k).band <= v.power && !h("sky-" + k)) list.push(k);
    if (canGraft(s)) list.push("pear");
    for (const k of lessons)
      if (!h("lesson-" + k) && (k !== "chime" || v.power >= 2399)) list.push(k);
  }
  if (s.version>=200 && s.second && !s.second.flags.litShrine && !list.includes("letter")) list.push("letter");
  return list;
}
export function validTrip(s: State, version: number) {
  if (!validRoutes(s, version) || !validOrchard(s, version)) return false;
  const v = s.high!,
    h = (k: string) => v.marks.includes(k),
    t = v.trip;
  const sealed = v.marks.some((k) => k.startsWith("unsealed-"));
  if (
    Object.hasOwn(v, "puzzleOffset") &&
    (version < 172 ||
      !Number.isInteger(v.puzzleOffset) ||
      v.puzzleOffset! < 0 ||
      v.puzzleOffset! > 99)
  )
    return false;
  if ((v.drafts || sealed) && v.puzzleOffset === undefined) return false;
  if (
    Object.hasOwn(v, "drafts") &&
    (version < 172 ||
      !Array.isArray(v.drafts) ||
      !v.drafts.length ||
      v.drafts.length > allKeys.length ||
      v.drafts.some(
        (d) =>
          !validDraft(d, v.puzzleOffset!, version) || h("unsealed-" + d.key),
      ) ||
      new Set(v.drafts.map((d) => d.key)).size !== v.drafts.length)
  )
    return false;
  for (const place of ["twinRiver", "heavenScale"] as const) {
    if (
      v.routes?.[place]?.path === "ally" &&
      h(place === "twinRiver" ? "riverTaken" : "scaleTaken")
    )
      return false;
    const seq = halls[place];
    const done = lineageMarks.filter(
      (m) => m.startsWith(place === "twinRiver" ? "river" : "scale") && h(m),
    );
    if (done.length > 1 || (done.length && !h("unsealed-" + seq.at(-1))))
      return false;
    for (const [i, key] of seq.entries()) {
      if (h("unsealed-" + key) || v.drafts?.some((d) => d.key === key)) {
        if (
          version < 173 ||
          (place === "heavenScale" && s.realm !== 3) ||
          (v.power < 600 && (s.realm === 2 || place === "heavenScale")) ||
          (i > 0 && !h("unsealed-" + seq[i - 1]))
        )
          return false;
      }
    }
  }
  if (t && isHall(t.place) && (version < 173 || t.step !== 0)) return false;
  if (version < 172)
    return (
      !Object.hasOwn(v, "trip") && !v.marks.some((k) => fieldMarks.includes(k))
    );
  if (
    [
      ["etched", "cooled", "cracked"],
      ["shadowTaken", "shadowLost", "shadowShared"],
      ["stoveHome", "stoveNorth", "stoveApart"],
      ["slowSky", "rushSky"],
      ["starMiss", "starTrue"],
      ["starPlate", "lostPlate"],
      ["frostTrade", "frostWitness"],
      ["qinLed", "qinShared", "qinStayed"],
    ].some((group) => group.filter(h).length > 1)
  )
    return false;
  if (
    lessons.some((k) => h("lesson-" + k) !== h("unsealed-" + k)) ||
    skySites.some(
      (k) =>
        (h("sky-" + k) && !h("unsealed-" + k)) ||
        ((version < 175 || k === "hangingStone") &&
          h("unsealed-" + k) &&
          !h("sky-" + k)),
    ) ||
    (version < 175 &&
      (h("unsealed-undercurrent") ||
        v.drafts?.some((d) => d.key === "undercurrent") ||
        t?.place === "undercurrent")) ||
    ((h("unsealed-undercurrent") ||
      v.drafts?.some((d) => d.key === "undercurrent")) &&
      s.realm === 2 &&
      v.power < 600 &&
      !h("frostPage")) ||
    ((h("innerJade") || h("heldJade")) &&
      (!h("unsealed-undercurrent") ||
        s.spirit.jade !== (h("heldJade") ? "found" : "refined"))) ||
    (h("relicJade") && !h("unsealed-inkstone")) ||
    (h("relicSky") && !h("unsealed-shuttle")) ||
    ((h("etched") || h("cracked")) && !h("unsealed-forgeEcho")) ||
    ((h("shadowShared") || h("shadowTaken") || h("shadowLost")) &&
      !h("unsealed-stranger")) ||
    ((h("starPlate") || h("lostPlate")) && !h("unsealed-starRuins")) ||
    (h("frostPage") && !h("unsealed-palace")) ||
    (h("twinTruth") && !h("handPrint")) ||
    (h("starMiss") && !h("protectDone")) ||
    (h("jointSky") && h("firstSu")) ||
    (h("qinLed") && !h("qinThunder") && !h("bladePlan"))
  )
    return false;
  if (
    (h("repaired") && !h("cracked")) ||
    (h("twinPlate") && !h("starPlate")) ||
    (h("brokenShell") && !h("tradedShell")) ||
    (h("tradedShell") &&
      (!h("wen") || s.fieldPractice?.golden?.choice === "seek")) ||
    h("relicJade") !== !!s.treasures.ascendant ||
    h("relicSky") !== !!s.treasures.ascendant?.won.includes("sky") ||
    (h("relicSky") && (s.realm !== 3 || v.power < 600)) ||
    (v.bond !== "qin" &&
      [
        "stoveHome",
        "stoveNorth",
        "stoveApart",
        "qinLed",
        "qinShared",
        "qinStayed",
      ].some(h)) ||
    (h("firstSu") && (!h("suLearn") || v.bond !== "su")) ||
    (h("starTrue") && !h("protectDone")) ||
    skySites.some(
      (k) => h("sky-" + k) && (s.realm !== 3 || secretAt(k).band > v.power),
    ) ||
    (s.realm !== 3 &&
      (lessons.some(
        (k) =>
          h("lesson-" + k) &&
          !(version >= 177 && k === "ruler" && v.power >= 599),
      ) ||
        ["starPlate", "shadowTaken", "shadowLost", "shadowShared"].some(h)))
  )
    return false;
  if (!Object.hasOwn(v, "trip")) return true;
  if (
    !t ||
    ![0, 1].includes(t.side) ||
    !Number.isInteger(t.step) ||
    t.step < 0 ||
    !places(s).length
  )
    return false;
  if (t.place === "paths") return !t.step && !v.duel;
  if (!places(s).includes(t.place)) return false;
  if (
    t.step > 0 &&
    ["shuttle", "starRuins", "inkstone", "palace", "undercurrent"].includes(
      t.place,
    ) &&
    !h("unsealed-" + t.place)
  )
    return false;
  if (t.step === 2 && t.place === "stranger" && !h("unsealed-stranger"))
    return false;
  if (isHall(t.place)) return !v.duel || h("unsealed-" + halls[t.place].at(-1));
  const max = isSkySite(t.place)
    ? secretAt(t.place).path.length
    : lessons.includes(t.place as Lesson)
      ? 3
      : (
          {
            undercurrent: 2,
            forgeEcho: 2,
            stranger: 2,
            starRuins: 1,
            palace: 1,
            letter: 0,
            inkstone: 1,
            shuttle: 1,
          } as Record<string, number>
        )[t.place]!;
  return t.step <= max;
}

export const uses: Record<Lesson | SkySite, string> = {
  lamp: "回剑托灯 · 守后反击护住背心",
  shed: "蜕影 · 辨后转守卸力",
  snow: "双影 · 更易看清虚招",
  pear: "循根 · 下次长关至多省一年。悬海、断层或天河见过异象可回园接枝",
  ruler: "校尺 · 破开界外假身",
  chime: "钟声 · 天关辨星",
  starSea: "倒星 · 定标前两合照破星影，归元尤利",
  hangingStone: "古篆 · 能识洞府来客",
  skyWall: "界骨 · 裂界卸震，前两合开锋，听松尤利",
  thunderWell: "雷脊 · 护婴守势卸雷，合界骨强攻每关第三合落雷",
  headwater: "源水 · 护婴续脉，前两合回气，长春尤利",
  lastStep: "青木香 · 真星定标",
};
