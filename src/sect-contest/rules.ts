import { executeBattleAction, startRealmBattle, type CombatArt } from "../combat";
import { awardContestMilestones } from "../golden-core/rules";
import type { State, Command } from "../world";
import type { Move } from "../expedition/content";
import { chainWindow, gameArtContext, gameArtError, tacticalPreview } from "../combat/game";
import { foundationPower } from "../foundation-journey/combat";
import { contestRank, NOTICE_MONTHS } from "./content";
import { contestInvitation, contestPeer } from "./peers";
import { contestDamageLead, contestPressure, contestReaction } from "./last-stand";
import {duelExchange,startDuelPools} from "../combat/duel";
import {contestStyles} from "./styles";
export type ContestAction =
  | { kind: "prepare" | "defer" | "enter" | "fight" | "withdraw" | "leave" }
  | { kind: "move"; move: Move; art?: CombatArt }
  | { kind: "reward"; reward: "herbs" | "medicine" };
function occupied(s: State) {
  return (
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel ||
    s.foundationJourney.duel ||
    s.expedition.duel ||
    s.qiJourney.node ||
    (s.treasures.auction?.entered && !s.treasures.auction.closed)
  );
}
function record(s: State, text: string) {
  s.sectContest.last = text;
  s.log.unshift({ month: s.month, kind: "major", text });
  s.log = s.log.slice(0, 180);
}
export const contestDate = (month: number) =>
  `修行 ${Math.floor(month / 12)} 年 ${month % 12} 月`;
export function updateContestCalendar(s: State) {
  const t = s.sectContest;
  if (s.realm >= 2) return;
  if (s.status !== "alive") {
    t.duel = null;
    return;
  }
  if (
    ["invited", "preparing"].includes(t.stage) &&
    !t.reminded &&
    s.month >= t.starts
  ) {
    t.reminded = true;
    t.stage = "invited";
    record(
      s,
      "山门传来许砚舟的口信：“十年前说的内比开场了。若有意，回山见；手头有要紧事也不必勉强。”会期一年，尚未替你报名。",
    );
  }
}
export function discoverContest(s: State, c: Command) {
  const t = s.sectContest;
  if (
    occupied(s) ||
    s.realm !== 1 ||
    s.journey.branch === "none" ||
    s.foundationJourney.cultivation < 200 ||
    s.foundationJourney.location !== "home" ||
    t.duel
  )
    return;
  const encounter =
    c.type === "mentor" ||
    c.type === "duty" ||
    c.type === "recognition" ||
    (c.type === "foundationJourney" &&
      c.action.kind === "travel" &&
      c.action.destination === "home");
  if (
    !encounter ||
    !(
      t.stage === "unheard" ||
      (["deferred", "finished", "invited", "preparing"].includes(t.stage) &&
        s.month >= t.starts + 12 &&
        t.claimed >= t.best)
    )
  )
    return;
  t.stage = "invited";
  t.source = c.type === "foundationJourney" ? "return" : "mentor";
  t.announced = s.month;
  t.starts = s.month + NOTICE_MONTHS.foundation;
  t.reminded = false;
  t.edition++;
  t.results = [];
  record(
    s,
    `${t.source === "return" ? "回山交接行囊时，许砚舟叫住你" : "师门交接后，许砚舟与你同路"}：“${contestInvitation(t)}”内比定在${contestDate(t.starts)}，会期一年。`,
  );
}
export function contestError(s: State, a: ContestAction): string {
  const t = s.sectContest;
  if ("art" in a && a.art !== undefined && (a.kind !== "move" || typeof a.art !== "string" || !a.art))
    return "内比招式无效";
  if (occupied(s)) return "先处理眼前之事或结束其他交锋";
  if (s.realm !== 1 || s.journey.branch === "none" || t.stage === "unheard")
    return "尚未听到师门内比的消息";
  if (t.duel) {
    if (a.kind === "withdraw") return "";
    if (a.kind !== "move" || !["guard", "strike", "discern"].includes(a.move)) return "先结束本场斗法";
    return a.art ? gameArtError(contestArtContext(s), a.move, a.art) : "";
  }
  if (a.kind === "move" || a.kind === "withdraw") return "尚未开始斗法";
  if (a.kind === "prepare" || a.kind === "defer")
    return ["invited", "preparing"].includes(t.stage)
      ? a.kind === "prepare" && s.month >= t.starts
        ? "内比已经开场，回山赴会或暂不参加"
        : ""
      : "当前没有待答复的邀约";
  if (a.kind === "enter")
    return !["invited", "preparing"].includes(t.stage)
      ? "本届未待赴会"
      : s.month < t.starts
        ? `尚有 ${t.starts - s.month} 月，可修行、探险或整备`
        : s.month >= t.starts + 12
          ? "本届会期已过，之后同门相逢可知下一届消息"
          : s.foundationJourney.location !== "home"
            ? "先回听松行前居赴会"
            : "";
  if (a.kind === "fight")
    return t.stage !== "entered"
      ? "先赴会"
      : s.foundationJourney.location !== "home"
        ? "先回山赴会"
        : s.injury > 2
          ? "先静养，伤势须不超过 2"
          : s.stones < 2
            ? "需灵石 2 整备，可劳作筹资"
            : "";
  if (a.kind === "leave")
    return t.stage === "finished" && t.claimed < t.best
      ? "先领本次补给，再离开石台"
      : ["entered", "finished"].includes(t.stage)
        ? ""
        : "当前不在会场";
  if (a.kind === "reward")
    return t.stage !== "finished" || t.claimed >= t.best
      ? "没有尚未领取的新成绩奖励"
      : !["herbs", "medicine"].includes(a.reward)
        ? "未知奖励"
        : "";
  return "未知内比操作";
}
export function contestArtContext(s: State, pressure = contestPressure(s.sectContest)) {
  const { duel } = s.sectContest;
  if (!duel || !pressure) return null;
  const context = gameArtContext(s, {
    previous: duel.effect || "none",
    chain: chainWindow(duel, duel.maxHp ?? foundationPower(s).hp),
    opponent: "human",
    tell: pressure.response,
    terrain: "plain",
  });
  if (duel.dueling) context.dueling = duel.dueling;
  return context;
}
export function contestExchange(s: State, move: Move, art?: CombatArt) {
  const t = s.sectContest;
  const pressure = contestPressure(t);
  if (!t.duel || !pressure) return null;
  const context = art !== undefined ? contestArtContext(s, pressure) : null;
  if (art !== undefined && (!art || typeof art !== "string" || gameArtError(context, move, art))) return null;
  const { responses, feedback, adjustments, answered, intercept } = contestReaction(pressure, move, art);
  const battle = t.duel,
    peer = contestPeer(t)!;
  const calculate = ({ power, armor, interrupted }: { power: number; armor: number; interrupted?: string }) =>
    tacticalPreview(s, {
      move,
      art: art && context ? { id: art, context } : undefined,
      encounter: { ...peer, attack: peer.attack + power, responses },
      interrupted,
      adjustments: armor
        ? [...adjustments, { phase: "exchange", damage: -armor, incoming: 0, note: "对手架住了部分攻势。" }]
        : adjustments,
      counterplay: pressure.plan ? undefined : { foe: "human", realm: s.realm },
      battle,
      effect: battle.effect,
      arrayCore: false,
      power: foundationPower(s),
    });
  if (!pressure.plan) {
    const legacy = calculate({ power: 0, armor: 0 });
    return (
      legacy && {
        ...legacy,
        feedback,
        dueling: undefined,
        intent: undefined,
        impact: undefined,
        resultText: undefined,
      }
    );
  }
  const exchange = duelExchange(pressure.plan, battle, { move, art, answered, intercept }, calculate);
  return exchange && { ...exchange, feedback };
}
export function contestRound(s: State, move: Move, art?: CombatArt) {
  const d = s.sectContest.duel;
  const result =
    d &&
    executeBattleAction(d, s.herbs, { turnLimit: 12, resolution: "simultaneous" }, () =>
      contestExchange(s, move, art),
    );
  if (result?.exchange.dueling) Object.assign(result.battle, { dueling: result.exchange.dueling });
  return result;
}
export function runContest(
  input: State,
  a: ContestAction,
  id: string,
  tick: (s: State) => State,
): State {
  if (contestError(input, a)) return input;
  let s = structuredClone(input);
  if (a.kind === "fight") {
    s = tick(s);
    if (occupied(s)) {
      record(s, "赴台途中行程中断，未扣整备费，也未开始斗法。");
      return finish();
    }
  }
  const t = s.sectContest;
  if (a.kind === "prepare") {
    t.stage = "preparing";
    record(
      s,
      `你与许砚舟约好届时再见。距${contestDate(t.starts)}还有 ${t.starts - s.month} 月，可继续修行与远行。`,
    );
  }
  if (a.kind === "defer") {
    t.stage = "deferred";
    record(
      s,
      s.month >= t.starts + 12 ? "石台上只剩几道浅浅的剑痕。你收好旧帖，沿石阶下山。"
        : t.announced === s.month && s.foundationJourney.location === "home"
          ? "你向许砚舟拱手辞谢。他把赛帖收回袖里：“成，哪天在药道上碰见，再比两招。”"
          : "你给山门捎了口信：“这一届赶不上了。遇见许砚舟，替我问声好。”",
    );
  }
  if (a.kind === "enter") {
    t.stage = "entered";
    record(
      s,
      "台边的同门摊开名册：“三场都在这儿比，点到为止。打完一场就下来歇歇，三场比过再来我这儿领东西。”",
    );
  }
  if (a.kind === "fight") {
    s.stones -= 2;
    t.duel = {
      ...startRealmBattle(s, foundationPower(s).hp, contestPeer(t)!.hp, 1),
      dueling:startDuelPools(contestStyles[t.results.length]!),
      effect: "",
    };
    record(
      s,
      `${contestPeer(t)!.name}行礼入场。整备花费灵石 2、一月；认输不受伤，败北伤势 +1。`,
    );
  }
  if (a.kind === "move") {
    const d = t.duel!;
    const turn = contestRound(s, a.move, a.art);
    if (!turn) return input;
    const p = turn.exchange;
    Object.assign(d, turn.battle);
    s.herbs = turn.remainingHerbs;
    d.effect = a.move;
    const contact = p.feedback;
    record(
      s,
      `${contact}${contestDamageLead}${turn.damage} 气势，承受 ${turn.incoming}${turn.herbs ? `，耗灵草 ${turn.herbs}` : ""}${turn.healing ? `，回气 ${turn.healing}` : ""}。${p.note}`,
    );
    if (turn.outcome === "win") end("win", false, a.art || p.impact ? t.last : p.correct ? contact : "");
    else if (turn.outcome === "loss") end("loss", true, a.art || p.impact ? t.last : contact);
  }
  if (a.kind === "withdraw") end("loss", false);
  if (a.kind === "leave") {
    if (t.stage === "entered") {
      while (t.results.length < 3) t.results.push("loss");
      t.stage = "finished";
      const wins = t.results.filter((x) => x === "win").length;
      t.best = Math.max(t.best, wins);
      record(
        s,
        `你交还赛签，余场弃权。执事记下本届 ${wins} 胜「${contestRank(wins)}」。${t.best > t.claimed ? "奖药已备妥，可以去领了。" : "药单没有添新，随时可以下山。"}`,
      );
    } else {
      t.stage = "deferred";
      t.results = [];
      record(s, "你离开松间石台。赛果与已取得的奖励留在履历中。");
    }
  }
  if (a.kind === "reward") {
    const extra = awardContestMilestones(s, t.claimed);
    const count = t.best - t.claimed;
    t.claimed = t.best;
    if (a.reward === "herbs") s.herbs += count * 4;
    else s.growth.medicines.healing += count;
    record(
      s,
      `新成绩奖励已入囊：${a.reward === "herbs" ? `灵草 ${count * 4}` : `回春散 ${count}`}。${extra}。相同或更低成绩不重复发放。`,
    );
  }
  return finish();
  function end(result: "win" | "loss", hurt: boolean, miss = "") {
    const t = s.sectContest,
      foe = contestPeer(t)!;
    t.results.push(result);
    t.duel = null;
    if (hurt) s.injury = Math.min(6, s.injury + 1);
    record(
      s,
      result === "win" ? `${miss}与${foe.name}一场，由你取胜。${foe.after}`
        : hurt ? `${miss}${foe.name}收势，向你还了一礼。这场你落败，伤势 +1。${t.results.length < 3 ? "可在场间免费静养。" : ""}`
        : `你收招认输。${foe.name}停在石台中央，向你还了一礼。这一场记负，未添伤势。`,
    );
    if (t.results.length === 3) {
      t.stage = "finished";
      const wins = t.results.filter((x) => x === "win").length;
      t.best = Math.max(t.best, wins);
      record(
        s,
        `${t.last} 三场已毕，${wins} 胜：${contestRank(wins)}。${t.best > t.claimed ? "师门按新达到的成绩备下药材或回春散，可任选一种。" : wins ? "执事把赛果添在旧名次旁，药单没有添新。" : "执事记下你的参赛经历；下届可再来。"}`,
      );
    }
  }
  function finish() {
    s.seen = [...input.seen, id].slice(-512);
    return s;
  }
}
