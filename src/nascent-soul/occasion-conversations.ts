import type { State } from '../core';
import { companionContact } from './contact';
import type { OccasionChoice } from "../presentation/occasion";
export function covenantMeal(s: State, justMarried = false) {
  const contact=companionContact(s);
  if(s.status!=='alive'||s.pending||s.social.gender!=='male'||s.realm<2||s.nascentSoul.ceremony!=='married'||!contact.reliable||!contact.availableForMeeting||!(contact.present||contact.invitationCurrent))return null;
  return {
    background:`/art/ceremony-life/meal-${s.realm===3?'nascent':'golden'}-v1.webp`,
    title:justMarried ? '灯下家常 · 礼后共餐' : '灯下家常 · 旧约重聚',speaker:'苏婉宁',
    opening:justMarried ? '刚才说得郑重，饭倒险些凉了。先吃吧，今夜不赶路。' : '饭还温着。先坐下吃些，路上的事，我们慢慢说。',
    choices:[
      {id:'road',label:'问起她下一程想去哪里',speech:'我还想沿着潮岸走一走。图上画得齐整的地方，脚下未必好走。等有了打算，我先告诉你。'},
      {id:'promise',label:'说起灯前的约定',speech:s.nascentSoul.covenant.promise==='return'?'长关出来，先回一封信。路远也不妨事，知道你平安，这顿饭就等得。':'换了住处，记得留下信路。收不到信时先问清楚，别一个人急着闯险地。'},
      {id:'quiet',label:'夹一筷菜，慢慢吃饭',speech:'这道菜还热着。外头的潮声，留到吃完再听。'},
    ] satisfies OccasionChoice[],
  };
}
export function courtGuests(s: State, visitingCourt = false): string[] {
  const guests = s.nascentSoul.guests;
  if (!visitingCourt) return guests;
  const contact = companionContact(s);
  if (contact.reliable && contact.availableForMeeting && (contact.present || contact.invitationCurrent)) return guests;
  return guests.filter(name => name !== '苏婉宁' && name !== '尹照川');
}
export function ceremonyConversation(s: State,name:string, visitingCourt = false):OccasionChoice[] {
  const { ability, celebration, emerged, office } = s.nascentSoul;
  if (ability !== 'none' && !visitingCourt) return [];
  if(s.status!=='alive'||s.pending||!emerged||!['formal','simple'].includes(celebration)||!courtGuests(s,visitingCourt).includes(name))return [];
  if (name === '苏婉宁' || name === '尹照川') {
    const wanning = name === '苏婉宁';
    return [
      ability === 'done'
        ? { id: 'safe', label: '与旧友对照护渡的航图', speech: wanning
          ? '替我按住图角。我把彼岸的新标描进来。下次走到这里，就从这一笔接着画。'
          : '这边画着水线，岸上那一划是测杆的刻口。下回去看河里的旧阵，我也先上岸找个准头。' }
        : { id: 'safe', label: '向旧友报平安', speech: '能看见你站在这里，比听见多少贺词都好。先把气息养稳，路可以慢慢走。' },
      { id: 'road', label: '问起往后的路', speech: wanning
        ? '我还想把图上没核准的几处走一遍。你若也往那边去，就一起走。'
        : '远处的古阵，我还想去看看。等这里的灯有人接手，我便收拾工具动身。' },
    ];
  }
  if (name === '听松宗当值执事') {
    const sword = s.journey.branch === 'jian';
    const greeting = ability === 'done'
      ? { id: 'greeting', label: '托执事带回护渡的消息', speech: sword
        ? '回来领队的弟子刚轮过晚课。我把你的渡图带回剑院，叫他们指一指，在哪里收桨，在哪里接人。'
        : '药坪有过渡的药工。你护舟时辨出的这道水线，我抄给他们领队的师兄。' }
      : sword
        ? { id: 'greeting', label: '托执事向剑院回礼', speech: '这一礼，我替剑院收下了。待我回山，就在晚课散后告诉他们：我亲眼见着你出关了，好得很。' }
        : { id: 'greeting', label: '托他捎句平安', speech: '来前山门的弟子们还在问你的消息。如今我亲眼见着了，回去一定把这句平安带到。' };
    return [
      greeting,
      {id:'school',label:'问起山门近况',speech:s.journey.branch==='dan'?'药坪还照旧晒着药，轮值的小弟子已能自己辨出返潮的药叶。你若回山，来棚下坐坐。':'护路的灯昨夜刚换过灯芯，年轻弟子也开始自己领队了。你若回山，还能在院里碰见他们。'},
    ];
  }
  if (ability === 'done') {
    if (name === '澄渊宗轮值使者') return [
      { id: 'greeting', label: '回礼，问舟队可都平安', speech: '掌舵的捎话来了。船都系稳了，测杆一根没折。' },
      { id: 'duty', label: '请使者指出靠岸的水线', speech: '劳驾压一下图角。笔尖这道弯，便是回流贴着岸打转的地方。舟过了那段水，掌舵的沿这条水线靠岸，缆绳一抛，岸上便接住了。' },
    ];
    return [
      { id: 'greeting', label: '拱手谢过使者', speech: '道友客气。送来的测绘簿有两岸的押记，一同看看。' },
      { id: 'duty', label: '对照测绘簿上的彼岸路标', speech: '这道刻痕是彼岸新立的标，旁边抄了登岸的读数。' + (office === 'accepted'
        ? '席间应下的职事，我也已在护路簿上记名。来日护哪一段，再与古渡管事当面议。'
        : '护渡这一页署了道友的名。任职一栏，照席间所议留白。') },
    ];
  }
  if (name === '澄渊宗轮值使者') return [
    {id:'greeting',label:'回礼致谢',speech:'道友不必多礼。今日相贺，往后的事仍各凭本心商议。'},
    {id:'duty',label:'问起古渡护路的事',speech:'主潮横着截住航道，彼岸又有回流。测绘舟可以停在中段回水湾；先看清水势，再定护持之法。'},
  ];
  return [
    {id:'greeting',label:'回礼致谢',speech:'今日得见道友平安出关，便不虚此行。愿道友根基长固，道途渐宽。'},
    {id:'duty',label:'问起古渡护路的事',speech:office==='accepted'?'道友应下的是护路这一程。等到了岸上，先与管事看过水势，再定从哪一段送舟。':'我记得道友已经谢过这桩职事。日后若顺路去看潮，到古渡找管事借一张水图便是。'},
  ];
}

/** An arrival greeting is distinct from the response to the player's first choice. */
export function ceremonyOpening(s: State, name: string, visitingCourt = false): string {
  if (!ceremonyConversation(s, name, visitingCourt).length) return "";
  if (s.nascentSoul.ability === 'done') {
    if (name === '衡璇院轮值使者') return '道友来得正好。彼岸立的标，已描进这册测绘簿。';
    if (name === '澄渊宗轮值使者') return '舟队都靠了岸。来，摊开潮图一同看看。';
    if (name === '听松宗当值执事') return '渡上的消息我已听见了。门中还等我递一封手书，道友可有话捎回山？';
    if (name === '苏婉宁') return '来，坐我这边。我的图摊开了，留了一角空着。';
    if (name === '尹照川') return '你也来了。测绘簿正翻到落脚的那一页，坐下一起看看？';
  }
  if (name === '衡璇院轮值使者') return '衡璇院遣我带来贺函。道友亲历三重天劫，今日得见平安出关，可喜可贺。';
  if (name === '澄渊宗轮值使者') return '澄渊宗的贺函在此。岸边还有些潮务，今日先向道友道贺，待礼毕再谈。';
  if (name === '听松宗当值执事') return '门中托我来道一声贺。上山时带的茶还温着，你歇口气，听我说说近况。';
  return '你终于出关了。先坐下说话，路上的事不急这一刻。';
}
