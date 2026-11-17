import type { State } from '../../world';

export type EventSpeech = { speaker: string; lines: readonly string[] };
/** Authored turns, never inferred from prose, profile slogans, or remembered records. */
export function eventSpeech(s: State): EventSpeech | null {
  const kind = s.pending?.kind;
  if (kind) {
    if ((kind === 'crossing' || kind === 'relic') && s.story.choice === 'missed') return null;
    const lines: readonly string[] = kind === 'meeting'
      ? [s.adventure.step === 'done' ? '上次一起救人的事，我记得。这封家书，想再托你一回。' : '我叫陆迟。这封家书，能托你带上么？', '青石遗府开府那日，我在渡口等你。咱们一起去找筑基的机缘。']
      : kind === 'letter' ? ['我爹进山采药，再没回来。我娘每年还在渡口留一盏灯。', '我想筑基，不是要她再等一百年。是想有本事进山，把父亲带回家。']
      : kind === 'visit' ? ['上回是你帮我。这次，换我。', '我跑了三处集市，凑来这些。你眼下缺什么，先拿去用。']
      : kind === 'departure' ? ['你来了。青石遗府就在前头，准备好了，咱们便动身。']
      : kind === 'crossing' ? ['旧伤偏在这时候发作……先别往里闯。', '你看看这石阵和毒瘴，咱们用哪种法子过去？']
      : kind === 'relic' ? s.realm >= 1
        ? ['只有这一枚。你已过了天关，我却还差这一步。', '我想要它，也知道是咱们一同取来的。你来定吧。']
        : s.pills > 0 ? ['若你愿意，我想先过天关，再护你一程。']
        : ['我想要。若先筑基，也许今年就能进雾岭找父亲。', '你先过，我再等；若让我先过，下一炉药我守着，你叩关时也一样。']
      : [];
    return lines.length ? { speaker: '陆迟', lines } : null;
  }
  const scene = s.social.scene?.kind;
  if (!scene || !s.social.gender) return null;
  const su = s.social.gender === 'male';
  const speaker = su ? '苏婉宁' : '尹照川';
  if (scene === 'meet') return { speaker, lines: su
    ? ['这段坡太陡，背药篓的人过不去。绕到溪边能走吗？']
    : ['第三道纹又断了……昨晚药队摸黑走到这里，险些落水。'] };
  if (scene === 'walk') return { speaker, lines: su
    ? ['别照旧图走，下面那级空了！', '我盯着这里。你看伤，或者替我标路。走不快就慢慢来。']
    : ['接错了，下面的人会往崖边去。', '帮我照看伤者，或把安全路标出来。我在这里稳住灯。'] };
  if (scene === 'night') return { speaker, lines: su
    ? ['我从前想，把山都画下来就好了。', '那天挂在崖上，才知道纸画得再大，手撑不住也是白搭。我得闭关一阵。', '你呢？下次出关，想先去哪座山？']
    : ['靠修修补补，只能走到这里。再远的古阵，我连气都送不进去。', '这阵子我想留点时间，把那本经书读一读。', '你若也闭关，出关后……来敲一下门。'] };
  if (scene === 'watch') return { speaker, lines: su
    ? ['本来想画你出招，结果只画成一团墨。你自己说，哪一招最得意？']
    : ['我在台下数你的换气，数到后来，倒把自己憋住了。', '等你歇过来，一起看看？'] };
  if (scene === 'background') return { speaker, lines: su
    ? ['我家开小刻印铺。小时候替人裁纸，先学会看图，后来才跟行脚的修士学吐纳、辨路。', '家里劝我画些好卖的图，安稳些。我也得卖图挣路费，可总不能一辈子只画别人走过的地方。', '能走到，不等于能全身回来。下次出山前，我还得把护身的本事练好。']
    : ['我家在渡口撑船，小时候听水声、认灯号。后来去修阵作坊做学徒，白天干活，晚上跟着学些行气的法子。', '我也想去看远方的古阵。只是这里的灯，不能等我回来才修。', '这盏先让接手的人查。我不能回回替他做完。', '饭都凉了……这个倒是没人能替我吃。'] };
  if (scene === 'pledge') {
    if (su && s.foundationJourney.heroine.map !== 'none' && s.foundationJourney.reunion && !s.social.answers.night)
      return { speaker, lines: ['你上次按约回来了。', '往后出关，也先来见我，好不好？'] };
    const promised = s.social.answers.night === 'promise';
    return { speaker, lines: su
      ? [promised ? '你说出关来找我，我就把这几条岔路又走了一遍。' : '你说不定什么时候回来。我还是把路画好了，哪天用得上就用。', '别只交给别人问路。这张，是给你的。', '下回回来，先来见我，好不好？']
      : [promised ? '你说出关会来。我还是做了这个，夜里找路方便。' : '不用定日子。带着这个，哪次想来都找得到。', '我给很多人修过灯。这枚想让你一直带着。你愿意么？'] };
  }
  return null;
}
