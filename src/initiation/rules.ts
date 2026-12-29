import { ferryCraft } from "../opening-combat/early-craft";
import { isTraceAction, traceError, takeTrace, type TraceAction, type Trace } from "../qi-journey/traces";
import { quoteSettlement, settleResources } from '../economy';
import type { State } from '../world';
import type { Initiation } from './state';
import { teachingPost } from "../recognition/mentors";
import { techniques } from "../techniques/catalog";
export type InitiationAction = TraceAction | `entry:${'unload'|'steady'|'force'|'seek'|'review'|'terms'|'defer'|'careful'|'rush'|'contract'}`;
const actions = new Set<string>(['entry:unload','entry:steady','entry:force','entry:seek','entry:review','entry:terms','entry:defer','entry:careful','entry:rush','entry:contract']);
export const isInitiationAction = (a:string): a is InitiationAction => actions.has(a) || isTraceAction(a);
export function arrivalActive(s: State) {
  return s.adventure.step === 'ferry' && s.qiJourney.narrative.initiation.arrival !== 'legacy'
    && (s.qiJourney.narrative.initiation.arrival !== 'sensed' || s.qiJourney.narrative.motive === 'unspoken');
}
export const hasCultivationKit = (s:State) => s.qiJourney.narrative.initiation.kit !== 'none';
export const duplicateTeachingStones = 12;
export const hallTeaching = { dan: 'herb', jian: 'guard' } as const;
export function teachingReward(s: State, hall: keyof typeof hallTeaching) {
  const id = hallTeaching[hall];
  const name = techniques[id].name;
  return s.journey.known.includes(id)
    ? `已学《${name}》· 下品灵石 +${duplicateTeachingStones}`
    : `习得辅修《${name}》`;
}
export const starterReward = (s:State) => ({stones:s.qiJourney.volume?12:24,herbs:s.qiJourney.volume || s.adventure.rescueChoice === 'supplies' ? 4 : 0});
export function kitError(s:State) {
  return hasCultivationKit(s) ? '' : quoteSettlement(s,{},starterReward(s)).error;
}
/** The bag is a saved possession; its capacity is not a new inventory simulation. */
export function grantKit(s:State, source:'sect'|'independent') {
  if(hasCultivationKit(s))return;
  settleResources(s,{},starterReward(s));
  s.qiJourney.narrative.initiation.kit=source;
}
function localError(s:State) {
  if(s.status !== 'alive' || s.pending || s.social.scene || s.social.arena.duel || s.expedition.duel || s.qiJourney.node || s.qiJourney.duel || s.foundationJourney.duel || s.sectContest.duel || s.outerSea.duel || s.conclave.duel || s.lizhao.duel || s.ascension || s.wayfaring.trip || s.wayfaring.passage || s.spirit.trial || s.nascentSoul.attempt || s.qiJourney.narrative.location !== 'home' || s.secretPact.site !== 'away' || s.goldenCore.expedition !== 'idle' || s.outerSea.location !== 'home' || s.conclave.location !== 'away' || (s.treasures.auction?.entered && !s.treasures.auction.closed)) return '先结束眼前之事或行程，再到听松药坪求教';
  if(s.realm === 1 && s.foundationJourney.location !== 'home') return '先回听松山，再到药坪求教';
  return '';
}
export function admissionWitness(s:State): Initiation['witness'] {
  if(s.expedition.cleared >= 1) return 'escort';
  if(s.qiJourney.preparations.some(p => p.medicine === 3)) return 'valley';
  if(s.qiJourney.preparations.some(p => p.wander === 3)) return 'ruins';
  if(s.adventure.step === 'done' && s.adventure.rescueChoice !== 'legacy' && s.qiJourney.narrative.initiation.practice === 'passed')return 'rescue';
  return 'none';
}
const witnessRecord = {
  rescue: '药工获救与药坪试阵的记录',
  escort: '药车平安抵达的回执',
  valley: '药谷护药的记录',
  ruins: '勘路破阵的记录',
  none: '',
};
export function admissionReferral(s: State) {
  const witness = admissionWitness(s);
  if (teachingPost(s, 'dan').successor)
    return witness === 'none' ? '请稍候，我去请执事查一查护路簿。'
      : `这里有一份${witnessRecord[witness]}。请往里坐，我去请执事。`;
  if (witness === 'rescue') return hasCultivationKit(s)
    ? '你来试阵那天，篓子到了我手里，你那头还留着一圈归绳。我替你作证。'
    : '篓子送稳了，手里还留着一圈归绳。去吧，把救人的事讲给执事听，我替你作证。';
  if (witness !== 'none') return `${witnessRecord[witness]}就在这儿。走，带上它，咱们去见执事。`;
  return '护路簿上还没记下你的名字。随药队走一趟，带回执来，我再替你引荐。';
}
export function initiationError(s:State, a:InitiationAction):string {
  const blocked = localError(s); if(blocked) return blocked;
  const n=s.qiJourney.narrative.initiation;
  if (isTraceAction(a)) return traceError(s, a.slice(6) as Trace);
  if(a === 'entry:unload') return s.adventure.step === 'ferry' && n.arrival === 'landed' ? '' : '药队已经卸下行装';
  if(a === 'entry:steady' || a === 'entry:force') return s.adventure.step === 'ferry' && n.arrival === 'unloaded' ? '' : '先将家乡的药包搬上渡口';
  if(s.adventure.step !== 'done') return '先把受困药工带回山下，再谈求学';
  if(s.journey.branch !== 'none') return '你已有师承';
  if(a === 'entry:seek') return ['none','deferred'].includes(n.admission) ? '' : '已在青岳宗求学，先完成历练';
  if(a === 'entry:defer') return n.admission === 'deferred' ? '你已决定暂作散修' : '';
  if(a === 'entry:careful' || a === 'entry:rush') return !['seeking','deferred'].includes(n.admission) ? '先说明求学或散修立约之意，再试药坪上的护路绳阵' : n.practice === 'passed' ? '你已稳住绳阵，无须重试' : '';
  if(a === 'entry:contract') {
    if(n.admission !== 'deferred')return '先说明以散修身份求学的选择';
    if(hasCultivationKit(s))return '入道物资已经领过';
    if(n.practice !== 'passed')return '先在药坪试稳护路绳阵，再凭亲历承接药队契约';
    return kitError(s);
  }
  if(a === 'entry:review') {
    if(n.admission !== 'seeking') return '先向执事说明求学之意';
    if (admissionWitness(s) !== 'none') return '';
    return hasCultivationKit(s) ? '护路簿上还缺一笔。完成一次药车护送、药谷护药或古阵勘路，再来请执事引荐。'
      : '药篓还没送过绳阵，执事在石桩旁等你';
  }
  return n.admission === 'recommended' ? '' : '先带着亲历成果，请执事引荐';
}
export function joinError(s:State):string {
  const blocked=localError(s); if(blocked)return blocked;
  if(s.journey.branch !== 'none')return '你已有师承';
  if(s.adventure.step !== 'done')return '先救回药工，在青岳宗求学';
  return s.qiJourney.narrative.initiation.admission === 'pledged' ? kitError(s) : '须经求学、历练引荐，并了解门规后，才能拜入青岳宗';
}
export function runInitiation(input:State,a:InitiationAction,id:string):State {
  if(!id || input.seen.includes(id) || initiationError(input,a))return input;
  const s=structuredClone(input), n=s.qiJourney.narrative.initiation;
  if (isTraceAction(a)) {
    s.qiJourney.last = takeTrace(s, a.slice(6) as Trace);
    s.seen = [...s.seen, id].slice(-512);
    return s;
  }
  switch(a) {
    case 'entry:unload': n.arrival='unloaded'; n.last='药包搁稳了。临上船时，阿禾在岸上替你系好的旧药囊里，露出温蘅的引荐纸一角。';break;
    case 'entry:force': n.last='你把气往里一压，喉头呛了一下。上回运药遇险，老药师让你数到三再换气。手还搭在药包上，可以再试。';break;
    case 'entry:steady': n.arrival='sensed'; n.last=s.social.gender === 'male' ? ferryCraft[s.path].sensed : '数到第三息，指尖一凉。隔着厚布，你摸准了灵草的位置。';break;
    case 'entry:seek':
      n.admission='seeking';
      n.last=hasCultivationKit(s)
        ? `${teachingPost(s, 'dan').speaker}翻开护路簿：“${admissionReferral(s)}”`
        : '温蘅认出你带来的引荐纸：“先说说那日你是怎么救人的。”季衡把那只旧药篓挂回横木，挪开石桩旁的一张矮凳，给你腾出地方。';
      break;
    case 'entry:rush':n.practice='retry';n.last='右绳刚绕上石桩，脚边的绳圈便收了个干净。空篓依旧往左一歪，左绳在横木上勒出一道白印。季衡托住篓底，把绳头递回你手里。没有损失物资。';break;
    case 'entry:careful':n.practice='passed';n.last='左绳绕上石桩，篓底正了过来。你示意季衡慢慢收力，空篓平稳滑过横木，右手还捏着一圈松绳。温蘅接住药篓，朝你手里望了一眼：“篓子过来了，手里还留着绳。哪天对岸有人滑下去，这根绳就能拉他一把。”';break;
    case 'entry:contract':grantKit(s,'independent');n.last=s.qiJourney.volume?'药工把十二枚下品灵石装进储物袋。“你救了我的命。以后缺活干，来晒场找我。”':'药工数出二十四枚下品灵石，连同补过的粗制储物袋一起交给你：“救人、辨药、试阵的酬劳，都在这儿了。往后哪趟差事愿意接，你自己挑。”温蘅把几册抄本推到你面前：“这几册都能外传。挑一册吧。袋子收得进随身物件，可别往里塞活物。”';break;
    case 'entry:review': {
      n.admission='recommended';
      n.witness=admissionWitness(s);
      const record = witnessRecord[n.witness];
      n.last=teachingPost(s, 'dan').successor || teachingPost(s, 'jian').successor
        ? `执事核过${record}，起身一揖：“旧簿有据，我愿替您引荐。请再看一看两堂的门规。”`
        : `执事核过${record}，在你名下落了一印：“这趟差事办得稳。我愿替你引荐。入门以后该守什么规矩、担什么差事，你须先听明白。”`;
      break;
    }
    case 'entry:terms': n.admission='pledged';n.last='执事翻开门册，指给你看护路的旧约：“山下人靠这条路吃饭。入门以后得护送药队，更不能伸手拿人家的药钱。办成差事，自会记下你的功劳。”丹堂习药理，剑院重护送，两处的功法可以兼学。笔就搁在册边，等你拿主意。';break;
    case 'entry:defer':n.admission='deferred';
      n.last=hasCultivationKit(s)
        ? `你把门册推回桌上。${teachingPost(s, 'dan').speaker}收好笔：“那就照旧，往后路过药坪，进来喝碗茶。”`
        : n.practice === 'passed'
          ? '温蘅收起门册。药工把契纸铺在空篓上：“绳阵你已经走过了。若愿意同我们立约，这趟的酬劳和一册抄本都归你，往后接哪趟差由你自己定。”'
          : '你收好引荐纸：“我想先自己走走。”温蘅从架下取来空篓：“那就试试护路的绳阵。篓子送稳了，你便能同药队立约。酬劳和一册抄本归你，往后接哪趟差由你自己定。”';break;
  }
  s.qiJourney.last=n.last;
  s.seen=[...s.seen,id].slice(-512);
  return s;
}
