import { run } from "../high-1229/play";
const deep = process.argv[2] === "master";
const forge = deep || process.argv[2] === "forge";
console.log(
  "main,seed,finish,losses,turns,learned,art,forge,activated" +
    (deep ? ",fourth" : ""),
);
for (const [main, chosen] of [
  ["blade", "case"],
  ["spring", "banner"],
  ["breath", "drum"],
]) {
  const pool = ["case", "banner", "drum"];
  const item =
    pool[(pool.indexOf(chosen!) + Number(process.argv[3] ?? 0)) % 3]!;
  for (const seed of [35971, 47819, 52127, 69433, 78253, 89519]) {
    let turns = 0,
      learned = "",
      studied = 0,
      made = "",
      activated = 0,
      fourth = 0,
      last = "";
    const r = run(
      main!,
      seed,
      "friend",
      (s) => {
        if (s.high!.duel) turns++;
        learned = s.victoryArts?.map((a) => a.tool).join("/") ?? "";
        studied = s.estate?.art ?? 0;
        made = s.estate?.forge?.active ?? "";
        const log = s.qiJourney.volume!.last;
        if (last !== log && /剑匣齐发|鼓震江心|燃幡续命/.test(log)) activated++;
        if (last !== log && /万剑归一|一念长春|万法归元/.test(log)) fourth++;
        last = log;
      },
      {
        sea: ["seal", "clear"],
        imprint: ["temper", "keep"],
        pool: ["embryo", "sword", "lotus", "pool"],
      },
      (s, p) => {
        if (p.v.duel || s.injury) return;
        const ready = (id: string) =>
          p.list.some((a) => a.id === id && !a.blocked);
        if (s.conclave.method === "still" && ready("mindMethod"))
          return "mindMethod";
        if (s.outerSea.method === "clear" && ready("method")) return "method";
        if (p.v.scene === "imprint" && s.stones < 15500 && ready("work36"))
          return "work36";
        if (ready("sword")) return "sword";
        if (forge && ready("forge-" + item)) return "forge-" + item;
        if (ready("studyArt")) return "studyArt";
        if (deep && s.realm === 3 && (s.estate?.art ?? 0) < 4) {
          for (const id of [
            "takeCore",
            "takeGate",
            "mirrorArt",
            "build-study",
            "duty-elder",
            "huntHorn",
            "sellHorn",
            "sell-gotScale",
            "exchangeUpper",
          ])
            if (ready(id)) return id;
          if (
            (s.estate?.upper ?? 0) < 4 &&
            ready("work12") &&
            p.v.scene !== "auction" &&
            s.stones < 17000
          )
            return "work12";
        }
      },
    );
    if (r.end !== "ascend") throw Error(main + String(seed));
    console.log(
      [
        main,
        seed,
        14 + Math.floor(r.month / 12),
        r.losses,
        turns,
        learned,
        studied,
        made,
        activated,
        ...(deep ? [fourth] : []),
      ].join(","),
    );
  }
}
