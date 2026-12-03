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
        : "绳头回了劲，西门能接人。把灯递我，我再看一眼槽口。那夜我没到这里，这一句也照实记。" },
    { id: "snow-wenheng", label: "温蘅", speaker: "温蘅", kind: "person" as const,
      x: 67, y: 62, foot: { x: 67, y: 89 }, actor: snowWitnessArt.温蘅,
      speech: step === 0 ? "那年我用这本子记伤。你看，这几行名字抄到归队册上，就剩了一个圈。原页我一直带着。"
        : step === 1 ? "原页给我压在册下，回来的时候再对。下西门贴墙走，我试过那头的绳。袖口湿透了就回来换，别让手冻僵。"
        : "我的名字照写。抄到这一行停一下，是送诊页那人的住处。若只让人查这笔账，遮住门牌也能查。" },
  ];
}
