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
  '顾沧遥': {speaker:'顾沧遥',opening:'堤上接的是浪，台上接的是招。道友，请。',pressured:'好，护印守不住你了。且试试我的掌。',discern:'眼力不错。这道印，我还以为藏得够深。',artifact:'器物使得稳。让我看看，执器的人站不站得住。',repeat:'这一路我接过了，你还有别的么？',exchange:['我争这份灵材，是要拿回去补堤的。','脚下站稳，莫叫一时气急乱了章法。']},
  '纪闻霜': {speaker:'纪闻霜',opening:'凝神旧法，我也在寻。今日这场，不会让你。',pressured:'长剑的距离被你吃透了……那便近些。',discern:'你看的不是霜影。很好。',artifact:'法宝来得快，你的下一剑呢？',repeat:'还走旧路？剑不会停在原处。',exchange:['这一剑，我记下了。','莫急着看胜负，剑还在手里。']},
  '程砚舟': {speaker:'程砚舟',opening:'请尽力拆阵。我想知道它究竟坏在哪里。',pressured:'原来如此……再来，我换一道阵脚。',discern:'你也在数阵眼？那便各凭本事。',artifact:'器势能压阵，未必能堵住每一条缝。',repeat:'你的习惯，已落在这几枚阵石之间。',exchange:['这一处确有疏漏，不是你侥幸。','别留手，藏着缺口的阵才最害人。']},
  '叶问苓': {speaker:'叶问苓',opening:'潮图是一起校的，台上却要各走各的路。请。',pressured:'水线乱了……无妨，我换一笔。',discern:'你看见那道露纹了。下一道呢？',artifact:'借器引流，也得留心回来的水。',repeat:'同一段潮路，走两次可未必相同。',exchange:['这一下，比图上记的更重。','我还未收笔，且接着看。']},
  '贺崇': {speaker:'贺崇',opening:'这枚玉简能续我的经脉。你若还要争，便过来。',pressured:'再退，就真要把这条路让出去了。',discern:'旧伤是在右腕，可我还握得住剑。',artifact:'法器收稳了，我这一剑不会让。',repeat:'这路剑势，我见过了。',exchange:['我等这卷补脉法，等了很多年。','你也有非取不可的缘由？那就凭剑说话。']},
  '祝庭的渡口执卫': {speaker:'渡口执卫',opening:'停步！渡牌未放，谁也不准下阶。',pressured:'都退远些！别叫他冲进渡客里。',discern:'少盯着枪尾，顾好你自己。',artifact:'收起法宝！这里还有旁人。',repeat:'这条石阶，我比你熟。',exchange:['我只守这道口，不与你争井里的东西。','别再往前了。']},
  '罗砺 · 护舟刀': {speaker:'罗砺',opening:'刀重，收不快。你我都留一分余地。',pressured:'好力道！这回我可得站稳了。',discern:'看出我收刀慢了？好眼力。',artifact:'好器物，也让它尝尝护舟刀的分量。',repeat:'这一刀你见过，我也见过你的招了。',exchange:['比浪头还硬，倒痛快。','我还站着，接着来！']},
  '周雁回 · 回风剑': {speaker:'周雁回',opening:'风从哪边回，剑就从哪边来。请看仔细。',pressured:'追得好。可别以为风只转这一回。',discern:'竟没被剑影带走。',artifact:'器光再亮，也遮不住你脚下那一步。',repeat:'你又追来了。',exchange:['这一回，算你快。','别眨眼，我还没收剑。']},
  '孟照野 · 照石阵': {speaker:'孟照野',opening:'石上有路，路上有阵。请你自己走一趟。',pressured:'阵石移了……我再补一处。',discern:'找得到阵眼，也得走得到。',artifact:'器能破石，你能看见石下那条线么？',repeat:'脚步又落在这里了。',exchange:['这块石，倒叫你照出了裂。','阵还在，你我都别急。']},
  '江问荷 · 长息诀': {speaker:'江问荷',opening:'请。我会等你把一口气走完。',pressured:'这口气接得好。我也该换一换了。',discern:'你听见我的换息了。',artifact:'器物出手，总还要你自己收回。',repeat:'不肯换气么？我可以等。',exchange:['我还撑得住。道友呢？','急处能收，才算自己的功夫。']},
  '邱星罗 · 重整阵步': {speaker:'邱星罗',opening:'旧阵已改。今日再请道友指教。',pressured:'还是让你找到了……这次我不退那一步。',discern:'你果然还记得旧阵的路。',artifact:'好，那我便连这道器势一并接住。',repeat:'同样的步子，这一回可行不通。',exchange:['台下看着呢，你我都莫留遗憾。','这一合，我心服。下一合还未定。']},
  '霜角鹿': {speaker:'霜角鹿',delivery:'传念',opening:'止步。幼鹿还在你身后的雪坡上。',pressured:'你要的是石中寒髓……别再追我的族群。',discern:'你看得见雪下的蹄印。',artifact:'收住那道器光，别照向幼鹿。',repeat:'同一道脚印，雪会记住。',exchange:['我不离开这道雪线。','你身上的气息，惊醒了它们。']},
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
