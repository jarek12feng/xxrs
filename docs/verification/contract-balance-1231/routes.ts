import { run } from "../high-1229/play";
import { strict as assert } from "node:assert";
import { appendFileSync, writeFileSync } from "node:fs";
import { selection } from "../../../src/economy/consignments/record";
import {
  companions,
  type Companion,
} from "../../../src/combat/companion-relic";

// Stratify by lot only. Never reroll a seed or skip a failed playthrough.
const seeds = [
  63211, 33041, 56231, 35971, 89519, 47819, 52127, 10003, 78253, 69433, 78111,
  71633, 41857, 54671, 33911, 66301, 93782, 45217,
];
const plans = ["skip", "order", "hold", "case", "drum", "banner"] as const;
type Plan = (typeof plans)[number];
const main = process.argv[2]!;
assert(["blade", "spring", "breath"].includes(main));
const output = process.argv[3]!;
const sustain = process.argv[4] !== "original";
const trained = process.argv[4] === "trained";
const header =
  "main,seed,style,plan,lot,active,paid,save,firstMonth,firstStones,beforeLoss,wins,losses,postLoss,rounds,postRounds,month,work,stones,end,defeats,stanceRounds,art";
writeFileSync(output, header + "\n");
function simulate(seed: number, style: string, plan: Plan) {
  let lot: Companion | undefined,
    transacted = false,
    atSale = false;
  let rounds = 0,
    postRounds = 0,
    paid = 0,
    save = 0,
    beforeLoss = 0;
  let firstMonth = 0,
    firstStones = 0,
    active = "",
    lastLoss = 0,
    lastFight = "";
  const defeats: string[] = [];
  let stanceRounds = 0,
    art = 0;
  const buy = plan === "order" || plan === "hold";
  const forge = !buy && plan !== "skip";
  const r = run(
    main,
    seed,
    style,
    (s, action) => {
      const v = s.high!;
      if (v.losses !== lastLoss) {
        assert.equal(v.losses, lastLoss + 1);
        defeats.push(lastFight);
        lastLoss = v.losses;
      }
      if (v.scene === "auction" && !lot) {
        lot = selection(s)[0]!.slice(7) as Companion;
        assert(lot in companions);
        atSale = true;
        beforeLoss = v.losses;
      }
      if (action === "saveForBone") save++;
      if (action.startsWith("consign-") || action.startsWith("forge-")) {
        assert(!transacted);
        transacted = true;
        paid = s.stones;
      } else if (transacted && paid > 0 && !s.estate?.forge?.owned.length) {
        throw Error("missing purchase");
      }
      if (transacted && !firstMonth) {
        if (s.estate?.forge?.owned.length) {
          paid -= s.stones;
          firstMonth = s.month;
          firstStones = s.stones;
        }
      }
      if (v.duel) {
        assert.equal(action, "auto");
        rounds++;
        lastFight = v.duel.source;
        if (atSale) {
          postRounds++;
          assert.equal(s.journey.main, main);
          if (s.outerSea.method === "clear" || s.conclave.method === "still")
            stanceRounds++;
          art = s.estate?.art ?? 0;
          active = s.estate?.forge?.active ?? "";
          assert.equal(active, plan === "order" ? lot : forge ? plan : "");
        }
      }
    },
    { auction: ["skipAuction"] },
    (s, p) => {
      const v = s.high!;
      const has = (id: string) => p.list.some((a) => a.id === id && !a.blocked);
      if (sustain && s.conclave.method === "still" && has("mindMethod"))
        return "mindMethod";
      if (sustain && s.outerSea.method === "clear" && has("method"))
        return "method";
      if (trained && v.scene === "assembly" && !s.estate?.art)
        return has("studyArt") ? "studyArt" : "work4";
      if (plan === "skip") return;
      if (v.scene === "imprint" && has("saveForBone") && has("grow"))
        return "saveForBone";
      if (v.scene === "auction" && buy && !transacted)
        return "consign-" + selection(s)[0];
      if (v.scene === "assembly") {
        if (forge && !transacted) return "forge-" + plan;
        if (plan === "order" && !s.estate?.forge?.active) return "pact-" + lot;
      }
    },
  );
  assert.equal(r.end, "ascend");
  assert.equal(r.losses, lastLoss);
  assert.equal(transacted, plan !== "skip");
  assert.equal(r.main, main);
  assert(postRounds > 0);
  if (sustain) assert.equal(stanceRounds, 0);
  assert.equal(art, Number(trained));
  if (forge) assert.equal(paid, companions[plan].price);
  if (buy)
    assert(
      paid >= companions[lot!].price * 0.9 && paid <= companions[lot!].price,
    );
  appendFileSync(
    output,
    [
      main,
      seed,
      style,
      plan,
      lot,
      active,
      paid,
      save,
      firstMonth,
      firstStones,
      beforeLoss,
      r.wins,
      r.losses,
      r.losses - beforeLoss,
      rounds,
      postRounds,
      r.month,
      r.work,
      r.stones,
      r.end,
      defeats.join("/"),
      stanceRounds,
      art,
    ].join(",") + "\n",
  );
}
for (const seed of trained ? seeds.slice(0, 6) : seeds) {
  for (const plan of plans) simulate(seed, "friend", plan);
  console.log(main, seed);
}
// Repeat the previous spring run separately: it used a different relationship path.
if (main === "spring" && !trained)
  for (const plan of ["skip", "order", "hold"] as const)
    simulate(33041, "late", plan);
