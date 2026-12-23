import { companionIntroduction } from "../../companion-voice";
import { luchiLetterRequest } from "../../characters";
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
        ...(wall ? ['我又回了趟山祠，从那幅沉肩的石刻旁拓下个「山」字。你瞧，末笔都歪到边上去了。'] : []),
        luchiLetterRequest(s.adventure.step),
        '哎，别碰信角！我这手腕又渗血了。等我换块药布，还差两行就写完了。',
        '你翻过来瞧瞧。沿这道水走，就到青石遗府了。开府那天咱俩一道去，成么？船我来找。',
      ]
      : kind === 'letter' ? [
        ...(wall ? ['我把爹的旧信翻了个遍。他写的「山」也往右歪。小时候我跟他学写字，先生连我那一竖也圈了。'] : []),
        '我爹进山采药那天，说天黑前就回。如今一到傍晚，我娘还提着灯往渡口走。',
        s.realm >= 1
          ? '我也想跟你一样，早些筑基，好去雾岭深处找他。嘘，这事信里可没写。'
          : '雾岭深处我还没找过。得过了筑基这一关，才敢往里走。信里……我只写了句平安。',
      ]
      : kind === 'visit' ? [
        wall && s.memories.confided
          ? '上回说起我爹，茶都凉透了。今儿我捎了炉炭来，咱们烤着火喝。'
          : s.memories.confided
            ? '上回你陪我坐到茶都凉了。来，今儿我给你煮一壶。'
            : '外头雪可真大。让我先烤烤手，给你看几样东西。',
        s.injury > 0
          ? '你受伤了？要不要我替你理理经脉？药我带来了。哎，那卷残诀压在底下，当心别扯破了。'
          : '跑了三个集市，才凑齐这两包药。哎，别急着裹回去，底下还有卷残诀呢。你瞧得懂么？',
      ]
      : kind === 'departure' ? [winterPact(s)?.departure ?? '你来了。上船吧，趁天还亮。']
      : kind === 'crossing' ? [winterPact(s)?.crossing ?? '等我喘口气。你听，瘴里还有剑声。']
      : kind === 'relic' ? s.realm >= 1
        ? [s.memories.confided
          ? '还记得咱们喝凉茶那回么？我说要去雾岭找我爹。你已筑基，这枚丹……能让给我么？'
          : '你已筑基，我还差这一步。能把这枚丹让给我么？我想进雾岭找我爹。']
        : s.pills > 0
          ? ['你那一枚筑基丹还在身上吧？', '那……这枚能给我么？等我筑了基，就回来给你护法。']
          : ['我还指望着靠这枚丹筑基，好进雾岭找我爹。可你也得用啊。', '要不你先拿着？方子给我抄一份，我再想想法子。']
      : [];
    return lines.length ? { speaker: '陆迟', lines } : null;
  }
  const scene = s.social.scene?.kind;
  if (!scene || !s.social.gender) return null;
  const su = s.social.gender === 'male';
  const speaker = su ? '苏婉宁' : '尹照川';
  if (scene === 'meet') return { speaker, lines: [companionIntroduction(s)] };
  if (scene === 'walk') return { speaker, lines: su
    ? ['别照旧图走，下面那级空了！', '我抓得住！快看看底下那位大哥，他好像伤着腿了。']
    : ['别往灯下走！那段路已经塌了。', '你替我回他一声。雨太大，他听不见我。'] };
  if (scene === 'night' && chartNight(s)) return {speaker,lines:chartLines};
  if (scene === 'night') {
    const lines = su
      ? ['从前我总嫌纸小，恨不得把整座山都画进去。', '那天吊在崖上，我倒盼着自己能多长出一只手来。等回去，我得好好闭关一阵。', '你呢？下次出关，想先去哪座山？']
      : ['这本经书快叫我翻散了，偏偏这几行怎么都读不通。我打算闭关一阵。你呢？', '等你出关了，来我这儿喝杯茶，好么？'];
    const memory = rainMemory(s);
    return { speaker, lines: memory ? [memory, ...lines] : lines };
  }
  if (scene === 'watch') return { speaker, lines: su
    ? ['别抢呀！本想画你出招的样子，你一转身，我差点把你画成了三条腿。']
    : ['我在台下数你的换气，数到后来，倒把自己憋住了。', '等你歇过来，一起看看？'] };
  if (scene === 'background') return { speaker, lines: su
    ? ['我家开了间小刻印铺。我小时候帮着裁纸，一看见山水图就舍不得下刀。后来有位行脚的修士教我吐纳，还带我去认山路。', '家里劝我多画些好卖的图。可你说，老照着别人的图画，那些空白的地方，谁去看呀？', '路费倒能靠卖图慢慢攒。再去走险路，我得先把护身的本事练好，省得家里人惦记。']
    : ['我家在渡口撑船，小时候听水声、认灯号。后来去修阵作坊做学徒，白天干活，晚上跟着学些行气的法子。', '我也想去看远方的古阵。只是这里的灯，不能等我回来才修。', '哎，差点又伸手了。让他自己瞧瞧这盏灯坏在哪儿吧。', '饭都凉了……这个倒是没人能替我吃。'] };
  if (scene === 'pledge') {
    if(su && s.foundationJourney.cliff?.end) return { speaker, lines: [s.foundationJourney.cliff.end==='reprint'?'你按手印那一晚，我在窗外坐到了天亮。':'贺师兄那两张船票，我都还回去了。',s.foundationJourney.cliff.token==='thread'?'我轻轻牵你那一下，你还记得么？':'图上我留了一处空白，没让铺子刻。','我心悦你。原以为到了海那边就能说出口，今日不想再等了。'] };
    if (su && s.foundationJourney.heroine.map !== 'none' && s.foundationJourney.reunion && !s.social.answers.night)
      return { speaker, lines: ['你上次按约回来了。', '往后出关，也先来见我，好不好？'] };
    const promised = s.social.answers.night === 'promise';
    return { speaker, lines: su
      ? [promised ? '你说出关来找我，我就把这几条岔路又走了一遍。' : '你说不准归期，我还是把回来的路画好了。其实……我盼你来。', '瞧见这扇小窗了么？你来敲两下，我就知道是你。', '下回出关，先来见我，好不好？']
      : [promised ? '你那晚说出关来找我。我回去之后，高兴了好几日。' : '你不用跟我定日子。我只是想让你知道，我盼你来。', '这木符是我亲手刻的。你肯收下么？往后我想常去见你。'] };
  }
  return null;
}
