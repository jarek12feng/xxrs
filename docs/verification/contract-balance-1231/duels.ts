import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import {
  Worker,
  parentPort,
  workerData,
  isMainThread,
} from "node:worker_threads";
import { dispatch, validState, type State } from "../../../src/core";
import { receiveCompanion } from "../../../src/economy/companion";
import { type Companion } from "../../../src/combat";
import { run } from "../high-1229/play";

const seeds = [
  63211, 33041, 56231, 35971, 89519, 47819, 52127, 10003, 78253, 69433, 78111,
  71633, 41857, 54671, 33911, 66301, 93782, 45217,
];
const relics: Companion[] = ["case", "drum", "banner"];
const rows = [
  "main,seed,realm,source,name,month,focus,herbs,battleSeed,roll,hp,enemy,sea,conclave,contract,loss,turns,damage,incoming,healing,armed,activated,recoil,events",
];

function fight(base: State, active: Companion | null) {
  let s = structuredClone(base);
  s.estate!.forge!.active = active;
  assert(validState(s));
  assert.deepEqual(s.high!.duel, base.high!.duel);
  let turns = 0,
    damage = 0,
    incoming = 0,
    healing = 0;
  const events: string[] = [];
  while (s.high!.duel) {
    assert(++turns < 64);
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, {
      type: "volume",
      id: "test-" + step,
      step,
      action: "auto",
    });
    assert.notEqual(n, s);
    const log = n.qiJourney.volume!.last;
    const match = log.match(/破敌 (\d+)\s+承伤 (\d+)(?:\s+回气 (\d+))?/);
    assert(match, log);
    damage += Number(match[1]);
    incoming += Number(match[2]);
    healing += Number(match[3] ?? 0);
    const event = log.match(
      /剑匣藏锋|剑匣齐发|沉江蓄响|鼓应回锋|鼓震江心|鼓声倒卷|返魂引火|燃幡续命/,
    );
    if (event) events.push(turns + event[0]);
    s = n;
  }
  const loss = s.high!.losses - base.high!.losses;
  assert(validState(s));
  assert.equal(s.high!.wins - base.high!.wins + loss, 1);
  const armed = events.filter((e) => /藏锋|蓄响|引火/.test(e)).length;
  const activated = events.filter((e) => /齐发|回锋|江心|续命/.test(e)).length;
  const recoil = events.filter((e) => /倒卷/.test(e)).length;
  return {
    loss,
    turns,
    damage,
    incoming,
    healing,
    armed,
    activated,
    recoil,
    events: events.join("/"),
  };
}

function route(main: string, seed: number, restore = true) {
  let afterSale = false;
  const seen = new Set<string>();
  let check: { losses: number; remaining: number } | undefined;
  const result = run(
    main,
    seed,
    "friend",
    (s, action) => {
      if (action === "skipAuction") afterSale = true;
      if (!afterSale) return;
      const v = s.high!,
        d = v.duel;
      if (check && !d) {
        assert.equal(check.losses, v.losses);
        assert.equal(check.remaining, 0);
        check = undefined;
      }
      if (!d) return;
      assert.equal(action, "auto");
      const key = d.source + "/" + d.name;
      if (!seen.has(key)) {
        assert.equal(d.turn, 0);
        assert.equal(s.journey.main, main);
        if (restore)
          assert(s.outerSea.method !== "clear" && s.conclave.method !== "still");
        assert(!s.estate?.forge && !s.treasures.rare?.bonded);
        const base = structuredClone(s);
        for (const id of relics) receiveCompanion(base, id, false);
        for (const contract of [null, ...relics]) {
          const f = fight(base, contract);
          if (!contract)
            check = { losses: v.losses + f.loss, remaining: f.turns };
          rows.push(
            [
              main,
              seed,
              s.realm,
              d.source,
              d.name,
              s.month,
              v.focus,
              s.herbs,
              s.seed,
              d.roll,
              d.hp,
              d.enemy,
              s.outerSea.method,
              s.conclave.method,
              contract ?? "none",
              ...Object.values(f),
            ].join(","),
          );
        }
        seen.add(key);
      }
      if (check) check.remaining--;
    },
    { auction: ["skipAuction"] },
    (s, p) => {
      if (!restore || p.v.duel) return;
      const ready = (id: string) =>
        p.list.some((a) => a.id === id && !a.blocked);
      if (s.conclave.method === "still" && ready("mindMethod"))
        return "mindMethod";
      if (s.outerSea.method === "clear" && ready("method")) return "method";
    },
  );
  assert.equal(result.end, "ascend");
  assert(!check && seen.size);
  console.log(main, seed, seen.size, result.month, result.losses);
}

const file = "docs/verification/contract-balance-1231/duels";
if (isMainThread && process.argv.includes("original")) {
  // Keep the historical stance separate from the 54 routes with active schools.
  route("breath", 63211, false);
  writeFileSync(file + "-original.csv", rows.join("\n") + "\n");
} else if (isMainThread) {
  const code = require("esbuild").buildSync({
    entryPoints: [file + ".ts"],
    platform: "node",
    bundle: true,
    external: ["esbuild"],
    write: false,
  }).outputFiles[0].text;
  const tasks = ["breath", "blade", "spring"].map(
    (main) =>
      new Promise<string[]>((resolve, reject) => {
        const w = new Worker(code, { eval: true, workerData: main });
        w.once("message", resolve);
        w.once("error", reject);
      }),
  );
  Promise.all(tasks).then((data) =>
    writeFileSync(file + ".csv", rows.concat(...data).join("\n") + "\n"),
  );
} else {
  for (const seed of seeds) route(workerData, seed);
  parentPort!.postMessage(rows.slice(1));
}
