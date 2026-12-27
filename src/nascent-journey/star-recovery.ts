import {supportLimit,closedBridge} from "./fourth/consequence";
import {pilot} from "./fourth/record";
import { cordCost } from "./hearing/record";
import { returnBeat, returnLine, startingTide } from "./star-return";
import { recallFurnace } from "./furnace";
import { duelExchange } from "../combat/duel";
import { nextRival, openRival, rivalIntent, validRival, type RivalMemory } from "../combat/rivals";
import type { State } from "../world";
import { gameArtContext, gameArtError, readiness } from "../combat/game";
import {
  enemyCounter, ascendantReaction,
  applyCombatArt,
  type CombatArt,
  type ArtContext,
  moves,
  tacticalEffects,
  type Move,
  freshSpirit,
  orderReason,
  spiritExchange,
  validSpirit,
  type SpiritOrder,
  type SpiritPool,
} from "../combat";
import type { NascentJourney } from "./state";

export type StarKind =
  "enterStar" | "sparStar" | "starTurn" | "starSide" | "leaveStar";
export type StarAction = {
  kind: StarKind;
  art?: CombatArt;
  move?: Move;
  order?: SpiritOrder;
  target?: "near" | "far";
  catchLine?: true;
};
export const starSites = {
  enterStar: ["furnace"],
  sparStar: ["furnace"],
  starTurn: ["furnace"],
  starSide: ["furnace"],
  leaveStar: ["furnace"],
} as const;
export const isStar = (k: string): k is StarKind => Object.hasOwn(starSites, k);
export interface StarFight {
  rival?: RivalMemory;
  mode: "recovery" | "spar";
  previous?: Move;
  step: number;
  turn: number;
  hp: number;
  maxHp: number;
  shell: number;
  stability: number;
  tide: "near" | "far";
  carried: boolean;
  spirit: SpiritPool;
}
export interface StarRecovery {
  core: boolean;
  side: boolean;
  fight?: StarFight;
}
const int = (n: number, min: number, max: number) =>
  Number.isSafeInteger(n) && n >= min && n <= max;
const crane = "守桥云鹤";
export function craneIntent(f: StarFight) {
  return f.mode === "spar" && f.rival ? rivalIntent({ ...f, enemy: f.shell }, crane, 145) : undefined;
}
export function validStar(j: NascentJourney, version = 163) {
  const r = j.starRecovery;
  if (r === undefined) return true;
  if (
    !r || !j.boat?.landed ||
    typeof r !== "object" ||
    typeof r.core !== "boolean" ||
    typeof r.side !== "boolean" ||
    (r.side && !r.core)
  )
    return false;
  const f = r.fight;
  if (f === undefined) return true;
  const growth = j.growth?.cultivation ?? -1;
  return (
    !!f &&
    j.location === "furnace" &&
    !j.travel &&
    ["spar", "recovery"].includes(f.mode) &&
    int(f.step, 0, 8) &&
    int(f.turn, 0, 79) &&
    (!Object.hasOwn(f, "previous") || (f.mode === "spar" && f.turn > 0 &&
      typeof f.previous === "string" && Object.hasOwn(moves, f.previous))) &&
    (f.mode === "spar" ? validRival(version, { ...f, enemy: f.shell }, crane, f.previous) : !Object.hasOwn(f, "rival")) &&
    f.step <= f.turn &&
    int(f.maxHp, 1, 100000) &&
    int(f.hp, 1, f.maxHp) &&
    ["near", "far"].includes(f.tide) &&
    int(f.shell, f.mode === "spar" ? 1 : 0, f.mode === "spar" ? 145 : 42) &&
    (f.mode !== "spar" ||
      (f.step === 0 &&
        f.stability === 100 &&
        !f.carried &&
        f.spirit?.field === 0)) &&
    int(f.stability, 1, 100) &&
    typeof f.carried === "boolean" &&
    (!f.carried || (f.mode === "recovery" && f.step >= 6 && f.turn > f.step)) &&
    validSpirit(f.spirit) &&
    (!f.spirit.echo || growth >= 600) &&
    (!f.spirit.field || growth >= 1200) &&
    (f.turn > 0 ||
      (f.spirit.points === 4 &&
        !f.spirit.echo &&
        !f.spirit.field &&
        f.hp === f.maxHp &&
        f.stability === 100))
  );
}
const beats: { tell: string; move: Move; success: string; miss: string }[] = [
  {
    tell: "本体的影子不动，断桥下却有第二道影逆水上行。",
    move: "discern",
    success: "神念追到了逆行的那一道回流。",
    miss: "你眼前的影子还贴着桥面，桥下逆水的那一道却已绕到归索背后。",
  },
  {
    tell: "灰壳背面张开，壳内返识绳正在被夹断。",
    move: "strike",
    success: "灰壳从背面裂开，露出第一枚旧铜环。",
    miss: "灰壳张开的那一线又合上了。返识绳被咬得一紧，旧铜环没能露出来。",
  },
  {
    tell: "铜环开始发烫，返识绳紧绷着朝你脚边抽来。",
    move: "guard",
    success: "你稳住绳尾，第一枚返回标记钉牢了。",
    miss: "铜环烫得一跳，没按住的绳尾已经抽过你脚边。",
  },
  {
    tell: "两阵眼相隔两座云山。近眼有两个倒影，只有一个影子带着回流的泡。",
    move: "discern",
    success: "带着回泡的实影映入掌心，上游回脉已换向。",
    miss: "盘上的倒影一齐晃动，带着回泡的那一道从指下滑了过去。",
  },
  {
    tell: "远眼亮起，近眼仍咬着上一息的线。两端同开，长绳就要绞在一起。",
    move: "strike",
    success: "本体震开旧扣，神念把光引向应声的另一端。",
    miss: "另一端已经鸣响，旧扣却还咬着上一息的绳线。两端刚一错动，长绳便绞紧了。",
  },
  {
    tell: "远端已回应。第二股回浪推向观测盘，新刻还没有凝定。",
    move: "guard",
    success: "你压住盘沿，收下当代观测。侧台还有一道从未量过的潮。",
    miss: "新刻还没干，回浪沿着没压住的盘边抹过，留下了一线拖痕。",
  },
  {
    tell: "观测盘里升起两张一模一样的星图。只有真图上的返识线一直连着你。",
    move: "discern",
    success: "你在真图的返识线上系紧第三个绳结。",
    miss: "两张图一同亮起，照到你掌心的那张却没有连着归索。",
  },
  {
    tell: "侧天一片黑，绳上传来本体的脉搏。桥腹石钩却嵌住了最后半截归绳。",
    move: "strike",
    success: "你挑开石钩，云下已能看清本体的肩头。",
    miss: "绳上还传着本体的脉搏。末段归索重新绷直，原来还卡在桥腹石钩下。",
  },
  {
    tell: "元婴正沿绳回落。抢收会撞散观测盘，炉脚的稳石还没有落定。",
    move: "guard",
    success: "你沉肩守住归处，元婴携观测盘落回掌心。",
    miss: "炉脚稳石还晃着，回落的元婴与盘沿碰在一起，绳头往外滑了半尺。",
  },
];
export function starTell(f: StarFight, s?: State, catchLine = false) {
  if (f.mode === "spar")
    return [
      "云鹤张翼反举铜槊，翼根露出金枢。",
      "两道槊影并列，只有一道在水上留痕。",
      "云鹤收翼俯身，槊锋将从脚边扫过。",
    ][f.turn % 3]!;
  if (needsEye(f)) {
    const turned = s && returnBeat(s, f, catchLine);
    if (turned) return turned.tell;
    const other = litEye(f) === "near" ? "隔云远盘" : "脚边近盘";
    const lit = litEye(f) === "near" ? "脚边近盘" : "隔云远盘";
    return [
      `${lit}有两道影，一道逆水。${other}只映着天光。`,
      `${other}的旧扣绞紧。${lit}刚送来接手的第二声鸣响。`,
      `${lit}铜面震动，未干的新刻进了回浪。${other}的刻线已经干透。`,
    ][f.step - 3]!;
  }
  return beats[f.step]!.tell;
}
export const needsEye = (f: StarFight) =>
  f.mode === "recovery" && f.step >= 3 && f.step <= 5;
export const litEye = (f: StarFight) =>
  f.step === 4 ? (f.tide === "near" ? "far" : "near") : f.tide;
function starMiss(f: StarFight, target: StarAction["target"]) {
  if (needsEye(f) && target !== litEye(f)) {
    const wrong = target === 'near' ? '近盘' : '远盘';
    return [
      `你踏向${wrong}，盘面只有天光。带着回泡的倒影留在了另一端。`,
      `你仍站在${wrong}的旧扣旁，另一端接手的第二声已经响过，长绳在两山之间绞住。`,
      `你压住了${wrong}早已干透的刻线，另一端的回浪却抹到了尚湿的新刻。`,
    ][f.step - 3]!;
  }
  return beats[f.step]!.miss;
}
export function starError(j: NascentJourney, k: StarKind) {
  const f = j.starRecovery?.fight;
  if (k === "enterStar" || k === "sparStar")
    return f ? "先收回正在外行的神念。" : "";
  if (!f) return "尚未踏上回星墟观测桥。";
  if (
    k === "starSide" &&
    (f.mode !== "recovery" || f.step !== 6 || f.carried || f.stability <= cordCost(j))
  )
    return "侧盘须在当代观测刚定、返标余量高于"+cordCost(j)+"时取回。";
  return "";
}
const sparSignals = ["strike", "discern", "guard"] as const;
export function starArtContext(s: State, f: StarFight): ArtContext | null {
  if (f.mode !== "spar") return null;
  return {
    ...gameArtContext(s, {
      opponent: "array", previous: f.previous ?? "none", tell: sparSignals[f.turn % 3]!,
      chain: { hp: f.hp, maxHp: f.maxHp, turn: f.turn },
    }),
    dueling: f.rival?.pools,
    exposedRoots: f.previous === "strike",
  };
}
export function starCommandError(s: State, a: StarAction) {
  if (a.kind !== "starTurn")
    return a.art !== undefined || a.catchLine !== undefined || a.move !== undefined ||
      a.order !== undefined ||
      a.target !== undefined
      ? "这一步用不到招式。"
      : "";
  const f = s.nascentJourney.starRecovery?.fight;
  if (!f || typeof a.move !== "string" || !Object.hasOwn(moves, a.move))
    return "本合还须选定本体动作。";
  if (a.art !== undefined) {
    if (f.mode !== "spar") return "收念途中须照管归索，不能向云鹤出手。";
    if (!a.art || typeof a.art !== "string") return "未识得这一招。";
    const error = gameArtError(starArtContext(s, f), a.move, a.art);
    if (error) return error;
  }
  if (a.catchLine !== undefined) {
    const line = returnLine(s, f);
    if (a.catchLine !== true || !line) return "此处没有可接的旧索。";
    if (f.stability <= line.cost + 1) return "余索不够逆引，仍可循原流过桥。";
  }
  if (
    needsEye(f)
      ? a.target !== "near" && a.target !== "far"
      : a.target !== undefined
  )
    return "本体须认定眼前的实盘。";
  return orderReason(
    f.spirit,
    a.order ?? "rest",
    s.nascentJourney.growth.cultivation,
    f.mode === "recovery",
  );
}
function start(s: State, mode: StarFight["mode"]): StarFight {
  const hp = readiness(s, 1).hp;
  return {
    mode,
    ...(mode === "spar" ? openRival(s.version, crane) : {}),
    step: 0,
    turn: 0,
    hp,
    maxHp: hp,
    shell: mode === "spar" ? 145 : 42,
    stability: 100,
    tide: startingTide(s.month),
    carried: false,
    spirit: freshSpirit(),
  };
}
/** Quote the same strike for resolution and for a sparring bout whose fight is cleared at settlement. */
export function starExchange(s: State, f: StarFight, a: Omit<StarAction, "kind">) {
  const move = a.move!,
    order = a.order ?? "rest",
    name = s.journey.main;
  const turned = returnBeat(s, f, a.catchLine);
  const expected =
    f.mode === "spar"
      ? sparSignals[f.turn % 3]!
      : turned?.move ?? beats[f.step]!.move;
  const correct = move === expected && (!needsEye(f) || a.target === (turned?.eye ?? litEye(f))),
    spell = spiritExchange(f.spirit, order, move, correct);
  const power = readiness(s, 1);
  const strike = Math.max(
    1,
    Math.round(
      (power.damage *
        (move === "strike" ? (name === "blade" ? 0.86 : 0.69) : 0.36) +
        (correct ? 9 : 0)) *
        spell.counter,
    ),
  );
  const retaliation = Math.max(
    1,
    Math.round(
      (Math.max(3, (correct ? 12 : 22) - Math.floor(power.armor / 7)) +
        (f.mode === "recovery" && f.shell > 0 ? 2 : 0) -
        (name === "breath" && move === "discern" ? 4 : 0)) *
        spell.body,
    ),
  );
  const plan = craneIntent(f);
  const exchange = plan && duelExchange(plan, { ...f, enemy: f.shell },
    { move, art: a.art, answered: correct, intercept: false },
    ({ power, armor }) => ({
      damage: Math.max(1, strike - armor),
      incoming: Math.max(1, retaliation + (correct ? Math.min(0, power) : power)),
      healing: 0, herbs: 0, note: "",
    }));
  const baseDamage = exchange?.damage ?? strike;
  const rawHit = exchange?.incoming ?? retaliation;
  const rival = exchange && f.rival ? nextRival(f.rival, exchange.dueling, move, a.art) : undefined;
  const fourth=s.nascentJourney.fourth;
  const limit=supportLimit(fourth)||(s.nascentJourney.ruan?.end==="ally"?6:0);
  const support = f.mode === "recovery" && f.turn < 3 && limit
    ? Math.min(limit, rawHit - 1) : 0;
  const relieved = turned && correct ? Math.min(6, rawHit - 1) : 0;
  // The bridge uses local vigor. Keep the spirit-order exchange and never
  // project an attack onto the recovery puzzle.
  const setup = a.art && starArtContext(s, f);
  const art = a.art && setup
    ? applyCombatArt(setup, a.art, baseDamage, rawHit, { hp: f.hp, max: f.maxHp })
    : undefined;
  const reaction = f.mode === "spar"
    ? ascendantReaction(s.treasures.ascendant?.active, f.previous ?? "", move, correct, art?.incoming ?? rawHit, f.hp, f.maxHp)
    : undefined;
  const damage = (art?.damage ?? baseDamage) + (reaction?.damage ?? 0);
  const normalHit = art ? Math.max(1, art.incoming) : rawHit - support - relieved;
  const received = reaction ? Math.max(1, normalHit - reaction.blocked) : normalHit;
  const reply = f.mode === "spar" && damage < f.shell && !reaction
    ? enemyCounter({foe:"spar",realm:3}, f.turn, f.previous ?? "", move, correct, damage, received)
    : undefined;
  const hit = reply?.incoming ?? received;
  const afterHit = Math.max(0, f.hp - hit);
  const spring = name === "spring" && move === "guard" && s.herbs >= tacticalEffects.spring.herbs;
  const healing = art ? (damage < f.shell ? art.healing : 0) : spring ? tacticalEffects.spring.healing : 0;
  const guardHeal = afterHit ? Math.min(healing, f.maxHp - afterHit) : 0;
  const herbs = art?.herbs ?? (guardHeal ? tacticalEffects.spring.herbs : 0);
  return { rival, move, correct, spell, damage, hit, afterHit, guardHeal, herbs, note: [art?.note, reaction?.note, reply?.note, exchange?.resultText].join("") || undefined, support, turned, relieved };
}
export function resolveStar(s: State, a: StarAction) {
  const j = s.nascentJourney,
    r = (j.starRecovery ??= { core: false, side: false });
  if (a.kind === "sparStar" || a.kind === "enterStar") {
    r.fight = start(s, a.kind === "sparStar" ? "spar" : "recovery");
    return a.kind === "sparStar"
      ? "云鹤自桥栏振翼而起，足下没有阵眼牵扯。隔着桥栏，可随时叫停。"
      : (closedBridge(j.fourth)?"北桥悬了澄渊宗的封牌。要取侧盘，须绕过外礁。":supportLimit(j.fourth)? "贺崇在北桥接住前三道缆。":j.ruan?.end === "ally" ? "阮芷在北桥系上灯，握住归索的前三道绳结。" : "") + "炉台以下三重云海分开。你把本体留在稳定的北桥，把神念送入第一重逆流。";
  }
  const f = r.fight!;
  if (a.kind === "leaveStar") {
    if (f.mode === "recovery" && f.step >= 6) {
      r.core = true;
      delete r.fight;
      s.injury = Math.min(6, s.injury + 1);
      return "你舍侧盘急撤。主盘随归索落到桥头，最后一段反冲伤了经脉，伤势加一。";
    }
    delete r.fight;
    return "你收起归索，退回桥头。已经系上归索的当代盘由绳带回，没系牢的侧盘留在墟中。";
  }
  if (a.kind === "starSide") {
    f.carried = true;
    f.stability -= cordCost(j);
    f.turn++;
    f.spirit = spiritExchange(f.spirit, "rest", "discern", false).pool;
    if (closedBridge(j.fourth))return "贺崇的舟阵封住近道。你绕礁取回侧盘，归索沉了"+cordCost(j)+"刻。";
    if (cordCost(j)<32) return "鸣潮副索托住侧盘，归索只沉了"+cordCost(j)+"刻。";
    return "侧天星潮比主标慢半息。你拓下迟潮的银线，归索向下沉了三十二刻。";
  }
  const { rival, move, correct, spell, damage, hit, afterHit, guardHeal, herbs, note, support, turned, relieved } = starExchange(s, f, a);
  s.herbs -= herbs;
  f.hp = afterHit + guardHeal;
  f.turn++;
  f.spirit = spell.pool;
  if (move === "strike" || f.mode === "spar")
    f.shell = Math.max(0, f.shell - damage);
  const healing = note ? (herbs ? "耗草一株，" : "") + (guardHeal ? `回气 +${guardHeal}，` : "")
    : guardHeal ? `长春诀耗一株草、续息 +${guardHeal}，` : "";
  const report = (support ? `${j.fourth?"贺崇":"阮芷"}接住返标，抵去 ${support} 点冲击。` : "")+
    `本体受冲 ${hit}，${healing}神念余 ${f.spirit.points}。` + (note ?? "");
  if (f.mode === "spar") {
    if (rival) f.rival = rival;
    f.previous = move;
    if (f.hp <= 0 || f.shell === 0) {
      delete r.fight;
      return (
        (f.hp <= 0
          ? "守桥人托住本体，云鹤停槊。"
          : "云鹤收槊朝你一揖；这一合的攻守已经分明。") + report
      );
    }
    return `云鹤气势 −${damage}。` + report;
  }
  const beat = turned ?? beats[f.step]!;
  const shellBreak = f.step === 0 && move === "strike" && f.shell === 0;
  const contact = !correct && !shellBreak ? turned?.miss ?? starMiss(f, a.target) : "";
  const stress =
    correct || shellBreak ? (f.step === 2 || f.step === 5 ? 5 : 1) : 16;
  const rawLoss = spell.held ? 0 : Math.ceil(stress * spell.anchor);
  const guided=contact && needsEye(f) && pilot(s) ? Math.min(10,rawLoss) : 0;
  const line = a.catchLine && correct && turned ? returnLine(s, f) : undefined;
  const loss=rawLoss-guided+(line?.cost ?? 0);
  f.stability = Math.max(0, f.stability - loss);
  if (f.hp <= 0 || f.stability === 0 || f.turn >= 80) {
    delete r.fight;
    s.injury = Math.min(6, s.injury + 1);
    if (f.step >= 6) {
      r.core = true;
      return contact + "返标熄灭，你放掉侧盘，沿头一道旧绳脱身。先前已系在绳上的当代观测随你上岸，反冲使伤势加一。";
    }
    return contact + "标绳松脱，守桥人将本体拖回稳石。墟里没带出观测。伤势加一，归索还在，可重新下桥。";
  }
  if (contact) return contact + (guided?`苏婉宁托起白标，挽回 ${guided} 刻。`:"") + `回纹偏去 ${loss} 刻。` + report;
  if (line && turned) f.tide = turned.eye;
  f.step++;
  if (f.step === 9) {
    if(j.fourth?.end&&j.fourth.returned===undefined)j.fourth.returned=s.month;
    r.core = true;
    if (f.carried) r.side = true;
    delete r.fight;
    return (
      beat.success +
      (f.carried
        ? "侧盘刻着迟潮实线。以后炉背散念，可循这道慢潮当天收回。"
        : "你将当代的星盘交还守桥人；侧天余潮留在墟中。") +
      recallFurnace(j)
    );
  }
  return (
    (shellBreak ? "你索性击穿外壳，从裂口找到逆流。" : beat.success) +
    (line ? `${line.title}，另放归索 ${line.cost} 刻。` : "") +
    (relieved ? `暗潮卸去 ${relieved} 点冲击。` : "") + report
  );
}
