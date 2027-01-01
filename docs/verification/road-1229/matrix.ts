import { run } from "../high-1229/play";
import { solutions } from "../paths-1229/solve";

const seeds = [7553, 64223, 26671, 56713, 39179, 68879, 72839, 19387, 93367];
console.log(
  "seed,main,route,end,bond,month,wins,defeats,goldMin,soulMin,earningMonths,legacy,atlas,net,petition,dispute,tide,partner,pupil",
);
for (const [i, seed] of seeds.entries()) {
  const main = ["blade", "breath", "spring"][i % 3]!,
    type = ["qin", "alone", "su"][(i + Math.floor(i / 3)) % 3]!;
  const solo = type === "alone",
    wife = type === "su";
  const opts: Record<string, string[]> = {
    trade: ["borrow", "refuse"],
    root: [i % 2 ? "sellPage" : "returnPage", "cut", "keep"],
    oldBlade: solo
      ? ["pullFlag"]
      : ["callKnife", "callCart", "callFord", "handSword"],
    petition: [solo ? "silence" : wife ? "allow" : "deny", "goThunder", "deny"],
    peaks: solo ? ["cut"] : ["mount"],
    ridgeEnd: solo ? ["friend", "bye"] : ["ask", "friend"],
    one: solo
      ? ["grow", "visitHome", "newRoad", "leaveSpace", "sign"]
      : ["grow", "visitHome", "renewVow", "writeBack", "sign"],
    lands:
      i >= 6
        ? ["forgeLand", "valley", "join", "resume", "stele"]
        : ["forgeLand", "stele", "join", "resume", "valley"],
    stele: solo
      ? ["raceMap", "shadowMap", "trace"]
      : ["readWithSu", "shadowMap", "trace"],
    keys: ["requestFord", "grow", "seekSecond", "share", "marrow", "leaveNet"],
    separateTide: [i % 2 ? "seeTide" : "ownWay", "separateWays"],
    otherGate: solo ? ["waitYears"] : ["extend", "waitYears"],
    windLetter: ["giveBladeStone", "openLetter"],
    gate: ["pressGate", "lead", "pairGate", "keepForge", "knock"],
  };
  const acts: string[] = [];
  let pupil = "",
    seal: string | undefined;
  const r = run(
    main,
    seed,
    wife ? (i % 2 ? "fair" : "late") : "friend",
    (s, action) => {
      if (
        ["paths", "council"].includes(action) ||
        s.high!.trip?.place === "paths" ||
        (s.high!.duel && action !== "auto")
      )
        throw Error(action);
      acts.push(action);
      pupil = s.high!.lives?.student?.mission ?? "";
      seal = s.high!.council?.dispute?.answer;
    },
    opts,
    (s, p) => {
      const v = s.high!,
        has = (id: string) => p.list.some((a) => a.id === id),
        ready = (id: string) => p.list.some((a) => a.id === id && !a.blocked);
      if (v.duel) return;
      if (!solo && v.scene === "emerge") {
        for (const id of ["apprentice", "lesson", "sponsor"])
          if (ready(id)) return id;
        if (has("apprentice")) return "work4";
      }
      if (v.scene === "truthSky" && wife && has("jointSky"))
        return ready("jointSky") ? "jointSky" : "work4";
      if (v.scene === "forgeHome" && has("moveForge"))
        return ready("moveForge") ? "moveForge" : "work4";
      if (v.raid) {
        if (has("study")) return "study";
        if (has("verify")) return ready("verify") ? "verify" : "fund";
        const d = v.drafts?.find((x) => x.key === v.raid);
        if (d) return "set" + solutions(d)[0]![d.moves.length];
        if (has("seize-trialBank")) return "seize-trialBank";
      }
      if (solo && ready("underNet")) return "underNet";
      if (
        solo &&
        ready("recover-trialBank") &&
        v.scene === "keys" &&
        acts.filter((x) => x === "seize-trialBank").length < 3
      )
        return "recover-trialBank";
      return;
    },
  );
  if (r.end !== "ascend" || r.bond !== (solo ? "none" : type))
    throw Error([main, seed, r.end, r.bond, type].join());
  const marked = (...keys: string[]) =>
    keys.find((k) => r.marks.includes(k)) ?? "-";
  console.log(
    [
      seed,
      main,
      type,
      r.end,
      r.bond,
      r.month,
      r.wins,
      r.losses,
      r.low,
      r.minimum,
      r.work,
      marked("oldCart", "oldKnife", "oldFord", "oldAlly", "oldFeud"),
      marked("suSold", "suConcede", "suOriginal", "suRubbing"),
      marked("oldBolt", "thunder", "scarLight", "qinThunder"),
      acts.find((k) => ["allow", "deny", "silence", "goThunder"].includes(k)),
      seal ?? "-",
      marked("suAhead", "suTurned", "suWaited"),
      marked("qinLed", "qinStayed", "qinCross", "suCross", "loneStep"),
      pupil,
    ].join(","),
  );
}
