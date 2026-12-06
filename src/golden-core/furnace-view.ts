import type { GoldenCore } from "./state";

const furnace = {
  empty: {
    label: "合药炉 · 炉边药签",
    image: "/art/items/medicine-tag.webp",
    hint: "合药炉旁只留着一张药签，上面记着凝露芝心的来处。",
    heading: "炉边药签 · 凝露芝心",
    observation: "药纱是空的。先取一份凝露芝心，可赴凝露药圃，也可由师门内比两胜获授。",
  },
  medicine: {
    label: "合药炉 · 芝心已备",
    image: "/art/qi-progression/dew-herb.webp",
    hint: "凝露芝心已备在炉边的药盘里，炉盖还扣着。",
    heading: "炉边药盘 · 凝露芝心",
    observation: "药纱上搁着凝露芝心，你可以亲自守炉，也可以请丹师合药。",
  },
  pill: {
    label: "合药炉 · 炉旁的凝丹药瓶",
    image: "/art/items/foundation-pill.webp",
    hint: "炉旁的凝丹药瓶已经封好，可以带去静室了。",
    heading: "封好的凝丹药瓶",
    observation: "瓶里封着成丹，开关行功前，药蜡要留完整。",
  },
};

export function condensationFurnace(core: Pick<GoldenCore, "pills" | "medicine">) {
  return core.pills ? furnace.pill : core.medicine ? furnace.medicine : furnace.empty;
}
