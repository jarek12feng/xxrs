import { adultAgeMonths } from "./hero-age";
import { companionIntimacy, companionIntroduction, meetReply, surveyTerms } from "./companion-voice";
import { teachCart, training, validCartLesson, type CartCommand, type CartLesson } from "./arena/cart-banner";
import { bridgeResult, haulBridge, validEddy, type BridgeLesson, type BridgeCommand } from "./arena/bridge-eddy";
import { resolveRace, validRaces, raceMemories, type RaceRecord, type RaceCommand } from "./arena/peer-race";
import { formationPattern } from "./arena/formation";
import { withinPeerYears } from "./arena/peer-dates";
import { arenaOpponent, canTakeFlag, flagResult, validFlag, type EscortFlag } from "./arena/escort-flag";
import { companionPresent, suNewsPastLimit } from "./friend-journey/presence";
import { chartLines, chartNight, ended, former, married, tieTitle, unbound } from "./ties/record";
import { parting, romanceDelay } from "./foundation-journey/tide-cliff/record";
import { quoteSettlement, settleResources } from "./economy";
import { grantTechnique, techniques } from "./techniques";
import { freshSpirit, orderReason, spiritOrders, validSpirit, type SpiritOrder, type SpiritPool, previewArenaAction, resolveArenaAction, type CombatArt, type Move } from "./combat";
import { gameArtContext, gameArtError, gameArts, arenaContext } from "./combat/game";
import { openRival, rivalCast, rivalIntent, validRival, type RivalMemory } from "./combat/rivals";
import {
  hasMainlineMeeting,
  mainlineRomanceReady,
} from "./foundation-journey/heroine";
import { companionScene } from "./companion-scenes";
import {
  availableOrigins,
  originNotes,
  recognizedOrigin,
  companionBackground,
  type Origin,
} from "./companion-origins";
import type { State } from "./world";
import type { EventView } from "./chapter";

export type Gender = "male" | "female";
export type Memory = "walk" | "night" | "watch";
export type HeartScene = "meet" | Memory | "pledge" | "background";
export type Stance = "break" | "endure" | "discern";
export const stances: Record<Stance, string> = {
  break: "破势",
  endure: "守息",
  discern: "识阵",
};
const arenaResponses: Record<Stance, { met: string; missed: string }> = {
  break: { met: "逼开了他护住的中路", missed: "没能撬开他护住的中路" },
  endure: { met: "稳住脚步，等他的连攻停下来", missed: "没能拦住接着递来的剑尖" },
  discern: { met: "看准了真身落脚的位置", missed: "出手跟着虚影走了" },
};
export const companions = {
  male: {
    name: "苏婉宁",
    gender: "女",
    age: 24,
    pronoun: "她",
    portrait: "/characters/shentinglan.png",
    title: "绘山河 · 记归途",
    goal: "绘一册人人都能看懂的山路图，让凡人也能平安穿过听松山。",
    keepsake: "亲手画的归途小图",
    first:
      "山门外，一位女修正蹲在路旁改地图。她把陡坡上那条近路划掉，笔尖顺着溪水往下挪了两里。",
  },
  female: {
    name: "尹照川",
    gender: "男",
    age: 26,
    pronoun: "他",
    portrait: "/characters/yinzhaochuan.png",
    title: "补旧阵 · 护长路",
    goal: "修好山下废弃的引路阵，让夜归的人不用冒险穿过山瘴。",
    keepsake: "亲手刻的引路木符",
    first:
      "石桥旁，一位男修把阵盘拆开，用石子按住拓纸。一只手的指节划破了，他换了只手去拿铜线。",
  },
} as const;
export const rivals = [
  {
    realm: 0 as const,
    stage: 0,
    name: "巩砚",
    style: "磐石守势",
    opening: "以前押药车，车辙就这么宽。我守在这儿，你试试能不能逼我让一步。",
    story:
      "巩砚在石台上划了两道车辙。头两回交手，他的脚都没出线。第三回，他忽然跨出来，连抢了几步。",
    hp: 23,
    attack: 8,
    pattern: ["break", "break", "endure"] as Stance[],
    prize: { technique: "breath", stones: 8, title: "" },
  },
  {
    realm: 0 as const,
    stage: 1,
    name: "裴逐风",
    style: "疾剑连攻",
    opening: "剑一出鞘，我可就收不住脚了。道友，看剑！",
    story: "前两轮剑光连成一片。裴逐风换气时，剑尖往回一收，横在胸前。",
    hp: 30,
    attack: 10,
    pattern: ["endure", "endure", "break"] as Stance[],
    prize: { technique: "guard", stones: 12, title: "" },
  },
  {
    realm: 0 as const,
    stage: 2,
    name: "邱星罗",
    style: "流光阵步",
    opening: "我已把修为压到炼气。上来走几步吧，看看你认不认得自己的脚印。",
    story:
      "守榜的邱教习是筑基阵修。他压到炼气后期，拿同一式阵步喂招。陪练一个进、一个退，他回的却是两招。",
    hp: 38,
    attack: 12,
    pattern: ["discern", "discern", "endure"] as Stance[],
    prize: { technique: "lantern", stones: 20, title: "听松试剑魁首" },
  },
] as const;
export interface Duel {
  rival?: RivalMemory;
  spirit?:SpiritPool;
  previous?: Move;
  opponent: number;
  turn: number;
  hp: number;
  maxHp: number;
  enemyHp: number;
  log: string[];
}

// The instructor suppresses his realm here. His later foundation match
// keeps its own style, while both encounters display the same name.
const arenaIdentity = (index: number) => index === 2 ? "压境邱星罗" : rivals[index]!.name;
function arenaOpponentView(d: Duel) {
  return [{ ...d, enemy: d.enemyHp }, arenaIdentity(d.opponent), rivals[d.opponent]!.hp] as const;
}
export const arenaPlan = (d: Duel) => rivalIntent(...arenaOpponentView(d));
export const arenaCast = (d: Duel) => rivalCast(...arenaOpponentView(d));
export interface SocialState {
  gender: Gender | null;
  origins: Origin[];
  met: boolean;
  metMonth: number | null;
  affection: number;
  memories: Memory[];
  answers: Partial<Record<HeartScene, string>>;
  bonded: boolean;
  scene: { id: string; kind: HeartScene } | null;
  arena: {
    flag?: EscortFlag;
    races?: RaceRecord;
    cartLesson?: CartLesson;
    bridgeLesson?: BridgeLesson;
    wins: number;
    losses: number;
    scouted: number[];
    duel: Duel | null;
    last: string;
    invited: boolean;
  };
}
export type SocialCommand =
  | CartCommand
  | BridgeCommand
  | RaceCommand
  | { id: string; type: "identity"; gender: Gender }
  | { id: string; type: "visit" | "background" }
  | { id: string; type: "readOrigin"; origin: Origin }
  | { id: string; type: "outing"; outing: Memory }
  | { id: string; type: "confess" }
  | { id: string; type: "arenaScout"; flag?: true }
  | { id: string; type: "arenaStart" | "arenaWithdraw" }
  | { id: string; type: "arenaTurn"; stance: Stance; order?: SpiritOrder; art?: CombatArt }
  | { id: string; type: "choose"; instanceId: string; option: string };
export const socialCommands = [
  "identity",
  "readOrigin",
  "background",
  "visit",
  "outing",
  "confess",
  "teachCart",
  "bridgeHaul",
  "arenaRace",
  "arenaScout",
  "arenaStart",
  "arenaWithdraw",
  "arenaTurn",
];
export function freshSocial(gender: Gender | null = null): SocialState {
  return {
    gender,
    origins: [],
    met: false,
    metMonth: null,
    affection: 0,
    memories: [],
    answers: {},
    bonded: false,
    scene: null,
    arena: {
      wins: 0,
      losses: 0,
      scouted: [],
      duel: null,
      last: "",
      invited: false,
    },
  };
}
export const companion = (s: State) =>
  s.social.gender ? companions[s.social.gender] : null;
export function relationship(s: State) {
  const title = tieTitle(s);
  if(title)return title;
  const r = s.social;
  if (r.answers.pledge==="friends" || parting(s)) return "同道故友";
  if (r.gender === "male") {
    if (companionIntimacy(s) === "spouse") return "道侣";
    if (s.nascentSoul.ceremony === "witnessed") return "已见证 · 待合席";
    if (s.nascentSoul.ceremony === "discussed") return "相许 · 议礼";
    if (s.foundationJourney.bond === "promised") return "相许 · 待落款";
  }
  if (hasMainlineMeeting(s) && !r.bonded)
    return s.foundationJourney.reunion
      ? "相知"
      : s.foundationJourney.heroine.route !== "none"
        ? "同道相契"
        : "相识";
  return r.bonded
    ? "两心相许"
    : r.memories.length === 3 && r.affection >= 50
      ? "心意渐明"
      : r.memories.length >= 2
        ? "相知"
        : r.met
          ? "相识"
          : "尚未相识";
}
export function relationshipGoal(s: State) {
  if (suNewsPastLimit(s)) return "驿中已经许久没有苏婉宁的近信。旧日往来仍可翻看。";
  if (s.ties?.loss?.heard === undefined && s.ties?.loss) return "腰牌还在你手里。打开「两封旧信」，可亲自去下游报丧。";
  if (married(s) && s.nascentJourney?.war?.north && !s.nascentJourney.war.feud)
    return "贺崇在外海古渡等你应战。苏婉宁请你撤去潮阵。";
  if (s.ties?.voyage && !s.ties.voyage.route)
    return s.ties.voyage.gift
      ? (s.ties.voyage.gift === "sendBoat" ? "药船已经出发。" : "原图已托驿使送去。") + "等苏婉宁的回信吧。"
      : "药船尚未返航。回信前还能托人捎东西过去。";
  if(unbound(s)||former(s)||s.ties?.voyage)return "旧约和她捎来的消息，都收在「两封旧信」里。";
  if (!s.social.gender) return "请先于人物处择定角色性别，再去山门外相识。";
  if (s.social.gender === "male" && !s.social.met)
    return "筑基后重返青嶂，与苏婉宁合力开路。";
  if (hasMainlineMeeting(s) && s.social.bonded) {
    const q = s.foundationJourney;
    if (companionIntimacy(s) === "spouse") return "你与苏婉宁已结为道侣。";
    if (s.nascentSoul.ceremony === "witnessed") return "两人已在约书上落款。回去与苏婉宁吃过这顿饭，礼便成了。";
    if (s.nascentSoul.ceremony === "discussed") return "你们正在商量行礼的事。见证人、信物和远行的约定，还得两人一起定。";
    if (s.ties?.choice === "wait" || s.nascentSoul.ceremony === "deferred") return "约书已经收好。等你们都愿意了，再续旧约。";
    if (s.realm !== 1) return "两心相许。待彼此得空，再商议结契。";
    const place = q.location === "home" ? "在听松行前居" : "回听松行前居";
    return q.bond === "promised"
      ? `苏婉宁已在约书上落名。${place}可与她结契，也可留待日后。`
      : `两心相许。${place}，和苏婉宁商议结契。`;
  }
  if (hasMainlineMeeting(s) && romanceDelay(s)) return romanceDelay(s);
  if (hasMainlineMeeting(s))
    return mainlineRomanceReady(s)
      ? (s.age >= adultAgeMonths ? "共同历险后已按约重逢。可表达心意，也可继续同道。" : "共同历险后已按约重逢。成年后可表达心意，也可继续同道。")
      : "与她同行历练，修订路图，再约重逢之期。";
  if (s.age < adultAgeMonths)
    return "成年并筑基后，可在山门外结识新的同行者。眼下先走好自己的修行路。";
  if (!s.social.met && s.realm < 1)
    return "筑基后可前往山门外相识。路旁见闻可以随缘阅读，不影响突破。";
  if (!s.social.met) return "去山门外走走，或能遇见同道。";
  if (!s.social.memories.includes("walk"))
    return "对方想勘察一段旧路，邀你一起去看看。";
  if (!s.social.memories.includes("night"))
    return "那晚的话还未说完，不妨再去灯下坐坐。";
  if (!s.social.memories.includes("watch"))
    return "完成一场擂台胜利，或两次败后复盘，再一起谈谈胜负。";
  return s.social.bonded
    ? "两心已许。同行历险、约好联络后，可再商议结契。"
    : "共同经历让心意渐明。是否定情，由你选择；保持朋友关系也不影响修行。";
}
function note(s: State, text: string) {
  s.log.unshift({ month: s.month, text, kind: "story" });
  s.log = s.log.slice(0, 180);
}
function open(s: State, kind: HeartScene) {
  s.social.scene = { id: `${s.life}:${s.month}:heart:${kind}`, kind };
}
export function heartEvent(s: State): EventView | null {
  const kind = s.social.scene?.kind,
    who = companion(s);
  if (!kind || !who) return null;
  if (kind === "background")
    return {
      title: companionBackground[s.social.gender!].title,
      body: companionBackground[s.social.gender!].body,
      options: [
        {
          id: "listen",
          label: "记下这些话，各自继续修行",
          hint: "不耗月份，不增加好感",
        },
      ],
    };
  if (kind === "meet")
    return {
      title: `山门初逢 · ${who.name}`,
      body:
        who.first + `“${companionIntroduction(s)}”` +
        (recognizedOrigin(s) === "route-map"
          ? "你认出了图上划去近路的画法，药庐门旁那张旧图也是这样改的。她还不知道你曾读过。"
          : recognizedOrigin(s) === "lamp-order"
            ? "他的工具旁压着一张检修单，次序和坊市旧灯上那张相同。他还不知道你曾看过修单。"
            : ""),
      options: [
        ...(recognizedOrigin(s)
          ? [
              {
                id: "recognize",
                label:
                  s.social.gender === "male"
                    ? "药庐门旁那张路图是你画的？我认得这道笔迹！"
                    : "坊市那盏旧灯也是你修的吧？我见过你的修单",
                hint: "交流亲眼所见 · 无需资源，与倾听同样增进相识",
              },
            ]
          : []),
        {
          id: "help",
          label: meetReply(s, "help"),
          hint: "灵草 −2",
          disabled: s.herbs < 2 ? "需灵草 2" : undefined,
        },
        {
          id: "share",
          label: meetReply(s, "share"),
          hint: "需心得 2，不消耗",
          disabled: s.study < 2 ? "需心得 2" : undefined,
        },
        {
          id: "listen",
          label: meetReply(s, "listen"),
          hint: "无需资源",
        },
      ],
    };
  if (kind === "walk")
    return {
      title: "同行 · 雨中的旧路",
      body: companionScene(s, "walk"),
      options: [
        {
          id: "care",
          label: s.social.gender === "male"
            ? (surveyTerms(s) === "familiar" ? "婉宁" : "苏道友") + "，抓稳了！我先给那位大哥上药"
            : "照川，快接阵纹！我去给药工上药",
          hint: "灵草 −4",
          disabled: s.herbs < 4 ? "需灵草 4" : undefined,
        },
        {
          id: "mark",
          label: "用研读所得标出安全通路",
          hint: "需心得 2，不消耗",
          disabled: s.study < 2 ? "需心得 2" : undefined,
        },
        {
          id: "stay",
          label: "留下来搭把手，陪大家慢慢走回去",
          hint: "无需资源",
        },
      ],
    };
  if (kind === "night" && chartNight(s))
    return {
      title: "灯下 · 公图留名",
      body: (married(s) && !s.ties?.loss && !s.nascentJourney?.war?.feud ? "贺崇把灯芯挑亮，又往旁边挪了挪，腾出半张桌子。" : "") +
        "苏婉宁展开药工们带回的图。「"+chartLines.join("")+"」",
      options: [
        {id:"promise",label:"明早我把副图带给守路人",hint:"约好送图"},
        {id:"honest",label:"明早怕是赶不及。今夜我替你誊清",hint:"留下清本"},
      ],
    };
  if (kind === "night")
    return {
      title: s.social.gender === "female" ? "灯下闲谈" : "灯下 · 各自的远方",
      body: companionScene(s, "night"),
      options: [
        {
          id: "promise",
          label: s.social.gender === "female" ? "等我出关，来找你喝茶" : "等我出关就来找你，咱们还在这儿见吧",
          hint: "记住彼此的心愿",
        },
        {
          id: "honest",
          label: s.social.gender === "female" ? "我这趟说不准几时回来。得空便来见你" : "我也说不准几时能回来。咱们可别就这么走散了",
          hint: "不定归期，仍留着联系",
        },
      ],
    };
  if (kind === "watch")
    return {
      title: "赛后 · 胜负之外",
      body: companionScene(s, "watch"),
      options: [
        {
          id: "thanks",
          label: s.social.gender === "male" ? "三条腿？快给我瞧瞧！下次换我画你" : "你倒比我还紧张！下回换我去看你修阵吧",
          hint: "约好下次观摩",
        },
        {
          id: "learn",
          label: s.social.gender === "male" ? "别收呀，画上看得出我哪一步踏空了么？" : "你记了几处？我总觉得有一口气没换好",
          hint: "一同复盘",
        },
      ],
    };
  return {
    title: s.social.gender === "female" ? "月下赠符" : "月下 · 问心",
    body: companionScene(s, "pledge"),
    options: [
      {
        id: "yes",
        label: s.social.gender === "female" ? "好呀，照川。往后想见我就来，我也去找你" : s.foundationJourney.cliff?.end ? "婉宁，我也心悦你。下一程，我想与你同去" : "好，婉宁。等我出关，头一个就来找你",
        hint: "定情，珍藏信物；结契需日后另行商议",
      },
      {
        id: "later",
        label: s.social.gender === "female" ? "再给我些时日，可好？" : "让我再想想，好么？我还想和你一道走",
        hint: "不扣好感、不影响擂台或修行，之后仍可谈心",
      },
      ...(hasMainlineMeeting(s) && s.foundationJourney.rescue===4 ? [{
        id:"friends", label:"婉宁，我想与你做一辈子的朋友",
        hint:"不再定情或结契。仍可同行、相叙，修行照旧。",
        confirm:"就此说定，今生只作同道"
      }]:[]),
    ],
  };
}
export function outingError(s: State, outing: Memory) {
  if (!s.social.met) return "先与对方相识";
  if (s.social.memories.includes(outing))
    return "这段经历已记下，不会重复增加好感";
  if (outing !== "walk" && !s.social.memories.includes("walk"))
    return "先一起勘察旧路";
  if (outing === "watch" && !s.social.memories.includes("night"))
    return ended(s) ? "先在灯下核过公图" : "先完成灯下谈心";
  if (
    outing === "watch" &&
    s.social.arena.wins < 1 &&
    s.social.arena.losses < 2
  )
    return "先取得一场胜利，或两次落败后再来复盘";
  return "";
}
const duplicateValue = 12;
export function arenaPrize(s: State, opponent = s.social.arena.wins) {
  const prize = rivals[opponent]?.prize;
  if (!prize) return {stones: 0};
  return {stones: prize.stones + (s.journey.known.includes(prize.technique) ? duplicateValue : 0)};
}
export function arenaPrizeText(s: State, opponent: number) {
  const { technique, title, stones } = rivals[opponent].prize;
  const name = techniques[technique].name;
  if (!s.journey.known.includes(technique)) return [name, title, `灵石 ${stones}`].filter(Boolean).join(" · ");
  return `${name}已会，折为灵石 ${duplicateValue}，连同胜赏共得灵石 ${arenaPrize(s, opponent).stones}${title ? "，获" + title : ""}`;
}
export function arenaError(s: State) {
  if (s.age < adultAgeMonths) return "年满十八岁后可参加";
  if (s.social.arena.wins >= 3) return "本届三位对手皆已胜过，奖赏已领";

  if (s.injury > 0) return "擂台不接纳负伤参赛，先养伤";
  if (s.stones < 4) return "需要灵石 4 作为擂台修缮费";
  if (!s.social.arena.scouted.includes(s.social.arena.wins))
    return "先观摩对手，了解招式";
  return quoteSettlement(s, {stones:4}, arenaPrize(s)).error;
}
export function currentRival(s: State, index = Math.min(s.social.arena.wins, rivals.length - 1)) {
  const original = arenaOpponent(s, rivals[index]!);
  const opponent = withinPeerYears(s) ? original : {
    ...original, opening: rivals[index]!.opening, story: "试剑石上映出当年的一幕。" + original.story,
  };
  const match = index === 2 ? { ...opponent, pattern: formationPattern(opponent.pattern, s.social.arena.duel) } : opponent;
  if (s.realm || !index || (s.social.arena.duel && !s.social.arena.duel.rival)) return match;
  const advice = index === 1
    ? "一招接错，他就会追补一剑。"
    : "前两合各有一重星幕卸劲。看准脚印，踩错阵星会遭反震。";
  return { ...match, story: match.story + advice };
}
export function duelIntent(s: State): Stance | null {
  const d = s.social.arena.duel;
  if (!d) return null;
  const pattern = currentRival(s, d.opponent).pattern;
  return pattern[d.turn % pattern.length]!;
}
export const arenaMove=(stance:Stance):Move=>stance==='break'?'strike':stance==='endure'?'guard':'discern';
export const artStance=(move:Move):Stance=>move==='strike'?'break':move==='guard'?'endure':'discern';
export function arenaArtContext(s:State){
  const d=s.social.arena.duel;
  return d ? gameArtContext(s, {
    dueling: d.rival?.pools,
    previous: d.previous ?? "none",
    opponent: "human",
    tell: arenaMove(duelIntent(s)!),
    chain: { hp: d.hp, maxHp: d.maxHp, turn: d.turn },
  }) : null;
}
export const arenaArts=(s:State)=>gameArts(arenaArtContext(s));
function arenaTurnContext(s: State, stance: Stance, art: CombatArt | undefined, order: SpiritOrder) {
  const d = s.social.arena.duel;
  if (!d || !Object.hasOwn(stances, stance)) return null;
  const context = art ? arenaArtContext(s) : null;
  if (gameArtError(context, arenaMove(stance), art)) return null;
  if (order !== "rest" && (!d.spirit || orderReason(d.spirit, order, s.nascentJourney.growth.cultivation, false))) return null;
  const base = arenaContext(s, stance, currentRival(s, d.opponent))!;
  return {
    ...base,
    battle: d.rival ? { ...base.battle, rival: d.rival } : base.battle,
    plan: arenaPlan(d),
    spirit: d.spirit ? { pool: d.spirit, order } : undefined,
    art: art && context ? { id: art, context } : undefined,
  };
}
export function turnPreview(s: State, stance: Stance, art?:CombatArt, order:SpiritOrder="rest") {
  const context = arenaTurnContext(s, stance, art, order);
  return context && previewArenaAction(context);
}
export function arenaRound(s: State, stance: Stance, art?: CombatArt, order: SpiritOrder = "rest") {
  const context = arenaTurnContext(s, stance, art, order);
  return context && resolveArenaAction(context, s.seed);
}
function finishDuel(s: State, win: boolean, withdrawal = false) {
  const a = s.social.arena,
    d = a.duel!;
  const present = s.social.met && companionPresent(s);
  const foe = rivals[d.opponent].name + (withinPeerYears(s) ? "" : "的留影");
  if (win) {
    const prize = arenaPrizeText(s, d.opponent);
    if (settleResources(s, {}, arenaPrize(s, d.opponent)).error) return false;
    grantTechnique(s, rivals[d.opponent].prize.technique);
    a.wins++;
    a.last = `击败${foe}：${prize}。`;
    if (d.opponent === 0 && a.flag) {
      a.flag.won = s.month;
      a.last += flagResult(s);
    }
    if (present && !a.invited) {
      a.invited = true;
      note(
        s,
        `${companion(s)!.name}在擂台下等你，想与你聊聊这一战。人物关系中已留下赛后邀约。`,
      );
    }
  } else {
    a.losses++;
    if (!withdrawal) s.injury = Math.min(6, s.injury + 1);
    a.last = `${withdrawal ? "主动认负" : "本场落败"}：${foe}守住了擂台。${withdrawal ? "没有新增伤势。下回可直接报名，无须再观摩。" : "伤势 +1。"}`;
    if (present)
      note(
        s,
        s.social.gender === "male" && surveyTerms(s) !== "familiar"
          ? "苏婉宁在纸上点出两处足印：“道友，方才换步时，这儿空了半尺。”"
          : `${companion(s)!.name}递来热茶：“手还抖呢，茶碗给我。哪一招没接住？你慢慢说。”`,
      );
  }
  if (!win && !withdrawal) {
    a.last +=
      d.enemyHp === 0
        ? "双方气势同时耗尽，按擂台规矩判负。最后一招也得接得住对手的反击。"
        : d.hp > 0
          ? `六合已满，对手还剩 ${d.enemyHp} 点气势。下回不妨趁前三合多抢几招。`
          : `第${d.turn}合你的气势先尽了，对手还剩 ${d.enemyHp} 点。`;
    if (s.journey.main === "spring" && s.herbs === 0)
      a.last +=
        "长春守息已无灵草可用；先采药或在坊市买草，再比较换招后的承伤与恢复。";
    a.last +=
      s.growth.medicines.healing > 0
        ? "储物袋有回春散，可立即恢复伤势；也可免费静养一月。"
        : "免费静养可恢复伤势，劳作可筹措下次修缮费。";
  }
  if (d.opponent === 1 && withinPeerYears(s) && s.social.gender === "male")
    a.last += win
      ? "裴逐风低头看了看袖口的裂缝。“第三剑也接下了。下回换我登门讨教。”"
      : withdrawal ? "裴逐风收剑抱拳。“下次再会。”"
      : "裴逐风没走。他把第三剑慢慢递了一遍。“看我的肩。肩一沉，剑就要往回走。”";
  a.last += `本场交锋：${d.log.join(" ")}`;
  note(s, a.last);
  a.duel = null;
  return true;
}
export function dispatchSocial(
  input: State,
  c: SocialCommand,
  elapse: (s: State) => State,
): State {
  if (input.status !== "alive" || input.pending) return input;
  if (!companionPresent(input) && ["outing", "background", "confess"].includes(c.type)) return input;
  if (input.social.scene && c.type !== "choose") return input;
  if (
    input.social.arena.duel &&
    !["arenaTurn", "arenaWithdraw"].includes(c.type)
  )
    return input;
  let s = structuredClone(input);
  const accept = () => {
    s.seen = [...input.seen, c.id].slice(-512);
    return s;
  };
  const travel = () => {
    s = elapse(s);
    if (s.status !== "alive") return false;
    return !s.pending;
  };
  switch (c.type) {
    case "readOrigin":
      if (
        !Object.hasOwn(originNotes, c.origin) ||
        !availableOrigins(s).includes(c.origin) ||
        s.social.origins.includes(c.origin)
      )
        return input;
      s.social.origins.push(c.origin);
      note(s, `${originNotes[c.origin].title}：${originNotes[c.origin].body}`);
      return accept();
    case "background":
      if (!s.social.met || !s.social.gender || s.age < adultAgeMonths) return input;
      open(s, "background");
      return accept();
    case "identity":
      if (s.social.gender !== null || c.gender !== "male" || s.foundationJourney.ferry > 0)
        return input;
      s.social.gender = c.gender;
      return accept();
    case "visit":
      if (s.social.gender === "male") return input;
      if (!s.social.gender || s.social.met || s.age < adultAgeMonths || s.realm < 1)
        return input;
      if (!travel()) return accept();
      open(s, "meet");
      return accept();
    case "outing":
      if (
        !["walk", "night", "watch"].includes(c.outing) ||
        outingError(s, c.outing) ||
        s.age < adultAgeMonths
      )
        return input;
      if (!travel()) return accept();
      if (suNewsPastLimit(s)) {
        note(s, "你沿路寻到旧驿。驿簿上的住处早已换了几茬人，驿使也说不出苏婉宁如今在何处。");
        return accept();
      }
      open(s, c.outing);
      return accept();
    case "confess":
      if (s.social.gender === "male" && !mainlineRomanceReady(s)) return input;
      if (
        !s.social.met ||
        (!mainlineRomanceReady(s) &&
          (s.social.memories.length !== 3 || s.social.affection < 50)) ||
        s.social.bonded ||
        s.age < adultAgeMonths
      )
        return input;
      open(s, "pledge");
      return accept();
    case "choose": {
      if (!s.social.scene || c.instanceId !== s.social.scene.id) return input;
      const option = heartEvent(s)?.options.find((o) => o.id === c.option);
      if (!option || option.disabled) return input;
      const kind = s.social.scene.kind;
      if (kind === "meet") {
        s.social.met = true;
        s.social.metMonth = s.month;
        s.social.affection += ["listen", "recognize"].includes(c.option)
          ? 8
          : 12;
        if (c.option === "help") s.herbs -= 2;
      }
      if (kind === "walk") {
        s.social.affection +=
          c.option === "care" ? 20 : c.option === "mark" ? 16 : 10;
        if (c.option === "care") s.herbs -= 4;
      }
      if (kind === "night") s.social.affection += 15;
      if (kind === "watch") s.social.affection += 20;
      if (["walk", "night", "watch"].includes(kind))
        s.social.memories.push(kind as Memory);
      if (kind === "pledge" && c.option === "yes") {
        s.social.bonded = true;
        note(
          s,
          s.social.gender === "female"
            ? "你接过引路木符。尹照川低头笑了一下，才问你：「那我明日就来，好不好？」"
            : "你与苏婉宁两心相许。临别时，她把亲手画的归途小图塞进你掌心。你又回头看了一眼，她还站在灯下。",
        );
      }
      if (kind==="pledge" && c.option==="friends")
        note(s, s.foundationJourney.cliff?.end
          ? "苏婉宁把船期的纸条折起来，过了好一会儿，才朝你点点头。你们约定，此生只作同道。"
          : "苏婉宁把归途图折回去，手在折痕上停了一停。你们约定，此生只作同道。");
      s.social.answers[kind] = c.option;
      s.social.scene = null;
      if (kind === "background")
        note(
          s,
          `你听${companion(s)!.name}讲起家人与学艺的经历。各自的远行，仍要自己准备。`,
        );
      if (kind !== "pledge" && kind !== "background")
        note(
          s,
          ended(s) ? `与${companion(s)!.name}的共同经历：${option.label}。` : `与${companion(s)!.name}的共同经历：${option.label}。好感 ${s.social.affection}，关系：${relationship(s)}。`,
        );
      return accept();
    }
    case "teachCart":
      if (!teachCart(s, c.way)) return input;
      note(s, training[c.way]);
      return accept();
    case "bridgeHaul": {
      if (!haulBridge(s, c.haul)) return input;
      note(s, "断桥回缆 · " + bridgeResult(s));
      return accept();
    }
    case "arenaRace": {
      if (!resolveRace(s,c)) return input;
      const event=raceMemories(s).find(r=>r.id===c.race)!;
      note(s,event.title+" · "+event.line);
      return accept();
    }
    case "arenaScout":
      if (c.flag !== undefined) {
        if (c.flag !== true || !canTakeFlag(s)) return input;
        const a = s.social.arena;
        if (!a.scouted.includes(0)) a.scouted.push(0);
        a.flag = { opened: s.month, won: null };
        note(s, withinPeerYears(s)
          ? "巩砚在石台上划了两道车辙。「咱们以这场试剑定头旗，十二个月为限。」"
          : "药队执事把你的名字写进争旗册。「十二个月内胜过巩砚的留影，头旗就归你。」");
        return accept();
      }
      if (
        s.social.arena.wins >= 3 ||
        s.social.arena.scouted.includes(s.social.arena.wins)
      )
        return input;
      s.social.arena.scouted.push(s.social.arena.wins);
      note(
        s,
        `你${withinPeerYears(s) ? "" : "在试剑石前"}观摩了${rivals[s.social.arena.wins].name}的招式。比赛中先看对手意图，再选择破势、守息或识阵。`,
      );
      return accept();
    case "arenaStart": {
      if (arenaError(s)) return input;
      if (!travel()) return accept();
      if (settleResources(s, {stones:4}).error) return input;
      const hp = 24 + s.root + Math.floor(s.foundation / 2),
        opponent = s.social.arena.wins;
      s.social.arena.duel = {
        ...openRival(s.version, arenaIdentity(opponent)),
        ...(s.realm===3?{spirit:freshSpirit()}:{}),opponent,
        turn: 0,
        hp,
        maxHp: hp,
        enemyHp: rivals[opponent].hp,
        log: [],
      };
      return accept();
    }
    case "arenaTurn": {
      const d = s.social.arena.duel;
      if (!d) return input;
      const order=c.order??"rest";
      const result = arenaRound(s, c.stance, c.art, order);
      if (!result) return input;
      const { enemyLoss, playerLoss, healing } = result;
      const p = result;
      const intent = duelIntent(s)!;
      const response = d.opponent === 0 && s.social.arena.flag && intent === "endure"
        ? { met: "脚跟抵住车辙，卸开了巩砚的肩劲", missed: "被巩砚一肩撞出了车辙" }
        : arenaResponses[intent];
      d.enemyHp = result.battle.enemy;
      d.hp = result.battle.hp;
      d.turn = result.battle.turn;
      if (result.battle.rival) d.rival = result.battle.rival;
      if(result.spirit) d.spirit=result.spirit;
      d.previous=arenaMove(c.stance);
      s.seed = result.seed;
      if (settleResources(s, {herbs:result.herbs}).error) return input;
      d.log.push(
        `${d.spirit?`${spiritOrders[order]}，神念余${d.spirit.points}。`:""}${p.note??""}第${d.turn}合 ${stances[c.stance]}，${p.correct ? response.met : response.missed}。${p.firstStrike && d.enemyHp === 0 ? "剑经抢先收势，对手未及反击。" : ""}对手气势 −${enemyLoss}，自身气势 −${playerLoss}${healing ? `，调息 +${healing}` : ""}${p.herbs ? `、灵草 −${p.herbs}` : ""}。`,
      );
      if (result.outcome !== "ongoing" && !finishDuel(s, result.outcome === "win")) return input;
      return accept();
    }
    case "arenaWithdraw":
      if (!s.social.arena.duel) return input;
      finishDuel(s, false, true);
      return accept();
  }
  return input;
}
export function validSocial(s: State): boolean {
  const r = s.social,
    int = (v: unknown, max = 1e9) =>
      Number.isSafeInteger(v) && Number(v) >= 0 && Number(v) <= max;
  if (
    !r ||
    ![null, "male", "female"].includes(r.gender) ||
    typeof r.met !== "boolean" ||
    typeof r.bonded !== "boolean" ||
    !int(r.affection, 100)
  )
    return false;
  if (
    !Array.isArray(r.memories) ||
    r.memories.length > 3 ||
    new Set(r.memories).size !== r.memories.length ||
    !r.memories.every((m) => ["walk", "night", "watch"].includes(m))
  )
    return false;
  if (
    r.met
      ? !r.gender ||
        !int(r.metMonth, s.month) ||
        (s.age < adultAgeMonths && !hasMainlineMeeting(s)) ||
        r.affection < 8
      : r.metMonth !== null ||
        r.affection !== 0 ||
        r.memories.length > 0 ||
        r.bonded
  )
    return false;
  if (
    r.bonded &&
    (s.age < adultAgeMonths ||
      (!mainlineRomanceReady(s) &&
        (r.memories.length !== 3 || r.affection < 50)))
  )
    return false;
  if (
    Number(s.version) >= 15 &&
    (!Array.isArray(r.origins) ||
      r.origins.length > 2 ||
      new Set(r.origins).size !== r.origins.length ||
      !r.origins.every((k) => Object.hasOwn(originNotes, k)))
  )
    return false;
  const allowed = {
    meet: [
      ...(Number(s.version) >= 22 ? ["bridge"] : []),
      "help",
      "share",
      "listen",
      ...(Number(s.version) >= 15 ? ["recognize"] : []),
    ],
    ...(Number(s.version) >= 15 ? { background: ["listen"] } : {}),
    walk: ["care", "mark", "stay"],
    night: ["promise", "honest"],
    watch: ["thanks", "learn"],
    pledge: ["yes", "later", "friends"],
  };
  if (
    !r.answers ||
    typeof r.answers !== "object" ||
    Array.isArray(r.answers) ||
    !Object.entries(r.answers).every(
      ([k, v]) =>
        Object.hasOwn(allowed, k) &&
        allowed[k as keyof typeof allowed]?.includes(v),
    )
  )
    return false;
  if (r.answers.pledge==="friends" && (Number(s.version)<100 || !hasMainlineMeeting(s) || s.age<adultAgeMonths ||
      !s.foundationJourney.reunion || s.foundationJourney.rescue!==4 || parting(s) || r.scene?.kind==="pledge")) return false;
  if (r.answers.meet === "bridge" && !hasMainlineMeeting(s)) return false;
  if (r.answers.meet === "recognize" && !recognizedOrigin(s)) return false;
  if (r.answers.background && !r.met) return false;
  if (
    r.met !== !!r.answers.meet ||
    r.memories.some((m) => !r.answers[m]) ||
    r.bonded !== (r.answers.pledge === "yes" && !former(s))
  )
    return false;
  const a = r.arena;
  if (
    !a ||
    !int(a.wins, 3) ||
    !int(a.losses) ||
    typeof a.last !== "string" ||
    a.last.length > 4000 ||
    typeof a.invited !== "boolean" ||
    !Array.isArray(a.scouted) ||
    a.scouted.length > 3 ||
    new Set(a.scouted).size !== a.scouted.length ||
    !a.scouted.every((i) => int(i, 2)) || !validFlag(s) || !validRaces(s) || !validEddy(s) || !validCartLesson(s)
  )
    return false;
  if (a.duel !== null) {
    const d = a.duel;
    if (
      !d ||
      r.scene ||
      s.pending ||
      s.status !== "alive" ||
      d.opponent !== a.wins ||
      !int(d.opponent, 2) ||
      (d.spirit!==undefined && (s.realm!==3 || !validSpirit(d.spirit) || d.spirit.field!==0)) ||
      (d.previous!==undefined && !["guard","strike","discern"].includes(d.previous)) ||
      !int(d.turn, Number(s.version) >= 14 ? 5 : 2) ||
      !validRival(s.version, { ...d, enemy: d.enemyHp }, arenaIdentity(d.opponent), d.previous) ||
      !int(d.hp, d.maxHp) ||
      d.hp === 0 ||
      d.maxHp !== 24 + s.root + Math.floor(s.foundation / 2) ||
      !int(d.enemyHp, rivals[d.opponent].hp) ||
      d.enemyHp === 0 ||
      !Array.isArray(d.log) ||
      d.log.length !== d.turn ||
      !d.log.every((l) => typeof l === "string" && l.length < 500)
    )
      return false;
  }
  if (r.scene !== null) {
    if (
      !r.scene ||
      !Object.hasOwn(allowed, r.scene.kind) ||
      s.status !== "alive" ||
      s.pending ||
      !r.gender ||
      s.age < adultAgeMonths ||
      r.scene.id !== `${s.life}:${s.month}:heart:${r.scene.kind}`
    )
      return false;
    if (r.scene.kind === "meet" ? r.met : !r.met) return false;
    if (
      ["walk", "night", "watch"].includes(r.scene.kind) &&
      outingError(s, r.scene.kind as Memory)
    )
      return false;
    if (
      r.scene.kind === "pledge" &&
      ((!mainlineRomanceReady(s) &&
        (r.memories.length !== 3 || r.affection < 50)) ||
        r.bonded)
    )
      return false;
  }
  return true;
}
