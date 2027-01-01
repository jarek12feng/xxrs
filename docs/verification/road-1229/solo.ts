import { run } from "../high-1229/play";
console.log(
  "main,seed,end,month,duels,losses,oldBlade,net,seal,dispute,years,other",
);
for (const [i, seed] of [
  35579, 71479, 68447, 12757, 25997, 33287, 20129, 88447, 16763,
].entries()) {
  const main = ["blade", "breath", "spring"][i % 3]!;
  const seen = new Set<string>(),
    acts = new Set<string>();
  const r = run(
    main,
    seed,
    "friend",
    (s, id) => {
      if (
        s.high!.trip ||
        s.high!.council?.visit ||
        s.high!.raid ||
        (s.high!.duel && id !== "auto")
      )
        throw Error(id);
      seen.add(s.high!.scene);
      acts.add(id);
    },
    {
      lands: ["join", "resume", "forgeLand", "valley", "stele"],
      north: ["pass"],
      peaks: ["cut"],
      ridgeEnd: ["friend", "bye"],
      contract: ["no"],
      one: ["visitHome", "boardAgain", "foldPaper", "sign", "grow"],
      wick: ["skipSnow"],
      mirror: ["outside"],
      summit: ["anchor"],
      petition: ["silence", "goThunder"],
      separateTide: ["ownWay", "separateWays"],
    },
  );
  if (
    r.end !== "ascend" ||
    r.bond !== "none" ||
    !seen.has("oldHome") ||
    !seen.has("windLetter")
  )
    throw Error(main + seed);
  console.log(
    [
      main,
      seed,
      r.end,
      r.month,
      r.wins + r.losses,
      r.losses,
      seen.has("oldBlade"),
      r.marks.includes("fordRule"),
      seen.has("petition"),
      acts.has("pressGate"),
      seen.has("windLetter"),
      r.marks.find((m) => ["suTurned", "suAhead", "suWaited"].includes(m)),
    ].join(","),
  );
}
