import { luPresent } from "./timeline/cultivators";
import { atStake } from "./field-signs/field-prize";
import { swordPursuit } from "./foundation-journey/sword-pursuit";
import { conclaveSetback } from "./conclave/setback";
import { conclaveContact } from "./conclave/battle-feedback";
import { conclaveRound } from "./conclave/rules";
import { isArtifactRite } from "./artifact-growth/rites";
import { pactView } from './secret-pact/view';
import { pactSparAtInn } from "./secret-pact/sparring";
import { firstSpringVictoryLead, qiBattleNext, qiPreparationResult } from './qi-journey/battle-result';
import { foundationBattleNext } from './foundation-journey/battle-result';
import { goldenBattleNext } from './golden-scene/battle-result';
import { opponents } from './world';
import type { State, Intent } from "./world";
/** A conclusion is projected only after a durable command removed a live battle. */
export function battleConclusion(before: State, after: State, intent: Intent) {
  if (before === after) return null;
  if (intent.type === 'challenge' && intent.mode === 'fight' && after.status === 'alive') {
    const old = before.journey.encounters[intent.place];
    const result = after.journey.encounters[intent.place];
    if (old && result && result.attempts > old.attempts && (result.outcome === 'win' || result.outcome === 'loss')) {
      const win = result.outcome === 'win';
      const opponent = opponents[result.kind].name;
      return {
        title: win ? '闯关告捷' : '暂退一步 · 整备再来',
        tone: win ? 'success' as const : 'warning' as const,
        body: `${win ? `你闯过了${opponent}的阻拦` : `${opponent}逼你退回阵外`}，判定 ${result.lastRoll}/100，当时把握 ${result.lastChance}%。`,
        next: !win ? '先养伤或请人护阵，备妥后可再闯。' : intent.place === 'peak'
          ? '循石壁刻痕抄下通往孤灯的航线。'
          : luPresent(after) && result.aid === 'luchi' ? '陪陆迟把亲笔信送回陆家。' : '把守灯人托付的亲笔信送回陆家。',
      };
    }
  }
  const entries = (s: State) => [
    {id:"rescue",duel:s.adventure.rescue,last:s.adventure.result},
    {
      id: "thunder",
      duel: s.nascentSoul.thunder.battle,
      last: s.nascentSoul.last,
    },
    { id: "golden", duel: s.goldenCore.duel, last: s.goldenCore.last },
    {
      id: "item-golden",
      duel: s.itemGrowth.golden.duel,
      last: s.itemGrowth.golden.last,
    },
    { id: "qi", duel: s.qiJourney.duel, last: s.qiJourney.last },
    {
      id: "cave",
      duel: s.qiJourney.narrative.duel,
      last: s.qiJourney.narrative.last,
    },
    { id: "road", duel: s.expedition.duel, last: s.expedition.last },
    { id: "arena", duel: s.social.arena.duel, last: s.social.arena.last },
    {
      id: "foundation",
      duel: s.foundationJourney.duel,
      last: s.foundationJourney.last,
    },
    { id: "contest", duel: s.sectContest.duel, last: s.sectContest.last },
    { id: "sea", duel: s.outerSea.duel, last: s.outerSea.last },
    { id: "conclave", duel: s.conclave.duel, last: s.conclave.last },
    { id: "lizhao", duel: s.lizhao.duel, last: s.lizhao.last },
    { id: "pact-flow", duel: s.secretPact.hazard, last: s.secretPact.last },
  ];
  // Rites report their own progress and outcome, without a combat-victory overlay.
  if (isArtifactRite(before.itemGrowth.golden.duel)) return null;
  const previous = entries(before).find((x) => x.duel);
  if (!previous) return null;
  const current = entries(after).find((x) => x.id === previous.id)!;
  if (current.duel) return null;
  const action =
    "action" in intent
      ? typeof intent.action === "string"
        ? intent.action
        : "kind" in intent.action
          ? intent.action.kind
          : ""
      : intent.type;
  const withdrew = ["withdraw", "retreat", "arenaWithdraw", "return", "cave:return", "ambush:return", "withdrawFlow"].includes(action);
  const defeated =
    (previous.id === "rescue" && after.adventure.step !== "home") ||
    after.injury > before.injury ||
    (previous.id === "sea" && after.outerSea.cleared === before.outerSea.cleared) ||
    (previous.id === "qi" && before.qiJourney.node === 1 && !before.qiJourney.trial &&
      after.qiJourney.node === 0 && !after.qiJourney.essence) ||
    (previous.id === "lizhao" ? after.lizhao.recovery :
      /败退|本场落败|败北|失守|气势耗尽|交锋未过|伤势\s*\+|伤退/.test(current.last)) ||
    after.social.arena.losses > before.social.arena.losses ||
    (previous.id === "contest" && after.sectContest.results.at(-1) === "loss") ||
    (previous.id === "thunder" && after.nascentSoul.thunder.last?.outcome === "loss") ||
    (previous.id === "foundation" && after.foundationJourney.board.losses > before.foundationJourney.board.losses);
  const lost = after.status === "dead" || (!withdrew && defeated);
  if (previous.id === "lizhao" && after.lizhao.pursuit === "evaded" &&
      intent.type === "lizhao" && intent.action.kind === "withdraw" && intent.action.route === "shoal") {
    return {
      title: "带药离湾",
      tone: "neutral" as const,
      body: current.last,
      next: "追索已落空，可带着药回去筹备凝婴。",
    };
  }
  if (previous.id === 'pact-flow' && after.status === 'alive') {
    if (pactSparAtInn(before.secretPact)) {
      return {
        title: after.secretPact.sparred ? "拆完三招" : "两人收剑",
        tone: after.secretPact.sparred ? "success" as const : "neutral" as const,
        body: current.last,
        next: after.secretPact.sparred ? "可从驿道继续行旅。" : "可再找贺崇试剑。",
      };
    }
    return {
      title: withdrew ? '沿原路撤回' : lost ? '交锋受阻' : before.secretPact.site === 'brokenStele' ? '收剑止争' : '逆流已过',
      tone: withdrew ? 'neutral' as const : lost ? 'warning' as const : 'success' as const,
      body: current.last,
      next: pactView(after).next,
    };
  }
  if (previous.id === "item-golden" && before.itemGrowth.golden.duel?.kind === "proof" && !lost && !withdrew) {
    const proven = after.itemGrowth.golden.proven;
    return {
      title: proven ? "剑破罡衣 · 试剑有成" : "石偶已退 · 破罡未成",
      tone: proven ? "success" as const : "neutral" as const,
      body: current.last,
      next: proven ? "潮纹剑已通过试罡，可带它继续行险。" : "可再入石台，守势或辨影蓄潮后，抓住反击窗口出剑。",
    };
  }
  if (lost && after.status === "alive" && before.foundationJourney.duel?.id === "rank2" &&
      intent.type === "foundationJourney" && intent.action.kind === "move") {
    const { move, art } = intent.action;
    const step = move === "strike" && (!art || art === "swordRush") ? swordPursuit(before) : undefined;
    const clue = step === "bait" ? "她的后脚还钉在砖上。方才若收住剑，让她先回锋呢？"
      : step === "short" && art === "swordRush"
        ? "她确实退了。你第一剑碰到衣袖时，第二剑离她的护腕还差半寸。"
        : "周雁回在石线上留了两道脚印。";
    return {
      title: "试剑败退 · 周雁回收剑",
      tone: "warning" as const,
      body: current.last,
      next: clue + "回台可请她重走最后一步，免费拆一招，或重新报名。",
    };
  }
  if (lost && after.status === "alive" && before.foundationJourney.duel?.id === "rescue") {
    return {
      title: "接应受阻 · 退回外桩",
      tone: "warning" as const,
      body: current.last,
      next: "程砚还守在古道口。回到外桩，可以看看归绳另一头的动静。",
    };
  }
  if (lost && intent.type === "conclave" && intent.action.kind === "move") {
    const { move, useHerbs, art } = intent.action;
    const round = conclaveRound(before, move, useHerbs, art);
    const contact = round ? conclaveContact(before, move, round.exchange.incoming) : "";
    const returnToCourt = conclaveSetback(after);
    if (returnToCourt && (returnToCourt.kind === "tournament" || contact)) return {
      title: returnToCourt.kind === "tournament" ? returnToCourt.title : "战败 · 暂退整备",
      tone: "warning" as const,
      body: contact ? `${contact}本场交锋：${returnToCourt.record}` : returnToCourt.kept,
      next: `${returnToCourt.recovery} ${returnToCourt.guidance}`,
    };
  }
  const gathered = previous.id === 'qi' && action === 'valley:harvest' &&
    !!before.qiJourney.valleyTrial && after.qiJourney.preparations[1]?.medicine === 3 && !lost;
  const foundationWin = previous.id === 'foundation' && !lost && !withdrew;
  const foundationTitle = foundationWin && before.foundationJourney.duel?.id === 'application' ? '灵元运转自如 · 中期瓶颈已开' : foundationWin && before.foundationJourney.duel?.id === 'culmination' ? '长风归流 · 周天已通' : '';
  const outcome = lost ? 'loss' : withdrew ? 'withdraw' : 'win';
  const preparation = previous.id === 'qi' && outcome === 'win' ? qiPreparationResult(before, after) : undefined;
  const springLead = previous.id === 'qi' && outcome === 'win' ? firstSpringVictoryLead(before, after) : undefined;
  const fieldNext = after.status === 'alive'
    ? qiBattleNext(before, after, outcome) ?? foundationBattleNext(before, after, outcome) ?? goldenBattleNext(before, after, outcome)
    : undefined;
  return {
    title: gathered ? '泉草入囊 · 此行有获' : preparation ? preparation.title : foundationTitle ? foundationTitle : previous.id === "rescue" ? (withdrew ? "沿绳撤回" : lost ? "救援受阻 · 可再尝试" : "药工脱险 · 营救完成") :
      after.status === "dead"
        ? "身陨 · 此战终结"
        : withdrew
          ? "主动撤离 · 已退出交锋"
          : lost
            ? "战败 · 暂退整备"
            : "战斗胜利",
    tone: lost
      ? ("warning" as const)
      : withdrew
        ? ("neutral" as const)
        : ("success" as const),
    body: springLead ? `${springLead}本场交锋：${current.last}` : current.last,
    unlock: preparation?.unlock ?? (springLead && atStake(before) ? current.last.split("。",1)[0]+"。" : undefined),
    next: fieldNext ?? (gathered ? '水脉与药性已亲手试过，下一程可准备凝元内府。' : previous.id === 'rescue' ? (after.adventure.step === 'home' ? '药工已经脱险，接下来决定祠边成株的去留，再一起回山。' : '线索与准备保留。可再试稳阵，或沿原路回药庐调整办法。') : after.status === 'dead'
      ? "此段旅程已结束。可读取此前存档，或另起一段独立旅程。"
      : lost
      ? "已有历练成果保留。养伤、研修或补给后，再决定是否重试。"
      : withdrew
        ? "此番消耗与所留之处，都记在方才的战况里；整备之后，再定是否重返。"
        : "查看本场所得与前路，确认后继续。"),
  };
}
