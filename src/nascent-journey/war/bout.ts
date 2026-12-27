import { warden,gateKeeper,warLine } from "../../timeline/council";
import {earnedName} from "../../techniques/earned";
import { authority } from "../../sect-return/records";
import { learnedCounter } from "../../field-signs/masters";
import { flagBearer } from "./flag";
import type { State } from "../../world";
import {rivalExchange} from "../../combat/rival-exchange";
import { gameArtContext, gameArtError, readiness } from "../../combat/game";
import { activeForm, combatArts, executeBattleAction, type Move, type CombatArt } from "../../combat";
import { result } from "../../conclave/old-debt/record";
import { hasMirror } from "../../conclave/old-debt/mirror";
import { pressure, answerPressure } from "./pressure";
import { guestProfile } from "./invitations";
import { married } from "../../ties/record";
import { isGuest, fronts, occupied, spoils, suAbsentAtDuel, type Field } from "./record";

export const masterArt = "characters/market-steward";
export const moves = {
  guard: "warGuard",
  strike: "warStrike",
  discern: "warRead",
} as const;
export const rounds = (field: Field) => (field === "siege" || field === "inviteShen" ? 8 : 6);
const tide = ["guard", "discern", "strike"] as const;
const frost = ["discern", "strike", "guard"] as const;
const master = [
  "strike",
  "guard",
  "discern",
  "guard",
  "strike",
  "discern",
] as const;
export function opponent(s: State, field: Field) {
  if (isGuest(field)) return guestProfile(s,field);
  const w = s.nascentJourney.war!;
  const base = { realm: 3 as const, stage: 0 };
  if (field === "he") {
    const mark = result(s),
      boost =
        (hasMirror(s) ? 24 : 0) +
        (mark === "lost" || mark === "passed" ? 18 : 0);
    return {
      ...base,
      name: "贺崇",
      art: "secret-pact/he-chong-combat",
      hp: (w.north === "first" ? 376 : w.north === "late" ? 274 : 336) + boost,
      attack: w.north === "first" ? 71 : w.north === "late" ? 59 : 66,
      pattern: hasMirror(s) ? frost : tide,
    };
  }
  const feud =
    w.feud === "ambush" ||
    w.feud === "slain" ||
    ["contest", "intercept"].includes(s.conclave.rival?.answer ?? "") ||
    s.ties?.loss?.cause === "betray";
  const strength = w.side === "force" ? -20 : w.side === "league" ? -10 : 0;
  if (field === "siege") {
    const reserves = 5 - spoils(w).length;
    return {
      ...base,
      name: gateKeeper(s),
      art: masterArt,
      hp: 408 + reserves * 24 + strength + (feud ? 20 : 0),
      attack: 67 + reserves * 2,
      pattern: master,
    };
  }
  const ice = fronts[field].sect === "照霜门";
  const fort = occupied(w, field, s.month);
  const guard =
    (field === "furnace" && w.scout !== undefined ? -24 : 0) +
    (!ice && feud ? 22 : 0) +
    (fort ? 52 : 0) +
    (w.losses[field] ? 14 : 0);
  return {
    ...base,
    ...warden(s,ice),
    hp: 302 + guard + strength,
    attack: fort ? 68 : 62,
    pattern: ice ? frost : tide,
  };
}
export function foe(s: State, field: Field, power = readiness(s, 1)) {
  const base = opponent(s, field);
  const f = s.nascentJourney.war?.fight;
  if (f?.field !== field) return { ...base, pressure: undefined };
  const b = f.battle;
  const current = pressure(
    s,
    field,
    b,
    power.hp,
    base.hp,
    base.pattern[b.turn % base.pattern.length]!,
    f.previous,
  );
  return { ...base, pattern: [current.response], pressure: {...current,sign:warLine(s,current.sign)} };
}
export function warPosition(s: State) {
  const f = s.nascentJourney.war?.fight;
  if (!f) return;
  const power = readiness(s, 1);
  return { power, enemy: foe(s, f.field, power) };
}
function metAtCourt(s:State, field:Field) {
  return field!=="siege" && field!=="he" && !isGuest(field) && fronts[field].sect==="澄渊宗" &&
    s.conclave.victories.some(v=>v.kind==="contest" && v.index===0);
}
export function warTell(s: State, position = warPosition(s)) {
  const f = s.nascentJourney.war!.fight!,
    enemy = position!.enemy,
    t = f.battle.turn;
  const flag =
    t === 0 && f.field === "siege"
      ? flagBearer(s.nascentJourney.war, s.month)
      : undefined;

  return (
    (t === 0 && f.fair === false
      ? !married(s) || suAbsentAtDuel(s) ? "守渡人「贺长老，脚下！」" : "苏婉宁「贺崇，脚下！」"
      : flag
        ? flag.name + "「" + flag.call + "」"
        : "") +
    (f.field === "he" && hasMirror(s) && t === 0
      ? "沉月台那面镜子已嵌进他的掌心。"
      : "") +
    (t===0 && metAtCourt(s,f.field) ? (enemy.name==="顾沧遥"?"顾沧遥「会谷那回，你赢了我。今日堤后还有三百弟子。」":"澄渊守阵使「前辈赢过顾祖师，今日请再破这一印！」") : "") +
    enemy.pressure!.sign +
    (t%3===2 && s.qiJourney.shadows?.seal?.best ? "第二道神念已分出，认准来势便能截击。" : "")
  );
}
export function warArtContext(s: State, position = warPosition(s)) {
  const f = s.nascentJourney.war?.fight;
  if (!f || !position) return null;
  return gameArtContext(s, {
    dueling:f.battle.rival?.pools,
    previous: f.previous ?? "none",
    chain: { hp: f.battle.hp, maxHp: position.power.hp, turn: f.battle.turn },
    opponent: "human",
    tell: position.enemy.pressure!.response,
    terrain: f.field === "valley" || f.field === "trialBank" || f.field === "inviteJi" ? "frost" : "plain",
  });
}
export function warRound(s: State, move: Move, position = warPosition(s), art?: CombatArt) {
  const w = s.nascentJourney.war,
    f = w?.fight;
  if (!w || !f || !position) return null;
  const b = f.battle,
    field = f.field;
  const adjustments: {
    phase: "exchange";
    damage: number;
    incoming: number;
    note: string;
  }[] = [];
  const shift = (damage: number, incoming: number, note: string) =>
    adjustments.push({ phase: "exchange", damage, incoming, note });
  let lesson = "";
  if (isGuest(field)) {
    const apply = (damage:number, incoming:number, note:string) => {
      shift(damage,incoming,note);
      lesson += note;
    };
    const exact = position.enemy.pressure!.response === move;
    if (field === "inviteJi" && move === "strike" && exact && f.previous === "discern")
      apply(26,0,"剑影刚分，你已截住真剑。");
    if (field === "inviteGu" && move === "strike" && exact && f.previous === "guard")
      apply(30,0,"你按回掌潮，直取空门。");
    if (field === "inviteQue" && f.previous === move)
      apply(0,16,"这一手阙行舟已经见过了。");
    if (field === "inviteShen") {
      const learned = w.invitations;
      if (learned?.inviteJi?.answer === "won" && move === "strike") apply(12,0,"截霜剑意透印。");
      if (learned?.inviteGu?.answer === "won" && move === "guard") apply(0,-14,"卸潮掌卸去印力。");
      if (learned?.inviteQue?.answer === "won" && move === "discern") apply(14,0,"藏锋破虚印。");
      if (learned?.inviteRiser?.answer === "won" && !b.turn) apply(16,0,"覆浪步抢到桩前。");
    }
  } else if (field === "he") {
    if (f.fair === false && b.turn === 0) shift(62, -16, "你抢先发动潮阵。");
    if (result(s) === "won" && b.turn === 0 && f.fair !== true)
      shift(20, -6, "归潮铜符截住余波。");
    if (hasMirror(s) && move === "discern")
      shift(8, -4, "你看见了镜背的暗线。");
  } else {
    if (b.turn===0 && authority(s).defender) shift(0,-5,"青岳宗弟子封住逆向灵脉。");
    if (b.turn===0 && authority(s).raider) shift(7,0,"剑院夺下的印版映出阵隙。");
    if (field === "siege" && w.scout !== undefined && b.turn === 0)
      shift(0, -12, "青旗拨开了第一股暗潮。");
    if (w.side === "force") shift(8, 3, "强攻透阵，也要承受反冲。");
    if (w.side === "house" && move === "guard")
      shift(0, -9, "本门弟子托住后阵。");
    if (w.side === "league" && b.turn === 0)
      shift(18, -12, "七家小宗先断外围。");
    if (field === "siege" && w.claims.gate && move === "guard")
      shift(0, -16, "神石撑起阵脚。");
    if (field === "siege" && w.claims.valley) shift(0, -4, "药谷灵脉护体。");
    if (field === "siege" && w.claims.trialBank && move === "discern")
      shift(18, -5, "雷髓照出真身。");
    if (field === "siege" && w.claims.furnace && move === "strike")
      shift(20, 0, "源晶撕开界膜。");
  }
  const { pressure: current, ...encounter } = position.enemy;
  const returning = !b.turn && metAtCourt(s,field) && move===current!.response;
  const oldSeal = returning ? "你认出了会谷那道逆纹，先一步避开掌根。" : "";
  if(returning)shift(12,-6,oldSeal);
  const split = learnedCounter(s,"seal","",move,b.turn,move===current!.response);
  if(split)shift(split.damage,split.incoming,split.note);
  const reaction = answerPressure(current!, move, b.turn);
  if (reaction) shift(reaction.damage, reaction.incoming, reaction.note);
  const context = art !== undefined ? warArtContext(s, position) : null;
  if (art !== undefined && (!art || typeof art !== "string" || gameArtError(context, move, art))) return null;
  const round = executeBattleAction(b, s.herbs, {
    turnLimit: rounds(field),
    resolution: "journey",
  }, () => rivalExchange(s,position.enemy.name, {
    battle: b,
    power: position.power,
    encounter,
    move,
    // Basic stances retain the original free war exchange.
    fixedRewardPrevious: f.previous,
    effect: context?.previous ?? "none",
    useHerbs: !!context,
    art: art && context ? { id: art, context } : undefined,
    adjustments,
  }));
  if (!round) return null;
  const technique = art && context ? "「" + (round.exchange.opportunity ?? activeForm(context, art)?.name ?? combatArts[art].name) + "」" : "";
  const finish = round.outcome === "win" && move !== current!.response;
  const imprint=earnedName(round.exchange.note);
  const order=isGuest(field)?lesson:b.turn===0&&field!=="he"?(authority(s).defender?"弟子封脉。":authority(s).raider?"剑院破阵。":""):"";
  return { ...round, move, reaction: warLine(s,(round.exchange.resultText ? round.exchange.resultText+"。" : "")+order+(imprint?"「"+imprint+"」":"")+technique + (finish ? "" : oldSeal + (reaction?.note ?? "") + (split?.note ?? ""))) };
}
