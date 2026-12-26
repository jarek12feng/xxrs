import type { Reunion } from './state';
import type { State } from "../world";
import { companionIntimacy } from "../companion-voice";
import { ended, married } from "../ties/record";

export function reunionGreeting(s: State, knownAttempt: boolean) {
  const intimacy = companionIntimacy(s);
  const knot = intimacy === "spouse" ? "夫君，还认得这个结么？"
    : intimacy === "beloved" ? "你瞧，我还带着这根绳呢。"
    : married(s) ? "道友，劳你看一眼这根尺绳。"
    : ended(s) ? "老朋友，还认得这个结么？" : "你还认得这个结？";
  return knownAttempt ? knot + "头一回结丹没成，我攥着它，手抖得解不开。" : knot;
}
export const reunionRuler = '来，替我拿一下尺。';

/** Reviewed direct speech, separate from narration, quotes and reward receipts. */
export function reunionDialogue(r: Reunion): readonly string[] {
  switch (r.stage) {
    case 'met': return ['尺上这道旧痕，离水面足有一掌。咱俩分个工吧，你想从哪儿下手？'];
    case 'planned': return [{
      ward: '你帮我稳一稳回流吧，我得腾出手来校水尺。咱们都留点力气，还得原路回去呢。',
      survey: '我撑着侧堤，你替我看看水下那两道影子。看不清就退回绳结这儿，别硬撑。',
      edge: '我把尺悬在你剑锋旁。等这阵潮落，桩下会露出一道缝，你看准了再动剑。',
    }[r.approach ?? 'ward']];
    case 'anchored': return ['等浪再低一尺。到时我看外桩，你沿绳走。'];
    case 'resolved': return ['这两处我都用神识试过了。给勘界堂一份图，还是只报险处，等咱们再探一回？'];
    case 'shared': return [r.sharing === 'public'
      ? '后来人照着走，也得知道潮路会变。校图的年月，我添在这里了。'
      : '可以。没验稳的地方，连我的神识都探不到底。'];
    default: return [];
  }
}
