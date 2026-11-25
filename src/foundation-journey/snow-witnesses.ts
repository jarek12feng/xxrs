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
        : step === 1 ? "主门令上是我的印。西门那张，我今天才见着。你拿住绳，我在这里给你放。"
        : "绳头传回来的那一下，我在这儿也摸着了。西门能接人。当年我要是肯走这几步……把这句也记上。" },
    { id: "snow-wenheng", label: "温蘅", speaker: "温蘅", kind: "person" as const,
      x: 67, y: 62, foot: { x: 67, y: 89 }, actor: snowWitnessArt.温蘅,
      speech: step === 0 ? "那年我用这本子记伤。你看，这几行名字抄到归队册上，就剩了一个圈。原页我一直带着。"
        : step === 1 ? "名册上的人少了，是我报少的。药队那时快被撤了。你下西门小心，贴墙那端的绳我系过。"
        : "我的名字照写。这一行是送诊页那人的住处。她肯把纸交给我，你们抄之前，先看看这一行。" },
  ];
}
