import type { State } from "../../world";
import type { Choice } from "../../first-volume/actions";
import { draw } from "../../combat/random";
import { cash, short, transfer } from "../holdings";
import { ordered, selection } from "./record";
import { qiLots } from "./qi";
import { foundationLots } from "./foundation";
import { highLots } from "./high";

export function windowFor(s: State): "open" | "notice" | undefined {
  const b = s.qiJourney.volume,
    v = s.high,
    f = s.second;
  if (
    !b ||
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.crossing ||
    f?.duel ||
    v?.duel ||
    v?.trip ||
    v?.raid ||
    v?.council?.visit
  )
    return;
  if (
    s.realm === 0 &&
    b.flags.trained &&
    s.qiJourney.gates < 2 &&
    (b.scene === "home" || b.scene === "gear")
  )
    return s.qiJourney.gates === 1 && b.scene === "gear" ? "open" : "notice";
  if (s.realm === 1 && f) {
    if (f.scene === "forge" || (f.scene === "commission" && !f.flags.closed))
      return "notice";
    if (f.scene === "commission" && s.month < f.due) return "open";
  }
  if (s.realm === 2 && v) {
    if (v.scene === "imprint") return "notice";
    if (v.scene === "auction" && s.month <= (s.estate?.auction || s.month + 6))
      return "open";
  }
  if (s.realm === 3 && v) {
    if (v.scene === "middle" || v.scene === "onePlace") return "notice";
    if (
      v.scene === "keys" &&
      v.power < 1200 &&
      s.estate?.peers &&
      !s.estate.peers.deals.gem
    )
      return "open";
  }
}

// The visiting merchant has already collected sealed bids. The last call is
// public. Neither waiting nor changing equipment can lower the rival's offer.
export function consignments(s: State) {
  if (!windowFor(s) || ordered(s)) return [];
  const pool =
    s.realm === 0 ? qiLots(s) : s.realm === 1 ? foundationLots(s) : highLots(s);
  const ids = selection(s);
  return pool
    .filter((a) => ids.includes(a.id))
    .map((lot) => {
      const step = Math.max(1, Math.floor(lot.price / 10));
      const roll = draw(
        Math.imul(
          (s.birthSeed ?? s.life) ^ (s.realm * 2 + ids.indexOf(lot.id) + 1),
          0x27d4eb2d,
        ) >>> 0,
      );
      const price = roll.value < 0.5 ? lot.price - step : lot.price;
      const amount = (n: number) => (s.realm < 2 ? n + "石" : cash(n));
      const quote =
        "旁席出" + amount(price - step) + " · " + amount(price) + "落槌";
      const months = lot.months ?? 0;
      const blocked =
        lot.blocked ||
        (s.age + months >= s.limit ? "余寿不足" : short(s, price));
      return { ...lot, price, quote, months, blocked };
    });
}

type Add = (
  id: string,
  text: string,
  hint: string,
  run: () => void,
  blocked: string,
  months: number,
) => Choice;

export function offerOrders(s: State, add: Add) {
  if (windowFor(s) !== "open") return;
  for (const lot of consignments(s)) {
    const action = add(
      "consign-" + lot.id,
      "竞得" + lot.name,
      lot.quote,
      () => {
        const b = s.qiJourney.volume!;
        transfer(s, -lot.price);
        const result = lot.grant();
        const book = (b.fair ??= {});
        (book.won ??= []).push(lot.id);
        if (book.wish && selection(s).includes(book.wish)) delete book.wish;
        b.last = result;
        b.cue = lot.kind === "灵药" ? "apothecary-bell" : "vault-bronze";
      },
      lot.blocked,
      lot.months,
    );
    // The slip has its own confirmation step. Never make a purchase the
    // default story action or a generic auto-training recommendation.
    Object.assign(action, { side: true });
  }
}
