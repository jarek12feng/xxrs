import { winterPact } from "../../winter-pact";
import {chartNight,chartLines} from "../../ties/record";
import type { State } from '../../world';
import { rainMemory } from '../../companion-scenes';

export type EventSpeech = { speaker: string; lines: readonly string[] };
/** Authored turns, never inferred from prose, profile slogans, or remembered records. */
export function eventSpeech(s: State): EventSpeech | null {
  const kind = s.pending?.kind;
  if (kind) {
    if ((kind === 'crossing' || kind === 'relic') && s.story.choice === 'missed') return null;
    const wall = s.adventure.step === 'done' && s.qiJourney.traces?.includes('mortar');
    const lines: readonly string[] = kind === 'meeting'
      ? [
        ...(wall ? ['我又回了趟山祠，在你举灯的地方拓下个「山」字。你瞧，末笔都歪到边上去了。'] : []),
        s.adventure.step === 'done' ? '上次一起救人，没顾上问。你下回过渡口，能替我捎封信么？' : '我叫陆迟。道友下回过渡口，能替我捎封信么？',
        '还有两行。腕上这道口子一沾水又渗血了，容我换块药布再写。',
        '这条水路通青石遗府。开府那天，你若肯来，我在这儿等你。船我来找。',
      ]
      : kind === 'letter' ? [
        ...(wall ? ['我把爹的旧信翻了个遍。他写的「山」也往右歪。小时候我跟他学写字，先生连我那一竖也圈了。'] : []),
        '我爹进山采药那天，说天黑前就回。到如今，我娘还去渡口点灯。',
        s.realm >= 1
          ? '我想往雾岭深处找一趟。这事没写进信里，她知道了该睡不着了。'
          : '我得过了筑基这一关，才敢往雾岭深处找。信里我还没敢跟她说。',
      ]
      : kind === 'visit' ? [
        wall && s.memories.confided
          ? '上回说起我爹，茶都凉透了。今儿我捎了炉炭来，咱们烤着火喝。'
          : '上回是你帮我。这次，换我。',
        '我跑了三处集市，凑来这些。你眼下缺什么，先拿去用。',
      ]
      : kind === 'departure' ? [winterPact(s)?.departure ?? '你来了。上船吧，趁天还亮。']
      : kind === 'crossing' ? [winterPact(s)?.crossing ?? '等我喘口气。你听，瘴里还有剑声。']
      : kind === 'relic' ? s.realm >= 1
        ? ['我想求你一件事。这枚丹，能让给我么？']
        : s.pills > 0
          ? ['你那一枚，可收好了？', '这枚我想带走。等我过了关，换我给你护法。']
          : ['雾岭的路，我不能总在山口看着。', '这枚……你若急着用，便先拿去。方子给我抄一份。']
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
    : ['别往灯下走！那段路已经塌了。', '你替我回他一声。雨太大，他听不见我。'] };
  if (scene === 'night' && chartNight(s)) return {speaker,lines:chartLines};
  if (scene === 'night') {
    const lines = su
      ? ['我从前想，把山都画下来就好了。', '那天挂在崖上，才知道纸画得再大，手撑不住也是白搭。我得闭关一阵。', '你呢？下次出关，想先去哪座山？']
      : ['这本经书翻了好几遍，这几页总读不通。我得闭关一阵。你呢？', '你若也要闭关，出来以后，得空来喝茶。'];
    const memory = rainMemory(s);
    return { speaker, lines: memory ? [memory, ...lines] : lines };
  }
  if (scene === 'watch') return { speaker, lines: su
    ? ['本来想画你出招，结果只画成一团墨。你自己说，哪一招最得意？']
    : ['我在台下数你的换气，数到后来，倒把自己憋住了。', '等你歇过来，一起看看？'] };
  if (scene === 'background') return { speaker, lines: su
    ? ['我家开小刻印铺。小时候替人裁纸，先学会看图，后来才跟行脚的修士学吐纳、辨路。', '家里劝我画些好卖的图，安稳些。我也得卖图挣路费，可总不能一辈子只画别人走过的地方。', '能走到，不等于能全身回来。下次出山前，我还得把护身的本事练好。']
    : ['我家在渡口撑船，小时候听水声、认灯号。后来去修阵作坊做学徒，白天干活，晚上跟着学些行气的法子。', '我也想去看远方的古阵。只是这里的灯，不能等我回来才修。', '这盏先让接手的人查。我不能回回替他做完。', '饭都凉了……这个倒是没人能替我吃。'] };
  if (scene === 'pledge') {
    if(su && s.foundationJourney.cliff?.end) return { speaker, lines: [s.foundationJourney.cliff.end==='reprint'?'你按手印那一晚，我在窗外坐到了天亮。':'贺师兄那两张船票，我都还回去了。',s.foundationJourney.cliff.token==='thread'?'我轻轻牵你那一下，你还记得么？':'图上我留了一处空白，没让铺子刻。','我心悦你。原以为到了海那边就能说出口，今日不想再等了。'] };
    if (su && s.foundationJourney.heroine.map !== 'none' && s.foundationJourney.reunion && !s.social.answers.night)
      return { speaker, lines: ['你上次按约回来了。', '往后出关，也先来见我，好不好？'] };
    const promised = s.social.answers.night === 'promise';
    return { speaker, lines: su
      ? [promised ? '你说出关来找我，我就把这几条岔路又走了一遍。' : '你说不定什么时候回来。我还是把路画好了，哪天用得上就用。', '别只交给别人问路。这张，是给你的。', '下回回来，先来见我，好不好？']
      : [promised ? '你那晚说出关来找我。我回去之后，高兴了好几日。' : '你不用跟我定日子。我只是想让你知道，我盼你来。', '你肯收下么？我往后，也想常去见你。'] };
  }
  return null;
}
