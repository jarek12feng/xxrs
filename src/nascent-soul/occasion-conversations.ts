import { dutyEnvoy, guestName } from "./guest-name";
import type { State } from '../core';
import { companionIntimacy } from '../companion-voice';
import { withdrew } from '../nascent-journey/fourth/consequence';
import { companionContact } from './contact';
import { bereaved, married, formalSuExchange } from '../ties/record';
import type { OccasionChoice } from "../presentation/occasion";
export function covenantMeal(s: State, justMarried = false) {
  const contact=companionContact(s);
  if(s.status!=='alive'||s.pending||s.social.gender!=='male'||s.realm<2||s.nascentSoul.ceremony!=='married'||!contact.reliable||!contact.availableForMeeting||!(contact.present||contact.invitationCurrent))return null;
  const promise = s.nascentSoul.covenant.promise;
  const strained = withdrew(s.nascentJourney?.fourth);
  return {
    background:justMarried ? '/art/ceremony-life/meal-vow.webp' : `/art/ceremony-life/meal-${s.realm===3?'nascent':'golden'}-v1.webp`,
    title:justMarried ? '灯下家常 · 礼后共餐' : '灯下家常 · 旧约重聚',speaker:'苏婉宁',
    opening:justMarried ? '夫君，低些头。先尝一口，仔细烫。' : strained ? '给你留了饭。坐下吃吧，今夜咱们先不谈船上的事。' : '夫君，回来啦？我给你留了饭，快趁热吃。',
    choices:[
      {id:'road',label:'问起她下一程想去哪里',speech:strained ? '我带船工去侧堤。护航的事，还是照渡房的规矩来吧。' : '我想等退潮再去一趟侧堤。水退下去，才看得清石桩底下冲成了什么样。'},
      promise === 'none'
        ? {id:'promise',label:'问往后把信寄到哪里',speech:'先寄到古渡吧。我要是走远了，就托船家捎话给你。'}
        : {id:'promise',label:'说起灯前的约定',speech:promise==='return'
          ? s.nascentSoul.emerged
            ? '下回出关，照旧先捎句话来。要是赶不及吃晚饭，我就把你那一碗温在灶上。'
            : '等你出关，托人捎句话来。见了面，我想听听这回是怎么过的。'
          : '我在哪儿落脚，就从哪儿给你寄信。你换了地方，也告诉我。'},
      justMarried
        ? {id:'quiet',label:'就着她的手喝一口，挨近些坐',speech:'慢点儿呀，刚才还说烫呢。给我也留半碗尝尝。'}
        : {id:'quiet',label:'夹一筷菜，慢慢吃饭',speech:strained ? '……还热么？要不我再去温一温。' : '这盘你多吃两口。咸不咸？我刚才手一抖，多搁了半勺盐。'},
    ] satisfies OccasionChoice[],
  };
}
export function courtGuests(s: State, visitingCourt = false): string[] {
  const guests = [...new Set(s.nascentSoul.guests.map(guestName))];
  // Keep the guest book intact. A later visit reflects who still receives us.
  if (bereaved(s) || s.ties?.loss && married(s)) return guests.filter(name => name !== '苏婉宁');
  if (!visitingCourt && s.social.gender !== 'male') return guests;
  const contact = companionContact(s);
  if (contact.reliable && contact.availableForMeeting && (contact.present || contact.invitationCurrent)) return guests;
  return guests.filter(name => name !== '苏婉宁' && name !== '尹照川');
}
export function ceremonyConversation(s: State,name:string, visitingCourt = false):OccasionChoice[] {
  name = guestName(name);
  const { ability, celebration, emerged, office } = s.nascentSoul;
  if (ability !== 'none' && !visitingCourt) return [];
  if(s.status!=='alive'||s.pending||!emerged||!['formal','simple'].includes(celebration)||!courtGuests(s,visitingCourt).includes(name))return [];
  if (name === '苏婉宁' || name === '尹照川') {
    const wanning = name === '苏婉宁';
    if (wanning && married(s)) return [
      ability === 'done'
        ? { id:'safe', label:'核对两岸的潮图', speech:'新标比旧图上偏了三尺。我在这里落款，你把这张送去渡房吧。' }
        : { id:'safe', label:'向她报平安', speech:'平安就好。这封贺帖上有我和贺崇两个人的名字，你收好。' },
      { id:'road', label:'问起下一趟船', speech:'我领头舟。潮水一到就走，今日不留席了。' },
    ];
    const intimacy = companionIntimacy(s);
    const companion = intimacy === 'spouse';
    if (wanning && formalSuExchange(s)) {
      if (ability !== 'done' && !withdrew(s.nascentJourney?.fourth)) return [
        {id:'safe', label:'拱手回礼', speech:'道友平安出关，我也好回去报个信。贺帖上还有几位药工的名字，请收下。'},
        {id:'road', label:'问起药路近况', speech:'雨后冲坏的石阶补好了。我把新图交给了领队，进山的人沿图走就好。'},
      ];
      return [
        {id:'safe', label:'交接公图', speech:'请道友在这里落印，渡房还等着收图。'},
        {id:'road', label:'问起下一班船', speech:'值守的船工在岸边。道友去问他吧。'},
      ];
    }
    if (wanning && intimacy === 'beloved' && s.ties?.choice === 'apart') return [
      ability === 'done'
        ? {id:'safe',label:'把彼岸的水线画给她',speech:'你记下靠岸的地方，我添上回来的路。两张接起来，正好一来一回。'}
        : {id:'safe',label:'坐到她身边，报一声平安',speech:'嗯。……手还这么凉？茶给你暖着呢。等我下回出关，也头一个告诉你。'},
      {id:'road',label:'问她下一程去哪儿',speech:'我还要沿下游走一趟。咱们照旧，各自去修行。谁先回来，谁就去渡口接人，好不好？'},
    ];
    if (wanning && intimacy === 'beloved' && (s.ties?.choice === 'wait' || s.nascentSoul.ceremony === 'deferred')) return [
      ability === 'done'
        ? {id:'safe',label:'挪开茶盏，摊开新图',speech:'让我看看你把船接到了哪儿。呀，这道弯我认得，原来从对岸看是这个样子。'}
        : {id:'safe',label:'伸手让她看看',speech:'你把手翻过来，我看看。……好啦，这回我信了。'},
      {id:'road',label:'问起收好的约书',speech:'我夹在那本旧图里了。等哪天咱俩都点头，再一块儿拿出来。今日是来贺你出关的，陪我喝盏茶吧。'},
    ];
    return [
      ability === 'done'
        ? { id: 'safe', label: intimacy === 'ordinary' ? '与旧友对照护渡的航图' : '挨着坐下，一起看航图', speech: wanning
          ? companion ? '夫君，帮我按住图角呀。再让风吹一下，我刚描的彼岸的新标又要歪了。' : '搭把手，帮我按住图角吧。我把彼岸的新标描进来，下回就从这里接着画。'
          : '你看，岸上这一划，正对着测杆的刻口。下回再去找水底的旧阵，我也先在岸上刻一道。' }
        : { id: 'safe', label: companion ? '向道侣报平安' : intimacy === 'beloved' ? '向心上人报平安' : '向旧友报平安', speech: wanning
          ? companion ? '我就等你亲口说这句呢。今夜早点回来好不好？我想跟你单独坐一会儿。' : intimacy === 'beloved' ? '他们都说你平安，可我总得亲眼瞧瞧才放心。真没受伤？' : '平安就好！你可得给我讲讲，最后那道雷是怎么过的？'
          : companion ? '娘子，我把你那盏灯修了三遍。其实头一遍就亮了，我实在坐不住。'
            : intimacy === 'beloved' ? '你说平安，我就信。……让我再握一会儿，好么？我的手还在抖。'
            : '好！我在外头数雷声，数到第三道，灯就灭了。你在里头听得见么？' },
      { id: 'road', label: '问起往后的路', speech: wanning
        ? '我还想把图上没核准的几处走一遍。你若也往那边去，就一起走。'
        : '等有人接手这几盏灯，我就背上工具去看看那些古阵。' },
    ];
  }
  if (name === dutyEnvoy) {
    const sword = s.journey.branch === 'jian';
    const greeting = ability === 'done'
      ? { id: 'greeting', label: '托执事带回护渡的消息', speech: sword
        ? '我把您的渡图带回剑院。等晚课一散，就考考那几个领队的弟子，瞧他们知不知道在哪儿收桨、在哪儿接人。'
        : '药坪有几位要过渡的药工，正愁认不清这道水线。前辈，容我描一份，带给领队的师兄。' }
      : sword
        ? { id: 'greeting', label: '托执事向剑院回礼', speech: '前辈太客气了，我就替剑院收下这份回礼。等晚课一散，那帮小家伙准得围着我问个没完。' }
        : { id: 'greeting', label: '托他捎句平安', speech: '弟子们临行前还托我打听您的消息呢。我回山就告诉他们，前辈一切安好。' };
    return [
      greeting,
      {id:'school',label:'问起山门近况',speech:s.journey.branch==='dan'?'昨儿药坪上起了雾。还没等我开口，那几个小弟子就把药筛搬进棚了。您得空也回山坐坐吧。':'护路的灯昨夜刚换过灯芯。从前跟在队尾那几个小弟子，如今都敢提着灯走头一个了。'},
    ];
  }
  if (ability === 'done') {
    if (name === '澄渊宗轮值使者') return [
      { id: 'greeting', label: '回礼，问界锚可还稳固', speech: '掌尺使捎话来了。昨夜又起了逆涌，界锚半寸也没挪。' },
      { id: 'duty', label: '请使者指出靠岸的水线', speech: '劳驾压一下图角。笔尖这道弯，便是回流贴着岸打转的地方。舟过了那段水，掌舵的沿这条水线靠岸，缆绳一抛，岸上便接住了。' },
    ];
    return [
      { id: 'greeting', label: '拱手谢过使者', speech: '真君客气了。两岸的掌尺使都在簿上落了印，您看，就在这儿。' },
      { id: 'duty', label: '对照测绘簿上的彼岸路标', speech: '这道刻痕是彼岸新立的标，旁边抄了登岸的读数。' + (office === 'accepted'
        ? '真君席间应下的镇界之约，两岸都已落印。界锚若有异动，我们便燃符相请。'
        : '定界那一页记下了真君的名字。镇界之约，照席间所议留白。') },
    ];
  }
  if (name === '澄渊宗轮值使者') return [
    {id:'greeting',label:'回礼致谢',speech:celebration === 'simple'
      ? '在下以茶代酒，贺真君平安出关。茶还是热的，请。'
      : '真君不必多礼。临行前，守堤的弟子托我代敬一杯贺酒。'},
    {id:'duty',label:'问界锚该落在何处',speech:'真君请看，主潮下的阵纹断在回水湾。对岸的影子足有上百道。要打入界锚，得先认出真岸。'},
  ];
  return [
    {id:'greeting',label:'回礼致谢',speech:'在下回院时，定把真君平安出关的消息带到。'},
    {id:'duty',label:'问起两岸镇界之约',speech:office==='accepted'?'真君应下镇界之约，两岸阵师便有了倚仗。巡渡自有弟子。唯有界锚动摇，才敢燃符惊动真君。':'真君已谢过镇界之邀，两岸自会另请高人。若想亲试分神之术，我这儿还有一幅潮图。'},
  ];
}

/** An arrival greeting is distinct from the response to the player's first choice. */
export function ceremonyOpening(s: State, name: string, visitingCourt = false): string {
  name = guestName(name);
  if (!ceremonyConversation(s, name, visitingCourt).length) return "";
  if (name === '苏婉宁' && withdrew(s.nascentJourney?.fourth) && !married(s)) return '道友，公图交接完我就回渡房了。';
  if (name === '苏婉宁' && married(s)) return s.nascentSoul.ability === 'done'
    ? '我替两岸的船工来取一份新图。道友，借笔一用。'
    : '恭喜道友出关。渡口还等着开船，我来送一封贺帖。';
  if (name === '苏婉宁' && formalSuExchange(s)) return s.nascentSoul.ability === 'done'
    ? '我替渡房来取新图。劳道友核一核图上的水线。'
    : '恭贺道友出关。山里托我带了封贺帖来。';
  const intimacy = companionIntimacy(s);
  if (name === '苏婉宁' && intimacy === 'spouse') return s.nascentSoul.ability === 'done'
    ? '夫君，我在图上留了一角空着。你坐过来，把接船的那一段画给我看呀。'
    : '夫君，恭喜你呀。……我本来还备了好些贺词，见了你，一句也想不起来了。';
  if (name === '尹照川' && intimacy === 'spouse') return s.nascentSoul.ability === 'done'
    ? '娘子，坐我身边来。你说的那道回流，是不是在这儿？'
    : '娘子，总算能凑近看看你了。手还麻不麻？';
  if (intimacy === 'beloved' && name === '尹照川') return s.nascentSoul.ability === 'done'
    ? '往我这边挪挪。图上这道水线，咱俩合着量一回。'
    : '可算见着你了！手给我……那天最后一道雷落下来，我险些把灯架捏断了。';
  if (intimacy === 'beloved' && name === '苏婉宁' && s.ties?.choice === 'apart')
    return s.nascentSoul.ability === 'done' ? '你走的那一岸，我还没去过呢。把图借我看一眼？' : '我从下游赶回来，船还没系稳，就听见岸上有人喊你出关了。可算见着你啦。';
  if (intimacy === 'beloved' && name === '苏婉宁' && (s.ties?.choice === 'wait' || s.nascentSoul.ceremony === 'deferred'))
    return s.nascentSoul.ability === 'done' ? '你可回来啦。杯子压着图角呢，先别急着抽。' : '先别急着回礼。让我看看，最后那道雷可伤着你了？';
  if (intimacy === 'beloved' && name === '苏婉宁') return s.nascentSoul.ability === 'done'
    ? '挨着我坐吧。潮图上还缺一笔，特意留着等你一起添的。'
    : '你来啦！我方才还在纸上写贺词。……先别看，末尾那两句，我想悄悄说给你听。';
  if (s.nascentSoul.ability === 'done') {
    if (name === '衡璇院轮值使者') return '真君来得正好。彼岸立的标，已描进这册测绘簿。';
    if (name === '澄渊宗轮值使者') return '两岸已经贯通。真君请看，这是掌尺使刚送来的潮图。';
    if (name === dutyEnvoy) return '前辈，山门里都盼着护渡的消息呢。您可有话要我捎回去？';
    if (name === '苏婉宁') return '来，坐我这边。我的图摊开了，留了一角空着。';
    if (name === '尹照川') return '你也来了。测绘簿正翻到落脚的那一页，坐下一起看看？';
  }
  if (name === '衡璇院轮值使者') return '在下奉衡璇院之命，恭贺真君渡过三重天劫。敝院的贺函，请真君亲启。';
  if (name === '澄渊宗轮值使者') return '澄渊宗遣在下前来道贺。真君，这是敝宗的贺函，底下那卷是渡口送来的潮图。';
  if (name === dutyEnvoy) return '我替门中弟子恭贺前辈结婴！还带了些山里的茶，您尝尝，可还是从前的味道？';
  if (name === '苏婉宁') return '恭喜你。听别人说了许多遍，我还是想自己来看看。';
  if (name === '尹照川') return '恭喜。我一路上想着该怎么贺你，见着人了，倒只想问你还好么。';
  return '';
}
