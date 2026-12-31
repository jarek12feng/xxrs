import { run } from "../high-1229/play";
import { writeFileSync } from "node:fs";
import { strict as assert } from "node:assert";

// Original route. Check the first divergence and include one cash-only arm.
const rows = [
  "plan,month,stones,action,source,name,seed,roll,foeHp,hp,focus,losses,sea,conclave,art,active",
];
for (const plan of ["skip", "cash", "hold", "order"]) {
  let atSale = false;
  const r = run(
    "breath",
    63211,
    "friend",
    (s, action) => {
      const v = s.high!,
        d = v.duel;
      if (v.scene === "auction") atSale = true;
      if (action === "saveForBone" || (atSale && (!d || !d.turn))) {
        rows.push(
          [
            plan,
            s.month,
            s.stones,
            action,
            d?.source || v.scene,
            d?.name,
            s.seed,
            d?.roll,
            d?.enemy,
            d?.hp,
            v.focus,
            v.losses,
            s.outerSea.method,
            s.conclave.method,
            s.estate?.art,
            s.estate?.forge?.active,
          ].join(","),
        );
      }
    },
    { auction: ["skipAuction"] },
    (s, p) => {
      const has = (id: string) => p.list.some((a) => a.id === id && !a.blocked);
      if (plan === "skip") return;
      if (p.v.scene === "imprint" && has("saveForBone") && has("grow"))
        return "saveForBone";
      if (plan === "cash") return;
      if (p.v.scene === "auction" && has("consign-golden-case"))
        return "consign-golden-case";
      if (
        plan === "order" &&
        p.v.scene === "assembly" &&
        !s.estate?.forge?.active
      )
        return "pact-case";
    },
  );
  assert.equal(r.end, "ascend");
  console.log(plan, r.losses, r.month);
}
writeFileSync(
  "docs/verification/contract-balance-1231/trace.csv",
  rows.join("\n") + "\n",
);
