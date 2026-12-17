import type { GoldenStory } from '../golden-story/state';
import type { OuterSea } from './state';

/** Spoken turns authored for the two people at the ferry, never rule receipts. */
export function outerSeaDialogue(sea: OuterSea, speaker: 'gu' | 'ye', tide?: GoldenStory): readonly string[] {
  if (speaker === 'ye') {
    if (!sea.met) return ['先别踩那道湿痕，我刚量过水位。', '道友也要入府？正好，帮我瞧一眼。照这张旧图，咱们该在哪儿落脚？'];
    if (sea.cleared === 2) return sea.pact === 'share'
      ? ['内府旧录的两道刻线对上了。我把你勘的水路连同潮时抄进了两宗往来册。', '还认得这个小圈么？我照着你画的，连缺口都留着呢。']
      : ['我收好内府原卷了。谁想打听那条支路，我叫他当面问你。'];
    if (sea.notice !== null) return sea.pact === 'share'
      ? ['共用副图在案上。你添的每道水线，我都在旁边标了潮时。', '顾道友拿那份去堤上，我把原卷封回衡璇院。']
      : ['旧卷我送回衡璇院。支路的事，船工若问起来，我只说你走过。要不要画给他们，由你定。'];
    if (sea.cleared === 1) return ['回来得正好。先拿干布把卷角压住，待水气散些，再把外府的刻线同案上的旧图对一遍。'];
    if (sea.pact !== 'none') return ['你往这儿看，我把外阵退潮的刻度标出来了。', '浪头要是先漫过石道，赶紧回来。到那时你连自己踩的哪块石头都瞧不见了。'];
    if (tide?.tideComplete) return tide.duty === 'survey'
      ? ['你改的时刻我抄好了。照旧图起船，正好要撞上头一道急流。', '这张新图怎么用，得听听勘图人的意思。']
      : ['药船靠岸那一刻，我在图上补了一笔。', '你稳住的那两块阵石后头，果然还有一股缓流。'];
    if (tide?.observations.includes('flow')) return ['堤后的回水走得慢，主流已转，它还没转。', '把这条也画上。只描主流，药船进得来，未必靠得住。'];
    if (tide?.observations.includes('gauge')) return ['你刻的那一线，比旧痕差了半尺。', '先别刮旧痕。等堤后的回水也测过，再看图错在哪儿。'];
    return ['咦，画图的人把堤后的回水漏了。该不会只站在船头瞧了一眼吧？', '两处刻度都看过，再谈图怎么分。水可不会照着旧纸走。'];
  }
  if (!sea.met) return ['这边的石基还没稳，道友脚下留神。', '你也来探这片海？先站到干石上，咱们再说。'];
  if (sea.cleared === 2) return sea.pact === 'share'
    ? ['旧堤补齐了。你给的潮图摊在系缆处，靠哪一段岸，船工抬眼就能见。', '来，拉一拉这根缆。新补的桩已经能吃住力了。']
    : ['药船还是往旧桩上系。老图我看惯了，闭着眼都摸得着那几道水线。', '你那段支路自己收着。若哪日涨水堵了老泊处，我在缆桩上给你留个记号。'];
  if (sea.notice !== null) return sea.pact === 'share'
    ? ['你交来的副图我带去潮堤了。船家照你标的水线找靠岸处，缆绳得从低桩上过。', '诸宗会那日，咱们再坐下说。']
    : ['旧卷里记的靠岸处还够咱们停船。你自己探出来的路，图就自己留着吧。', '诸宗会那日若碰上，来堤边找我说话。'];
  if (sea.cleared) return ['可算瞧见你了！', '先把东西收好，坐下喘口气。等你歇够了，咱们再谈潮图。'];
  if (sea.pact === 'share') return ['说好了啊，你回来时往堤上瞧。我就在这儿等你。'];
  if (sea.pact === 'private') return ['行，你那段支路我就不打听了。', '回来的时候要是浪大，就往我这儿靠。堤下有个背风的地方。'];
  if (tide?.tideComplete) return tide.duty === 'ward'
    ? ['我在船头看得真切。一直等船靠了岸，你才肯松手。手心磨破了吧？', '你若愿意把两张图拼在一处，我就照着图去接你。回程也省些力气。']
    : ['照你新刻的时辰开船，嘿，连船头那篓药都是干的！', '还得问你一句，等你勘完水路，肯把图借给船家看么？'];
  return ['瞧，潮一退，那几级石阶就露出来了。', '你打算从哪儿回来？跟我说一声，省得我在堤上瞧见艘空船就心慌。'];
}
