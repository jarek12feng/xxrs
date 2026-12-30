import { run } from "../high-1229/play";
import { highView } from "../../../src/high-realms/rules";

console.log(
  "seed,main,core,infant,finish,retreat,study,work,herbs,goldLoss,soulLoss,turns,wins,losses,stages,defeats",
);
const strategy = process.argv[2] || "plain";
if (!["plain", "quick", "slow"].includes(strategy)) throw Error("strategy");
for (const seed of [31897, 48563, 70241, 85333, 27919, 63179]) {
  for (const main of ["blade", "breath", "spring"]) {
    let core = 0,
      last = 0,
      herbs = 0,
      goldLoss = 0,
      study = 0,
      turns = 0,
      retreat = 0;
    const stages: string[] = [];
    const r = run(
      main,
      seed,
      "friend",
      (s, action) => {
        const v = s.high!;
        if (!core) core = Math.floor(s.age / 12);
        if (s.realm === 2) goldLoss = v.losses;
        if (v.duel) turns++;
        if (
          ["grow", "fast", "insight", "nurture", "rushCrystal"].includes(action)
        ) {
          const n = highView(s).list.find((a) => a.id === action)!.months;
          stages.push(s.realm + "-" + v.power + "-" + n);
          if (s.realm === 2) retreat += n;
        }
        if (action === "focus") study++;
        herbs += Math.max(0, last - s.herbs);
        last = s.herbs;
      },
      {},
      (s, p) => {
        if (p.v.duel || s.injury) return;
        const ready = (id: string) =>
          p.list.some((a) => a.id === id && !a.blocked);
        if (strategy === "slow" && ready("nurture")) return "nurture";
        if (strategy !== "quick") return;
        if (p.v.scene !== "auction") {
          const teach = p.list.find(
            (a) => !a.blocked && a.id.startsWith("teachMove-"),
          );
          if (teach && s.stones < 12000) return teach.id;
          if (ready("commissionArt")) return "commissionArt";
          if (ready("build-array")) return "build-array";
        }
        if (ready("grow")) {
          return p.list
            .filter(
              (a) =>
                !a.blocked &&
                ["grow", "fast", "insight", "rushCrystal"].includes(a.id),
            )
            .sort((a, b) => a.months - b.months)[0]?.id;
        }
        if (p.v.scene === "late" && ready("offerUpper")) return "offerUpper";
      },
    );
    if (r.end !== "ascend") throw Error(main + " " + seed);
    let loss = 0;
    const failures = r.events
      .filter((e) => {
        const n = Number(e.split("/")[2]);
        if (n === loss) return false;
        loss = n;
        return true;
      })
      .map((e) => e.split("/")[0]);
    console.log(
      [
        seed,
        main,
        core,
        14 + Math.floor(r.formed / 12),
        14 + Math.floor(r.month / 12),
        retreat,
        study,
        r.work,
        herbs,
        goldLoss,
        r.losses - goldLoss,
        turns,
        r.wins,
        r.losses,
        stages.join("/"),
        failures.join("/"),
      ].join(","),
    );
  }
}
