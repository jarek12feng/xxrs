import { fieldLessons } from "./second-beat";
import { lastSign } from "./vault-trail";
import type { State } from '../world';
import { moves } from '../combat';
import { firstSpringWithdrawal, qiCrossingLabels, qiSites } from './content';
import { qiEntryMedicineHerbs, springRetryText } from './entry';
import { preparationTrialStep, qiRoutePower } from './preparation';
import { qiEnemy, qiEnemyTell, qiRound } from './rules';
import { ledToShallows, medicineOpening, qiExpectedMove } from './tactics';

export function qiPreparationResult(before: State, after: State) {
  const { trial, gates, preparations } = before.qiJourney;
  if (!trial || preparations[gates]?.[trial] === 3 || after.qiJourney.preparations[gates]?.[trial] !== 3) return;
  const prior = qiRoutePower(before);
  const current = qiRoutePower(after);
  const benefit = {
    medicine: `药谷守势 · 气势上限 +${current.hp - prior.hp}`,
    sect: `护送护甲 · 基础护甲 +${current.armor - prior.armor}`,
    wander: `内府辨影 · 基础伤害 +${current.damage - prior.damage}`,
  }[trial];
  return { title: `${preparationTrialStep(before, trial)} · 已通过`, unlock: benefit };
}

export function firstSpringVictoryLead(before: State, after: State) {
  const previous = before.qiJourney;
  const current = after.qiJourney;
  if (previous.gates !== 0 || previous.trial) return;
  if (previous.node === 1 && current.node === 2)
    return '岩獾退开，石径尽头的回水翻过石沿。';
  if (previous.node === 3 && current.essence)
    return current.springFind === "liftRoot" ? "青蟒退进深潭。你服下护住的赤须参，寿限延长十五年。" :
      current.springFind === "traceEcho" ? "双流绕指，悟得分流法。内府暗门可循声打开。" :
      current.springFind === "stoneKey" ? "你从石缝带回钟纹石钥。内府钟响时，留意脚下暗门。" :
      "青蟒退进深潭，你从泉边收下凝露草。";
}

function springSetback(before: State, after: State, lost: boolean) {
  const enemy = qiEnemy(before)!;
  const move = ledToShallows(before) ? 'guard' : qiExpectedMove(before, enemy.identity, enemy.pattern);
  const tell = medicineOpening(before, enemy.identity) ? '青蟒偏头露出鳞缝' : qiEnemyTell(before)!.split('。', 1)[0];
  // A correct response may still lose at low vigor or at the turn limit.
  const q = before.qiJourney;
  const preparation = q.people.beastLesson
    ? '许照岚教过的卸力，要赶在蛇尾扫到跟前时才使得上。'
    : '许照岚的兽迹册上，记着蛇尾扫过石滩时的水痕。';
  const advice = qiRound(before, move)?.outcome === 'loss'
    ? `${tell}。此时「${moves[move]}」也撑不过这一合。${q.node === 3 ? `过水前余势 ${q.vigor}，这一合只剩 ${q.duel!.hp}。${preparation}` : '先守住扑击，再趁露腹反击。'}`
    : `${tell}。下次遇到这一招，可用「${moves[move]}」。`;
  const result = lost ? `败于${enemy.name}，修为与行前历练保留。先静养疗伤。` : `从${enemy.name}面前撤回，未添伤势。`;
  const herbs = before.qiJourney.route === 'medicine' ? `、灵草 ${qiEntryMedicineHerbs}` : '';
  return `${result}入谷已耗一月、灵石 ${qiSites[0].fee}${herbs}，已付灵石和已用补给不退。${springRetryText(after)}${advice}`;
}

export function qiBattleNext(before: State, after: State, outcome: 'win' | 'loss' | 'withdraw') {
  if (after.status !== 'alive') return undefined;
  const previous = before.qiJourney;
  const current = after.qiJourney;
  const recover = outcome === 'loss' ? '先静养疗伤。' : '';
  if (previous.narrative.duel && !current.narrative.duel) {
    if (previous.narrative.location === 'cave') {
      return outcome === 'win' ? '前往药性处置台，分离或调匀药性，再用两株灵草调息。' :
        `${recover}回山后可带原准备重走石涧，亲自试阵。`;
    }
    return outcome === 'win' ? '与弃刀的段厉交谈，把他擒送护路执事，或收下止争回执。' :
      `${recover}核心药法与所带札记保留，再走这条支路时不再遇到段厉截路。`;
  }
  if (!previous.duel || current.duel) return undefined;
  const site = qiSites[previous.gates]!;
  if (outcome !== 'win') {
    const sign=lastSign(after);
    if (sign && previous.node===3 && current.vaultTrail?.month===before.month)
      return `${recover}你记下了这一式。${sign}。沿退路的凿痕，可绕过巡廊回到残钟旁。`;
    if (previous.gates === 0 && !previous.trial && (outcome === 'loss' || current.last === firstSpringWithdrawal))
      return springSetback(before, after, outcome === 'loss');
    return previous.trial ? `${recover}回到山下的「山道与历练」，可沿用原准备再试最后一场。` :
      `${recover}回到山下整顿补给，再进入${site.name}。`;
  }
  if (!previous.gates && previous.trial && previous.duel.readStep)
    return (previous.trial === "medicine" ? "药谷守势已计入入谷气势，识兽护身可卸力。" : "") + fieldLessons[previous.trial];
  if (previous.gates === 0 && previous.trial === 'medicine')
    return `回到山下点「${site.name}」。药谷守势已计入入谷气势，遇到妖兽还可用识兽护身卸力。`;
  if (previous.trial) return `回到山下的「${site.name}」查看入场条件，准备好即可前往晋升秘境。`;
  if (previous.gates === 0 && current.node === 2)
    return `查看「${qiCrossingLabels[0]}」，再挑个能留住气势的办法过水。`;
  if (previous.gates === 0 && current.essence) {
    const sensation = after.foundation > before.foundation ? '一滴药露渗进腕间，运气时肩井已松了些。' : '';
    const scales = current.people.scales ? '完整蟒蜕可在许照岚处换灵石或药材。' : '';
    return `${sensation}回山查看「凝露草 · 待炼化」。${scales}`;
  }
  if (current.node === 2) return `上前查看「${qiCrossingLabels[1]}」，再决定怎么过阵。`;
  if (current.essence && current.vaultFind === "readSeal") return "已从暗室带出借岁阵图。灵石启阵须留好失灵阵枢。炼化晶髓后，打开洞府案上的阵图。";
  if (current.essence && current.vaultFind === "cutPin") return "习得截流手。遇上需要守绳的同伴，预先钉牢阵脚便能隔空截剑。回山炼化凝元晶髓。通过宗门护送考校并主修、研修听松剑经，修为 300 前吐纳增效七成半。";
  if (current.essence) return `回到山下的「晋升灵材」，查看炼化${site.material}的条件。`;
}
