import type { Lizhao, Pursuit } from './state';

interface HarborAftermath {
  marker: string;
  prop: string;
  speech: readonly string[];
}

const harborAftermath: Partial<Record<Pursuit, HarborAftermath>> = {
  settled: {
    prop: '/art/items/family-letter.webp',
    marker: '药柜上压着原订户的收讫凭据',
    speech: ['原订户收了你的赔款，韩砺舟也当着我们的面解了契。这张收据我替药柜留着。', '下趟公船按原价办。邵荃的私船，你就别去等了。'],
  },
  exposed: {
    prop: '/art/items/manual-guard.webp',
    marker: '港口护送名册旁钉着雇契副本',
    speech: ['你交来的雇契已经入案。来领护送活的人，都看得见名册上划掉的韩砺舟。', '公船照旧价接你的药。私雇夺药这笔账，不该再摊到你的船钱里。'],
  },
  repelled: {
    prop: '/art/items/medicine-tag.webp',
    marker: '伏潮湾护送签已撤，公船仍候潮',
    speech: ['你放他走后，韩砺舟带着伤离了湾。没人再追你的药瓶。', '他不再给你护船，公船照样有位，只是这笔护送工钱还得另计。'],
  },
  killed: {
    prop: '/art/items/family-letter.webp',
    marker: '柜上收着韩砺舟遗下的雇契',
    speech: ['韩砺舟死在伏潮湾。你留下的雇契我已收好，他的旧识把私船的接应签取走了。', '追索告一段落。要取药，还是来这柜上排公船，护送照旧另计。'],
  },
  bypassed: {
    prop: '/art/items/route-map.webp',
    marker: '药船航牌已换作北侧旧航道',
    speech: ['这趟药从北边交了船。韩砺舟守着旧路，等不到你那几瓶药了。', '邵荃的私船仍不接你。下回取药走公船，柜上另计护送工钱。'],
  },
  evaded: {
    prop: '/art/items/route-map.webp',
    marker: '伏潮湾旧图添了外礁的退路',
    speech: ['你是从外礁过来的？把落脚那几块石头指给我，我记在这张旧图上。', '韩砺舟没追来。雇契既还在他手上，邵家的接应签照旧撤着，补药走公船。'],
  },
};

export function pursuitAftermath(l: Lizhao) {
  return l.allocation === 'seize' ? harborAftermath[l.pursuit] : undefined;
}

export function lizhaoDialogue(l: Lizhao): readonly string[] {
  const aftermath = pursuitAftermath(l);
  if (aftermath) return aftermath.speech;
  if (l.allocation === 'seize') return ['邵荃的订签还挂着。来取药的人问这格，我拿什么给他？', '他家的私船撤了你的签。要坐公船，护送钱得另添一笔。'];
  if (l.allocation === 'share') return ['排潮那一页我抄在炉边了。下一班守火的进来就能照着开槽。', '两瓶都封好了。下回照旧价，拿你那张签来。'];
  if (l.allocation === 'private') return ['这两瓶归你。架上挂签的我照单留着，等订户自己来领。', '药匣封紧些，别沾上海雾。'];
  if (l.route !== 'none' && !l.recipeVerified) return ['行装就在药囊旁，缺什么再添。', '潮毒最会趁人逞强。路不稳便回来，认准的石道不会跑。'];
  if (l.recipeVerified) return ['你看，滴在盏上已经能站住了。你的两份都封好了。', '余药还在架上，邵荃的订签压在下面。排潮那一页，要不要留一份给下一班守火的？'];
  return ['闻见这股涩气没有？药性叫海潮浸乱了。', '先辨清再入炉。药还没炼成，急着分也只是分一把废草。'];
}

export function hanDialogue(l: Lizhao): readonly string[] {
  if (['killed', 'bypassed', 'evaded', 'repelled', 'settled', 'exposed'].includes(l.pursuit)) return [];
  return l.pursuit === 'defeated'
    ? ['这场是我输了。', '要如何了结，你直说。别拿空话折辱我。']
    : ['那份药材的账，还没说清。', '我既在这里等你，就不会听两句好话便让路。'];
}
