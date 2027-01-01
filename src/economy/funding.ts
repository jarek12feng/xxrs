import type { Page, Choice } from "../high-realms/page";
import { cash, short, transfer } from "./holdings";
import { wage } from "./livelihood";

// The same choice executes from the preparation menu and the quote beside a
// purchase. Finishing a contract never commits the player to that purchase.
export function contracts(p: Page) {
  const { s, v, b, list, add } = p;
  const { job, amount } = wage(s);
  const limit = v.trip || v.raid || v.scene === "auction" ? 4 : 36;
  const regular = limit === 36 ? [1, 4, 12, 36] : [1, 4];
  const terms = new Set(regular);
  for (const a of list) {
    if (!a.price || a.price <= s.stones || a.blocked !== short(s, a.price))
      continue;
    const need = Math.ceil((a.price - s.stones) / amount);
    const term = Math.min(need, limit);
    if (v.scene === "auction" && s.month + need > (s.estate?.auction ?? s.month + 6)) continue;
    const left = a.fundWindow;
    if (left !== undefined && need > left)
      a.blocked += " · " + (a.id === "embryo" ? "过期封室" : "过期收火") +
        (left ? "，筹钱只余 " + left + " 月" : "，须当月筹齐");
    terms.add(term);
    a.funding = { work: "work" + term, need };
  }
  for (const n of terms) {
    const jobOffer = add(
      "work" + n,
      job,
      "得 " + cash(n * amount),
      () => {
        transfer(s, n * amount);
        v.work += n;
        b.last = (
          {
            blade: [
              "炉中最后一缕剑煞散尽，炉主奉上酬金。",
              "残锋尽散，山门奉上阵资。",
            ],
            spring: [
              "一炉药引凝成，丹师封好了酬金。",
              "枯脉重吐新芽。山主送来了谢礼。",
            ],
            breath: [
              "炉眼复明，炉主结清阵资。",
              "支脉里的浊气散尽。掌事奉上灵石。",
            ],
          } as const
        )[p.main][s.realm === 2 ? 0 : 1];
      },
      "",
      n,
    );
    jobOffer.side = true;
    if (!regular.includes(n)) jobOffer.quoteOnly = true;
  }
}

// Only expose commands actually offered at this scene, including their own
// timing and opportunity costs. Never convert a crystal on the player's behalf.
export function fundingOptions(list: Choice[], target: Choice) {
  const quote = target.funding;
  if (!quote) return [];
  const choices: Choice[] = [];
  if (target.id === "focus" || target.id === "recoverArt") {
    const favor = list.find((a) => !a.blocked && a.id.startsWith("favor-"));
    if (favor) choices.push(favor);
  }
  for (const key of [
    "deliverStock",
    "commissionArt",
    "cropSell",
    "teachMove-",
    "breakUpper",
    quote.work,
  ]) {
    // Keep the last garden plant for the dew being priced.
    if (target.reserveCrop && (key === "deliverStock" || key === "cropSell"))
      continue;
    const choice = list.find(
      (a) =>
        !a.blocked &&
        (key === "teachMove-" ? a.id.startsWith(key) : a.id === key),
    );
    if (choice && (target.fundWindow === undefined || choice.months <= target.fundWindow)) choices.push(choice);
  }
  return choices;
}

type Quote = { target: Choice; job: Choice; full: boolean };
type Plan = Quote & { alternatives: Quote[]; others: Choice[] };

// Keep distinct durations selectable, but show the shortest affordable route first.
// Funding with a reserved crop must never inherit the option to sell that crop.
export function fundingPlans(list: Choice[], visible: ReadonlySet<string>) {
  const plans = new Map<string, Plan>();
  const groups = new Map<string, Plan>();
  for (const a of list) {
    if (!a.funding || !visible.has(a.id)) continue;
    const others = fundingOptions(list, a);
    const job = others.pop();
    if (!job) continue;
    if (job.id !== a.funding.work) {
      if (a.fundWindow !== undefined) plans.set(a.id, { target: a, job, full: false, others, alternatives: [] });
      continue;
    }
    const key = [job.text, ...others.map(o => o.id)].join("/");
    const quote = { target: a, job, full: job.months === a.funding.need };
    const plan = groups.get(key);
    if (!plan) {
      groups.set(key, { ...quote, others, alternatives: [] });
    } else if (quote.target.price! < plan.target.price!) {
      if (job.id !== plan.job.id)
        plan.alternatives.unshift({ job: plan.job, target: plan.target, full: plan.full });
      Object.assign(plan, quote);
    } else if (job.id !== plan.job.id && !plan.alternatives.some(q => q.job.id === job.id)) {
      plan.alternatives.push(quote);
    }
  }
  for (const plan of groups.values()) plans.set(plan.target.id, plan);
  return plans;
}
