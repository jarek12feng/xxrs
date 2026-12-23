import fs from "node:fs";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
} from "../../../src/core";
import { readSpring } from "../../../tests/read-thunder-routes";
import {
  trialChoices,
  trialOperation,
} from "../../../src/nascent-journey/ending-state";
import { nascentJourneyQuote } from "../../../src/nascent-journey/rules";
import { proofGate } from "../../../src/proof-chronicle/reflection";
import { monthlyWorkIncome } from "../../../src/preparation-rates";
import { retreatPlan, arrayRetreat } from "../../../src/retreat";
import { watchCost } from "../../../src/nascent-journey/gate-witness";
import { witnessPages } from "../../../src/nascent-journey/witness-scenes";
import { resume } from "../../../src/retreat-rift/rules";
let s = createGame("林知远", "wood", 277, "sturdy", "male"),
  id = 0;
const send = (c) => {
  const n = dispatch(s, { ...c, id: "flight-" + ++id });
  if (n === s || !validState(n))
    throw Error(JSON.stringify([c, s.month, s.nascentJourney.note]));
  s = n;
};
const go = (...ks) =>
  ks.forEach((kind) => {
    const q = nascentJourneyQuote(s, kind);
    if (q.error) throw Error(kind + " " + q.error);
    send({ type: "nascentJourney", action: { kind } });
  });
const save = (name) => {
  if (process.argv[2])
    fs.writeFileSync(process.argv[2] + "/" + name + ".json", JSON.stringify(s));
};
const practice = (target) => {
  while (s.nascentJourney.growth.cultivation < target) {
    const a = arrayRetreat(s, "long", target);
    if (a?.work) send({ type: "advance", activity: "work", months: a.work });
    else
      send({
        type: "advance",
        activity: "cultivate",
        months: (a?.plan ?? retreatPlan(s, "long", target)).batchMonths,
        spiritArray: true,
      });
  }
};
for (const c of readSpring) {
  if (c.type === "nascentJourney" && c.action.kind === "visitGate") break;
  send(c);
}
go(
  "readLuPost",
  "answerLuPost",
  "returnHome",
  "visitSwordyard",
  "readJiWatch",
  "returnHome",
);
if (s.stones < watchCost(s))
  send({
    type: "advance",
    activity: "work",
    months: Math.ceil((watchCost(s) - s.stones) / monthlyWorkIncome(s)),
  });
go("visitFerry", "visitGate");
save("beforeSurge");
go(
  "halfOpen",
  "twinSounding",
  "saveDial",
  "endowWatch",
  "readGateArchive",
  "returnFerry",
  "returnHome",
);
const gateMonth = s.month;
const duel = [];
for (const step of [
  "strike",
  "guard",
  "deeper",
  "holdCord",
  "qiWave",
  "take",
]) {
  send({
    type: "rift",
    action: { step, index: resume(s).active?.path.length ?? 0 },
  });
  if (step !== "take") duel.push(resume(s).run.line);
}
go(
  "visitFerry",
  "readGateNear",
  "followBoat",
  "readGateFar",
  "returnFerry",
  "flyValley",
  "soundSideVein",
  "returnFerry",
  "visitGate",
  "traceSideVein",
  "returnFerry",
  "planLamp",
);
if (nascentJourneyQuote(s, "fundWorks").error) go("surveyWorks");
go(
  "fundWorks",
  "buildWorks",
  "visitOrchard",
  "closeLampValve",
  "graftNear",
  "graftFar",
  "returnFerry",
  "returnHome",
);
practice(1799);
go("prepareUnity", "visitFerry", "reviseNear");
if (nascentJourneyQuote(s, "fundFull").error) go("surveyFull");
go(
  "fundFull",
  "buildFull",
  "visitOrchard",
  "cutTrunk",
  "returnFerry",
  "visitEstate",
  "feedBeds",
  "yieldRoots",
  "returnFerry",
  "returnHome",
);
practice(2399);
go(
  "visitFerry",
  "visitEstate",
  "gatherUnity",
  "raiseMonument",
  "returnFerry",
  "returnHome",
  "visitFerry",
  "visitGate",
);
for (let proof = proofGate(s); proof.next; proof = proofGate(s))
  send({
    type: "proofChronicle",
    action: { kind: "reflect", fact: proof.next.fact, keep: !proof.byIntent },
  });
go("startKnock");
for (const options of trialChoices) {
  const { snapshot, rounds } = s.nascentJourney.ending;
  const op = (k) => trialOperation(snapshot, rounds.length, k, rounds[0]);
  if (rounds.length === 2) {
    const miss = options.find((k) => op(k) === null);
    go(miss);
    save("misstep");
    s = migrateSave(JSON.parse(JSON.stringify(s)));
    go("callWitness");
  } else go([...options].sort((a, b) => (op(b) ?? -1) - (op(a) ?? -1))[0]);
}
save("beyond");
go("landBeyond", "sendRoot", "receiveSkyReply");
if (s.status !== "complete" || s.nascentJourney.ending.outcome !== "ascend")
  throw Error("no ending");
console.log(
  JSON.stringify(
    {
      commands: id,
      gateMonth,
      duel,
      aid: s.nascentJourney.ending.rounds[2].aidMonth,
      month: s.month,
      outcome: s.nascentJourney.ending.outcome,
      memories: witnessPages(s),
    },
    null,
    2,
  ),
);
