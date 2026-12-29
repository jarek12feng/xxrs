import { run } from "../high-1229/play";
import { highView } from "../../../src/high-realms/rules";
const rows = [
  ["blade", 72641, "friend"],
  ["breath", 91513, "late"],
  ["spring", 46793, "fair"],
  ["blade", 7553, "fair"],
  ["breath", 64223, "friend"],
  ["spring", 26671, "late"],
  ["blade", 56713, "late"],
  ["breath", 39179, "fair"],
  ["spring", 68879, "friend"],
] as const;
console.log(
  "main,seed,style,initial,bond,month,low,minimum,goldWork,soulWork,wins,losses,bladeAttempts,bladeMonth,tideMonth,mission,ending,choices",
);
for (const [i, [main, seed, style]] of rows.entries()) {
  const pair = style === "friend",
    special = i < 3;
  const opts: Record<string, string[]> = special
    ? {
        bell: ["listen"],
        tomb: [i === 2 ? "carve" : "cord"],
        pactPort: ["deliver", "signPact"],
        assay: [i === 2 ? "breakPact" : "divide", "sample", "warmTest"],
        emerge: ["apprentice", "work4"],
        tea: ["early"],
        lands: ["forgeLand", "toNorth", "join", "resume", "valley", "stele"],
        verdict: ["hearing", i === 1 ? "strip" : "judge"],
        keys: ["requestFord", "grow", "seekSecond", pair ? "share" : "marrow"],
        note: ["requestFord", "grow"],
        fourth: ["readOld", "tap", "push"],
      }
    : {};
  if (i === 2) {
    opts.north = ["pledgeBlades"];
    opts.reckoning = ["testify", "refuse"];
  }
  if (i < 6) {
    if (pair) {
      opts.forgeHome = ["moveForge", "work4"];
      opts.gate = ["pairGate", "knock", "work4"];
      opts.keys = ["requestFord", "grow", "share", "seekSecond", "marrow"];
      opts.lightning = ["temperTogether", "forge"];
    } else opts.truthSky = ["jointSky", "work4"];
  }
  let blade, tide, mission;
  const r = run(
    main,
    seed,
    style,
    (s, id) => {
      const v = s.high!;
      if (id === "apprentice") opts.emerge = ["lesson", "sponsor", "split"];
      if (
        v.scene === "one" &&
        (!v.bladeTrial?.formed ||
          !v.marks.some((m) =>
            ["qinThunder", "splitFire", "stoveHome"].includes(m),
          ))
      )
        opts.gate = ["keepForge", "knock"];
      if (v.scene === "echoSky" && !v.marks.includes("suLearn"))
        opts.truthSky = ["publish"];
      if (
        v.scene === "gate" &&
        id === "keepForge" &&
        highView(s).list.some((a) => a.id === "pairGate")
      )
        throw Error("joint gate unaffordable");
      blade = v.bladeTrial;
      tide = v.tide;
      mission = v.lives?.student?.mission;
    },
    opts,
  );
  console.log(
    [
      main,
      seed,
      style,
      r.initial,
      r.bond,
      r.month,
      r.low,
      r.minimum,
      r.goldWork,
      r.work - r.goldWork,
      r.wins,
      r.losses,
      blade?.attempts,
      blade?.formed,
      tide?.formed,
      mission,
      r.end,
      r.marks
        .filter((m) =>
          /echoArt|lifeDuel|cutLamp|drug|rehearsed|qinCross|suCross|loneStep|qinShared|jointSky|paidLetter|walkedHome|scar$|heDead/.test(
            m,
          ),
        )
        .join(" "),
    ].join(","),
  );
  if (r.end !== "ascend") throw Error("did not ascend");
}
