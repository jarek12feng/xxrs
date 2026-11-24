import type { State } from "../world";
import { characterArt } from "../presentation/art";
import type { SceneHotspot } from "../scene2d/NarrativeStage.vue";

export function ferryKin(s: State, atQuay: boolean): SceneHotspot {
  const q = s.foundationJourney;
  const reunited = q.sister === "reunited";
  const speaker = reunited ? "郁晚舟" : "郁青";
  const speech = reunited
    ? q.consent ? "我的那张可以给渡上人看。病人的原页，你替我收着。" : "阿青，替我压一压药布。你们要问渡上的事？等我把这只手包好。"
    : q.sister === "promised"
      ? q.evidence.includes("paper") ? "今年才送的信，落的却是三年前的日子。我再去问问，这封信都经过谁的手。" : "我去问送信人。你若经过侧院，帮我听一耳朵，就问当年那队人的下落。"
      : q.evidence.includes("paper") ? "这张纸是今年的。那她到底是几时……我想再问个明白。"
        : "你闻闻，揭开还有药味。这封讣帖说是三年前写的，我怎么也想不通。";
  return {
    id: "ferry-kin", label: reunited ? "侧院 · 郁晚舟" : "渡边 · 郁青",
    kind: "person", speaker, speech,
    actor: atQuay ? reunited ? "/art/foundation-journey/healer-sister.webp" : characterArt("yuqing") : undefined,
    x: 29, y: 53, foot: { x: 29, y: 86 },
  };
}
