import {expect,it} from 'vitest';
import {nascentGuests} from '../src/nascent-soul/rules';
import {acquaintances} from '../src/timeline/people';
import {stationGreeting} from '../src/nascent-journey/su-return';
import {createCultivator} from '../tools/cultivator-fixture';
import {covenantMeal,ceremonyConversation,ceremonyOpening,courtGuests} from '../src/nascent-soul/occasion-conversations';
import {championConversation} from '../src/conclave/champion-conversation';
import {conclaveEdition} from '../src/conclave/calendar';
function base(){const s=createCultivator('相见','wood',42);s.social.gender='male';s.pending=null;s.realm=2;s.month=606;s.social.met=true;s.social.metMonth=500;s.foundationJourney.whereabouts='returned';s.nascentSoul.ceremony='married';return s;}
it('共餐只在礼后且对方确实可相见时提供，按境界取衣装，不写状态',()=>{
 const s=base(),snapshot=JSON.stringify(s);expect(covenantMeal(s)?.background).toContain('meal-golden');expect(JSON.stringify(s)).toBe(snapshot);
 s.realm=3;expect(covenantMeal(s)?.background).toContain('meal-nascent');
 s.nascentSoul.ceremony='witnessed';expect(covenantMeal(s)).toBeNull();
 s.nascentSoul.ceremony='married';s.foundationJourney.whereabouts='away';expect(covenantMeal(s)).toBeNull();
 s.foundationJourney.whereabouts='returned';s.social.gender='female';expect(covenantMeal(s)).toBeNull();
});
it('礼庭交谈只包含真实来客，护渡开始后不把人留在旧庭院',()=>{
 const s=base();s.realm=3;s.nascentSoul.emerged=true;s.nascentSoul.celebration='formal';s.nascentSoul.guests=['苏婉宁'];
 expect(ceremonyConversation(s,'苏婉宁')).toHaveLength(2);expect(ceremonyConversation(s,'尹照川')).toEqual([]);
 expect(ceremonyOpening(s,'苏婉宁')).toContain('恭喜你');
 expect(ceremonyConversation(s,'苏婉宁')[0]?.speech).toContain('等你亲口说这句');
 s.nascentSoul.ability='surveyed';expect(ceremonyConversation(s,'苏婉宁')).toEqual([]);
 expect(ceremonyConversation(s,'苏婉宁',true)).toHaveLength(2);
 expect(ceremonyOpening(s,'苏婉宁',true)).not.toBe('');
 expect(ceremonyConversation(s,'尹照川',true)).toEqual([]);
 s.nascentSoul.ability='done';
 expect(ceremonyOpening(s,'苏婉宁',true)).toContain('留了一角空着');
 expect(ceremonyConversation(s,'苏婉宁',true)[0]?.speech).toContain('彼岸的新标');
 expect(ceremonyConversation(s,'尹照川',true)).toEqual([]);
 s.foundationJourney.whereabouts='missing';
 expect(ceremonyConversation(s,'苏婉宁',true)).toEqual([]);
 expect(s.nascentSoul.guests).toContain('苏婉宁');
});
it.each([
  ['male', '苏婉宁', '悄悄说给你听', '夫君'],
  ['female', '尹照川', '灯架', '娘子'],
] as const)('礼庭的%s旧友、相许和道侣各有开场，约过终身才用夫妻称呼', (gender, name, privateWords, address) => {
  const s = base();
  s.social.gender = gender;
  s.realm = 3;
  Object.assign(s.nascentSoul, { ceremony: 'none', emerged: true, celebration: 'formal', guests: [name] });
  const opening = () => ceremonyOpening(s, name);
  const reply = () => ceremonyConversation(s, name)[0]!;
  const friend = reply();
  expect(friend.label).toContain('旧友');
  expect(opening()).not.toContain(privateWords);
  s.social.bonded = true;
  expect(opening()).toContain(privateWords);
  expect(opening()).not.toContain(address);
  expect(reply().label).toContain('心上人');
  expect(reply().speech).not.toBe(friend.speech);
  s.foundationJourney.bond = 'covenant';
  expect(opening()).toContain(address);
  expect(reply().label).toContain('道侣');
});

it('夺魁后只在本届会期内现场交谈，取真实末轮对手，无奖励重发',()=>{
 const s=base();s.outerSea.notice=0;s.conclave.location='court';s.conclave.tournament={edition:1,wins:3,result:'champion',championEdition:1};
 const snapshot=JSON.stringify(s);expect(championConversation(s)?.speaker).toBe('程砚舟');expect(JSON.stringify(s)).toBe(snapshot);
 expect(championConversation(s)?.heroFacing).toBe(1);
 s.social.gender='female';
 expect(championConversation(s)?.heroFacing).toBe(-1);
 s.month=624;expect(championConversation(s)).toBeNull();s.month=606;s.conclave.location='vault';expect(championConversation(s)).toBeNull();
});

it('另有出海行程时，旧邀约不能让本人赶回礼庭', () => {
 const s = base();
 s.nascentSoul.contactedAt = s.month;
 expect(nascentGuests(s)).toContain('苏婉宁');
 s.ties = { voyage: {start: s.month} };
 expect(nascentGuests(s)).not.toContain('苏婉宁');
 const row = acquaintances(s).find(r => r.name === '苏婉宁');
 expect(row?.status).toContain('已出行');
 expect(row?.trace).not.toContain('约期还没过');
});
it('相许、各修、暂缓与归还约书在人物簿、贺礼、护渡后再见时各有交代', () => {
 const s = base();
 s.realm = 3;
 s.social.bonded = true;
 Object.assign(s.nascentSoul,{ceremony:'none',emerged:true,celebration:'simple',guests:['苏婉宁']});
 const status = () => acquaintances(s).find(r => r.name === '苏婉宁')?.status;
 expect(status()).toContain('两心相许');
 s.ties = {choice:'apart',decided:s.month};
 expect(status()).toContain('各修其道');
 expect(ceremonyConversation(s,'苏婉宁')[1]?.speech).toContain('各自去修行');
 s.ties.choice = 'wait';
 expect(status()).toContain('暂缓');
 expect(ceremonyConversation(s,'苏婉宁')[1]?.speech).toContain('都点头');
 s.ties.choice = 'release';
 s.social.bonded = false;
 expect(status()).toContain('旧约已还');
 expect(ceremonyOpening(s,'苏婉宁')).toContain('道友');
 expect(ceremonyConversation(s,'苏婉宁')[1]?.speech).not.toContain('一起走');
 s.nascentSoul.ability = 'done';
 expect(ceremonyConversation(s,'苏婉宁',true)[0]?.label).toBe('交接公图');
 expect(stationGreeting(s)).toContain('道友');
});
it('礼庭重访分清道侣和贺崇之妻，北台丧夫后不沿旧宾簿再邀私谈',()=>{
 const s=base();
 s.realm=3;
 const n=s.nascentSoul;
 n.emerged=true;n.celebration='formal';n.guests=['苏婉宁','澄渊宗轮值使者'];
 expect(ceremonyConversation(s,'苏婉宁')[0]?.label).toContain('道侣');
 n.ceremony='none';
 s.ties={voyage:{route:'married',start:s.month-50}};
 expect(ceremonyConversation(s,'苏婉宁')[0]?.speech).toContain('贺崇');
 n.ability='done';
 expect(ceremonyOpening(s,'苏婉宁',true)).toContain('船工');
 for(const feud of ['honor','ambush'] as const){
   s.nascentJourney.war={origin:'thunder',at:s.month,feud,claims:{},losses:{}};
   expect(ceremonyOpening(s,'苏婉宁',true)).toBe('');
   expect(ceremonyConversation(s,'苏婉宁',true)).toEqual([]);
   expect(ceremonyConversation(s,'澄渊宗轮值使者',true)).toHaveLength(2);
   expect(n.guests).toContain('苏婉宁');
 }
});

it.each([
 [1, '程砚舟', '阵钉', '墨点'],
 [2, '纪闻霜', '霜影', '霜声'],
 [3, '程砚舟', '阵钉', '墨点'],
 [4, '叶问苓', '阵盘', '刻度'],
] as const)('第 %i 届末轮对手 %s 按自己的手法回应复盘动作', (edition, name, item, response) => {
 const s = base();
 s.outerSea.notice = 0;
 s.month = conclaveEdition(s, edition)!.openAt + 3;
 s.conclave.location = 'court';
 s.conclave.tournament = { edition, wins: 3, result: 'champion', championEdition: edition };
 const conversation = championConversation(s)!;
 expect(conversation.speaker).toBe(name);
 expect(conversation.opening).toContain(item);
 const review = conversation.choices.find(choice => choice.id === 'reflect')!;
 expect(review.label).toContain(item);
 expect(review.speech).toContain(response);
 expect(new Set([conversation.opening, ...conversation.choices.map(choice => choice.speech)]).size).toBe(4);
});

it('礼后初餐与日后重聚分开，重访保留旧约且不补写婚期',()=>{
 const s=base();s.nascentSoul.covenant.promise='return';
 const saved=JSON.stringify(s);
 const firstMeal=covenantMeal(s,true);
 expect(firstMeal?.title).toContain('礼后共餐');
 expect(firstMeal?.opening).toContain('夫君');
 expect(firstMeal?.choices.find(c=>c.id==='quiet')?.speech).toContain('半碗');
 expect(firstMeal?.background).toContain('meal-vow');
 const reunion=covenantMeal(s);
 expect(reunion?.title).toContain('旧约重聚');
 expect(reunion?.opening).toContain('给你留了饭');
 expect(reunion?.choices.find(c=>c.id==='promise')?.speech).toContain('等你出关，托人捎句话来');
 expect(JSON.stringify(s)).toBe(saved);
});

it('礼庭开场与回礼不同，两宗使者各有自己的护路回应',()=>{
 const s=base();s.realm=3;s.nascentSoul.emerged=true;s.nascentSoul.celebration='formal';
 s.nascentSoul.guests=['衡璇院轮值使者','澄渊宗轮值使者'];
 const saved=JSON.stringify(s);
 for(const guest of s.nascentSoul.guests) expect(ceremonyOpening(s,guest)).not.toBe(ceremonyConversation(s,guest)[0]!.speech);
 expect(ceremonyConversation(s,s.nascentSoul.guests[0]!)[1]!.speech).not.toBe(ceremonyConversation(s,s.nascentSoul.guests[1]!)[1]!.speech);
 for (const guest of s.nascentSoul.guests) {
   expect(ceremonyOpening(s, guest)).toContain('真君');
   expect(ceremonyConversation(s, guest)[0]!.speech).not.toMatch(/道友|明日再谈/);
 }
 expect(ceremonyOpening(s,'未到场者')).toBe('');
 expect(JSON.stringify(s)).toBe(saved);
});

it('旧档名册保留原文，礼庭显示青岳宗执事并能交谈',()=>{
 const s=base();s.realm=3;s.journey.branch='jian';s.nascentSoul.emerged=true;s.nascentSoul.celebration='formal';
 s.nascentSoul.guests=['听松宗当值执事'];
 expect(nascentGuests(s)).toContain('青岳宗当值执事');
 expect(courtGuests(s)).toEqual(['青岳宗当值执事']);
 expect(ceremonyConversation(s,'青岳宗当值执事')[0]?.speech).toContain('替剑院收下');
 expect(ceremonyOpening(s,'听松宗当值执事')).toContain('门中');
 expect(s.nascentSoul.guests).toEqual(['听松宗当值执事']);
});
it('青岳宗执事带回各院近况，衡璇使者记得席间已答复的职责',()=>{
 const s=base();s.realm=3;s.nascentSoul.emerged=true;s.nascentSoul.celebration='formal';
 s.nascentSoul.guests=['青岳宗当值执事','衡璇院轮值使者'];
 const guest='青岳宗当值执事';
 expect(ceremonyOpening(s,guest)).toContain('门中');
 s.journey.branch='dan';expect(ceremonyConversation(s,guest)[1]!.speech).toContain('药坪');
 const danReply=ceremonyConversation(s,guest)[0]!;
 s.journey.branch='jian';
 const [reply,school]=ceremonyConversation(s,guest);
 expect(reply).toMatchObject({id:'greeting',label:'托执事向剑院回礼'});
 expect(reply!.speech).toContain('替剑院收下');
 expect(reply!.speech).not.toBe(danReply.speech);
 expect(school!.speech).toContain('护路的灯');
 s.nascentSoul.office='accepted';expect(ceremonyConversation(s,'衡璇院轮值使者')[1]!.speech).toContain('应下');
 s.nascentSoul.office='declined';expect(ceremonyConversation(s,'衡璇院轮值使者')[1]!.speech).toContain('谢过');
 s.nascentSoul.ability='done';
 expect(ceremonyConversation(s,guest,true)[0]?.speech).toContain('带回剑院');
 s.journey.branch='dan';
 expect(ceremonyConversation(s,guest,true)[0]?.speech).toContain('药坪有几位要过渡的药工');
});

it('舟队靠岸后仅回礼庭才谈回执，衡璇院记得玩家应下的镇界之约', () => {
  const s = base(), guest = '衡璇院轮值使者';
  s.realm = 3;
  Object.assign(s.nascentSoul, { emerged: true, celebration: 'formal', ability: 'done', office: 'accepted', guests: [guest] });
  expect(ceremonyConversation(s, guest)).toEqual([]);
  expect(ceremonyOpening(s, guest)).toBe('');
  expect(ceremonyConversation(s, guest, true).find(choice => choice.id === 'duty')?.speech).toContain('席间应下的镇界之约');
});
