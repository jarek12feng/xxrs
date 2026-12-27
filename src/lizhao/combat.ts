import {fieldTell} from "../field-signs/battle-read";
import {flank,mixedSequence, prediction} from "../combat";
import { anticipated, readBack } from "../combat";
import { pullLine } from "./aman/pilot";
import { outerEcho } from "../conclave/old-debt/bell-combat";
import { snowExchange, snowTell } from "../conclave/shadow-trail/combat";
import { surgePower } from "../outer-sea/beacon/record";
import { lizhaoRelicResponse } from "./relic-response";
import { furnaceCurrent, furnaceTell, turnFurnace } from "./furnace";
import type { State } from "../world";
import { recordRhythm, executeBattleAction, type ArtContext, type Move, type CombatArt, type CombatEncounter } from "../combat";
import { hanPattern, hanVigor, hanCurrent, hanUndertow, hanArtContext, hanArts, hanContact, hanLastTell, hanLastExchange } from "./han-current";
import { rivalExchange } from "../combat/rival-exchange";
import { chainWindow, gameArtContext, gameArtError, gameArts } from "../combat/game";
import { foundationPower } from "../foundation-journey/power";
export type LizhaoEncounter = "outer" | "inner" | "han";
export function lizhaoFoe(
  kind: LizhaoEncounter,
): CombatEncounter & { name: string } {
  return kind === "han"
    ? {
        name: "韩砺舟 · 金丹后期",
        realm: 2,
        stage: 2,
        hp: hanVigor,
        attack: 52,
        pattern: hanPattern,
      }
    : kind === "outer"
      ? {
          name: "离照分潮禁阵",
          realm: 2,
          stage: 2,
          hp: 360,
          attack: 42,
          pattern: ["discern", "guard", "strike"],
        }
      : {
          name: "吞毒炉蟾",
          realm: 2,
          stage: 2,
          hp: 420,
          attack: 44,
          pattern: ["guard", "strike", "discern"],
        };
}
// The two leaves echo alternating basic stances. A named art breaks the rhythm.
function mirroredGate(d: NonNullable<State["lizhao"]["duel"]>) {
  // A second circuit of all three outer channels opens a reverse current.
  // A named art can still go through without reflecting the hit.
  if (d.sluice && d.cadence) {
    const [a,b,c,next,follow] = d.cadence.split(".");
    if (a===next && b===follow && a!==b && b!==c && c!==a &&
        [a,b,c].every(k=>["strike","guard","discern"].includes(k))) {
      return {blocked:c as Move,free:a as Move,reverse:true};
    }
  }
  if (!d.sluice || !d.rhythm || d.rhythm.length < 3) return;
  const [first, next, last] = d.rhythm.slice(-3);
  if (first !== last || first === next) return;
  const blocked = next === "s" ? "strike" : next === "g" ? "guard" : "discern";
  const free = !d.rhythm.slice(-2).includes("s") ? "strike"
    : !d.rhythm.slice(-2).includes("g") ? "guard" : "discern";
  return { blocked, free, reverse:false } as const;
}
export function lizhaoWindow(s: State) {
  const d = s.lizhao.duel;
  if (!d || d.kind === "han") return null;
  const current = furnaceCurrent(d);
  const mirror = d.flow && mixedSequence(d) && prediction(d,"furnace") ? undefined : mirroredGate(d);
  const natural = current ? furnaceTell(current).tide : lizhaoFoe(d.kind).pattern[d.turn % 3]!;
  const tide = mirror?.free ?? natural;
  const opening = natural === "strike" ||
    tide === "strike" ||
    d.effect === "discern" ||
    (d.effect === "guard" && tide !== "guard");
  return {
    tactic: d.tactic === "spring" && d.effect === "strike" ? "spring" as const
      : d.tactic === "blade" && d.effect === "guard" && tide === "strike" ? "blade" as const
      : d.tactic === "breath" && current === "draw" ? "breath" as const
      : undefined,
    current,
    mirror,
    natural,
    tide,
    opening,
    source: mirror ? opening ? "exposed" : "closed" :
      d.effect === "discern"
        ? "probe"
        : d.effect === "guard" && tide !== "guard"
          ? "counter"
          : tide === "strike"
            ? "exposed"
            : "closed",
  };
}
/** 辨过韩砺舟借浪换位的脚步后，下一合才赶得上裸露的外礁。 */
export function hanEscapeWindow(s: State) {
  return !!hanCurrent(s)?.opening;
}

const hanCues = {
  guard: { tell: "韩砺舟前脚踏稳礁石，横刀向你肩头压来。", miss: "韩砺舟前脚仍钉在礁石上，横刀借着整步的力压上了你的肩。" },
  discern: { tell: "韩砺舟借浪换位，刀仍在正前，右脚却已踏上外礁。", miss: "正面的刀光让浪头盖了过去，韩砺舟踩着外礁，从侧面把刀送了过来。" },
  strike: { tell: "韩砺舟举刀过顶，刀锋还没落下，侧肩先空了一息。", miss: "韩砺舟侧肩露了半息，手上那口气随即接上，刀口重新横在胸前。" },
};

export function channelTrade(scale:number) {
  const damage=36*scale, recoil=12*scale;
  return { damage, recoil, text: `多削势 ${damage}，另受反震 ${recoil}` };
}
function channelOpen(d: NonNullable<State["lizhao"]["duel"]>) {
  return d.soloChannel && d.turn===1 && d.effect==="discern";
}
function blackCrest(s:State) {
  const d = s.lizhao.duel;
  // Reading the channel first keeps the bypass open. A furnace current
  // and the three paid preparations take precedence over ordinary tides.
  return !!d?.combatScale && d.kind !== "han" && (d.kind === "outer" ? d.turn === 1 : d.effect === "strike") &&
    !furnaceCurrent(d) && lizhaoFoe(d.kind).pattern[d.turn%3] === "guard" &&
    !(d.tactic === "spring" && d.effect === "strike");
}
function againstFlow(s: State, w: NonNullable<ReturnType<typeof lizhaoWindow>>) {
  const d = s.lizhao.duel;
  return !w.mirror && !!d?.combatScale && d.effect === "strike" && w.tide !== "discern";
}
export function lizhaoTell(s: State) {
  const d = s.lizhao.duel;
  if (!d) return "";
  if (d.kind === "han") {
    const current = hanCurrent(s)!;
    if (current.opening)
      return "浪头落了下去，刚看清的外礁已露出来。韩砺舟举刀换气，此合可以带药离湾（基础攻守），也可以趁隙反击，继续争那份雇契。";
    if (current.turns) return hanUndertow(s);
    const cue = current.desperate ? hanLastTell(current) : hanCues[current.tell].tell;
    return cue + snowTell(s.conclave.snowCase?.art,d);
  }
  const w = lizhaoWindow(s)!;
  const read=d.kind==="inner" && anticipated(d);
  if(read) return "前爪抢先封住了"+({guard:"守势",strike:"反击",discern:"辨影"})[read]+"的去路。可换势或用招式错开前爪。"+(read==="guard"?"从前爪下辨影，可引走两股黑沫。":"");
  if (w.mirror) {
    const names = { strike: "反击", guard: "守势", discern: "辨影" };
    const cue = w.mirror.reverse ? "三道水痕首尾相接，石瓣倒转。" : "石瓣跟着你一开一合。";
    return `${cue}再用基础${names[w.mirror.blocked]}，黑沫倒灌。换${names[w.mirror.free]}可引潮撞枢、消毒，施展招式也能打乱节拍。`;
  }
  if(channelOpen(d)) return "上一合辨出的暗槽露了出来。"+(w.tide==="guard"?"守势可避浪。":"石枢已露。")+"基础反击可穿槽，"+channelTrade(d.combatScale??1).text+"。";
  const tide = d.kind === "inner" ? {
    guard: "炉蟾伏低身子，张口喷出一股黑沫。",
    discern: "炉轮吐出两股水，只有一股浮着药香。",
    strike: "炉蟾仰头换气，喉下铜轮停了一瞬。",
  }[w.tide] : {
    guard: "黑沫贴着石槽朝你涌来。",
    discern: "两股水交错，一股青光沿石瓣背面掠过。",
    strike: "石枢一震，两道石瓣自行错开。",
  }[w.tide];
  const seam = w.source === "probe" ? "上一合辨出的药路还透着一线青光。"
    : d.kind === "inner" ? (w.opening ? "炉轮的轴心露了出来。" : "护着轮轴的铜齿仍咬得死紧。")
    : w.source === "counter" ? "方才迎身的潮水已退，石瓣间露出阵枢。"
      : w.opening ? "阵枢在那一缝水光里露了出来。" : "石瓣的边沿仍紧紧扣在一起。";
  const echo=outerEcho(s,"strike");
  const line = pullLine(s,"strike");
  const cue = line ? (line.bonus ? "阿满已松开活结，缆头正指向石枢。" : "阿满绷紧了缆，黑沫往岸边倒卷。") : "";
  const clue=d.soloChannel && !d.turn ? "青光在暗槽里一闪。此合辨影可寻出一条抢攻的路。" : "";
  const scene = clue+(d.kind==="inner" || (d.kind==="outer" && mixedSequence(d))?fieldTell(s,d,"furnace"):"") + (w.current ? furnaceTell(w.current).tell : tide + seam) +
    (blackCrest(s) ? "黑沫已漫过腰际，须先护丹。强行破枢或排毒会遭回浪。" : "") +
    (againstFlow(s, w) ? d.toxin >= 40 ? "毒已聚成一股，强排得出，却要硬受回浪。守后再排可避开回浪。" : "腕上黑沫还在逆卷，此时排毒反会灌入经脉。先守住，或等青光交错。" : "");
  const roots = d.effect === "strike" && s.journey.main === "spring" ? "药槽里有药根随水摇动。" : "";
  if (w.tactic === "spring") return scene + "母株已缠上手腕，此合守势护丹可回满气势、排尽潮毒。";
  if (w.tactic === "blade" && prediction(d,"furnace")==="strike") return scene+"炉链藏在前爪后，须另觅一剑断链的机会。";
  if (w.tactic === "breath" && prediction(d,"furnace")==="discern") return scene+"药根已被黑沫盖住。此合可用辨势的术法取药。";
  if (w.tactic === "blade") return scene + "炉链正绷得笔直，此合破枢反击便能一剑斩断。";
  if (w.tactic === "breath") return scene + "此合辨影可留蟾取药、学会药理，前爪仍会压下。";
  if (d.tactic === "breath" && d.toxin >= 40) return scene + "潮毒已聚，守势护丹可引炉轮抽潮。";
  return scene + roots + cue + (echo ? "归潮旧式此刻可随反击入枢。" : "") + (firstSurge(s) ? "水声连叩三下，与你在洄灯驿听过的一样。" : "");
}

function firstSurge(s: State) {
  const d = s.lizhao.duel;
  return s.outerSea.lamp?.learned && d && d.kind !== "han" && d.turn < 3 &&
    lizhaoFoe(d.kind).pattern[d.turn] === "guard";
}
export function lizhaoArtContext(s: State): ArtContext | null {
  const d = s.lizhao.duel;
  if (!d) return null;
  if (d.kind === "han") return hanArtContext(s);
  if (d.kind !== s.lizhao.location) return null;
  return {
    ...gameArtContext(s, {
      chain: chainWindow(d, d.maxHp ?? foundationPower(s).hp),
      dueling:d.rival?.pools,
      previous: d.effect, opponent: "array", terrain: "wet",
      tell: lizhaoWindow(s)!.natural,
    }),
    exposedRoots: d.effect === "strike",
  };
}
export function lizhaoArtError(s: State, move: Move, art: CombatArt) {
  if (typeof art !== "string" || !art) return "未知招式";
  return gameArtError(lizhaoArtContext(s), move, art);
}
export function lizhaoArts(s: State) {
  return s.lizhao.duel?.kind === "han" ? hanArts(s) : gameArts(lizhaoArtContext(s));
}
export function lizhaoExchange(s: State, move: Move, art?: CombatArt) {
  const l = s.lizhao,
    d = l.duel;
  if (!d || (art !== undefined && lizhaoArtError(s, move, art))) return null;
  const current = hanCurrent(s);
  const slip = !!current?.memory && move === "discern";
  const foe = lizhaoFoe(d.kind);
  const w = lizhaoWindow(s);
  // An undertow reads as a feint, but crossing it still requires prior knowledge.
  const expected = current ? (current.turns ? current.beat : current.tell) : w!.tide;
  const responses: Move[] =
    d.kind === "han"
      ? expected === "guard"
        ? ["guard", "discern"]
        : expected === "discern"
          ? ["discern", "strike"]
          : ["strike", "guard"]
      : [
          ...(expected !== "strike" ? ["guard" as const] : []),
          ...(expected === "discern" || d.toxin > 0
            ? ["discern" as const]
            : []),
          ...(w!.opening ? ["strike" as const] : []),
        ];
  const reflected = !art && move === w?.mirror?.blocked;
  const diverted = move === w?.mirror?.free;
  if (w?.mirror) {
    if (!responses.includes(w.tide)) responses.push(w.tide);
    if (reflected) responses.splice(0, responses.length, w.tide);
  }
  if (blackCrest(s)) responses.splice(0,responses.length,"guard");
  const raid = channelOpen(d) && !art && move==="strike" ? channelTrade(d.combatScale??1) : undefined;
  if(raid && !responses.includes("strike"))responses.push("strike");
  if (slip) responses.push("discern");
  const drain = d.kind==="inner" && !art && move === "discern" && (anticipated(d)??prediction(d,"furnace"))==="guard";
  const against = move === "discern" && w && !drain && againstFlow(s,w);
  const backwash = against && d.toxin < 40;
  if (against) responses.splice(0, responses.length, ...responses.filter(m => m !== "discern"));
  const lastCut = current?.desperate ? hanLastExchange(current, move, responses.includes(move)) : undefined;
  // Natural exposure always supplies at least strike; other tides always allow guard.
  const relicResponse=lizhaoRelicResponse(s,move,responses.includes(move));
  const responds=d.kind==="inner" || (d.kind==="outer" && mixedSequence(d));
  const caught = responds && prediction(d,"furnace")===(art??move);
  const rawToxin =
    d.kind === "han"
      ? 0
      : Math.max(
          0,
          d.toxin + (caught?24:0) +
            (reflected ? 52 : diverted ? -32 : move === "strike" ? 29 : move === "guard" ? 13 : drain ? -56 : backwash ? 32 : -24) -
            (l.preparation === "purify" ? 10 : 0) + relicResponse.toxin,
        );
  const line = pullLine(s, move);
  const toxin = Math.max(0, rawToxin - (line?.drain ?? 0));
  const p = rivalExchange(s,foe.name, {
    move,
    responseField:responds?"furnace":undefined,
    // Let the player deliberately take poison to draw the furnace. Guarding a
    // closed seam and draining it are already priced by the local toxin rules.
    counterplay: !against && ((w && !blackCrest(s)) || slip) ? undefined :
      { foe:d.kind === "han" ? "human" : "tide", realm:s.realm,
        message:backwash ? "逆流逼毒，潮毒灌进经脉。" : against ? "逼出毒息时避不开回浪。" : blackCrest(s) ? "黑潮越过丹田，退路被封。" : undefined },
    encounter: { ...foe, responses },
    art: art ? { id: art, context: lizhaoArtContext(s)! } : undefined,
    battle: d,
    effect: d.effect,
    arrayCore: false,
    retaliateOnDefeat: !!w,
    power: art && d.maxHp ? { ...foundationPower(s), hp: d.maxHp } : foundationPower(s),
    adjustments: [
      {
        phase: "exchange",
        damage: l.route === "cooperate" ? 3 : 0,
        incoming:
          -(l.preparation === "ward" ? 8 : 0) -
          (d.kind === "han" && l.response === "company" ? 6 : 0),
        note:
          l.preparation === "ward"
            ? "护潮符卸力，承伤 −8。"
            : d.kind === "han" ? "" : "净药囊每合降低毒息10。",
      },
      {
        phase: "exchange",
        damage:
          d.kind === "han" && l.response === "ambush" && d.turn < 2 ? 14 : 0,
        incoming: Math.floor(d.toxin / 12),
        note: d.toxin ? "积毒压迫丹元，排毒可减轻下一合负担。" : "",
      },
      ...(lastCut ? [{
        phase: "exchange" as const, damage: lastCut.damage, incoming: lastCut.incoming, note: "",
      }] : []),
      ...(current?.turns && move === "strike" && art !== "swordRush" ? [{
        phase: "exchange" as const, damage: -7, incoming: 6,
        note: "连追两步，回浪倒卷。",
      }] : []),
      ...(slip ? [{
        phase: "exchange" as const, damage: -18, incoming: -16,
        note: "横渡回流，收去一截攻势，避开大半浪头。",
      }] : []),
      ...(w && !w.mirror
        ? [
            {
              phase: "exchange" as const,
              damage: 0,
              incoming:
                move === "guard"
                  ? -8
                  : move === "discern" && responses.includes(move)
                    ? -8
                    : move === "strike"
                      ? w.opening
                        ? -10
                        : 8
                      : 0,
              note:
                move === "guard"
                  ? "守势卸力，承伤 −8；潮压退后可借势反击。"
                  : move === "discern"
                    ? backwash ? "黑沫倒灌，积毒增加三十二，有净药囊可抵十点。" : against ? "毒息排出，护体已空。" : "辨明药路，下一合可破枢；本合以排毒为主。" +
                      (responses.includes(move)
                        ? "顺流排毒，承伤 −8。"
                        : "平潮探路，没有卸力加成。")
                    : w.opening
                      ? "顺开口反击，反震 −10。"
                      : "闭枢抢攻，反震 +8。",
            },
          ]
        : []),
    ],
  });
  if (!p) return null;
  if(d.kind==="inner" && !art && anticipated(d)===move) return {...readBack(d,move,art,p), toxin:Math.max(d.toxin,toxin),contact:"前爪先一步抵住你的来路。"};
  if (!w) {
    let intervention = "";
    if (l.response === "company") intervention = "同行修士横桨挡开刀背，替你卸去一截来势。";
    if (l.response === "ambush" && d.turn < 2) intervention = "韩砺舟在浅礁错了半步，你借先占的落脚处追上一击。";
    const contact = lastCut?.contact || hanContact(s,move) || (p.correct ? "" : hanCues[expected].miss);
    return snowExchange(s.conclave.snowCase?.art,d,move,{ ...p, toxin, note: p.note + intervention, contact });
  }
  // Domain-specific allocation of the shared combat output. Supporting a ritual is
  // not a full attack; all main-technique/equipment power still comes from the adapter.
  const side = responds && !art && flank(d,"furnace")?.gap===move;
  const factor = side ? 0.85 :
    move === "discern"
      ? 0.12
      : move === "guard"
        ? 0.18
        : !w.opening
          ? 0.35
          : w.source === "probe"
            ? 1.25
            : w.source === "counter"
              ? 1.15
              : 1;
  // Only the first black surge in the opening cycle, after the guard conversion.
  const scale = d.combatScale ?? 1;
  const returned = move === "guard" && firstSurge(s) ? surgePower * scale : 0;
  const echo = outerEcho(s, move);
  const turned = turnFurnace(w.current, move, d.toxin, toxin, scale);
  const roots = w.tactic === "spring" && move === "guard";
  const cut = w.tactic === "blade" && move === "strike" && !caught;
  const harvest = w.tactic === "breath" && move === "discern" && !caught;
  const damage = reflected ? 0 : cut ? d.enemy : harvest ? 0
    : Math.max(1, Math.floor(p.damage / scale * factor)) * scale +
      (raid?.damage ?? 0) + (diverted ? 32 * scale : 0) + returned + (echo?.bonus ?? 0) + (line?.bonus ?? 0) + (turned?.damage ?? 0);
  const won = damage >= d.enemy;
  // 常规长春回气只在受击时耗草。护根另由母株补满，不触发常规耗草。
  const hit = !won && !turned?.deflected && !roots;
  return {
    ...p,
    damage,
    incoming: (hit ? p.incoming : 0) + (raid?.recoil ?? 0),
    healing: roots ? Math.max(0, (d.maxHp ?? foundationPower(s).hp) - d.hp) : hit ? p.healing : !won && art && p.healing
      ? Math.min(p.healing, Math.max(0, (d.maxHp ?? foundationPower(s).hp) - d.hp))
      : 0,
    // Explicit arts consume their catalyst even if the stone arm is deflected.
    herbs: art || hit ? p.herbs : 0,
    toxin: roots ? 0 : toxin,
    contact: side ? "黑沫从你身侧掠过。" : raid ? "你贴着暗槽破枢，反震透过护体灵光。" : drain ? "前爪一收，你反手引走两股黑沫。" : reflected ? "石瓣先你一步合上，黑沫沿原路灌进经脉。"
      : diverted ? "你错开半拍，回流直撞石枢，腕上的黑沫随水剥落。"
      : roots ? "根须裹住手腕，黑沫尽散，丹元复盈。"
      : cut ? "你迎着退潮一剑斩断炉链。"
      : harvest ? "你顺着青光探手入水，指尖已经触到药枝。"
      : turned?.contact || (line ? line.bonus ? `阿满一松活结，借潮破枢，伤害 +${line.bonus}。` : `阿满收缆引去黑沫，排毒 ${rawToxin-toxin}。` : "") || (move === "strike" && !w.opening && !won
      ? "劲力撞上护枢的禁制，槽里的黑沫顺着反冲扑回你腕间。"
      : ""),
    note: raid ? p.note+"暗槽抢攻，"+raid.text+"。" : reflected ? "旧招被封，未伤阵枢，潮毒加五十二，净药囊可抵十点。"
      : harvest ? "你听出炉轮一急一缓的空隙，收回攻势，等它排尽药槽里的黑沫。"
      : cut ? "炉链一断，炉蟾扑了个空。"
      : roots ? "长春诀顺着根须送回一线生气。"
      : p.note + relicResponse.note + (echo?.note ?? "") + (turned?.note ?? "") +
      (diverted ? `借潮撞枢，额外伤害 +${32 * scale}。` : "") +
      (returned ? `回澜劲借初潮反震，额外伤害 +${returned}。` : "") +
      `此招能将${Math.round(factor * 100)}%的劲力打入阵枢。`,
  };
}

export function lizhaoRound(s: State, move: Move, art?: CombatArt) {
  const duel = s.lizhao.duel;
  const round = duel && executeBattleAction(duel, s.herbs, {
    turnLimit: 18, resolution: "simultaneous",
  }, () => lizhaoExchange(s, move, art), {move,art});
  if (round && duel?.sluice) recordRhythm(round.battle, move, art);
  // 先承受本合的反震。听潮取药成功时仍保留炉蟾的实际气势。
  if (round && duel?.tactic === "breath" && (art || anticipated(duel)!==move) && prediction(duel,"furnace")!==(art??move) && move === "discern" && furnaceCurrent(duel) === "draw" &&
      round.battle.hp > 0 && round.exchange.toxin < 100)
    return { ...round, outcome: "win" as const };
  return round;
}
