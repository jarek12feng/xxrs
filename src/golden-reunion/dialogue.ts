import type { Reunion } from './state';

/** Reviewed direct speech, separate from narration, quotes and reward receipts. */
export function reunionDialogue(r: Reunion): readonly string[] {
  switch (r.stage) {
    case 'met': return [
      '信里说得轻巧，第一炉散掉时，我也怕再没有下一次。',
      '如今能分神照住整段回潮，总算可以测这条侧堤了。',
      '从前隔着潮水，只能望着那头的空白发愁。今日你也在，咱们试试？',
    ];
    case 'planned': return [{
      ward: '你稳住回流，我来校准水尺。各留一股灵力照看退路，莫逞强。',
      survey: '水下双影交给你，我撑住侧堤。看不清时，就退回绳结处。',
      edge: '我看着下游的船。等这阵潮落，桩下会露出一道缝，你看准了再动剑。',
    }[r.approach ?? 'ward']];
    case 'anchored': return ['浪落了，沿绳走。我看着外侧，你留神脚下。'];
    case 'resolved': return ['旧图上的空白，这次终于能落笔了。', '这些落点和底图，你想怎样留给后来人？'];
    case 'shared': return [r.sharing === 'public'
      ? '后来人照着走，也得知道潮路会变。校图的年月，我添在这里了。'
      : '可以。没验稳的地方，不能拿别人的药船去试。'];
    default: return [];
  }
}
