import { practicedTools } from "../equipment/victory-arts";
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
    speech: ['你交来的雇契已经入案。来领护送活的人，都看得见名册上划掉的韩砺舟。', '公船还收原价。他们私下雇人来抢药，凭什么多收你的船钱？'],
  },
  repelled: {
    prop: '/art/items/medicine-tag.webp',
    marker: '伏潮湾护送签已撤，公船仍候潮',
    speech: ['你放他走后，韩砺舟带着伤离了湾。没人再追你的药瓶。', '邵家没把接应签挂回来。公船照样有位，只是护送工钱还得另计。'],
  },
  killed: {
    prop: '/art/items/family-letter.webp',
    marker: '柜上收着韩砺舟遗下的雇契',
    speech: ['韩砺舟死在伏潮湾。你留下的雇契我已收好，他的旧识把私船的接应签取走了。', '往后要取药，就来柜上排公船吧。护送的工钱还得另付。'],
  },
  bypassed: {
    prop: '/art/items/route-map.webp',
    marker: '药船航牌已换作北侧旧航道',
    speech: ['这趟药从北边交了船。韩砺舟在伏潮湾守了个空。', '邵荃的私船仍不接你。下回取药走公船，柜上另计护送工钱。'],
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

export function lizhaoDialogue(l: Lizhao,s?:import("../world").State): readonly string[] {
  const aftermath = pursuitAftermath(l);
  if (aftermath) return aftermath.speech;
  if (l.pursuit === 'warned') return ['邵荃雇了韩砺舟。旧航道从伏潮湾走，他就在湾里等你。'];
  if (l.pursuit === 'rumor' && l.location === 'harbor') return ['这一路有人在打听你船上的药。先别开船，我跟你说清楚。'];
  if (l.allocation === 'seize') return ['邵荃的订签还挂着。来取药的人问这格，我拿什么给他？', '他家的私船撤了你的签。要坐公船，护送钱得另添一笔。'];
  if (l.allocation === 'share') return [l.pilot
    ? '阿满把贺崇那瓶领走了。你留下的排潮方，我也让守火的抄了一份。'
    : '排潮那一页我抄在炉边了。下一班守火的进来就能照着开槽。', '往后你要补药，拿签来就成。照你的法子，四个月就能取一回。'];
  if (l.allocation === 'private') return [l.pilot
    ? '贺崇那瓶，阿满已经替他领走了。柜上还留着那张订签。'
    : '架上挂签的我照单留给订户了。你那一份，咱们也早已交清了。', '下回补药，照着旧簿就能查到。那笔代查的工钱就免了。'];
  if (l.recipeVerified && l.pilot) return ['你把邵家的订签翻过来看看。认得么？写的是贺崇。', '你那份早封好了。他等的是架上这一份。'];
  if (l.recipeVerified) return ['摸摸瓶底。嗯，总算凉透了。', '架上那份有邵家的订签。你先看一眼，咱们再分。'];
  if (l.cleared) return l.route === 'cooperate'
    ? ['回来啦？先坐，凳子我擦过了。', '药瓶还封着就好。到了丹室，咱们再开。']
    : ['道友回来了。先把药瓶放稳，歇一歇再走。', '带潮的药见了风容易坏，封口到丹室再开。'];
  if (l.route==="cooperate" && !l.outerCleared) return ["绳头我系在岸上了。道友顾着阵眼，浪头一起，我在这头替你分潮。"];
  if (l.route==="independent" && !l.outerCleared) return ["暗槽露头不过一瞬。先找青光，再往石枢上递招，莫叫浪头追了来。"];
  if (l.route === 'cooperate') return ['你来了。我把上回走到的那块石头标在图上了。', '路若不对，咱们回来再对图。药还没影，别先把人折在里头。'];
  if (l.route === 'independent') return ['道友自己走，那张图我便收了。', '我这条船不挪。若是累了，照原路回就成。'];
  if (s?.realm===2 && s.conclave.depth===2 && (s.conclave.route==="current" || s.conclave.route==="shelter")) {
    const chart=s.conclave.route==="current"?"衡璇院新添的水线，我的船照着走过两回。":"叶道友标过的那片暗礁，我已绕开了。";
    const mark=practicedTools(s)?.includes("tideSeal") && s.treasures.artifacts.includes("tideSeal");
    return [chart,mark?"道友若使镇潮印，石瓣合拢时先守一手。待水退，印上的余劲还在。":"药池里的定性辅药，你那一份我不碰。合图分潮，还是各走一边？"];
  }
  return ['道友也是来寻药的？这包样草刚从水里捞上来，涩得很。', '外头有一段路我走过。你肯同去，我把图摊开给你看。'];
}

export function hanDialogue(l: Lizhao): readonly string[] {
  if (['killed', 'bypassed', 'evaded', 'repelled', 'settled', 'exposed'].includes(l.pursuit)) return [];
  if (l.pursuit === 'defeated') return ['我认栽。雇契就在这儿。邵荃出了钱，我点了头，没人逼我。'];
  return [
    l.response === 'company'
      ? '船上的诸位听清了。我韩砺舟只取邵家订下的那一份，旁的药一瓶也不碰。'
      : '好眼力，选了这么块浅礁等我。道友，把邵家订的那一份留下，咱俩都省点力气。',
    l.pilot
      ? '贺崇的名字还在订签上。你若不肯还药，便照契上写的，赔他这笔灵石。'
      : '邵荃雇我来取药。你若肯照契赔给原订户，我这就收刀，跟你回港销契。',
  ];
}
