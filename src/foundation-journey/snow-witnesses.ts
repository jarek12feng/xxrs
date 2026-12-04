import type { State } from "../world";

export const snowWitnessArt = {
  季衡: "/art/initiation/jiheng-standing.webp",
  温蘅: "/art/characters/wenheng.webp",
};

export function snowWitnesses(s: State) {
  const step = s.foundationJourney.sides.snow.step;
  if (s.foundationJourney.location !== "snow" || s.foundationJourney.duel || s.secretPact.site !== "away" || step === 3) return [];
  return [
    { id: "snow-jiheng", label: "季衡", speaker: "季衡", kind: "person" as const,
      x: 34, y: 44, foot: { x: 34, y: 86 }, actor: snowWitnessArt.季衡,
      speech: step === 0 ? "碑上这四个字，是我回来后让人刻的。那天守主门的人都回来了。我以为西门也是。"
        : step === 1 ? "来，绳给我。下头看不清就停，你喊一声，我在上边听着。"
        : "方才那一下，我在上头也觉着了。西门能接人。你写见证的时候，把我没来过这一句也写上。" },
    { id: "snow-wenheng", label: "温蘅", speaker: "温蘅", kind: "person" as const,
      x: 67, y: 62, foot: { x: 67, y: 89 }, actor: snowWitnessArt.温蘅,
      speech: step === 0 ? "那年我用这本子记伤。你看，这几行名字抄到归队册上，就剩了一个圈。原页我一直带着。"
        : step === 1 ? "纸给我吧，别带下去。你袖口要是湿透了，就上来换。手冻僵了，绳就在眼前也抓不住。"
        : "我的名字照写。这一行是她家的门牌。她还得在那儿过日子呢。" },
  ];
}
