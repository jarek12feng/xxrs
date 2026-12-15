import type { Reunion } from './state';

export const reunionGreeting = '你还认得这个结？第一炉散时，我攥着这根绳，手抖得解不开。';
export const reunionRuler = '来，替我拿一下尺。';

/** Reviewed direct speech, separate from narration, quotes and reward receipts. */
export function reunionDialogue(r: Reunion): readonly string[] {
  switch (r.stage) {
    case 'met': return [reunionRuler];
    case 'planned': return [{
      ward: '你稳住回流，我来校准水尺。各留一股灵力照看退路，莫逞强。',
      survey: '水下双影交给你，我撑住侧堤。看不清时，就退回绳结处。',
      edge: '我看着下游的船。等这阵潮落，桩下会露出一道缝，你看准了再动剑。',
    }[r.approach ?? 'ward']];
    case 'anchored': return ['等浪再低一尺。到时我看外桩，你沿绳走。'];
    case 'resolved': return ['这两处能泊船，我都圈好了。把图给船工看，还是先告诉他们哪儿走不得，等咱们复测过再交图？'];
    case 'shared': return [r.sharing === 'public'
      ? '后来人照着走，也得知道潮路会变。校图的年月，我添在这里了。'
      : '可以。没验稳的地方，不能拿别人的药船去试。'];
    default: return [];
  }
}
