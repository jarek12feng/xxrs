import type { State } from "../world";
export const plants = ["sedge", "star", "root", "frost"] as const;
export type Plant = (typeof plants)[number];
export type School = "blade" | "spring" | "breath";
export const bench = {
  blade: "pool",
  spring: "garden",
  breath: "stars",
} as const;
const memories = [
  "trio",
  "farewellTutor",
  "farewellHall",
  "vowGuard",
  "vowSeek",
  "visitTutor",
  "returnForm",
  "keepForm",
  "returnHall",
  "openPeak",
  "keepPath",
  "family",
  "lore",
  "lampGift",
  "craftGift",
  "dewGift",
  "sedgeSign",
  "starSign",
  "rootSign",
  "frostSign",
] as const;
const acts = [
  ...memories,
  "taught",
  "test",
  "err",
  "repaired",
  "lesson",
  "gift",
  "writ",
  "array",
  "borrow",
  "schoolSeed",
  "legacy",
  "warded",
  "rain",
  "bladePool",
  "starDial",
  "clan",
  "wenRoot",
  "offering",
  "spirit",
  "frostWard",
  "sheath",
  "archive",
  "recall",
  "advice",
  "care",
  "trust",
  "cutting",
] as const;
export type Act = (typeof acts)[number];
export type Bed = {
  kind: Plant;
  age: number;
  tended?: "warm" | "dew" | "stars";
  keeper?: true;
  omen?: "open" | "failed" | "saved";
};
export type House = {
  shop?: School;
  bed?: Bed;
  acts: Act[];
  picked: Plant[];
  kept?: Plant;
};
export const homestead = (s: State) => s.qiJourney.volume?.house;
export const household = (s: State): House =>
  (s.qiJourney.volume!.house ??= { acts: [], picked: [] });
export const hasAct = (s: State, k: Act) => !!homestead(s)?.acts.includes(k);
export function done(s: State, k: Act) {
  if (!hasAct(s, k)) household(s).acts.push(k);
}
export function oldSchool(s: State): School | undefined {
  const a = homestead(s)?.shop;
  if (a) return a;
  if (!s.estate?.deeds.includes("seeded")) return;
  return (Object.keys(bench) as School[]).find(
    (k) => bench[k] === s.abode?.built[0],
  );
}
export const years: Record<Plant, number> = {
  sedge: 8,
  star: 12,
  root: 15,
  frost: 10,
};
export function hasSeed(s: State, k: Plant) {
  const v = s.high!,
    h = (m: string) => !!v?.marks?.includes(m);
  switch (k) {
    case "sedge":
      return (
        (hasAct(s, "schoolSeed") && s.journey.branch === "jian") ||
        s.second?.route === "snow" ||
        h("lesson-snow")
      );
    case "star":
      return h("scaleTaken") || h("scaleShared") || h("sky-starSea");
    case "root":
      return (
        (hasAct(s, "schoolSeed") && s.journey.branch === "dan") ||
        hasAct(s, "gift") ||
        s.second?.route === "estate" ||
        h("plantGift") ||
        h("spring")
      );
    case "frost":
      return h("frostPage") || h("frostTrade") || h("frostWitness");
  }
}
export function receiving(s: State) {
  return (
    (hasAct(s, "visitTutor") && !hasAct(s, "farewellTutor")) ||
    (hasAct(s, "returnHall") && !hasAct(s, "farewellHall"))
  );
}
export function validHouse(s: State, version: number) {
  const v = s.qiJourney.volume!;
  if (!Object.hasOwn(v, "house")) return true;
  const h = v.house;
  if (
    version < 189 ||
    !s.second ||
    !h ||
    typeof h !== "object" ||
    Array.isArray(h) ||
    Object.keys(h).some(
      (k) => !["shop", "acts", "picked", "bed", "kept"].includes(k),
    )
  )
    return false;
  if (
    !Array.isArray(h.acts) ||
    h.acts.some((a) => !acts.includes(a)) ||
    new Set(h.acts).size !== h.acts.length
  )
    return false;
  if (
    !Array.isArray(h.picked) ||
    h.picked.some((k) => !plants.includes(k)) ||
    new Set(h.picked).size !== h.picked.length
  )
    return false;
  if (
    "shop" in h &&
    (!h.shop ||
      typeof h.shop !== "string" ||
      !Object.hasOwn(bench, h.shop) ||
      !s.estate?.deeds?.includes("stocked"))
  )
    return false;
  if (
    ("bed" in h || h.picked.length) &&
    (!s.high || !s.abode?.built?.includes("garden"))
  )
    return false;
  if (h.picked.some((k) => !hasSeed(s, k))) return false;
  if ("kept" in h && (!h.kept || !h.picked.includes(h.kept))) return false;
  if ("bed" in h) {
    const b = h.bed;
    if (
      !b ||
      typeof b !== "object" ||
      !plants.includes(b.kind) ||
      !hasSeed(s, b.kind) ||
      !Number.isSafeInteger(b.age) ||
      b.age < 0 ||
      b.age > years[b.kind] * 12 ||
      Object.keys(b).some(
        (k) => !["kind", "age", "tended", "keeper", "omen"].includes(k),
      )
    )
      return false;
    if (
      ("keeper" in b && (b.keeper !== true || !s.high?.lives?.student)) ||
      ("tended" in b &&
        (!b.tended || !["stars", "warm", "dew"].includes(b.tended)))
    )
      return false;
    if (
      "omen" in b &&
      (version < 190 ||
        !b.omen ||
        !["open", "failed", "saved"].includes(b.omen) ||
        (b.omen !== "failed" && b.age !== years[b.kind] * 12))
    )
      return false;
    if (h.picked.includes(b.kind) && (!h.acts.includes("cutting") || h.kept))
      return false;
  }
  const a = (k: Act) => h.acts.includes(k);
  if (memories.some(a)) {
    if (version < 190) return false;
    if (
      (a("farewellTutor") && !a("returnForm") && !a("keepForm")) ||
      (a("farewellHall") && !a("openPeak") && !a("keepPath"))
    )
      return false;
    if (
      receiving(s) &&
      (s.high?.trip || s.high?.duel || s.high?.raid || s.high?.council?.visit)
    )
      return false;
    if (
      (a("dewGift") && !s.abode?.built?.includes("garden")) ||
      (a("craftGift") && !s.abode?.built?.includes("forge"))
    )
      return false;
    if (h.bed?.omen && a((h.bed.kind + "Sign") as Act)) return false;
    const sect = s.journey.branch !== "none",
      v = s.high;
    if (
      (a("vowGuard") && a("vowSeek")) ||
      ((a("vowGuard") || a("vowSeek")) && (!a("test") || !sect))
    )
      return false;
    if (
      (a("returnForm") && a("keepForm")) ||
      ((a("returnForm") || a("keepForm")) && !a("visitTutor"))
    )
      return false;
    if (
      a("visitTutor") &&
      (!sect || !v || (!a("farewellTutor") && v.scene !== "ash"))
    )
      return false;
    if (
      (a("openPeak") && a("keepPath")) ||
      ((a("openPeak") || a("keepPath")) && !a("returnHall"))
    )
      return false;
    if (
      a("returnHall") &&
      (!v || s.realm < 3 || (!a("farewellHall") && v.scene !== "tea"))
    )
      return false;
    if (
      ((a("family") || a("lore")) &&
        (!s.abode?.built?.length ||
          (!v?.lives?.student && (!v || v.bond === "none")))) ||
      (a("family") && a("lore"))
    )
      return false;
    if (
      a("trio") &&
      (!v?.lives?.student || v.bond === "none" || (!a("family") && !a("lore")))
    )
      return false;
    const gifts = [a("lampGift"), a("craftGift"), a("dewGift")].filter(
      Boolean,
    ).length;
    if (gifts > 1 || (gifts && (!s.abode || s.abode.entrusted === "none")))
      return false;
    for (const k of plants)
      if (a((k + "Sign") as Act) && !h.picked.includes(k)) return false;
  }
  if (
    (a("legacy") && s.realm < 3) ||
    (a("err") && a("test") && !a("repaired")) ||
    (a("repaired") && !a("test")) ||
    (a("borrow") && !s.abode?.built?.includes("forge")) ||
    (a("clan") && !s.abode?.built?.length) ||
    (a("recall") && !a("writ")) ||
    (a("schoolSeed") && !a("clan")) ||
    (a("cutting") && (!h.picked.length || h.kept))
  )
    return false;
  if (
    (a("test") ||
      a("err") ||
      a("taught") ||
      a("clan") ||
      a("writ") ||
      a("array") ||
      a("borrow") ||
      a("warded")) &&
    s.journey.branch === "none"
  )
    return false;
  if (
    (a("gift") && s.journey.branch !== "dan") ||
    (a("taught") && !s.journey.rank) ||
    (a("wenRoot") && !s.high?.marks?.includes("wen")) ||
    (a("offering") && !a("wenRoot"))
  )
    return false;
  if (
    (a("trust") && !s.high?.lives?.student) ||
    ((a("archive") || a("legacy") || a("care")) && !s.high)
  )
    return false;
  if (
    (a("repaired") && !a("err")) ||
    (a("lesson") && !a("test")) ||
    (a("wenRoot") && !h.picked.includes("root")) ||
    (a("sheath") && !h.picked.includes("sedge")) ||
    (a("frostWard") && !h.picked.includes("frost")) ||
    (a("spirit") && !h.picked.includes("star"))
  )
    return false;
  if (
    ["bladePool", "starDial", "rain"].some(
      (k, i) =>
        a(k as Act) &&
        !s.abode?.built?.includes((["pool", "stars", "garden"] as const)[i]!),
    )
  )
    return false;
  return !!(h.shop || h.acts.length || h.bed || h.picked.length);
}
