import { draw } from "../combat";
import { crownPool, earnedArts, prizeHint } from "../techniques/earned";
import { homeVisit } from './home-years';
import { LETTER_LIMIT } from '../correspondence/state';
import type { State } from '../world';
import { settleVolumeVow } from "./volume-vows";
import { vowRecoilText, type Fact } from './content';
import { hasFact, recordFact, vowInjuryLimit, vowRecoil } from './rules';

const ferryFacts = { escort: 'ferryEscort', break: 'ferryBreak', open: 'ferryOpen' } as const;

function goldenRelations(s: State) {
  const voices: string[] = [];
  const q = s.foundationJourney;
  const shared = hasFact(s, 'shareCharts');
  if (q.heroine.meeting !== 'none') {
    voices.push(q.heroine.map === 'none'
      ? '苏婉宁没在贺帖上签字。她另包来半截尺绳：「我先去校那段空白。你忙完，再看这张图。」'
      : shared
        ? '苏婉宁把她画的那半页另署了名：「正面这页给勘界堂抄。背后写的那些，你可别也给人瞧了呀。」'
        : '苏婉宁把副图分开收好：「我还记得咱俩蹚过的那段水。下回我自己去量，等画出来，再看看河道变了多少。」');
  }
  if (s.secretPact.aggressor === 'player') voices.push('贺崇退回照玄旧约，右腕的药渍印在信边。此后，他的名字从共行册上划了去。');
  else if (s.secretPact.outcome === 'yield') voices.push('贺崇寄来一只开过封的药盒：「我这只右手总算提得起药箱了。说好头一盒给你，没忘。」');
  else if (s.secretPact.promisedMonth !== null) voices.push('叶照把照玄分取簿留在原处：「恭贺道友结丹。旧约上的手印还在，哪一笔有疑处，随时来找我对。」');
  if (s.story.luchi === 'foundation' || s.story.luchi === 'companion') {
    voices.push(s.journey.maps.sea === 3
      ? '陆迟请人捎来回信，里头夹着家中门槛蹭下的一点松屑：「娘说家里的门没换。路过就进来吧，别叫她又白添一副碗筷。」'
      : '陆迟只在回帖上画了一道灯影：「我还在问雾里的那盏灯。记着青石那次，险处先喊一声再下脚。」');
  }
  if (s.journey.branch !== 'none') voices.push('温蘅从听松寄来一道空白药单：「结了丹也别嫌我烦。哪天我开炉，地火要是压不住，还得借你一道丹元呀。」');
  else voices.push('药队把旧契从墙上取下，换了根线：「这纸仍挂在这儿。你过渡时，照旧自己挑活。」');
  if (s.social.gender === 'male') {
    const welcome = s.journey.branch !== 'none'
      ? '群峰钟鸣。石阶两侧，青岳弟子齐齐躬身。「恭迎真人出关！」'
      : '钟声越过松林。守在洞外的散修收剑起身，向你长揖。「恭贺真人结丹！」';
    voices[0] = welcome + voices[0];
  }
  return voices;
}

export function captureChronicle(before: State, after: State) {
  if (before.life !== after.life || after.status === 'dead') return;
  settleVolumeVow(before,after);
  const record = (fact: Fact, recoilText?: (text: string) => void) => {
    if (hasFact(after, fact)) return;
    recordFact(after, fact);
    if (!vowRecoil(after, fact)) return;
    const injury = Math.min(vowInjuryLimit, after.injury + 1);
    const text = vowRecoilText(injury > after.injury);
    after.injury = injury;
    after.log = [{ month: after.month, text, kind: 'warning' }, ...after.log].slice(0, 180);
    recoilText?.(text);
  };

  if (!before.conclave.tournament.championEdition && after.conclave.tournament.championEdition) {
    const roll = draw(after.seed);
    after.seed = roll.seed;
    const fact = crownPool[Math.floor(roll.value*crownPool.length)]!;
    record(fact);
    after.conclave.last += " 魁首玉匣中是" + prizeHint(earnedArts[fact],100) + "。已领悟。";
  }
  if (!before.qiJourney.cultivation.middle && after.qiJourney.cultivation.middle) {
    record('pouch');
    after.qiJourney.cultivation.last += ' 温蘅替你补好旧药囊，青线下露着阿禾绣歪的名字。已收入储物袋。';
    after.qiJourney.last = after.qiJourney.cultivation.last;
    after.log = [{ month: after.month, text: '青线药囊已收入储物袋。温蘅说，临上船那天，阿禾托她把里层的线脚也缝牢。', kind: 'story' }, ...after.log].slice(0, 180);
  }
  const q = after.foundationJourney;
  if (after.version >= 157 && after.social.gender === "male" && after.realm === 1 &&
      hasFact(before,"unbound") && before.goldenCore.route === "alone" && after.goldenCore.gathered > before.goldenCore.gathered)
    record("soloGarden");
  if (q.ferryOutcome !== 'none' && q.ferryOutcome !== before.foundationJourney.ferryOutcome)
    record(ferryFacts[q.ferryOutcome], text => { q.last += ' ' + text; });
  if (after.secretPact.aggressor === 'player' && before.secretPact.aggressor !== 'player')
    record('pactSeize', text => { after.secretPact.last += ' ' + text; if (after.second && after.qiJourney.volume) after.qiJourney.volume.last+=' '+text; });
  if (q.heroine.map !== 'none' && before.foundationJourney.heroine.map === 'none') record('suMap');
  if (q.rescue === 4 && before.foundationJourney.rescue !== 4 && q.target === 'companion' && after.social.gender === 'male') record('suRescue');
  if (after.friendJourney.facts.some(fact => fact.id === 'resting' && fact.learnedAt !== null) &&
      !before.friendJourney.facts.some(fact => fact.id === 'resting' && fact.learnedAt !== null))
    record(after.friendJourney.suppliedAt !== null ? 'suSupplied' : 'suAlone');
  if (after.lizhao.allocation !== before.lizhao.allocation) {
    if (after.lizhao.allocation === 'share') record('lizhaoShare');
    if (after.lizhao.allocation === 'seize') record('lizhaoSeize', text => { after.lizhao.last += ' ' + text; });
  }
  if (after.realm !== before.realm) {
    if (after.realm === 1) record('foundation');
    if (after.realm === 2) {
      record('golden');
      after.proofChronicle!.goldenVoices = goldenRelations(after);
    }
    if (after.realm === 3) record('nascent');
  }
  const ending = after.nascentJourney.ending.outcome;
  if (ending !== 'none' && ending !== before.nascentJourney.ending.outcome) record(ending);
}

const echoes = {
  qinMend: {sender:"炉前学徒",title:"匣底没落款",body:"师父包了一块玄铁，吩咐走下一趟船。她说只等两个月，到了就请您亲拆。",rumor:"铸刀铺那块压了好些年的玄铁，叫人包起来了。"},
  qinFar: {sender:"北岭散修",title:"雪山刀鸣",body:"一位红衣刀客独上雪岭，一刀斩开冰瀑。她朝南望了一阵。有人问她师承，她只说，早年打铁的。",rumor:"雪岭那道冰瀑，竟叫人一刀斩开了。"},
  foundation: { sender: '药队', title: '药船给新筑基的回话', body: '你洞府的药灯换了芯。以前得等你走完陆路；倘能御剑，见雾深就从渡边下来，别往药篓上落。', rumor: '听松山昨夜换了洞灯。船工说，当年从药乡来的人，也能在风上站住了。' },
  ferryBreak: { sender: '渡工', title: '旧闸下清出的铜线', body: '闸是开了。我们在石缝里清出半截铜线，那本簿子已经接不回去。往后问旧账，来找还记得的人。', rumor: '无名渡赶在涨水前开了闸。听说原簿叫破阵的人一并震散了。' },
  ferryOpen: { sender: '渡工', title: '换过姓名栏的副簿', body: '名字让人裁掉了，账还能逐项查。末班船的人昨晚也摁了印，说这下敢拿给家里看。', rumor: '无名渡的账传开了。船娘说，摊开能看清谁拿过药钱，找不出一个病人的名。' },
  suRescue: { sender: '陶泊', title: '归绳已换', body: '归绳上三股断了一股。你同苏道友用的双点还清楚，我照原样重打了两结。', rumor: '古道有人隔石识出两点，赶在回潮前接回了探路人。' },
  pactSeize: { sender: '叶照', title: '照玄分取簿副本', body: '三方原来的手印我留着。先伸手夺简那一笔，你看清再收。以后入阵，各备各的归绳。', rumor: '照玄的旧绳成了两截。纸上还有原先三人的手印。' },
  golden: { sender: '药队', title: '结丹后的第一班船', body: '送往古渡的那只药箱已封。你留在石台上的空药瓶，一直没人挪。', rumor: '听松上方三夜没见星。第四天有人下山，光着一只湿漉漉的鞋，说是新结丹的。' },
  lizhaoSeize: { sender: '离照港药工', title: '邵荃来过了', body: '邵荃照旧日子来领药。我们这儿交不出，只好把签退给他。他问下回有药还按不按原来的价，我答不上来。', rumor: '离照药柜有一格空着。有人指着订药签，说药出了港，人还没拿到。' },
  nascent: { sender: '古渡船工', title: '石门外的一声橹响', body: '闭关那处昨夜听得见双橹。今早门槛是干的，我留了一只新瓢，等道友自己来看。', rumor: '古渡那盏闭关灯亮了。渡工说，石门没开，人影倒先落到了水上。' },
} as const;
type Echo = keyof typeof echoes;
const hasEcho = (fact: Fact): fact is Echo => Object.hasOwn(echoes, fact);
// The volume uses the same plot milestones for the sealed well and the cliff.
// Its witnesses never saw the old ferry ledger or Tao Bo's rope.
const oldScene = (s: State, fact: Fact) => !!s.second && ["ferryOpen", "ferryBreak", "suRescue"].includes(fact);
const nextPost = (month: number) => (Math.floor(month / 3) + 1) * 3;

function wenhengLetter(s: State) {
  const choice = s.adventure.rescueChoice;
  if (choice !== "roots" && choice !== "supplies") return null;
  return choice === "roots"
    ? { sender: "温蘅", title: "青线下夹着一片叶",
        body: "昨儿上山祠，老根生了侧芽。我教药工分株，头一丛还留在墙脚。你若再去，把叶子翻过来瞧瞧，背上有一线银白。" }
    : { sender: "温蘅", title: "药圃边的新篱",
        body: "你带下山的四株，我在簿上记过了。空下的坑已填好，今早我托药工捎了种子上去。下回过祠门，替我看看篱笆扎稳了没有。" };
}

export function deliverChronicleEchoes(s: State) {
  if (!s.proofChronicle || s.status !== 'alive' || s.correspondence.letters.length >= LETTER_LIMIT) return;
  const letters = s.correspondence.letters;
  for (const { fact, month } of s.proofChronicle.entries) {
    if (letters.length >= LETTER_LIMIT) break;
    const received = nextPost(month);
    if (received > s.month || oldScene(s, fact)) continue;
    if (fact !== "pouch" && !hasEcho(fact)) continue;
    const id = 'proof:' + fact.toLowerCase();
    if (letters.some(letter => letter.id === id)) continue;
    const message = fact === "pouch" ? wenhengLetter(s) : echoes[fact];
    if (!message) continue;
    const { title, body, sender } = message;
    letters.push({ id, title, body, sender, received, kind: 'news', read: false,
      followed: false, response: 'none', destination: 'relationship', reliability: 'personal', expires: null });
  }
  const returned = s.proofChronicle.homeReturnAt;
  if (returned !== undefined && nextPost(returned) <= s.month && letters.length < LETTER_LIMIT &&
      !letters.some(letter => letter.id === 'proof:ah-he')) {
    const home = homeVisit(s);
    letters.push({ id: 'proof:ah-he', title: home.stage === 'ferry' ? '晒架又添了一根腿' : '晒场捎来的信',
      sender: home.sender, kind: 'news', body: home.mail,
      received: nextPost(returned), read: false, followed: false, response: 'none', destination: 'relationship',
      reliability: 'personal', expires: null });
  }
}

export function marketEcho(s: State) {
  const entry = s.proofChronicle?.entries.slice().reverse().find(entry => !oldScene(s,entry.fact) && hasEcho(entry.fact) && nextPost(entry.month) <= s.month && s.month - entry.month <= 24);
  return entry && hasEcho(entry.fact) ? echoes[entry.fact].rumor : '';
}
