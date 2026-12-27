import {isOldRoad,roadInfo,followRoad,type Crossing} from "./old-roads";
import { isPassage, passages, type Passage } from "./passages";
import { retainedArt } from "../timeline/transmission-arts";
import {usesTurningPoints} from "../combat/game";
import {accord, recordRhythm, anticipated} from "../combat";
import { twinBeat } from "./twin-thunder";
import { canTemper, temperBeat, temperExchange, type Crucible } from "./tempering";
import { counterMove, forkedStorm, liveStorm, waveCut } from "./forked-storm";
import { thunderEcho, type Imprint } from "./thunder-echo";
import { gateArts } from "../nascent-journey/old-gate";
import { lessonSkill } from "../nascent-journey/pupils";
import { isTideArt } from "../nascent-journey/tide-inheritance";
import { ferrySkills, oldBlade, returnCut } from "../nascent-journey/lesson-effects";
export { ferryInsight } from "../nascent-journey/lesson-effects";
import { flowingRift } from "../techniques/continuity";
import { earnedName } from "../techniques/earned";
import { escortOption, isEscort, canOpen, isOpening, openings, resolvePlan, type Opening, type Plan } from "./tactics";
import { ventureTerms } from "./wonders";
import {
  ascendants, ascendantTrigger,
  draw,
  combatArts, knownCombatArts,
  executeBattleAction,
  moves,
  startRealmBattle,
  type TurnExchange,
  type Move,
  type CombatArt,
} from "../combat";
import { gameArtContext, gameArts, pendingImprint, readiness } from "../combat/game";
import { openRival } from "../combat/rivals";
import { rivalExchange } from "../combat/rival-exchange";
import { cultivationStageIndex } from "../progression";
import type { State } from "../world";

export const grounds = {
  1: {
    name: "井底回声",
    sign: "井绳自己绷紧了",
    art: "secret-realms/echo-well",
    hp: [64, 98, 136],
    force: [18, 22, 25],
  },
  2: {
    name: "倒灌潮眼",
    sign: "盏中海水逆流",
    art: "secret-realms/tide-eye",
    hp: [99, 150, 201],
    force: [35, 40, 44],
  },
  3: {
    name: "劫云罅隙",
    sign: "窗外有无声的雷",
    art: "secret-realms/thunder-cleft",
    hp: [170, 233, 306],
    force: [54, 61, 66],
  },
} as const;
export type Realm = keyof typeof grounds;
export type Stroke = Move | CombatArt | Opening;
export type Step = Stroke | Passage | "temper" | "undertow" | "deeper" | "restore" | "venture";
export const turnLimit = 6;
const enemies = [
  {
    name: "人面渊魈",
    image: "bestiary/echo",
    kind: "array",
    guard: "渊魈长尾拍水，双蹼挟着水浪当头压下。",
    discern: "三道苍老的呼救声同时响起，胸前三印却只亮了一枚。",
    strike: "渊魈仰头换气，胸前三枚水印一齐黯下。",
  },
  {
    name: "逐浪灵虺",
    image: "moon-pool/serpent",
    kind: "beast",
    guard: "长尾带起一堵水墙，浪头已经盖过眉心。",
    discern: "水里映出两颗蛇头，只有一处水纹向外荡开。",
    strike: "灵虺仰头换气，喉下的白鳞翻开了。",
  },
  {
    name: "踏霜灵鹿",
    image: "foundation-growth/frost-antler-deer-field",
    kind: "beast",
    guard: "双角低垂，四蹄一起踏碎冰层，寒气直撞胸口。",
    discern: "眼前鹿影交错，霜上却只留了一行蹄印。",
    strike: "长角卡在石缝里，脖颈上的冰甲碎了一片。",
  },
  {
    name: "伏渊玄螈",
    image: "foundation-growth/darkscale-salamander-field",
    kind: "beast",
    guard: "巨尾扫过水面，一排尖石迎面飞来。",
    discern: "黑鳞与乱石混在一处，左侧的水泡逆流而上。",
    strike: "玄螈扑空，腹下的软皮贴着石面滑了过来。",
  },
] as const;

// The echo retains its combat family and terrain across saves. Its tells belong to the site.
const tidal = [
  {
    ...enemies[3], name: "吞潮玄螈",
    guard: "玄螈鼓起咽囊，半座潮眼的海水迎面倒卷。",
    discern: "海底鳞光连成一片，只有一道长影逆着水流。",
    strike: "它吐尽海水，喉囊尚未缩回鳞甲。",
  },
  enemies[1],
  {
    ...enemies[0], name: "沉海阵枢", image: "conclave/spirit-array-stone-v1",
    guard: "阵枢下沉，环绕潮眼的水墙向中间合拢。",
    discern: "三重阵环倒转，漩涡却只跟着其中一重偏移。",
    strike: "潮头落尽，阵心裸露在两道水墙之间。",
  },
] as const;
const thunder = [
  {
    ...enemies[2], name: "霜角雷灵",
    guard: "霜角牵动万道电光，整片雷云压向你的头顶。",
    discern: "鹿影在云间跳转，只有一对霜角连着天上的雷丝。",
    strike: "劫雷已落，角间那粒雷珠露了出来。",
  },
  {
    ...enemies[0], name: "镇劫天印", image: "realm-actions/seal",
    guard: "天印一翻，云层下陷，印下的雷霆已封住四方。",
    discern: "三方印影叠在劫云里，只有一道篆文引得雷光回转。",
    strike: "雷光退回云中，印底露出一道贯穿阵心的裂缝。",
  },
  {
    ...enemies[1], name: "劫海雷蛟", image: "realm-actions/wyrm",
    guard: "雷蛟一尾扫过云海，带电的雨幕从天际直推过来。",
    discern: "万道雷丝织成蛟影，只有一处雨水被鳞片弹开。",
    strike: "雷蛟吐尽电芒，颔下的逆鳞还没落回去。",
  },
] as const;
const guardians = { 1: [enemies[0], enemies[3], enemies[2]], 2: tidal, 3: thunder } as const;

// One committed draw per opening. Substreams depend on the opening, never on UI previews or retries.
export function encounter(realm: Realm, seed: number, layer: number) {
  const ground = grounds[realm];
  const offset = seed % 3;
  const foe = guardians[realm][(layer + offset) % 3]!;
  const shift = draw((seed ^ (layer + 1)) >>> 0).seed;
  return { ...foe, hp: ground.hp[layer], attack: Number(ground.force[layer]), shift };
}
function nextTell(e: ReturnType<typeof encounter>, turn: number, previous: string, layer: number): Move {
  if (turn && layer === 2 && turn % 2 === 1)
    return counterMove(previous);
  const rotation: Move[] = e.shift % 2 ? ["guard", "discern", "strike"] : ["strike", "discern", "guard"];
  return rotation[(Math.floor(e.shift / 2) + turn + (layer === 1 && turn >= 1 ? 1 : 0)) % 3];
}
/** A trace of the first movement only. No cache preview and no draw from the character. */
export function approachTrace(s: State, realm: Realm, seed: number, layer: number) {
  const foe = encounter(realm, seed, layer);
  const opening = nextTell(foe, 0, "none", layer);
  const form = s.journey.main;
  const senses = {
    blade: { guard:"剑身朝掌心一沉", strike:"剑尖自行挑起半寸", discern:"剑影分出了两道" },
    spring: { guard:"水草齐齐伏倒", strike:"伏倒的水草又直了起来", discern:"草叶摇向两边，根须却纹丝不动" },
    breath: { guard:"回声一层重过一层", strike:"回声里忽然空了一拍", discern:"远近两声一同传来" },
  };
  const lead = form && Object.hasOwn(senses,form) ? senses[form as keyof typeof senses][opening] : "";
  return { name:foe.name, hint:lead ? lead+"。" : "", tell:foe[opening] };
}
export function ferrySkill(s: State) {
  if (s.realm !== 3 || archived(s)) return;
  const form = s.nascentJourney.oldSites?.lessons?.last;
  if (isTideArt(form)) {
    if (s.nascentJourney.people?.tide !== form) return;
    if (form === "knife" && !usesNewSwordRules(s))
      return { ...ferrySkills.knife, hint: oldBlade.hint };
    return ferrySkills[form];
  }
  if (form && form !== "ferry" && form === s.journey.main && s.growth.training[form] === 2) {
    const skill = lessonSkill(s, form);
    return !usesNewSwordRules(s) && skill === ferrySkills.blade ? oldBlade : skill;
  }
}
function usesNewSwordRules(s: State) {
  return s.version >= 138 && (s.rift?.phase !== "active" || (s.rift.rules ?? 0) >= 3);
}
export function needsSwordRules(s: State) {
  const skill = ferrySkill(s);
  return skill === ferrySkills.blade || skill === ferrySkills.knife;
}
type FerryCarry = {crossing?: Crossing;battle: import("../combat").BattleState; storedThunder?: "bolt" | "ward"; returnKnot: boolean; heldBreath: boolean; imprint?: Imprint; edge: number; knot: boolean; borrowed: boolean; wake: boolean; escorted: boolean; answered: boolean; clean: boolean; consecutive: number; reserve?: "root" | "breath" | "sword" };
function start(s: State, realm: Realm, seed: number, layer: number, remaining?: number, carry?: FerryCarry, ritual = false) {
  const enemy = encounter(realm, seed, layer);
  const battle = startRealmBattle(s, readiness(s).hp, enemy.hp);
  if (!ritual && (s.rift?.phase !== "active" || (s.rift.rules ?? 0) >= 13))
    Object.assign(battle, openRival(s.version, enemy.name));
  if(realm>=2 && (s.rift?.phase==="active" ? (s.rift.rules??0)>=10 : s.version>=152)) battle.cadence="";
  if (realm>=2 && (s.rift?.phase==="active" ? (s.rift.rules??0)>=11 : s.version>=153)) battle.flow="open";
  if(carry?.battle.inscription)battle.inscription=carry.battle.inscription;
  if (remaining !== undefined) battle.hp = remaining;
  return {
    enemy,
    crossing: carry?.crossing,
    heart: realm === 3 && layer < 2 && flowingRift(s),
    battle,
    layer,
    limit: turnLimit as number,
    danger: "",
    forked: layer === 2 && realm === 3 && liveStorm(s),
    stoneWard: false,
    crucible: undefined as Crucible | undefined,
    heldBreath: carry?.heldBreath ?? false,
    undertow: false,
    parried: false,
    usedTransmission: false,
    usedLink: false,
    sealReady: false,
    returnKnot: carry?.returnKnot ?? !!s.goldenStory?.reunion?.returnKnot,
    imprint: carry?.imprint,
    edge: carry?.edge ?? 0,
    storedThunder: carry?.storedThunder,
    knot: !!carry?.knot,
    borrowed: !!carry?.borrowed,
    wake: !!carry?.wake,
    escorted: !!carry?.escorted,
    answered: !!carry?.answered,
    clean: carry?.clean ?? true,
    consecutive: carry?.consecutive ?? 0,
    reserve: carry?.reserve,
    plan: undefined as Plan | undefined,
    opener: undefined as Opening | undefined,
    burst: false,
    release: "",
    tideWard: false,
    sap:0,
    previous: "none" as string,
    herbs: s.herbs,
    outcome: "ongoing" as "win" | "loss" | "ongoing",
    line: "",
    art: undefined as CombatArt | undefined,
    exchange: undefined as TurnExchange | undefined,
    healing: 0,
  };
}
export type Run = ReturnType<typeof start>;
export function tell(r: Run) {
  if (r.layer === 1 && r.crossing) {
    if (!r.battle.turn) return roadInfo(r.crossing.key).tell;
    if (r.crossing.key === "receipt" && r.battle.turn === 1) return "strike";
  }
  const natural = nextTell(r.enemy, r.battle.turn, r.previous, r.layer);
  if (!r.heart) return twinBeat(r)?.direct ?? temperBeat(r)?.direct ?? forkedStorm(r)?.move ?? natural;
  // After a miss the exposed flank is the one left unguarded by the last two
  // stances. The enemy shows this change before the next choice.
  const pair = r.battle.rhythm?.slice(-2);
  if (!r.parried && pair?.length === 2 && pair[0] !== pair[1])
    return !pair.includes("s") ? "strike" : !pair.includes("g") ? "guard" : "discern";
  return pair && natural === r.previous ? counterMove(natural) : natural;
}
function archived(s: State) {
  return s.rift?.phase === "active" && s.rift.rules === undefined;
}
function context(s: State, r: Run) {
  const ctx = gameArtContext(
    { ...s, herbs: r.herbs },
    {
      previous: r.previous,
      dueling: r.battle.rival?.pools,
      cadence: r.battle.cadence,
      flow:r.battle.flow,
      opponent: r.enemy.kind,
      tell: tell(r),
      terrain: r.enemy.image.includes("deer") ? "frost" : r.enemy.kind === "array" ? "plain" : "wet",
    },
  );
  if (r.heldBreath || r.reserve === "breath") ctx.storedBreath = true;
  if (archived(s)) return {...ctx,discipline:undefined};
  const via = s.nascentJourney?.gate?.witnessVia;
  if (s.version >= 137 && s.realm === 3 && via && r.layer > 0 && !r.borrowed) {
    const { art } = gateArts[via];
    // A sword or stored pupil breath already covers this action. Do not debit both.
    if (!knownCombatArts(ctx).includes(art)) ctx.borrowed = art;
  }
  return ctx;
}
// 归元息守后可用自己的蓄息。梨青所授只借出一刃，守后也须耗去余息。
function usesReserve(s: State, r: Run) {
  return !r.heldBreath && r.reserve === "breath" && (r.previous !== "guard" || s.journey.main !== "breath");
}
// A first-layer opening exposes a particular part of the storm. It is
// separate from the deeper fork, crucible and transmission challenges.
function exposedCore(r:Run, ctx:ReturnType<typeof context>, id:CombatArt) {
  if (r.layer || !r.heart || ctx.flow!=="primed" || !accord(ctx,id)) return;
  if (r.previous==="discern" && ctx.tell==="strike" && id==="sealAnchor") return "以印钉住雷眼";
  if (r.previous==="strike" && ctx.tell==="guard" && id==="pearlReflect") return "借珠折回碎雷";
  if (r.previous==="guard" && ctx.tell==="discern" && id==="tideCut") return "引剑劈开虚雷";
}
export function choices(s: State, r: Run, annotate = true) {
  const ctx = context(s, r);
  const arts = gameArts(ctx);
  if (ctx.borrowed) {
    const loan = gateArts[s.nascentJourney.gate.witnessVia!];
    const option = arts.find(a => a.id === ctx.borrowed)!;
    option.name += " · " + loan.source + "（一次）";
    if (ctx.borrowed === "swordRush" && ctx.previous === "discern" && ctx.tell === "strike")
      option.name += " · 回身截隙";
    option.hint = loan.hint + "。每趟仅一次。" + option.hint;
  }
  if (r.heldBreath && annotate) {
    const wave = arts.find(a => a.id === "qiWave");
    if (wave) {
      wave.name += waveCut(r) ? " · 断双雷" : " · 留息";
      wave.hint = "这一息能带到下一重。可斩幻影，或在双雷齐落时一刃截住两路。尚有气刃雷痕时会反噬。";
    }
  } else if (usesReserve(s, r)) {
    const wave = arts.find(a => a.id === "qiWave");
    if (wave) {
      wave.name += " · 余息";
      wave.hint = "余息可以留到下一重。宜破幻影，遇重压仍会受扰。";
    }
  }
  if (annotate && r.battle.turn) {
    const previous = { ...r.battle, effect: r.previous };
    for (const a of arts) {
      const target=!a.error && exposedCore(r,ctx,a.id);
      if(target) {
        a.accordHint=target+" · 破招蓄雷，带往下一重";
        a.hint=target+"，借浮雷追击。"+a.hint;
      } else if (a.accordHint && !a.error && r.heart && r.layer===0 && a.move!==ctx.tell) {
        a.accordHint="未对准雷眼 · "+a.accordHint;
      }
      const name = !a.error && pendingImprint(s, previous, a.move, a.id);
      if (name) a.name += " · 破招接" + name;
    }
  }
  return arts;
}
export function strokeMove(id: Stroke): Move {
  return isOpening(id) ? openings[id].move : Object.hasOwn(combatArts,id) ? combatArts[id as CombatArt].move : id as Move;
}
// A planned follow-through already answers the attack. Keep the stored
// sword for a later basic counter, even when moving between layers.
function drawsSword(r: Run, id: Stroke, tactic: ReturnType<typeof resolvePlan>) {
  return !r.crucible && r.reserve === "sword" && id === "strike" && !tactic;
}
function linkedGift(s: State, r: Run) {
  const bond = s.goldenStory?.reunion;
  return !r.usedLink && !r.crucible && bond?.returnKnot ? bond.given : undefined;
}
function lampStrike(s: State, r: Run, id: Stroke) {
  return id === "strike" && r.previous === "discern" && r.parried && linkedGift(s,r) === "lamp" && !forkedStorm(r);
}
export function basicName(s: State, r: Run, move: Move) {
  if (r.reserve === "sword" && drawsSword(r, move, resolvePlan(r, undefined, move, s)))
    return moves[move] + " · 回剑截招";
  if (lampStrike(s,r,move) && !resolvePlan(r, undefined, move, s)) return moves[move] + " · 双照破妄";
  return moves[move];
}
export function stroke(s: State, r: Run, id: Stroke): Run | null {
  if (r.outcome !== "ongoing" || typeof id !== "string") return null;
  const art = Object.hasOwn(combatArts, id) ? (id as CombatArt) : undefined;
  const opener = isOpening(id) ? id : undefined;
  if (opener && !canOpen(s.realm, r)) return null;
  if (opener && isEscort(opener) && escortOption(s,r)?.id !== opener) return null;
  if (!opener && !art && !Object.hasOwn(moves, id)) return null;
  const move = strokeMove(id);
  if (!art && !opener && id===anticipated(r.battle)) return null;
  const expected = tell(r);
  const tactic = resolvePlan(r, opener, move, s);
  const returnSword = drawsSword(r, id, tactic);
  const releases = r.heldBreath && art === "qiWave";
  const cut = releases && waveCut(r);
  const temper = temperExchange(r,move,!!art);
  const lamp = !tactic && !returnSword && lampStrike(s,r,id);
  const ctx = context(s,r);
  const target=art && exposedCore(r,ctx,art);
  const hit = temper?.hit ?? tactic?.answer ?? (!!target || lamp || returnSword || cut || move === expected);
  // Carry only an actual first-layer capture. A direct read converts
  // it to damage, a named art to protection. Misses leave it stored.
  const discharge = r.layer>0 && r.storedThunder==="bolt" && hit && !opener;
  const seal = r.sealReady && !!art && hit && linkedGift(s,r) === "seal";
  const thunder = thunderEcho(s, r.imprint, art, !opener && hit ? move : undefined);
  const taught = r.usedTransmission ? undefined : retainedArt(s);
  const gift = taught?.applies({
    turn: r.battle.turn, previous: r.previous, previousArt: !!r.art,
    previousBasic: !!r.battle.turn && !r.art && !r.opener,
    move, hit, parried: r.parried, art: !!art, basic: !art && !opener,
    wounded: r.battle.hp < r.battle.maxHp!,
  }) ? taught : undefined;
  const tide = r.undertow && r.parried && hit ? 10 : 0;
  const skill = !r.answered && hit && move === expected ? ferrySkill(s) : undefined;
  const echo = skill?.move === move ? skill : undefined;
  // Learnt protection takes precedence. A single miss cannot spend both wards.
  const spendKnot = r.knot && !hit && r.reserve !== "root";
  const spendWake = r.wake && !hit && !spendKnot && !r.tideWard && r.reserve !== "root";
  const fork = forkedStorm(r);
  const spentStone = !!fork && !hit && r.stoneWard && !spendWake && !spendKnot && r.reserve !== "root";
  const covered = spentStone || r.tideWard || r.reserve === "root" || spendWake || spendKnot;
  const spendReturn = r.returnKnot && !hit && !covered && !temper;
  // Do not waste a second ward or erase a deliberate tempering cost.
  const spendThunder = r.storedThunder==="ward" && !hit && !covered && !spendReturn && !temper;
  const protectedMiss = spendThunder || spendReturn || (covered && !hit);
  // The outer two layers keep a thunder heart. A ward can cover a missed finish.
  const shielded = r.heart && !hit && !protectedMiss && !temper;
  const struck = !!fork && !hit && !protectedMiss;
  const releaseBreath = art === "qiWave" && usesReserve(s, r);
  let reserve = r.reserve;
  if ((protectedMiss && reserve === "root") || releaseBreath || returnSword) reserve = undefined;
  if (echo && "reserve" in echo) reserve = echo.reserve;
  // Only the first basic, direct read can carry the unspent cut. Adding it
  // to a second art would multiply the same edge twice.
  const carryCut = !art && !opener && hit && move === expected ? r.edge : 0;
  let edge = 0;
  const stage = cultivationStageIndex(s);
  const bank = liveStorm(s) && ctx.mainActive && ctx.main === "breath" &&
    id === "guard" && move === expected && hit && !r.heldBreath;
  const focused = releases && !cut && hit && expected === "discern" && r.imprint !== "qiWave";
  const borrowing = !!art && ctx.borrowed === art;
  const tiedRoot = borrowing && art === "springBind" && move === expected;
  const cost = temper ? Math.ceil(r.battle.maxHp! * temper.cost / 100) : 0;
  let mended = 0, absorbed = 0;
  const result = executeBattleAction(r.battle, r.herbs, { turnLimit: r.limit, resolution: "journey" }, () => {
    const quote = rivalExchange(
      { ...s, herbs: r.herbs },
      r.enemy.name,
      {
        responseField:"rift",
        counterplay: archived(s) || protectedMiss || tactic ? undefined : { foe: r.enemy.kind, realm: s.realm },
        battle: r.battle,
        protectedTarget: shielded,
        move,
        effect: r.previous,
        encounter: { attack: r.enemy.attack, hp: r.enemy.hp, pattern: [expected], responses: temper ? (hit ? [move] : [expected]) : target || tactic || returnSword || lamp || cut ? [hit ? move : "strike"] : undefined },
        art: art ? { id: art, context: ctx } : undefined,
        adjustments: [
          {
            phase: "exchange",
            damage: (discharge && !art ? 20 : 0) + (lamp ? 12 : seal ? 24 : 0) + (gift?.damage ?? 0) + (hit ? 6 + stage * 2 + tide : struck ? -40 : -12) + (tactic?.damage ?? 0) + (echo?.damage ?? 0) + (returnSword && move === expected ? returnCut : 0) + carryCut + (thunder?.damage ?? 0) + (focused ? 18 : 0),
            incoming: (seal ? -12 : 0) - (gift?.ward ?? 0) + (hit ? -[0, 4, 8, 14][s.realm] - stage - tide : struck ? 46 : 7 - (protectedMiss ? 23 : 0)) + (tactic?.incoming ?? 0) + (thunder?.incoming ?? 0),
            note: "",
          },
        ],
      },
    );
    if (quote && target) {
      quote.damage += 28 * (r.battle.combatScale ?? 1);
      quote.note += target+"，雷光倒卷。";
    }
    if (quote && shielded) {
      const floor = Math.ceil(r.battle.maxEnemy! / 4);
      quote.damage = Math.min(Math.floor(quote.damage / 3), Math.max(0, r.battle.enemy - floor));
      quote.note += "护心雷未散，错招至多透入三分之一劲力，最后四分之一须破招或借护持。";
    }
    if (quote && echo === ferrySkills.knife && r.layer < 2 && usesNewSwordRules(s)) {
      const excess = Math.max(0, quote.damage - r.battle.enemy);
      edge = Math.min(echo.damage, Math.floor(excess / (r.battle.combatScale ?? 1)));
    }
    if (quote && temper) {
      if (temper.depth) {
        // A final linked strike dispels the remaining storm, even on a defensive move.
        if (temper.depth.every(n=>n===2)) quote.damage = r.battle.enemy;
        else quote.damage = Math.min(quote.damage, Math.max(0,r.battle.enemy - Math.ceil(r.battle.maxEnemy! / 5)));
      } else if (temper.opened.length < 3) quote.damage = Math.min(quote.damage, Math.max(0,r.battle.enemy - Math.ceil(r.battle.maxEnemy! / 5)));
      if (!hit || cost >= r.battle.hp) quote.damage = Math.min(quote.damage,r.battle.enemy-1);
      quote.incoming += cost;
    }
    if (quote && r.sap && quote.damage < r.battle.enemy) {
      absorbed=Math.min(quote.incoming,r.sap);
      quote.incoming-=absorbed;
      quote.healing=Math.min(quote.healing,r.battle.maxHp!-r.battle.hp+quote.incoming);
      if(!art && !quote.healing) quote.herbs=0;
    }
    // Mend only an existing wound. Never undo a lethal exchange or refund a sacrifice.
    if (quote && gift?.heal && quote.incoming < r.battle.hp && quote.damage < r.battle.enemy) {
      const missing = r.battle.maxHp! - r.battle.hp - quote.healing;
      mended = Math.min(gift.heal * (r.battle.combatScale ?? 1), Math.max(0, missing));
      quote.healing += mended;
    }
    return quote;
  }, {move, art:art || opener});
  if (!result) return null;
  const applied = gift && (!gift.heal || mended > 0) && (gift.damage || result.outcome !== "win");
  const miss = spendThunder ? "雷衣碎裂 · 护住失手" : spendReturn ? "归潮结 · 婉宁卸力" : struck ? "误接虚雷" : spentStone ? "失手 · 石衣挡雷" : !protectedMiss ? "未破来招" : spendWake ? "失手 · 轻舟卸力" : r.tideWard ? "失手 · 潮衣碎裂" : "失手 · 护根卸力";
  if(usesTurningPoints(s) && !temper) recordRhythm(result.battle,move,art || opener);
  const name = art ? choices(s, r, false).find((a) => a.id === art)!.name : moves[move];
  const high = s.treasures.ascendant?.active;
  const line = [
    opener ? "" : name,
    target ? target+" · 蓄雷" : discharge ? art ? "引雷护身" : "引雷追击" : "",
    absorbed ? "长春余息卸力 "+absorbed : "",
    temper?.echo ?? "",
    temper?.depth ? "双雷 · "+(temper.depth[0]+temper.depth[1])+"/4" : temper ? (temper.reverse ? art ? "以术逆引" : temper.cost ? "舍身逆引" : "借根逆引" : hit ? "顺势" : "逆脉反冲") + " · 已通 " + temper.opened.length + "/3" : "",
    result.exchange.note.match(/逆炼·[^，。 ]+/)?.[0],
    lamp ? "照虚灯·双照破妄" : seal ? "镇渊印·借潮反震" : "",
    applied ? s.resonance!.person + "·" + gift.name : "",
    cut ? "一刃断双雷" : fork && hit ? "破双雷" : "",
    bank ? "守中留息" : focused ? "留息穿影" : releases && !cut ? "用去留息" : "",
    thunder?.effect,
    tactic?.name,
    echo === ferrySkills.blade ? echo.name + " · 藏剑" : echo?.name,
    returnSword ? (move === expected ? "回剑 · 乘隙加锋" : "回剑 · 截断来招") : "",
    carryCut ? "截潮余锋" : r.edge ? "余锋散去" : "",
    tiedRoot ? "护根留劲" : "",
    releaseBreath ? "余息化刃" : "",
    high && ascendantTrigger(high, r.previous, move) ? ascendants[high].art : "",
    shielded ? "护心雷挡招" : tide ? "丹火回潮 · 破招" : hit ? "破招" : miss,
    earnedName(result.exchange.note),
    result.exchange.resultText,
    "削势 " + result.damage,
    "承伤 " + (result.outcome==="win" ? cost : result.incoming),
    result.healing ? "回气 " + result.healing : "",
    result.herbs ? "耗草 " + result.herbs : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    ...r,
    crucible: temper && r.crucible ? { ...r.crucible, opened:temper.opened, ...(temper.depth && r.crucible.twin ? {twin:{...r.crucible.twin,depth:temper.depth}} : {}) } : undefined,
    edge,
    crossing:r.layer===1 && r.crossing ? followRoad(r.crossing,result.battle.turn,id,hit,result.outcome==="win") : r.crossing,
    storedThunder: target ? "bolt" : discharge ? (art ? "ward" : undefined)
      : spendThunder ? undefined : r.storedThunder,
    imprint: thunder?.next,
    previous: move,
    parried: hit,
    usedLink: r.usedLink || lamp || seal,
    sealReady: !seal && (r.sealReady || (linkedGift(s,r) === "seal" && hit && move === "guard")),
    usedTransmission: r.usedTransmission || !!applied,
    returnKnot: r.returnKnot && !spendReturn,
    knot: (r.knot && !spendKnot) || tiedRoot,
    borrowed: r.borrowed || borrowing,
    wake: (r.wake && !spendWake) || (r.plan === "guard" && move === "guard"),
    escorted: r.escorted || !!opener && isEscort(opener),
    answered: r.answered || !!echo,
    // Only a direct read counts. A protected miss or alternate opening
    // cannot substitute for a form the enemy never showed.
    clean: r.clean && hit && move === expected,
    consecutive: hit && move === expected ? r.consecutive + 1 : 0,
    reserve,
    plan: tactic?.plan,
    opener,
    burst: !!tactic && "burst" in tactic,
    release: returnSword ? "半步剑域 · 回剑" : carryCut ? "截潮余锋" :
      echo === ferrySkills.blade || echo === ferrySkills.knife ? echo.name :
      earnedName(result.exchange.note) ?? (r.plan === "charged" && move === "strike" ? tactic?.name ?? "" : ""),
    heldBreath: bank || (r.heldBreath && !releases),
    stoneWard: r.stoneWard && !spentStone,
    tideWard: r.tideWard && hit,
    sap:r.sap-absorbed,
    art,
    battle: cost && result.outcome==="win" ? {...result.battle,hp:r.battle.hp-cost} : result.battle,
    outcome: result.outcome,
    herbs: result.remainingHerbs,
    line,
    exchange: cost && result.outcome==="win" ? {...result.exchange,incoming:cost} : result.exchange,
    healing: result.healing,
  };
}
export function recoverable(r: Run) {
  if(r.crossing && !r.crossing.met)return 0;
  return Math.min(r.battle.maxHp! - r.battle.hp, Math.floor(r.battle.maxHp! * 0.4));
}
export function replay(s: State, realm: Realm, seed: number, path: Step[], initial: number, onStroke?: (before: Run, after: Run) => void) {
  let r = start({ ...s, herbs: initial }, realm, seed, 0);
  for (const id of path) {
    if (id === "temper") {
      if (!canTemper(s,r) || realm!==s.realm) return null;
      // The apertures and paired lightning use the guardian's terrain but have no opponent.
      r = start({ ...s, herbs:r.herbs }, realm,seed,2,r.battle.hp,r,true);
      r.forked = false;
      r.limit = 4;
      const main = s.journey.main;
      const current = s.version >= 143 && (s.rift?.phase !== "active" || (s.rift.rules ?? 0) >= 6);
      const form = current && (main === "blade" || main === "spring" || main === "breath") ? main : undefined;
      r.crucible = {realm,opened:[], ...(form ? {form} : {})};
      if (realm===3 && form && s.version>=144 && (s.rift?.phase!=="active" || (s.rift.rules ?? 0) >= 7))
        r.crucible.twin={form,depth:[0,0]};
    } else if (isPassage(id)) {
      const way = passages(s,r).find(option=>option.key===id);
      if (!way || way.blocked) return null;
      r = start({...s,herbs:r.herbs},realm,seed,1,r.battle.hp+way.heal-way.toll,r);
      if(isOldRoad(id))r.crossing={key:id,met:false};
      r.limit=way.turns;
      r.sap=way.sap;
      r.battle.enemy-=Math.floor(r.battle.enemy*way.cut/10);
      r.tideWard=id==="stillPool";
      r.danger=way.name+" · "+(way.sap ? "长春续脉":way.approach)+" · 限"+way.turns+"合";
    } else if (id === "venture") {
      if (r.layer !== 0 || r.outcome !== "win") return null;
      const risk = ventureTerms(realm, seed, r.battle.hp, r.battle.maxHp!, r.herbs, s.rift?.phase === "active" ? s.rift.rules : s.version >= 151 ? 9 : undefined);
      if (risk.error) return null;
      r = start({ ...s, herbs: r.herbs - risk.fee }, realm, seed, 1, r.battle.hp - risk.toll, r);
      r.limit = risk.limit;
      r.enemy = { ...r.enemy, attack: r.enemy.attack + risk.force };
      r.danger = risk.action + " · " + risk.price;
    } else if (id === "deeper" || id === "restore" || id === "undertow") {
      if (id === "undertow" && (realm !== 2 || r.layer !== 0)) return null;
      // A distinct crossing preserves v119 replays and excludes the venture route.
      const undertow = id === "undertow" || r.undertow;
      if (r.outcome !== "win" || r.layer === 2) return null;
      const gain = id === "restore" ? recoverable(r) : 0;
      if (id === "restore" && (r.layer !== 1 || !gain)) return null;
      r = start({ ...s, herbs: r.herbs }, realm, seed, r.layer + 1, r.battle.hp + gain, r);
      r.stoneWard = !!gain && r.forked;
      if (undertow) {
        r.undertow = true;
        r.tideWard = id === "restore";
        r.danger = "丹火引潮 · 连续破招，自第二招起借潮卸力、增伤。";
      }
      if (gain) r.line = "炼化奇遇所得 · 回气 " + gain;
    } else {
      const next = stroke(s, r, id);
      if (!next) return null;
      onStroke?.(r, next);
      r = next;
    }
  }
  return r;
}
