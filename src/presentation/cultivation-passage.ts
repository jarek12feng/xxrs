import type { State } from "../core";

export type PassageEffect = "mist" | "scroll" | "doors" | "moon" | "light" | "aura";
const scenery = {
  water: ["moon", "mist", "light"],
  hall: ["doors", "scroll", "light"],
  mountain: ["mist", "light", "scroll"],
  night: ["light", "moon", "mist"],
} satisfies Record<string, PassageEffect[]>;

export interface Passage {
  place: keyof typeof scenery;
  realm: number;
  entering: boolean;
}

// Prefer the visible shot over the chapter, which can span a whole region.
export function passagePlace(s: State, chapter: string, image = ""): Passage["place"] {
  if (/ferry|harbor|quay|shore|tide|moon-pool|ship|river/.test(image)) return "water";
  if (/night|moon-terrace|lamp-room|quiet-room/.test(image)) return "night";
  if (/hall|market|apothecary|court|inn-|pavilion/.test(image)) return "hall";
  switch (chapter) {
    case "foundation":
      if (s.foundationJourney.location === "ferry") return "water";
      return ["home", "inn"].includes(s.foundationJourney.location) ? "hall" : "mountain";
    case "road":
      if (s.adventure.road.stage === "camp") return "night";
      return ["home", "market"].includes(s.adventure.road.stage) ? "hall" : "mountain";
    case "sea":
      if (s.outerSea.location === "guild") return "hall";
      return s.outerSea.location === "home" ? "night" : "water";
    case "nascentJourney":
      return ["ferry", "trialBank"].includes(s.nascentJourney.location) ? "water" : "mountain";
    case "conclave": return s.conclave.location === "vault" ? "water" : "hall";
    case "nascent": case "lizhao": return "water";
    case "admission": case "contest": case "rewards": case "practice": return "hall";
    default: return "mountain";
  }
}

export function passageChoices({ place, realm }: Passage, last?: PassageEffect, sameDirection?: PassageEffect) {
  const choices: PassageEffect[] = [...scenery[place]];
  if (realm >= 2) choices.push("aura");
  return choices.filter(effect => effect !== last && effect !== sameDirection);
}
