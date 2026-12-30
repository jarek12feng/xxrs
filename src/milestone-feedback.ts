import { peerArt } from "./second-volume/attire";
import { guestName } from "./nascent-soul/guest-name";
import { crownArt, prizeHint } from "./techniques/earned";
import { suAttire } from './presentation/su-attire';
import { arrayGiftHint } from './expedition/array-current';
import { ceremonyGuests } from './nascent-soul/guest-art';
import type { State } from './core';
import { characterArt, heroArt, characterFlip } from './presentation/art';
import type { SoundCue } from './sound-cues';
export interface MilestoneFeedback {
  kind: 'foundation' | 'golden' | 'covenant' | 'champion' | 'manual' | 'relic' | 'farewell' | 'reunion' | 'ceremony' | 'emergence';
  background?: string;
  horizon?: { image: string; years: number };
  companion?: string;
  companionFacing?: number;
  formal?: boolean;
  guests?: {name: string; art: string}[];
  title: string;
  hero: string;
  seated: string;
  beforeSeated?: string;
  facing?: number;
  token?: "map" | "cord";
  vowAttire?: "golden" | "nascent";
  vowPartner?: "su" | "yin";
  reunionPartner?: "su" | "yin";
  promise?: "return" | "letters";
  atDike?: boolean;
  item?: string;
  championship?: { winner: string; venue: 'sect' | 'conclave' };
  beats: [string, string, string];
}

export const milestoneRevealSounds: Partial<Record<MilestoneFeedback['kind'], SoundCue>> = {
  foundation: 'breakthrough',
  golden: 'golden-breakthrough',
  covenant: 'vow',
  champion: 'victory',
};

// Only committed transitions create a scene; loading or repeating an action cannot replay it.
export function milestoneFeedback(before: State, after: State): MilestoneFeedback | undefined {
  if (before === after || after.status !== 'alive' || before.life !== after.life) return;
  const character = heroArt(after);
  const oldCharacter = heroArt(before);
  const actor = { facing: characterFlip(character, 'idle', 1), beforeSeated: characterArt(oldCharacter, 'meditate'), hero: characterArt(character, 'idle'), seated: characterArt(character, 'meditate') };
  const years = Math.floor((after.limit - before.limit) / 12);
  if (before.realm === 0 && after.realm === 1) return { ...actor, kind: 'foundation', title: '道基初成',
    horizon: { image: '/art/scene2d/qingzhang-pass-v1.webp', years },
    beats: ['一息将尽，丹田里又生出一缕清气。', '灵息自行流转，衣袖上的尘粒一齐浮了起来。', after.expedition.cleared === 2
      ? '青嶂旧阵还在等你。如今道基已稳，可以回去迎战蚀阵木魈。'
      : '青嶂关外，风壁卷着碎石。如今有了道基，可以去试一试那阵山风。'] };
  if (before.realm === 1 && after.realm === 2) return {...actor,kind:'golden',title:'金丹初成',background:'/art/foundation-growth/meridian-retreat.webp',horizon:{image:'/scenes/cloud-frontier.jpg',years},
    beats:['满室灵气一寸寸收拢，烛焰向你倾来。','丹田里一声清鸣，千缕灵光凝作一颗金丹。','云壁那头便是外海。如今可以丹元护体，独自穿过云壁。']};
  if (before.nascentSoul.ceremony !== 'witnessed' && after.nascentSoul.ceremony === 'witnessed') {
    const c = after.nascentSoul.covenant;
    return {...actor,kind:'covenant',title:'灯下结契 · 同行有约',background:'/art/important-scenes/covenant-courtyard.webp',
      companion:after.social.gender === 'male' ? suAttire.ceremony : '/art/companionship/yinzhaochuan-work.webp',
      guests:ceremonyGuests(c.witnesses, after),token:c.token === 'map' ? 'map' : 'cord',
      vowAttire:after.realm === 3 ? 'nascent' : 'golden',
      vowPartner:after.social.gender === 'female' ? 'yin' : 'su',
      promise:c.promise === 'none' ? undefined : c.promise,
      beats:[c.witnesses.length ? '应约的旧识来到灯下，见证你们的心意。' : '院中只留两盏灯，你们相对站定。',c.token === 'map' ? '两份归路图在灯下展开，各自收好对方留下的归途。' : '两截素绳各系一结，彼此收好这份约定。',c.promise === 'return' ? '长关后先报平安，再回来吃饭。礼已成，饭还温着。' : '远行前互留信路，各自仍有要走的山河。礼已成，坐下慢慢说。']};
  }
  const crowned = (before.conclave.tournament?.championEdition ?? null) === null && (after.conclave.tournament?.championEdition ?? null) !== null;
  const art = crowned && crownArt(after);
  const sectCrowned = (before.sectContest?.best ?? 0) < 3 && after.sectContest?.best === 3;
  if (crowned || sectCrowned) return {
    ...actor, kind: 'champion',
    championship: { winner: after.name, venue: crowned ? 'conclave' : 'sect' },
    title: crowned ? `第${after.conclave.tournament.championEdition}届诸宗大比 · 夺魁` : '师门大比 · 本届魁首',
    background: crowned ? '/art/conclave/court-empty-v1.webp' : '/art/sect-contest/tingsong-empty-v1.webp',
    beats: [
      '交锋已定，你收拢灵息，台上余尘渐落。',
      '三场胜绩记入名册，你的名字列在榜首。',
      crowned ? (art ? "已领悟" + prizeHint(art,100) + "。可在台边与决赛对手相谈。" : "魁首奖已入袋，你还可以在台边与决赛对手相谈。") : '师门已记下夺魁战绩，可在执事处领取尚未领取的奖赏。',
    ],
  };
  if (!before.nascentSoul.emerged && after.nascentSoul.emerged) return {...actor, kind:'emergence', title:'长关已尽 · 平安出关', background:'/art/world-story/golden/dao-discussion-terrace.webp', beats:['静室门开，庭前灯火照见来路。','你收拢护体灵息，走入庭中。','平安消息已经送出；观礼或简礼，仍由你自己决定。']};
  if (before.nascentSoul.celebration !== after.nascentSoul.celebration && ['formal','simple'].includes(after.nascentSoul.celebration)) {
    const { celebration, office, guests, ability } = after.nascentSoul;
    const formal = celebration === 'formal';
    const reply = office === 'accepted' ? '你与两岸诸宗立下镇界之约。'
      : before.nascentSoul.office === 'accepted' ? '你交还镇界符。' : '你婉谢镇界之邀。';
    const tide = ability === 'done' ? '界锚已定，两岸通航。'
      : ability === 'none' ? '潮图上百岸重叠，待你分神辨出真岸。' : '潮隙未平，可回阵舟续阵。';
    return {
      ...actor, kind:'ceremony', formal,
      title:formal ? '元婴观礼 · 宾主相见' : '旧识简礼 · 一盏清茶',
      background:'/art/world-story/golden/dao-discussion-terrace.webp', guests:ceremonyGuests(guests, after),
      beats:['庭前礼案已设，书函依次陈放。', guests.length ? '到场者：'+guests.map(guestName).join('、')+'。' : '庭中没有来客，你将平安书函收妥。', reply + tide],
    };
  }
  const oldReunion=before.goldenStory.reunion.stage, newReunion=after.goldenStory.reunion.stage;
  const goldenMeet=oldReunion==='invited' && newReunion==='met';
  const goldenDepart=oldReunion==='shared' && newReunion==='departed';
  const foundationMeet=!before.foundationJourney.reunion && after.foundationJourney.reunion;
  const foundationDepart=before.foundationJourney.departedAt===null && after.foundationJourney.departedAt!==null && after.foundationJourney.whereabouts==='away';
  if(goldenMeet || goldenDepart || foundationMeet || foundationDepart) {
    const farewell=goldenDepart || foundationDepart;
    const shen=goldenMeet || goldenDepart || after.social.gender==='male';
    return {...actor,reunionPartner:shen?'su':'yin',...(goldenDepart ? {atDike:true} : {}),kind:farewell?'farewell':'reunion',title:farewell?'互留信路 · 各赴前程':'按约重逢 · 互看所得',background:goldenMeet || goldenDepart?'/art/world-story/golden/tide-dike-council.webp':'/art/foundation-journey/reunion-courtyard.webp',companion:goldenMeet || goldenDepart ? (after.social.gender === 'male' && peerArt(after,"苏婉宁","brush") || suAttire.tide) : shen?'/art/companionship/shentinglan-travel.webp':'/art/companionship/yinzhaochuan-travel.webp',item:farewell?'letter':'map',beats:farewell?['你们收妥行装，将归途与信路记下。',shen?'苏婉宁转身踏上自己的药路。':'尹照川带上阵图，随修阵队出山。',goldenDepart?'共同测读留在古渡，她已往下游复测；信路仍通。':'各自的远行已经开始，三个月后可按约相见。']:['熟悉的身影来到约定之处。','新图在两人之间展开，各自走过的路有了新的记号。',goldenMeet?'苏婉宁已赴约；下一步可商议侧堤实测的分工。':'重逢与修行所得已经记下，你们仍有各自的道途。']};
  }
  const manuals = ['spring', 'blade', 'breath'] as const;
  const manual = manuals.find(id => !before.journey.known.includes(id) && after.journey.known.includes(id));
  if (manual && !manuals.some(id => before.journey.known.includes(id))) return { ...actor, kind: 'manual', item: manual, title: '第一部修行功法', beats: ['书页展开，行功脉络在眼前显现。', {
    spring: '草叶贴住掌心。守势受击时，可借灵草回气。',
    blade: '指尖划过剑谱。抢攻更重，失手时也要多承一分力。',
    breath: '杂音渐远。辨影时能看清虚招，卸力还击。',
  }[manual], after.journey.main === manual ? '功法已收录并设为主修，效果已经生效；可试招或继续研习。' : '功法已收录，尚未设为主修；可比较效果后装配。'] };
  const relic = (['sword', 'vial'] as const).find(id => !before.journey.relics[id] && after.journey.relics[id]);
  if (relic && !before.journey.relics.sword && !before.journey.relics.vial) return { ...actor, kind: 'relic', item: relic, title: '第一件灵器', beats: ['器物落入掌中，灵纹渐次亮起。', '你拂过器身，辨认其中的灵息。', after.expedition.cleared === 1
    ? '灵器已收入储物袋。' + arrayGiftHint[relic]
    : '灵器已收入储物袋；装配后才会在修行与交锋中生效。'] };
}
