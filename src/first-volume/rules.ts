import { observeSpring } from "./spring-signs";
import { firstVolumeGains } from "./feedback";
import { offerOrders } from "../economy/consignments/orders";
import { chaseDeadline } from "./yan-rematch";
import { stageGain, breakRemnant } from "../progression/combat-gains";
import { sittingGoal } from "./retreat";
import { opponent } from "./encounters";
import { settleChange } from "../economy/holdings";
import { sluice } from "../puzzles/shallows";
import type { State } from "../world";
import { tickLedger, pay } from "./ledger";
import { settle, debts, mayRevisit } from "./debts";
import { market, settleUnattended } from "./market";
import { actions } from "./actions";
import { activeVolume } from "./state";
import { fights } from "./combat";
import { home } from "./home";
import { road } from "./road";
import { foundation } from "./foundation";
import { advanceMonths } from "../timeline";
import { volumeMonth } from "../chapter";
export type VolumeCommand = {
  type: "volume";
  id: string;
  step: number;
  action: string;
};
function choices(s: State) {
  const p = actions(s);
  if (p.v.scene === "duel") fights(p);
  else {
    road(p);
    home(p);
    market(p);
    debts(p);
    foundation(p);
    offerOrders(s, p.add);
    if (p.v.scene === "spring" || p.v.scene === "sluice") {
      if (p.v.shallows?.[p.v.scene]?.result === "trying") p.list.length = 0;
      sluice(s, p.v.scene, p.add);
      if (p.v.scene === "spring") observeSpring(p);
    }
  }
  if (p.v.scene === "home" && p.f.chiDebt && s.pills) {
    const index = p.list.findIndex((c) => c.id === "keepWord");
    const pill = p.list.findIndex((c) => c.id === "pill");
    if (index >= 0) p.list.splice(pill + 1, 0, ...p.list.splice(index, 1));
  }
  return p.list;
}
export function offers(s: State) {
  return choices(s).map(({ run, ...choice }) => {
    const end = s.month + choice.months,
      f = s.qiJourney.volume!.flags;
    if (!choice.blocked && choice.months) {
      if (f.invited && !f.met && s.month < 117 && end > 120)
        choice.hint += " · 会错过陆迟的船";
      const e = s.qiJourney.volume!.economy;
      const deadline = chaseDeadline(s);
      if (deadline && end > deadline && choice.id !== "chaseYan")
        choice.hint += " · 会错过严策的船";
      if (e.bookSale && end >= e.bookSale) choice.hint += " · 原札会转卖";
      if (e.vault && !f.tome && s.month < e.vault && end >= e.vault)
        choice.hint += " · 严策将到石台";
      if (e.vault && !f.tome && s.month <= 204 && end > 204)
        choice.hint += " · 严策会取丹";
      if (e.north === "shop" && s.month < e.ready + 18 && end >= e.ready + 18)
        choice.hint += " · 会错过落槌";
      if (!f.race && s.month <= 237 && end > 237 && choice.id !== "hill")
        choice.hint += " · 将错过北坡抢芝";
    }
    return choice;
  });
}
function sunset(s: State) {
  const v = s.qiJourney.volume!,
    f = v.flags;
  if (
    s.realm &&
    f.reconciled &&
    v.book === "lu" &&
    s.qiJourney.narrative.notes === "claimed"
  )
    s.qiJourney.narrative.pursuit = "returned";
  if (v.scene === "land") s.wayfaring.swordFlight = "learned";
  if (
    v.scene === "door" &&
    f.cutoff &&
    s.qiJourney.narrative.phase === "unknown"
  ) {
    const n = s.qiJourney.narrative;
    n.phase = "applied";
    n.method =
      s.journey.main === "spring"
        ? "medicine"
        : s.journey.main === "blade"
          ? "body"
          : "array";
    n.company = f.duo ? "together" : "alone";
    n.retreatMarked = true;
    n.mixture = "balanced";
    n.notes =
      v.book === "duan" || v.book === "me"
        ? "claimed"
        : v.book === "lu"
          ? "shared"
          : "left";
    n.pursuit =
      n.notes !== "claimed"
        ? "none"
        : v.book === "duan"
          ? "yielded"
          : f.caught
            ? "captured"
            : "escaped";
    n.last = v.last;
  }
  if (f.borrow && s.qiJourney.gates) {
    if (f.deposit) {
      pay(s, "cart", "me", 8);
      delete f.deposit;
      v.last += " 巩砚退了八石押金。";
    }
    delete f.borrow;
    f.returned = true;
    v.economy.cord = "cart";
    v.last += " 你把缚风索还到车行。";
  }
  if (v.scene !== "home" || s.story.stage === "resolved") return;
  if (s.month >= 3 && s.story.stage === "unmet") v.scene = "letter";
  else if (s.month >= 12 && !s.memories.letter) v.scene = "tea";
  else if (s.month >= 24 && !s.memories.visit) v.scene = "visit";
  else if (s.month >= 117 && !f.met) {
    if (f.invited && s.month <= 120) v.scene = "appointment";
    else {
      f.alone = true;
      f.met = true;
      if (f.invited) {
        v.last += " 船已离岸。陆迟在渡口留下了半张图。";
        s.story.luchi = "distant";
      }
    }
  }
}
export function runVolume(input: State, c: VolumeCommand) {
  if (
    (!activeVolume(input) && !(c.action === "revisit" && mayRevisit(input))) ||
    input.pending ||
    input.social.scene ||
    input.qiJourney.volume!.step !== c.step
  )
    return input;
  const s = structuredClone(input),
    v = s.qiJourney.volume!,
    a = choices(s).find((x) => x.id === c.action);
  if (!a || a.blocked) return input;
  s.seen = [...s.seen, c.id].slice(-512);
  if (c.action === "hill" || c.action === "escortHill") v.flags.race = true;
  advanceMonths(s, a.months, {
    interrupt: (t) => (t.status === "alive" ? "" : "寿尽"),
    tick: (t) => {
      volumeMonth(t);
      if (t.status === "alive") {
        tickLedger(t);
        settleUnattended(t);
      }
      return t;
    },
  });
  if (s.status !== "alive") return s;
  v.last = "";
  v.step++;
  v.cue = "minor-settle";
  a.run();
  settle(s, input, c.action);
  sunset(s);
  settleChange(s);
  const changes: string[] = [];
  for (const [k, n] of [
    ["month", "月"],
    ["stones", "石"],
    ["herbs", "草"],
    ["qi", "修为"],
    ["pills", "筑基丹"],
    ["foundation", "根基"],
    ["sense", "神识"],
    ["study", "心得"],
    ["mastery", "剑意"],
    ["injury", "伤势"],
  ] as const) {
    const d = s[k] - input[k];
    if (d && !(s.realm && k === "qi"))
      changes.push(n + (d > 0 ? " +" : " ") + d);
  }
  if (input.realm === 0 && s.realm === 1 && v.scene === "flight")
    v.last += breakRemnant(s, opponent({foe:"lord", economy:v.economy}), "识海里，守台石傀的掌风");
  const contribution = s.journey.contribution - input.journey.contribution;
  if (contribution) changes.push("贡献 " + (contribution > 0 ? "+" : "") + contribution);
  const growth = stageGain(input, s);
  v.feedback = [...firstVolumeGains(input, s, c.action), growth, ...changes, !growth && c.action === "sit" && sittingGoal(s)]
    .filter(Boolean).join("  ·  ");
  // A manual exchange already names the committed move in its receipt.
  const label = input.qiJourney.volume!.scene === "duel" && c.action !== "auto" && c.action !== "run"
    ? "" : a.text;
  s.log.unshift({
    month: s.month,
    text: [label, v.last, v.feedback].filter(Boolean).join("　"),
    kind: "story",
  });
  s.log.length = Math.min(s.log.length, 180);
  return s;
}
