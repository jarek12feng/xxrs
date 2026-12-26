import { yuArchive } from "../timeline/cultivators";
import type { State } from "../world";
import { yuCartMemory } from "../expedition/cart-history";
import { characterArt } from "../presentation/art";
import { hasFact } from "../proof-chronicle/rules";
import type { SceneHotspot } from "../scene2d/NarrativeStage.vue";

function healerReply(s: State) {
  const q = s.foundationJourney;
  if (!q.consent)
    return "多谢你陪阿青来。你瞧我，光顾着问他收没收到信，竟忘了问他这些年过得好不好。";
  if (q.ferryOutcome === "open") {
    const receipt = "渡牌上贴的是副页。两堂各收一份，姓名和住处都遮严了。病人的原页还在封里。";
    if (hasFact(s, "ferryBreak")) return receipt + "原簿泡坏的地方，两堂也另记了一笔。";
    if (hasFact(s, "ferryEscort")) return "先上船的那几位，药队已经在对岸接下了。" + receipt;
    return receipt;
  }
  if (q.ferryOutcome === "escort")
    return "先上船的那几位，药队已经在对岸接下了。渡上的账还在桌上，我先把病人的原页收好。";
  if (q.ferryOutcome === "break")
    return q.evidence.includes("control")
      ? "入库的凭据和副联已经对过。原簿泡坏了哪一页，我请阿青单记一笔。"
      : "阿青把船板上的副联晾干了。洇开的地方先空着，拿入库的凭据来对。";
  return "该遮的字都遮过了。两堂要核，带副页去。病人的原页还在封里。";
}

export function ferryKin(s: State, atQuay: boolean): SceneHotspot {
  const q = s.foundationJourney;
  const reunited = q.sister === "reunited";
  const x = q.ferry === 1 && !reunited ? 18 : 33;
  if(yuArchive(s))return {
    id:"ferry-kin",label:reunited?"侧院 · 郁家旧信":"郁家旧信",kind:"person",speaker:"守案药师",
    speech: q.consent
      ? q.ferryOutcome === "open"
        ? "两堂收下的都是副页。您看，连住处也遮严了。原页还封在这儿。"
        : "封签上的字我认得。郁药师准用她的名字，病家的姓名和住处得遮严了。"
      : reunited
        ? "初三报丧，初七还在行医。您看，同一年的药案，郁药师的印还在呢。"
        : q.evidence.includes("paper")
          ? "存根的纸纹对上了？再看看侧院的药案，上头有郁药师亲手写的日子。"
          : "您找郁家的信？尺袋里一封，侧院还有一封。您对对日子。",
    actor:atQuay?"/art/scene-people/lizhao-apothecary-v1.webp":undefined,x,y:53,foot:{x,y:86}
  };
  const speaker = reunited ? "郁晚舟" : "郁青";
  const memory = yuCartMemory(s);
  const speech = reunited
    ? healerReply(s)
    : q.sister === "promised"
      ? q.evidence.includes("paper") ? "今年才送的信，落的却是三年前的日子。我再去问问，这封信都经过谁的手。" : "我去找送信的。你要是路过侧院，能不能替我问问，当年那队人里有没有个叫郁晚舟的？"
      : q.evidence.includes("paper") ? "这张纸是今年的。那她到底是几时……我想再问个明白。"
        : "你闻闻，纸上还有药味呢。我姐的讣帖要真写了三年，哪还有这么重的味儿？";
  return {
    id: "ferry-kin", label: reunited ? "侧院 · 郁晚舟" : "渡边 · 郁青",
    kind: "person", speaker, speech,
    ...(memory && q.sister === "none" ? { speechTurns: [memory.ferry, speech] } : {}),
    actor: atQuay ? reunited ? "/art/foundation-journey/healer-sister.webp" : characterArt("yuqing") : undefined,
    x, y: 53, foot: { x, y: 86 },
  };
}
