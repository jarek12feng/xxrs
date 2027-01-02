import { pursue, type Pursuit } from "./pursuit";
import {counterTurn, prediction} from "./reply";
import {accord, accordExchange, accordTool, followThrough} from "./accord";
import {crossStep} from "./cross-step";
import { readable } from "./turning-point";
import { enemyCounter, type Counterplay } from "./counterplay";
import { ascendantReaction } from "./ascendant";
import { spiritExchange, spiritOrders, type SpiritOrder, type SpiritPool } from "./spirit-order";
import { tacticalEffects as bonuses } from "./technique-effects";
import { applyCombatArt, combatArtError, combatArts, type CombatArt, type ArtContext } from "./arts";
import { combatText } from "./format";
import { applyArrayMechanic } from "./mechanics/array";
import { correctResponse } from "./types";
import { battle, finiteTree, number, pattern } from "./validation";
import type {
  CombatEffect,
  CombatAdjustment,
  BattleState,
  CombatEncounter,
  CombatProfile,
  Move,
} from "./types";

export interface ActionContext {
  pursuit?: Pursuit;
  responseField?: Parameters<typeof counterTurn>[1];
  counterplay?: Counterplay;
  units?: { player: number; enemy: number };
  move: Move;
  spirit?: {pool:SpiritPool;order:SpiritOrder};
  art?: { id: CombatArt; context: ArtContext };
  encounter: CombatEncounter;
  battle: Readonly<BattleState>;
  profile: CombatProfile;
  effect: string;
  /** A sealed trial may know the previous move without allowing ordinary equipment sequences. */
  ascendantPrevious?: string;
  arrayCore?: boolean;
  /** An already falling hazard still lands even when its source is dispersed. */
  retaliateOnDefeat?: boolean;
  /** A scene ward absorbs the finishing blow after calculation. Keep counters and on-hit healing live. */
  protectedTarget?: boolean;
  interrupted?: string;
  /** prepared preserves the existing foundation clamp and healing rules. */
  rules?: "standard" | "prepared";
  imprint?: { name: string; damage: number; block: number; tool?: string | null; reflectEvery?: number };
  adjustments?: readonly CombatAdjustment[];
  arrayDiscernBonus?: number;
}

function underPressure(amount: number, pressure: CombatProfile["pressure"]) {
  return pressure ? Math.max(1, Math.floor(amount * pressure.damageFactor)) : amount;
}

/** Pure calculation. Does not mutate inputs, spend resources or consume RNG. */
export function previewAction({
  responseField,
  pursuit,
  move,
  spirit,
  art,
  counterplay,
  encounter: originalEncounter,
  battle: originalBattle,
  profile: originalProfile,
  units,
  effect,
  ascendantPrevious = effect,
  arrayCore = false,
  protectedTarget = false,
  retaliateOnDefeat = false,
  interrupted,
  rules = "standard",
  imprint,
  adjustments = [],
  arrayDiscernBonus = bonuses.breath.arrayDamage,
}: ActionContext) {
  battle(originalBattle);
  const unit = units?.player ?? 1, enemyUnit = units?.enemy ?? 1;
  if (![1,10,100,1000].includes(unit) || ![1,10,100,1000].includes(enemyUnit)) throw new RangeError('Invalid combat units');
  const mustCounter = protectedTarget || retaliateOnDefeat;
  const d = {...originalBattle, maxEnemy: originalBattle.maxEnemy === undefined ? undefined : originalBattle.maxEnemy/unit, hp: originalBattle.hp / unit, enemy: originalBattle.enemy / unit};
  const e = {...originalEncounter, hp: originalEncounter.hp * enemyUnit / unit, attack: originalEncounter.attack * enemyUnit / unit};
  const profile = {...originalProfile, power: {hp:originalProfile.power.hp/unit, damage:originalProfile.power.damage/unit, armor:originalProfile.power.armor/unit}};
  pattern(e.pattern, ["guard", "strike", "discern"]);
  if (e.responses) pattern(e.responses, ["guard", "strike", "discern"]);
  finiteTree({ imprint, profile, encounter: e, adjustments, arrayDiscernBonus, art });
  for (const key of ["hp", "damage", "armor"] as const)
    number(profile.power[key], key);
  number(profile.herbs, "herbs");
  number(e.attack, "attack");
  number(originalEncounter.hp, "enemy maximum hp", 1);
  if (profile.pressure) {
    number(profile.pressure.damageFactor, "damageFactor");
    number(profile.pressure.incomingExtra, "incomingExtra");
  }
  if (!["standard", "prepared"].includes(rules))
    throw new RangeError("Invalid combat rules");
  for (const adjustment of adjustments)
    if (!["power", "exchange", "afterHealing"].includes(adjustment.phase))
      throw new RangeError("Invalid combat adjustment phase");
  const power = { ...profile.power };
  let powerNote = "";
  for (const adjustment of adjustments) {
    if (adjustment.phase !== "power") continue;
    power.hp += adjustment.hp ?? 0;
    power.damage += adjustment.damage ?? 0;
    power.armor += adjustment.armor ?? 0;
    powerNote += adjustment.note ?? "";
  }
  let recovery=0,preserve=false,penetration=1;
  let damageLimit = Infinity;
  let sourceArt: string | undefined;
  const effects: CombatEffect[] = [];
  if (!["guard", "strike", "discern"].includes(move)) return null;
  if (art && (combatArtError(art.context, art.id) || combatArts[art.id].move !== move)) return null;
  const correct = correctResponse(e, d.turn, move);
  let damage =
      power.damage +
      (correct ? bonuses.correct.damage : 0) +
      (profile.lantern && move === "discern" ? bonuses.support.lantern : 0),
    incoming = Math.max(1, e.attack + (correct ? -bonuses.correct.protection : bonuses.correct.mistakePenalty) - power.armor),
    note = "";
  if (profile.mainActive && profile.main === "blade" && move === "strike") {
    damage += bonuses.blade.damage;
    incoming += bonuses.blade.incoming;
    note = `剑经抢攻，伤害 +${bonuses.blade.damage}，未击倒时承伤 +${bonuses.blade.incoming}。`;
  }
  if (
    profile.mainActive &&
    profile.main === "spring" &&
    move === "guard" &&
    profile.herbs >= bonuses.spring.herbs
  ) {
    damage = Math.max(1, damage - bonuses.spring.damagePenalty);
    note = `长春守势收敛攻势，伤害 −${bonuses.spring.damagePenalty}。`;
  }
  if (profile.mainActive && profile.main === "breath" && move === "discern") {
    if (arrayCore) effects.push("array-discern");
    damage += arrayCore ? arrayDiscernBonus : bonuses.breath.damage;
    incoming -= bonuses.breath.protection;
    note = arrayCore
      ? `归元息照见阵核，伤害 +${arrayDiscernBonus}、承伤 −${bonuses.breath.protection}。`
      : `归元息辨清身形，伤害 +${bonuses.breath.damage}、承伤 −${bonuses.breath.protection}。`;
  }
  if (arrayCore) {
    ({ damage, incoming, note } = applyArrayMechanic(e, d, move, effect, {
      damage,
      incoming,
      note,
    }));
  }
  const temper = profile.equipment;
  damage = Math.max(1, damage + temper.damage);
  incoming += temper.incoming;
  note += temper.note;
  // Foundation historically clamps the shared base before its ordered additions.
  if (rules === "prepared") incoming = Math.max(1, incoming);
  for (const adjustment of adjustments) {
    if (adjustment.phase !== "exchange" || (adjustment.whenCorrect && !correct))
      continue;
    if (adjustment.damageLimit !== undefined) {
      if (!(adjustment.damageLimit > 0 && adjustment.damageLimit <= 1))
        throw new RangeError("Invalid damage limit");
      damageLimit = Math.min(damageLimit, Math.max(1, Math.floor((d.maxEnemy ?? e.hp) * adjustment.damageLimit)));
    }
    if (adjustment.penetration !== undefined) {
      if (!(adjustment.penetration > 0 && adjustment.penetration <= 1))
        throw new RangeError("Invalid formation penetration");
      penetration *= adjustment.penetration;
    }
    recovery+=Math.max(0,adjustment.recovery??0);preserve ||= !!adjustment.preserve;
    damage = Math.max(1, damage + adjustment.damage);
    incoming = Math.max(0, incoming + adjustment.incoming);
    note += adjustment.note;
    if (adjustment.sourceArt) sourceArt = adjustment.sourceArt;
    effects.push(...(adjustment.effects ?? []));
  }
  const activeArt = art ? applyCombatArt(art.context, art.id, damage, incoming, { hp:d.hp, max:power.hp }) : null;
  if (activeArt) {
    damage = activeArt.damage; incoming = activeArt.incoming; note += activeArt.note;
  }
  const link = art && activeArt && d.cadence !== undefined && d.cadence === art.context.cadence && accord(art.context,art.id);
  let linked: string | undefined;
  if (link && activeArt) {
    const result = accordExchange(link, correct, d.hp, power.hp, d.enemy, e.hp, damage, incoming);
    if (result) {
      damage = result.damage;
      incoming = result.incoming;
      linked=link.name;
      activeArt.healing += result.heal;
      note += result.note;
    }
  }
  const tool=art && accordTool(art.id);
  const inscription=link && correct && tool && art?.context.practiced && !art.context.practiced.includes(tool) && !d.inscription ? tool : undefined;
  const follow=art && activeArt && d.cadence===art.context.cadence && followThrough(art.context,art.id);
  if (follow && activeArt && art) {
    linked=follow.name;
    if(art.id==="swordRush"){
      if(correct)damage+=26;else incoming+=14;
    }else if(art.id==="springBind" && correct){
      const restored=Math.min(20,Math.max(0,power.hp-d.hp));
      activeArt.healing+=restored;
      damage+=20-restored;
    }else if(art.id==="qiWave" && !correct){
      damage=Math.ceil(damage/2);
    }
    note+=follow.name+"。";
  }
  const reaction = ascendantReaction(profile.ascendant, ascendantPrevious, move, correct, incoming, d.hp, power.hp);
  if (reaction) {
    damage += reaction.damage;
    incoming -= reaction.blocked;
    note += reaction.note;
  }
  // Add after art multipliers. Retain realm suppression and the normal counter floor.
  // Earned arts follow the player technique, so a multiplier cannot amplify them.
  if (imprint && correct) {
    const floor = rules === "prepared" ? 0 : 1;
    const saved = Math.min(imprint.block, Math.max(0, incoming - floor));
    // Reflect only unused protection at this step, never healing or later hazards.
    const reflected = imprint.reflectEvery
      ? Math.floor((imprint.block - saved) / imprint.reflectEvery)
      : 0;
    incoming -= saved;
    damage += imprint.damage + reflected;
    note += (imprint.tool ? "法宝·" : "功诀·") + imprint.name + "，伤害 +" + imprint.damage +
      (saved ? "、承伤 −" + saved : "") + (reflected ? "、反震伤害 +" + reflected : "") + "。";
  }
  const bonus = activeArt && correct ? profile.artBonus : undefined;
  const baseDamage = damage;
  if (profile.pressure) {
    const pressure = profile.pressure;
    damage = underPressure(damage, pressure);
    if (!activeArt?.interruptsCounter)
      incoming += pressure.incomingExtra;
    if (pressure.gap) note += pressure.description;
  }
  if (bonus) {
    number(bonus.damage, "art damage");
    number(bonus.protection, "art protection");
    const extra = underPressure(baseDamage + bonus.damage, profile.pressure) - damage;
    if (extra) {
      damage += extra;
      note += `${bonus.source}助招，伤害 +${extra}。`;
    }
    if (d.enemy > damage || mustCounter) {
      const blocked = Math.min(bonus.protection, Math.max(0, Math.floor(incoming) - (rules === "prepared" ? 0 : 1)));
      if (blocked) {
        incoming -= blocked;
        note += `${move === "guard" ? "根骨" : "神识"}卸力，承伤 −${blocked}。`;
      }
    }
  }
  // A finishing blow against a staggered foe leaves no time for a new counter.
  const staggered = d.enemy <= damage && !mustCounter &&
    ((counterplay?.realm ?? 3) < 2 || d.enemy * 4 <= e.hp);
  let counter: string | undefined;
  const caught = counterplay?.canIntercept && (counterplay.covered || counterplay.feint) && !correct && !activeArt && !interrupted;
  const cross = caught ? {
    name: "回劲反噬", trap: true, damage: 1,
    incoming: Math.max(incoming, Math.ceil(e.attack * 1.55)), healing: 0,
    text: counterplay.feint ? counterplay.feint + "，你只擦过一道虚影。" : counterplay.covered + "，旧劲循原路撞回。"
  } : counterplay?.canIntercept && !counterplay.message && !activeArt && !interrupted
    ? crossStep(d.rhythm,move,profile.mainActive?profile.main:null,counterplay.foe,correct,damage,Math.max(0,incoming),d.hp,power.hp,counterplay.realm===0,e.attack) : undefined;
  if (cross) {
    damage=cross.damage;
    incoming=cross.incoming;
    note+=cross.text;
    if(cross.trap)counter=counterplay?.feint ?? "旧招被识破 · "+cross.name;
  }
  if (!cross && counterplay && !staggered && !interrupted && !activeArt?.interruptsCounter) {
    const reply = enemyCounter(counterplay,d.turn,effect,move,correct,damage,incoming,profile.mainActive ? profile.main : null);
    if (reply) {
      counter = reply.warning;
      damage = reply.damage;
      incoming = reply.incoming;
      note += reply.note;
    }
  }
  // A patterned foe can cover a missed basic even on the supposed finishing
  // blow. A correct response, an interrupt or a technique still finishes.
  if(!cross && counterplay?.readIntent && !correct && !activeArt && !interrupted && d.turn>=1 &&
    readable(d,move,counterplay.realm) && counterplay.foe!=="spar" && counterplay.foe!=="mentor" && !counterplay.message){
    const repeated=effect===move;
    const warning=counterplay.foe==="array"?"阵眼移位":counterplay.foe==="beast"?"伏身反扑":counterplay.foe==="tide"?"回浪卸势":"看破来路";
    counter="旧招被识破 · "+warning;
    damage=1;
    incoming=Math.max(incoming,(counterplay.realm>=2?42:13)+(repeated?6:0));
    note+=warning+"，"+(repeated?"旧招落空。":"空门已合。");
  }
  const response=counterTurn(d,responseField,move,art?.id,correct,damage,incoming);
  if(response){
    damage=response.damage;
    incoming=response.incoming;
    note+=response.note;
  }
  const read = pursuit && prediction(d,responseField) !== (art?.id ?? move)
    ? pursue(pursuit,move,art?.id,damage,incoming,d.enemy,correct) : undefined;
  if (read) {
    damage=read.damage;
    incoming=read.incoming;
    note+=read.note;
  }
  // Guard the actual counter, including a closed array's minimum backlash.
  if (follow && art?.id === "qiWave" && !correct) {
    incoming = Math.ceil(incoming / 2);
    note += "余息收回，卸去一半来劲。";
  }
  const channel=spirit ? spiritExchange(spirit.pool,spirit.order,move,correct) : undefined;
  if (channel && spirit) {
    damage*=channel.counter;
    incoming*=channel.body;
    note+=`${spiritOrders[spirit.order]}，神念余${channel.pool.points}。`;
  }
  // Counterattacks and weapon arts also have to pierce the ward. Apply
  // before lethal checks so a blocked finisher cannot cancel retaliation.
  if (damage > damageLimit) damage = damageLimit;
  if (penetration < 1) damage = Math.max(1, Math.floor(damage * penetration));
  incoming =
    d.enemy <= damage && !mustCounter
      ? 0
      : Math.max(rules === "prepared" ? 0 : 1, incoming);
  if (cross?.block)incoming=0;
  if (interrupted) {
    incoming = 0;
    note += interrupted;
  }
  if(preserve&&incoming>=d.hp)incoming=Math.max(0,d.hp-1);
  const remaining = d.hp - incoming;
  const survives = protectedTarget || d.enemy > damage;
  const healing = cross?.healing && profile.herbs>=bonuses.spring.herbs && remaining>0 && survives ? cross.healing : activeArt
    ? (remaining > 0 && survives ? Math.max(0, Math.min(activeArt.healing, power.hp - remaining)) : 0)
    :
    (rules === "prepared" || profile.mainActive) &&
    profile.main === "spring" &&
    move === "guard" &&
    profile.herbs >= bonuses.spring.herbs &&
    incoming > 0 &&
    remaining > 0
      ? Math.max(0, Math.min(bonuses.spring.healing, power.hp - remaining))
      : 0;
  // Later thunder waves may start with a lower ceiling than the character sheet.
  const ceiling = Math.min(power.hp, (originalBattle.maxHp ?? originalProfile.power.hp) / unit);
  const restored = Math.min(healing + (remaining > 0 && survives ? recovery : 0), Math.max(0, ceiling - remaining));
  // Historic late hazards intentionally do not recalculate lethal/healing outcomes.
  note += powerNote;
  for (const adjustment of adjustments) {
    if (adjustment.phase !== "afterHealing") continue;
    incoming += adjustment.incoming;
    note += adjustment.note ?? "";
  }
  return {
    ...(sourceArt ? { sourceArt } : {}),
    ...(imprint && correct ? { imprintName: imprint.name } : {}),
    ...(channel ? {spirit:channel.pool}:{}),
    ...(read ? {plan:read.plan} : response && "plan" in response && response.plan ? {plan:response.plan} : {}),
    ...(counter ? { counter } : {}),
    ...(cross && !cross.trap ? {opportunity:cross.name} : {}),
    ...(activeArt?.opportunity ? { opportunity: activeArt.opportunity } : {}),
    ...(linked ? {opportunity:linked}:{}),
    ...(inscription ? {inscription}:{}),
    correct,
    damage: Math.max(1, Math.round(damage * unit)),
    incoming: Math.max(0, Math.round(incoming * unit)),
    healing: Math.max(0, Math.round(restored * unit)),
    herbs: activeArt ? activeArt.herbs : healing > 0 && restored > 0 ? bonuses.spring.herbs : 0,
    art: art?.id,
    note: combatText(note, unit),
    effects,
  };
}
