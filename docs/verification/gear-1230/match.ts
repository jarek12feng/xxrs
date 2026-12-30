import { run } from "../high-1229/play";
const forge = process.argv[2] === "forge";
console.log(
  "main,seed,finish,losses,turns,learned,art,forge,activated,armed,failed,quick,red,herbs,wins",
);
for (const [main, chosen] of [
  ["blade", "case"],
  ["spring", "banner"],
  ["breath", "drum"],
]) {
  const pool = ["case", "banner", "drum"];
  const item =
    pool[(pool.indexOf(chosen!) + Number(process.argv[3] ?? 0)) % 3]!;
  for (const seed of [
    35971, 47819, 52127, 69433, 78253, 89519, 41857, 66301, 93703,
  ]) {
    let quick = 0,
      armed = 0,
      failed = 0,
      red = 0,
      herbs = 0,
      prevHerbs = 0,
      hpRatio = 0,
      fighting = false;
    let turns = 0,
      learned = "",
      studied = 0,
      made = "",
      activated = 0;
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
        if (fighting) {
          herbs += Math.max(0, prevHerbs - s.herbs);
          if (/剑匣藏锋|沉江蓄响|返魂引火/.test(log)) armed++;
          if (/鼓应回锋/.test(log)) quick++;
          if (/鼓声倒卷/.test(log)) failed++;
          if (/剑匣齐发|鼓应回锋|鼓震江心|燃幡续命/.test(log)) {
            activated++;
            if (hpRatio <= 0.3) red++;
          }
        }
        const d = s.high!.duel;
        fighting = !!d;
        hpRatio = d ? d.hp / d.maxHp! : 0;
        prevHerbs = s.herbs;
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
        armed,
        failed,
        quick,
        red,
        herbs,
        r.wins,
      ].join(","),
    );
  }
}
