import { guestName } from "./guest-name";
import type { State } from '../world';
import { companionContact } from './contact';
export interface Covenant {
  meeting: 'none'|'remember'|'listen';
  form: 'none'|'quiet'|'friends';
  token: 'none'|'map'|'cord';
  promise: 'none'|'return'|'letters';
  witnesses: string[];
}
export type CovenantChoice =
  | {kind:'covenant'; topic:'meeting'; choice:'remember'|'listen'}
  | {kind:'covenant'; topic:'form'; choice:'quiet'|'friends'}
  | {kind:'covenant'; topic:'token'; choice:'map'|'cord'}
  | {kind:'covenant'; topic:'promise'; choice:'return'|'letters'};
export type CovenantRenewal = { kind: "ceremony"; choice: "renew"; reply?: "listen" };
export const freshCovenant = ():Covenant => ({meeting:'none',form:'none',token:'none',promise:'none',witnesses:[]});
export function validCovenant(c:Covenant) {
 return !!c && ['none','remember','listen'].includes(c.meeting) && ['none','quiet','friends'].includes(c.form) && ['none','map','cord'].includes(c.token) && ['none','return','letters'].includes(c.promise) && Array.isArray(c.witnesses) && c.witnesses.length<=12 && new Set(c.witnesses).size===c.witnesses.length && c.witnesses.every(x=>typeof x==='string'&&x.length<=80);
}
export const covenantReady = (c:Covenant) => [c.meeting,c.form,c.token,c.promise].every(v=>v!=='none');
export const partnerName = (s:State) => s.social.gender==='male'?'苏婉宁':'尹照川';
export function covenantRenewalChoices(s: State): { label: string; action: CovenantRenewal }[] {
  const promise = s.nascentSoul.covenant.promise;
  return [
    {
      label: promise === "return" ? "重提出关后寄平安信的约定"
        : promise === "letters" ? "重提远行前互留信路的约定"
        : s.foundationJourney.contact === "station" ? "指一指旧图上的旅亭，续下旧约"
        : s.foundationJourney.contact === "letters" ? "对一对旧信的投递处，续下旧约"
        : "对一对旧约上写的去处，续下旧约",
      action: { kind: "ceremony", choice: "renew" },
    },
    {
      label: "问起对方下一程，再一同收好旧约",
      action: { kind: "ceremony", choice: "renew", reply: "listen" },
    },
  ];
}

export function covenantKeepsake(s: State) {
  const { token } = s.nascentSoul.covenant;
  if (token === "map") return "两份旧图";
  if (token === "cord") return "两截素绳";
  return "当年交换的信物";
}

export function covenantMemory(s:State) {
 if(s.social.gender!=='male') return '你们在灯下慢慢说起各自走过的路。';
 const q=s.foundationJourney;
 if(q.target==='companion' && q.rescue===4 && q.won.includes('rescue')) return '你提起古道断讯的那一夜：你在外侧送进绳索，她在石室里标出落点。最后一步踏空时，是她拉住了你。';
 if(q.heroine.map!=='none') return '她展开重订过的路图，指腹停在你们一同改过的那段线旁。';
 return '你把旧日同行的事慢慢说起，她听着，偶尔补上一处你记岔的细节。';
}
export function covenantChoiceText(s: State, a: CovenantChoice): string {
  const su = s.social.gender === "male";
  if (a.topic === "meeting") {
    if (a.choice === "remember") return covenantMemory(s) + (su
      ? "苏婉宁拿手指在桌上画了个圈。“你看，咱俩绕了这么远，末了还是坐在一张桌前。你再往我这边挪挪呀。”"
      : "尹照川拨亮灯芯。“从前夜里点灯，总得等人回个信号才敢歇。如今一抬头就能瞧见你了。”");
    return su
      ? "你问苏婉宁这些年过得如何。她展开一卷水图，指着一处密密麻麻的墨点。“有一年守在这儿，潮落一回，我就画一笔。你瞧，快把纸戳穿了。”你把茶盏挪开。“下回带我去看看？”"
      : "你问尹照川下一程的打算。他把袖里的修单摊开，挨个点给你看。“我还想去看看这些旧阵。你若也有想去的地方，咱们对一对，兴许有一段顺路呢。”";
  }
  if (a.topic === "form") {
    if (a.choice === "quiet") return (su
      ? "苏婉宁掩了院门。“今晚就咱们俩吧。我有些话，当着旁人的面可说不出口。”"
      : "尹照川把两盏灯挪到一处。“就这么坐着说吧。人一多，我连手都不知道该往哪儿放。”") + "你将客席收在檐下，只留一张小案。";
    return "你们一同写下愿意相邀的名字，只请仍能联系上的旧识。" + (su
      ? "苏婉宁在帖尾又添了一行。“人来就好，不许带礼。谁带了，谁留下洗茶盏！”"
      : "尹照川把名字又数了一遍。“替我添一句，请他们来喝盏茶，千万别破费。”");
  }
  if (a.topic === "token") {
    if (a.choice === "map") return "你裁下随身旧图的一角，照着同一条归路描成两份。" + (su
      ? "苏婉宁把两张图拼了拼。“往后河道改了，咱俩就回来重画。可别光顾着赶路，把我落下了。”"
      : "尹照川把两份图叠在灯下。“瞧，连这道弯都合得上。以后我摊开图，就知道你手里也有这么一张。”");
    return "你将两截素绳并在案上，一人系一结。" + (su
      ? "苏婉宁把绳结藏进袖口，又露出一小截。“还是叫人瞧见吧。要是有人问，我就说是你给系的。”"
      : "尹照川轻轻扯了扯。“系紧了么？让我再看一眼。别的丢了也罢，这个可丢不得。”");
  }
  return a.choice === "return"
    ? "你说：“往后闭长关，先留个归处。出关就给你报平安，等见了面，咱俩好好吃顿饭。”" + (su
      ? "苏婉宁伸出小指。“那就说定啦。可不许人还带着伤，信里倒写个一切安好。”"
      : "尹照川点头。“受了伤也跟我说。我能去接你，别一个人硬赶路。”")
    : "你说：“咱们各自出门，换了落脚处就捎个信吧。省得信走了几个月，又回到自己手上。”" + (su
      ? "苏婉宁把两处信驿圈起来。“好呀。万一没收到，先去驿里问一声，别急着满山找我。”"
      : "尹照川把两处驿名各抄了两遍。“咱俩一人收一份。遇上断信，先托驿使打听，别贸然进山。”");
}
export function covenantCeremonyText(s:State,choice:string, reply?: CovenantRenewal["reply"]):string {
 const c=s.nascentSoul.covenant,name=partnerName(s);
 const token=covenantKeepsake(s);
 const su = s.social.gender === "male";
 switch(choice){
 case 'discuss': {
  const back = s.realm === 3 && s.nascentSoul.emerged;
  if (su) {
    const greeting = back ? "你如今平安出关，我总算敢把这两张纸拿出来了。" : "你这次长关要闭多久呀？算了，先别猜。";
    return `苏婉宁按住纸角。“${greeting}这张写请谁来。底下那张……哎，别翻呀，先说说咱俩往后见不着面，怎么叫对方放心？”`;
  }
  const greeting = back ? "你出关了，正好帮我拿个主意。" : "趁你还没闭关，我想跟你商量件事。";
  return `尹照川把笔递过来，又收回去蘸了蘸墨。“${greeting}请谁来都好说。我常在外头修阵，你要是找不着我，咱们把信留在哪儿好？”`;
 }
 case 'witness': {
  const audience = c.form === "friends"
    ? c.witnesses.length ? c.witnesses.map(guestName).join("、") + "在案旁落座。" : "你们将旧友的回帖收好，仍在灯前行礼。"
    : "院门轻掩，潮声贴着墙根过去。";
  const vow = s.social.gender === "female"
    ? c.promise === "return"
      ? "“出关先来一封平安信。等你回来，我把饭菜温在灶上，咱俩一块儿吃。”"
      : "“我每换一处落脚地，就先写封信给你。你也别嫌麻烦，叫我知道该往哪儿寄。”"
    : c.promise === "return"
    ? "“出关先来一封平安信。等你到了家，哪怕半夜也敲门，我给你留饭。”"
    : "“我换了落脚处，先给你寄新地址。你改了路，也记得把信路划给我看。”";
  return `${audience}${name}和你交换了${token}，将约书上先前商定的那一行指给你看。${vow}你接过笔，在那一行下面落了名。${name}也在你名字旁落了款。`;
 }
 case 'meal': return `你们收好${token}和约书，挨着坐下来吃饭。两双筷子一同落下，结契礼成。${c.promise==='letters'?'席间又对了一遍两处信驿的名字。':''}`;
 case 'renew': {
  const opening = `${name}把${token}放在案上，将两人的旧约摊开。`;
  if (reply === "listen") {
    const road = s.social.gender === "male"
      ? "苏婉宁沿图上的支汊划了一道：“这段要等低潮再量。我到了渡边，就托人捎个信。”"
      : "尹照川翻过修单，敲了敲角上的阵纹：“这一处还缺半纹。等我把阵补完，就从山下递信来。”";
    return `${opening}你问起下一程。${road}等${name}说完，你把旧约折回原来的折痕。你们各自收回信物。`;
  }
  const answer = c.promise === "return"
    ? s.social.gender === "male"
      ? "你提起出关后的平安信。苏婉宁笑着碰了碰你的茶盏。“夫君，那顿饭可还欠着呢。今晚就补上吧？”"
      : "你提起出关后的平安信。尹照川往灶边看了一眼。“娘子，饭还温着呢。咱们先吃，吃完了慢慢说。”"
    : c.promise === "letters"
      ? su
        ? "你指了指旧信上的投递处。苏婉宁翻到约书背面。“夫君，给我多留几行呀。这一路我还想多走几个渡口呢。”"
        : "你指了指旧信上的投递处。尹照川把约书折出一道印子。“娘子，往后我换了住处，就写在这道折痕底下。你一翻就能找着。”"
      : s.foundationJourney.contact === "station"
        ? su
          ? "你指着旧图上的云栈旅亭。苏婉宁提笔添了几笔。“瞧，我把亭子画大了些。这下总该一眼就找着了吧？”"
          : "你指着旧图上的云栈旅亭。尹照川点点头。“还是这儿。修阵慢了，怕你白等，我就先托亭主捎句话。”"
        : s.foundationJourney.contact === "letters"
          ? su
            ? "你们翻过旧信封。苏婉宁摸着封背的记号。“你说，当年送信的药队还认不认得我这手字？”"
            : "你们翻过旧信封。尹照川把封背的记号描深了些。“再磨下去，怕药队认不出了。往后还请他们捎信吧。”"
          : su
            ? "你顺着旧纸上的两行地名读下去。苏婉宁拿笔追着你的手指。“念慢些呀。我还想在你那一行旁边添个小渡口呢。”"
            : "你顺着旧纸上的两行地名读下去。尹照川把灯移近些。“我那一行还得添个渡口。你呢，还是老地方么？”";
  return `${opening}${answer}你们将约书折好，各自拿回信物。`;
 }
 case 'defer': {
   if (!su) return "尹照川将笔洗净，搁回架上。“慢慢想吧。回去那段路黑，等我把灯取下来，送你一程。”你们仍照原先的信路往来。";
   const contact = companionContact(s);
   if (!contact.reliable || !contact.availableForMeeting || !(contact.present || contact.invitationCurrent))
     return "你收起案上的纸笔。等下回见了苏婉宁，再当面商量。";
   if (s.foundationJourney.bond === 'covenant') return "苏婉宁把旧约收回匣里。“夫君，这两行字我都能背了。咱们改日慢慢看。”";
   if (c.form !== 'none' || c.token !== 'none' || c.promise !== 'none')
     return "苏婉宁把商量好的几样一一记下，搁下笔。“今儿就说到这儿吧。下回接着这一行写，可别叫我从头抄呀。”";
   return "苏婉宁把纸扣在桌上。“嗯……那就再等等吧。你可别连信也不写了啊。”";
 }
 default:return su && s.realm === 3
   ? '你把往后收信的渡口记在薄笺上，折好交给信驿。'
   : '你在灯前整理行囊，把长关的去向写清，交给渡口信驿。';
 }
}
export function covenantReturnText(s:State) {
 const c=s.nascentSoul.covenant;
 return c.promise==='return'?'你照约先寄出平安信，问那顿家常饭可还留着。':c.promise==='letters'?'你将新的落脚处写入信中，沿约定的信驿送出。':'你循旧有信路，送出一封平安信。';
}
