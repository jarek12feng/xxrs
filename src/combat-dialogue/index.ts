/** Authored speech only. No narration, advice, RNG or saved state belongs in a bubble. */
export interface BattleVoice {
  speaker: string;
  delivery?: '传念';
  opening: string;
  pressured: string;
  discern: string;
  artifact: string;
  repeat: string;
  exchange: readonly string[];
}
const voices: Record<string, BattleVoice> = {
  '顾沧遥': {speaker:'顾沧遥',opening:'道友，容我掸掸靴底的泥。才从堤上下来……好了，请！',pressured:'好家伙，护印守不住了！当心我这掌。',discern:'水底下结的印也瞒不过你？',artifact:'好器物！可惜你腾不出手来接掌了。',repeat:'这一路我接过了，你还有别的么？',exchange:['堤上还缺这份灵材，我得再争一争。','脚下站稳，莫叫一时气急乱了章法。']},
  '纪闻霜': {speaker:'纪闻霜',opening:'我来求凝神旧法。道友，恕我不能相让。',pressured:'嫌我的剑够不着你？再近些。',discern:'好眼力。竟辨得出真剑。',artifact:'法宝来得快，你的下一剑呢？',repeat:'还走旧路？剑不会停在原处。',exchange:['好剑。我记住了。','莫急着看胜负，剑还在手里。']},
  '程砚舟': {speaker:'程砚舟',opening:'请尽力拆阵。我想知道它究竟坏在哪里。',pressured:'原来如此……再来，我换一道阵脚。',discern:'你也在数阵眼？那便各凭本事。',artifact:'器势能压阵，未必能堵住每一条缝。',repeat:'又踩中这三枚。果然没算错！',exchange:['咦，这里怎么会漏了一角？','再打一次，劳驾，还是往刚才那儿打。']},
  '叶问苓': {speaker:'叶问苓',opening:'咱俩校潮图时，你可没见过我拿它来斗法吧？',pressured:'哎呀，墨洇开了。还好，能改！',discern:'你看见那道露纹了。下一道呢？',artifact:'借器引流，也得留心回来的水。',repeat:'还走这儿？你再看看水深。',exchange:['这股力道可得另记一笔。','我还未收笔，且接着看。']},
  '贺崇': {speaker:'贺崇',opening:'这枚玉简能续我的经脉。你若还要争，便过来。',pressured:'嘶……我这手还能使剑！',discern:'瞧准我右腕有伤了，是吧？',artifact:'法器收稳了，我这一剑不会让。',repeat:'还想用这招逼我撒手？',exchange:['你知不知道我等了多少年！','你也有非取不可的缘由？那就凭剑说话。']},
  '祝庭的渡口执卫': {speaker:'渡口执卫',opening:'停步！渡牌未放，谁也不准下阶。',pressured:'渡客都往后退！别挤在阶上！',discern:'少盯着枪尾，顾好你自己。',artifact:'收起法宝！这里还有旁人。',repeat:'想绕过去？站住！',exchange:['我只守这道口，不与你争井里的东西。','别再往前了。']},
  '罗砺 · 护舟刀': {speaker:'罗砺',opening:'先说好啊，我这护舟刀重，抡起来可收不住！',pressured:'好力道！这回我可得站稳了。',discern:'看出我收刀慢了？好眼力。',artifact:'好器物，也让它尝尝护舟刀的分量。',repeat:'哈！你倒比我还认死理！',exchange:['比浪头还硬，倒痛快。','我还站着，接着来！']},
  '周雁回 · 回风剑': {speaker:'周雁回',opening:'你猜这阵风回来的时候，我的剑在哪儿？',pressured:'追得好。可别以为风只转这一回。',discern:'竟没被剑影带走。',artifact:'器光再亮，也遮不住你脚下那一步。',repeat:'你又追来了。',exchange:['哟，这回倒叫你赶上了。','别眨眼，我还没收剑。']},
  '孟照野 · 照石阵': {speaker:'孟照野',opening:'劳驾，挑块石头落脚吧。挑好了可别后悔。',pressured:'阵石移了……我再补一处。',discern:'找得到阵眼，也得走得到。',artifact:'器能破石，你能看见石下那条线么？',repeat:'脚步又落在这里了。',exchange:['怪了，这块石头怎么裂了？','阵还在，你我都别急。']},
  '江问荷 · 长息诀': {speaker:'江问荷',opening:'先把气喘匀了吧。无妨，我等得起。',pressured:'这口气接得好。我也该换一换了。',discern:'你听见我的换息了。',artifact:'器物出手，总还要你自己收回。',repeat:'不肯换气么？我可以等。',exchange:['我还撑得住。道友呢？','嗯，这一口收得真稳。']},
  '邱星罗 · 重整阵步': {speaker:'邱星罗',opening:'我把旧阵拆了重排了一遍。道友，来走几步？',pressured:'阵脚叫你找着了……好，看我换一步。',discern:'眼力不错。那两颗阵星，哪颗先亮的？',artifact:'好，那我便连这道器势一并接住。',repeat:'同样的步子，这一回可行不通。',exchange:['当着这么多人的面，你可别给我留面子。','这一合你占了先。接着来！']},
  '霜角鹿': {speaker:'霜角鹿',delivery:'传念',opening:'止步。幼鹿还在你身后的雪坡上。',pressured:'你要的是石中寒髓……别再追我的族群。',discern:'你看得见雪下的蹄印。',artifact:'收住那道器光，别照向幼鹿。',repeat:'又是这股气息。离它们远些。',exchange:['我不离开这道雪线。','你身上的气息，惊醒了它们。']},
};
export interface SpeechBattle { id:string; turn:number; player:number; enemy:number; enemyMax?:number; enemyName:string; effect:string }
export interface BattleSpeech { speaker:string; text:string; delivery?:'传念' }
/** Call only for committed snapshots. Reopening mid-battle does not invent earlier speech. */
export function battleSpeech(now: SpeechBattle | null, before: SpeechBattle | null, art?: string): BattleSpeech | null {
  if (!now) return null;
  const voice = voices[now.enemyName];
  if (!voice || now.enemy <= 0 || now.player <= 0) return null;
  let text = '';
  if (now.turn === 0 && (!before || before.id !== now.id || before.turn !== 0)) text = voice.opening;
  else if (before && before.id === now.id && now.turn === before.turn + 1) {
    const lost = before.enemy - now.enemy;
    if (now.enemyMax && now.enemy <= now.enemyMax / 2 && before.enemy > now.enemyMax / 2) text = voice.pressured;
    else if (art && ['bellWard','mirrorRay','vialStream','tideCut','sealAnchor','pearlReflect','windSnare'].includes(art) && now.turn % 3 === 1) text = voice.artifact;
    else if (now.effect === before.effect && now.turn % 3 === 0) text = voice.repeat;
    else if (now.effect === 'discern' && lost > 0 && now.turn % 2 === 0) text = voice.discern;
    else if (now.turn % 3 === 0) text = voice.exchange[Math.floor(now.turn / 3) % voice.exchange.length]!;
  }
  return text ? {speaker:voice.speaker,delivery:voice.delivery,text} : null;
}
