import type { GoldenStory } from '../golden-story/state';
import type { OuterSea } from './state';

/** Spoken turns authored for the two people at the ferry, never rule receipts. */
export function outerSeaDialogue(sea: OuterSea, speaker: 'gu' | 'ye', tide?: GoldenStory): readonly string[] {
  if (speaker === 'ye') {
    if (!sea.met) return ['先别踩那道湿痕，我刚量过水位。', '道友也要入府？替我看看，这张旧图上的落点可有偏差。'];
    if (sea.cleared === 2) return sea.pact === 'share'
      ? ['内府旧录的两道刻线对上了。我把你勘的水路连同潮时抄进了两宗往来册。', '你来看看，落笔处正是你在图上圈出的那一道。']
      : ['内府原卷已收回匣中。新勘的支路那一页，仍在你手里。', '合卷前替我看一眼封签。我只在这儿记原卷的卷号。'];
    if (sea.notice !== null) return sea.pact === 'share'
      ? ['共用副图在案上。你添的每道水线，我都在旁边标了潮时。', '顾道友拿那份去堤上，我把原卷封回衡璇院。']
      : ['原有的观潮卷我收了。你新勘的支路，仍在你手里。', '封签上只记原卷的卷号，道友可亲眼对一遍。'];
    if (sea.cleared === 1) return ['回来得正好。先拿干布把卷角压住，待水气散些，再把外府的刻线同案上的旧图对一遍。'];
    if (sea.pact !== 'none') return ['外阵的退潮刻度，我记在这儿了。', '若浪头先没过石道，就退回来。别为抢半步，把归路丢了。'];
    if (tide?.tideComplete) return tide.duty === 'survey'
      ? ['你改的时刻我抄好了。照旧图起船，正好要撞上头一道急流。', '这张新图怎么用，得听听勘图人的意思。']
      : ['药船靠岸那一刻，我在图上补了一笔。', '你稳住的那两块阵石后头，果然还有一股缓流。'];
    if (tide?.observations.includes('flow')) return ['堤后的回水走得慢，主流已转，它还没转。', '把这条也画上。只描主流，药船进得来，未必靠得住。'];
    if (tide?.observations.includes('gauge')) return ['你刻的那一线，比旧痕差了半尺。', '先别刮旧痕。等堤后的回水也测过，再看图错在哪儿。'];
    return ['旧图只顾着画主流，堤后的回水却漏了。', '两处刻度都看过，再谈图怎么分。水可不会照着旧纸走。'];
  }
  if (!sea.met) return ['这边的石基还没稳，道友脚下留神。', '你也来探这片海？先站到干石上，咱们再说。'];
  if (sea.cleared === 2) return sea.pact === 'share'
    ? ['旧堤补齐了。你给的潮图摊在系缆处，靠哪一段岸，船工抬眼就能见。', '来，拉一拉这根缆。新补的桩已经能吃住力了。']
    : ['药船还是往旧桩上系。原图所载的水线，我照旧用。', '你那段支路自己收着。若哪日涨水堵了老泊处，我在缆桩上给你留个记号。'];
  if (sea.notice !== null) return sea.pact === 'share'
    ? ['你交来的副图我带去潮堤了。船家照你标的水线找靠岸处，缆绳得从低桩上过。', '诸宗会那日，咱们再坐下说。']
    : ['旧卷里记的靠岸处，我照旧用。你新勘的支路图，收在自己手里便好。', '诸宗会那日若碰上，来堤边找我说话。'];
  if (sea.cleared) return ['你平安回来便好。', '先收好带回的东西，潮图交接的事，我们慢慢说。'];
  if (sea.pact === 'share') return ['接应的事已说定。你去备行装，我守着回渡的潮路。'];
  if (sea.pact === 'private') return ['你自择的路，我记下了。', '我仍守这段潮堤。回程若见浪急，先来渡口歇脚。'];
  if (tide?.tideComplete) return tide.duty === 'ward'
    ? ['药船贴上堤的时候，你手里的绳才松。我在船头看见了。', '入府的路还远。你若愿意合图，这头回渡的事交给我。']
    : ['那船照你新刻的时辰过来，一篓药也没沾浪。', '修堤这一趟是修堤。下水勘来的路怎么分，你自己开口。'];
  return ['潮水退了，旧路才肯露头。', '入府之前，先说好怎么回来。我不愿只看见空船。'];
}
