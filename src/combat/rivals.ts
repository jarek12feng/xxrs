import { duelCast, duelMana, planDuel, startDuelPools, validDuelPools, type DuelPools, type DuelView } from "./duel";
import {creatureOf, type SparOpponent} from "./creatures";
import { arenaStyles } from "./arena-styles";
import { combatUnit } from "./scale";
import { storyStyles } from "./story-styles";
import { anomalyStyles } from "./anomaly-styles";
import { crossingStyles } from "./crossing-styles";
import { guestStyles } from "./guest-styles";
import type { CombatArt } from "./arts";
import type { BattleState, Move } from "./types";
import { style, type Choice } from "./rival-style";
import { storyOpponent, type Ordinary } from "./ordinary";

export interface RivalMemory {
  pools: DuelPools;
  /** Last two committed basic stances, including the stance behind a spell. */
  history: string;
  charging?: true;
}
export const rivalStyles = {
  ...guestStyles,
  祝庭: style({technique:"封府印",treasure:"锁江图",motion:"riverSeal",color:"#b8b3ea",school:"array",temper:"patient",mana:5,focus:2,opening:"千丝垂江",gather:"落印",finisher:"画地封灵",preferred:"discern"}),
  苏婉宁: style({technique:"观澜诀",treasure:"照水盘",motion:"moonMirror",color:"#99e9ee",school:"spell",temper:"careful",mana:7,focus:2,opening:"映月",gather:"回照",finisher:"两月同沉",preferred:"discern"}),
  叶照: style({technique:"七钉镇元诀",treasure:"定潮钉",motion:"sevenPins",color:"#eedb8c",school:"array",temper:"patient",mana:7,focus:2,opening:"布星",gather:"钉虚",finisher:"群星并落",preferred:"guard"}),
  罗砺: style({
    support: "guard",
    technique: "护舟刀诀",
    treasure: "赤葫双飞刀",
    motion: "cleave",
    color: "#ffb670",
    school: "body",
    temper: "fierce",
    mana: 5,
    focus: 2,
    opening: "双刃问路",
    gather: "踏浪叠劲",
    finisher: "双刀断浪",
    preferred: "guard",
    close: true,
  }),
  周雁回: style({
    technique: "回风剑诀",
    treasure: "归雁环",
    motion: "swallow",
    color: "#9fffe4",
    school: "blade",
    temper: "patient",
    mana: 6,
    focus: 2,
    opening: "试风",
    gather: "回身引剑",
    finisher: "双燕回锋",
    preferred: "strike",
    close: true,
  }),
  孟照野: style({
    technique: "照石阵经",
    treasure: "青岩阵钉",
    motion: "stone",
    color: "#ffd682",
    school: "array",
    temper: "careful",
    mana: 6,
    focus: 3,
    opening: "点石",
    gather: "照影落钉",
    finisher: "四壁合围",
    preferred: "discern",
  }),
  江问荷: style({
    support: "herb",
    technique: "长息诀",
    treasure: "玉荷盏",
    motion: "lotus",
    color: "#bbffa4",
    school: "renew",
    temper: "careful",
    mana: 7,
    focus: 2,
    opening: "拂叶",
    gather: "青荷续气",
    finisher: "莲心回澜",
    preferred: "guard",
  }),
  邱星罗: style({
    technique: "星罗阵谱",
    treasure: "七曜阵图",
    motion: "stars",
    color: "#c3ccff",
    school: "array",
    temper: "patient",
    mana: 7,
    focus: 2,
    opening: "天枢落子",
    gather: "斗转移步",
    finisher: "七星合围",
    preferred: "discern",
  }),
  贺崇: style({
    technique: "截潮剑经",
    treasure: "沉月剑",
    motion: "crescent",
    color: "#93c6ff",
    school: "blade",
    temper: "fierce",
    mana: 6,
    focus: 2,
    opening: "横剑截水",
    gather: "掠潮藏锋",
    finisher: "断海沉月",
    preferred: "guard",
    close: true,
  }),
  顾沧遥: style({
    finisherForm: "orbit",
    technique: "卸潮掌法",
    treasure: "镇堤潮铃",
    motion: "mountain",
    color: "#79f4e6",
    school: "body",
    temper: "careful",
    mana: 7,
    focus: 2,
    opening: "举铃引浪",
    gather: "叠掌回流",
    finisher: "推山镇海",
    preferred: "guard",
  }),
  纪闻霜: style({
    finisherForm: "frost", attack: 48,
    technique: "截霜剑意",
    treasure: "照雪剑",
    motion: "frost",
    color: "#c8f6ff",
    school: "blade",
    temper: "bold",
    mana: 6,
    focus: 2,
    opening: "一剑探霜",
    gather: "霜线凝锋",
    finisher: "双影截霜",
    preferred: "strike",
  }),
  程砚舟: style({
    finisherForm: "axis",
    technique: "墨枢锁步阵",
    treasure: "量地墨笔",
    motion: "ink",
    color: "#f1d099",
    school: "array",
    temper: "patient",
    mana: 8,
    focus: 3,
    opening: "悬笔待势",
    gather: "墨线封路",
    finisher: "八门俱闭",
    preferred: "discern",
  }),
  叶问苓: style({
    finisherForm: "lotus",
    technique: "引潮诀",
    treasure: "凝露盘",
    motion: "dew",
    color: "#6dd1ff",
    school: "spell",
    temper: "bold",
    mana: 8,
    focus: 2,
    opening: "盘沿试露",
    gather: "聚露成潮",
    finisher: "百川争流",
    preferred: "discern",
  }),
  章行川: style({
    technique: "合川印诀",
    treasure: "双川铜印",
    motion: "rivers",
    color: "#86d8ff",
    school: "spell",
    temper: "bold",
    mana: 6,
    focus: 2,
    opening: "叠印问川",
    gather: "两川交汇",
    finisher: "合印拍岸",
    preferred: "guard",
  }),
  陆寒松: style({
    technique: "藏影剑谱",
    treasure: "寒松剑匣",
    motion: "pine",
    color: "#96efc3",
    school: "blade",
    temper: "careful",
    mana: 7,
    focus: 3,
    opening: "双影敲砖",
    gather: "松针藏剑",
    finisher: "万针成锋",
    preferred: "discern",
  }),
  抱珠蜃母: style({
    technique: "蜃海幻息",
    treasure: "本命蜃珠",
    motion: "pearl",
    color: "#ffd5ee",
    school: "renew",
    temper: "careful",
    mana: 8,
    focus: 2,
    opening: "探槽",
    gather: "含珠引水",
    finisher: "合壳翻潮",
    preferred: "discern",
  }),
  照神阵枢: style({
    technique: "照神禁法",
    treasure: "镇魂石轮",
    motion: "echo",
    color: "#e6adff",
    school: "spirit",
    temper: "fierce",
    mana: 9,
    focus: 2,
    opening: "空殿留响",
    gather: "叩问识海",
    finisher: "九响摧神",
    preferred: "discern",
  }),
  阙行舟: style({
    technique: "藏锋诀",
    treasure: "双鸣剑",
    motion: "twin",
    color: "#ffca92",
    school: "blade",
    temper: "patient",
    mana: 7,
    focus: 2,
    opening: "半剑问路",
    gather: "藏锋听响",
    finisher: "剑鸣两度",
    preferred: "strike",
  }),
  古渡新魁: style({
    technique: "覆浪步",
    treasure: "追流梭",
    motion: "shuttle",
    color: "#b4efff",
    school: "spell",
    temper: "patient",
    mana: 6,
    focus: 2,
    opening: "照水留步",
    gather: "逐影",
    finisher: "长浪破堤",
    preferred: "guard",
  }),
  沈渡虚: style({
    support: "lantern",
    technique: "裂界真诀",
    treasure: "五桩界印",
    motion: "gate",
    color: "#ffe792",
    school: "spirit",
    temper: "fierce",
    mana: 9,
    focus: 3,
    opening: "一念立桩",
    gather: "界痕叠压",
    finisher: "五印封天",
    preferred: "strike",
  }),
  界闸印灵: style({
    technique: "界闸遗法",
    treasure: "封界残碑",
    motion: "tablet",
    color: "#d7bdff",
    school: "array",
    temper: "fierce",
    mana: 8,
    focus: 2,
    opening: "界碑初鸣",
    gather: "合拢界隙",
    finisher: "万壑归墟",
    preferred: "guard",
  }),
  照霜守阵使: style({
    technique: "凝冰封山诀",
    treasure: "雪岭旗",
    motion: "ice",
    color: "#91d4ff",
    school: "spell",
    temper: "careful",
    mana: 7,
    focus: 2,
    opening: "落雪",
    gather: "霜封去路",
    finisher: "百丈冰墙",
    preferred: "discern",
  }),
  澄渊守阵使: style({
    technique: "分水御阵诀",
    treasure: "定澜旗",
    motion: "tide",
    color: "#72ffee",
    school: "array",
    temper: "bold",
    mana: 6,
    focus: 2,
    opening: "分水",
    gather: "旗卷暗流",
    finisher: "倒悬沧海",
    preferred: "guard",
  }),
} as const;

const arenaOpponents = new Set<object>(Object.values(arenaStyles));
const laterStyles = { ...arenaStyles, ...storyStyles, ...anomalyStyles, ...crossingStyles };
const addedIn169 = new Set<object>([rivalStyles.祝庭, rivalStyles.苏婉宁, rivalStyles.叶照]);
const addedIn164 = new Set<object>(Object.values(laterStyles));
function isOrdinary(value: object): value is Ordinary {
  return "identity" in value && !("energy" in value);
}
function profile(name: string) {
  const key = name.split(" · ", 1)[0]!;
  if (Object.hasOwn(laterStyles, key)) return laterStyles[key as keyof typeof laterStyles];
  return Object.hasOwn(rivalStyles, key) ? rivalStyles[key as keyof typeof rivalStyles] : storyOpponent(key) ?? creatureOf(key);
}
/** Read only the names used by combat. Do not expose the engine's mutable skills. */
export function rivalLoadout(name: keyof typeof rivalStyles | keyof typeof storyStyles) {
  const data = Object.hasOwn(storyStyles, name)
    ? storyStyles[name as keyof typeof storyStyles]
    : rivalStyles[name as keyof typeof rivalStyles];
  return { artifact: data.artifact.name, technique: data.technique };
}
function available(version: number, style: NonNullable<ReturnType<typeof profile>>) {
  if (style === storyStyles.俞枭) return version >= 201;
  if (addedIn169.has(style)) return version >= 169;
  if (addedIn164.has(style)) return version >= 164;
  if ("energy" in style) return version >= 163;
  if (isOrdinary(style)) return version >= 162;
  return version >= (style.school === "blood" || style.school === "beast" ? 161 : 160);
}
export function nextRival(memory: RivalMemory, pools: DuelPools, move: Move, art?: CombatArt): RivalMemory {
  return {
    pools,
    history: (memory.history + move[0]).slice(-2),
    ...(art === "drawEdge" || art === "bankEdge" ? { charging: true } : {}),
  };
}
export function openRival(version: number, name: string): Pick<BattleState, "rival"> {
  const style = profile(name);
  return style && available(version, style) ? { rival: { pools: startDuelPools(style), history: "" } } : {};
}
export function validRival(version: number, d: BattleState, name: string, previous?: string, fieldwork=false) {
  if (!Object.hasOwn(d, "rival")) return true;
  const r = d.rival,
    style = profile(name);
  if (
    !r ||
    !style ||
    !available(version, style) ||
    typeof r.history !== "string" ||
    Array.isArray(r) ||
    !validDuelPools(r.pools, style)
  )
    return false;
  if (Object.hasOwn(r, "charging") && (r.charging !== true || !/[dg]$/.test(r.history))) return false;
  if (Object.keys(r).length !== (r.charging ? 3 : 2)) return false;
  if (
    !(fieldwork ? /^[gsdn]{0,2}$/ : /^[gsd]{0,2}$/).test(r.history) ||
    r.history.length !== Math.min(d.turn, 2) ||
    (d.turn && previous?.[0] !== r.history.at(-1))
  )
    return false;
  const p = r.pools;
  return (
    p.focus <= d.turn &&
    p.uses >= style.artifact.uses - d.turn &&
    p.mana >= style.mana - 2 * d.turn &&
    p.playerMana >= duelMana.max - duelMana.cost * d.turn - Math.max(0, d.turn - 1)
  );
}

/** The scene owns its telegraph and openings. The rival chooses what to invest in that exchange. */
export function rivalIntent(d: Readonly<BattleState>, name: string, maximum: number, opponent?: SparOpponent) {
  const r = d.rival,
    style = r && (opponent ?? profile(name));
  if (!r || !style) return;
  const view: DuelView = {
    turn: d.turn,
    remaining: d.enemy / maximum,
    history: r.history,
    primed: d.flow === "primed" || !!r.charging,
    preferred: style.skills[0]!.response,
    cornered: false,
    pools: r.pools,
  };
  const skill = planDuel(style, view).skill as Choice;
  const tactic = skill.tactic;
  const melee =
    style.close &&
    (isOrdinary(style) || (arenaOpponents.has(style) && (d.enemyScale ?? 1) < combatUnit(2)) || d.enemyScale === 10) &&
    ["probe", "build", "counter", "desperate"].includes(tactic);
  return {
    style,
    skill,
    tactic,
    melee,
    creature: "energy" in style ? style : undefined,
    ordinary: isOrdinary(style) ? style : undefined,
    pools: r.pools,
    invoke: !!skill.invoke && r.pools.uses > 0,
  };
}
// Snapshots outlive the model, so do not capture scoring functions or mutable combat pools.
export function rivalCast(d: Readonly<BattleState>, name: string, maximum: number, opponent?: SparOpponent) {
  const plan = rivalIntent(d, name, maximum, opponent);
  if (!plan) return;
  const { tactic, melee, invoke, skill, style } = plan;
  return {
    tactic,
    melee,
    invoke,
    cast: duelCast(plan),
    skill: { name: skill.name, interruptible: skill.interruptible },
    temper: plan.ordinary?.temper,
    style: {
      motion: style.motion,
      color: style.color,
      school: style.school,
      artifact: { name: style.artifact.name },
    },
  };
}
export type RivalCastData = NonNullable<ReturnType<typeof rivalCast>>;
