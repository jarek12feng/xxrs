import { inOreMine } from "../combat/guardians";
import type { State } from "../world";

const backgrounds: Record<string, string> = {
  ...Object.fromEntries(
    "sky-breach cloud-forge ridge-bank ridge-ford half-gate pear-orchard anchor-water spirit-landing springless-valley star-steles trial-quay"
      .split(" ")
      .map((x) => [x, "nascent-journey"]),
  ),
  ...Object.fromEntries(
    "ink-pool blank-stele sunken-palace shuttle infant-mirror sky-fault last-threshold thunder-cleft sea-doors tide-eye hanging-sea under-current night-eye"
      .split(" ")
      .map((x) => [x, "secret-realms"]),
  ),
  "tingsong-gate": "initiation",
  courtyard: "shadow-trail",
  "tingsong-empty-v1": "sect-contest",
  "tribulation-platform-v1": "nascent-tribulation",
  "tribulation-cleared-v1": "nascent-tribulation",
  evergreen: "gate-cinema",
  ferry: "outer-sea",
  inner: "outer-sea",
  ruins: "outer-sea",
  vault: "conclave",
  "lotus-pool": "lizhao",
  hall: "sect-return",
  "qingzhang-pass-v1": "scene2d",
  "covenant-courtyard": "important-scenes",
  chamber: "realm-cinema",
  cliff: "tide-cliff",
  "lamp-room": "companionship",
  "medicine-valley-spring": "qi-progression",
  "forge-terrace": "nascent-journey",
  "market-hall": "auction",
  "golden-hall": "auction",
  "court-empty-v1": "conclave",
  field: "north-duel",
  "river-panorama": "wayfaring",
  "tingsong-peaks": "initiation",
  "heaven-river": "secret-realms",
  terrace: "moon-pool",
  "zhaoxuan-chamber": "secret-pact",
  "zhaoxuan-outer-gate-v1": "secret-pact",
};

// Follow the actual room, including detours that share a main-story stage.
// Do not change the underlying encounter, music, calendar or travel target.
export function landscape(s: State, key: string) {
  if (key === "/scenes/apothecary.jpg" && s.high && !s.high.trip) return "/art/scene2d/apothecary-floor-v1.png";
  if (key.startsWith("/art/") || key.startsWith("/scenes/")) return key;
  if (key === "tingsong-ferry") return "/art/scene2d/ferry.png";
  const h = s.high;
  const v = s.second!;
  if (!h) {
    if (v.duel?.source === "seekShard") return "/art/secret-realms/marrow.webp";
    if (inOreMine(v.duel?.source)) return "/art/secret-realms/sound-cave.webp";
    if (v.scene === "river" && key === "heaven-river") return "/art/foundation-journey/wuming-riverbank.webp";
    if (v.scene === "crown" && key === "tingsong-peaks") return "/art/golden-core/cloud-survey-ledge-v1.webp";
    if (key === "snow-gates" && (v.duel?.foe === "snow" || v.scene === "ore"))
      return "/art/secret-realms/marrow.webp";
    if (v.duel?.foe === "estate") return "/art/foundation-growth/estate-marsh.webp";
    if (key === "herb-estate" && (v.scene === "ore" || v.scene === "medicine"))
      return "/art/world-evolution/estate-gallery-v1.webp";
    if (v.scene === "garden" && key === "estate-root-channel-v1" && !v.duel) {
      const season = Math.floor((s.month % 12) / 3);
      return season === 2 ? "/art/world-evolution/estate-ginkgo-v1.webp"
        : season === 1 ? "/art/world-evolution/estate-hall-v1.webp"
        : "/art/world-evolution/estate-gallery-v1.webp";
    }
    if (v.scene === "inn" && key === "roadside-pavilion")
      return "/art/world-story/foundation/broken-stele-inn.webp";
    if (v.scene === "stable" && key === "chamber")
      return "/art/foundation-growth/meridian-retreat.webp";
    if (v.scene === "well" && v.duel?.foe === "well")
      return "/art/secret-realms/echo-well.webp";
  } else if (!h.trip && !h.raid && !h.council?.visit && (!h.duel || h.scene === "bell" || h.scene === "he")) {
    if (h.scene === "bell" && key === "sea-doors")
      return "/art/bell-grotto/landing.webp";
    if (h.scene === "he" && key === "vault")
      return "/art/secret-realms/bell-ruin.webp";
    if (h.scene === "verdict" && key === "hall")
      return "/art/secret-realms/ink-vault.webp";
    if (h.scene === "mend" && key === "forge-terrace")
      return "/art/secret-realms/old-armory.webp";
    if (h.scene === "forgeRace" && key === "cliff")
      return "/art/nascent-crossing/tidal-channel-v1.webp";
    if (h.scene === "oldBlade" && key === "court-empty-v1")
      return "/art/important-scenes/dao-demonstration.webp";
    if (h.scene === "oldHall" && key === "hall" && h.homeward?.path?.length)
      return "/art/important-scenes/dao-demonstration.webp";
    if (h.scene === "oldFerry" && key === "ferry")
      return "/art/world-evolution/quay-renewed-v1.webp";
  }
  return "/art/" + (backgrounds[key] ?? "foundation-journey") + "/" + key + ".webp";
}

// A glimpse through the gate before committing to one of the three roads.
export function glimpse(route: string) {
  switch (route) {
    case "estate": return "/art/foundation-growth/darkscale-salamander.webp";
    case "snow": return "/art/foundation-growth/frost-antler-deer.webp";
    case "frontier": return "/art/foundation-journey/frontier-valley.webp";
  }
}
