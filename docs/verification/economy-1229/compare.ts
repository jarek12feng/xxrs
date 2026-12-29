import { run } from "../high-1229/play";
import { holdings } from "../../../src/economy/holdings";

const seeds = [7553, 64223, 26671, 56713, 39179, 68879, 72839, 19387, 93367];
console.log(
  "seed,main,bond,strategy,end,month,goldWork,soulWork,goldLow,soulLow,wins,losses,ordinaryMonths,orders,refined,learned,facilities,upperSpent,upperLeft,legacy",
);
for (const [i, seed] of seeds.entries()) {
  const main = ["blade", "breath", "spring"][i % 3]!;
  const type = ["qin", "none", "su"][(i + Math.floor(i / 3)) % 3]!;
  for (const invest of [false, true]) {
    let upper = 0,
      spent = 0,
      jobs = 0,
      art = 0,
      tools = 0,
      facilities = 0,
      legacy = "",
      orders = 0;

    const r = run(
      main,
      seed,
      type === "su" ? "late" : "friend",
      (s, action) => {
        const v = s.high!;
        if (
          v.trip ||
          action === "paths" ||
          action === "council" ||
          (v.duel && action !== "auto")
        )
          throw Error(action);

        const h = holdings(s);
        spent += Math.max(0, upper - h.upper);
        upper = h.upper;
        if (action.startsWith("work")) jobs += Number(action.slice(4));
        if (action === "commissionArt") orders++;
        art = s.estate?.art ?? 0;
        tools = Object.keys(s.estate?.runes ?? {}).length;
        facilities = s.abode?.built.length ?? 0;
        legacy = s.abode?.entrusted ?? "none";
      },
      {
        ford: ["sail"],
        ridgeEnd: type === "none" ? ["friend", "bye"] : ["ask", "friend"],
        keys: ["grow", "share", "marrow", "seekSecond"],
        separateTide: ["ownWay", "separateWays"],
        gate: ["pairGate", "keepForge", "knock"],
        truthSky: type === "su" ? ["jointSky", "publish"] : ["publish"],
      },
      (s, p) => {
        const { v, list } = p;
        const ready = (id: string) =>
          list.some((a) => a.id === id && !a.blocked);
        if (v.duel || s.injury) return;
        if (invest) {
          if (v.scene === "sea" && ready("preserveRune")) return "preserveRune";
          if (
            main === "spring" &&
            s.herbs < 2 &&
            ready("cropUse") &&
            list.some((a) => a.id === "commissionArt")
          )
            return "cropUse";
          if (
            main === "spring" &&
            s.herbs < 2 &&
            ready("herbs") &&
            v.scene !== "auction" &&
            list.some((a) => a.id === "commissionArt")
          )
            return "herbs";
          if (ready("commissionArt") && v.scene !== "auction")
            return "commissionArt";
          if (v.scene === "assembly") {
            const build = main === "spring" ? "build-garden" : "build-array";
            if (list.some((a) => a.id === build))
              return ready(build) ? build : "work4";
          }
          if (v.scene === "one" && ready("cropBarter")) return "cropBarter";
          if (v.scene === "one" && ready("beacon")) return "beacon";
          if (v.scene === "seals" && ready("homeEcho")) return "homeEcho";
          if (ready("studyArt") && art < 2) return "studyArt";
          if (s.realm === 3 && !tools && ready("refine-tideSeal2"))
            return "refine-tideSeal2";
          if (v.scene === "late" && ready("offerUpper")) return "offerUpper";
          if (v.scene === "one")
            for (const id of ["will-partner", "will-school"])
              if (ready(id)) return id;
        }
        const goal = (
          {
            forgeHome: "moveForge",
            truthSky: "jointSky",
            gate: "pairGate",
          } as Record<string, string>
        )[v.scene];
        if (goal && list.some((a) => a.id === goal)) {
          if (ready(goal)) return goal;
          if (invest && ready("breakUpper")) return "breakUpper";
          return "work4";
        }
        return;
      },
    );
    if (r.end !== "ascend" || r.bond !== type)
      throw Error([r.seed, r.bond, type, r.end].join());
    console.log(
      [
        seed,
        main,
        r.bond,
        invest ? "estate" : "wages",
        r.end,
        r.month,
        r.goldWork,
        r.work - r.goldWork,
        r.low,
        r.minimum,
        r.wins,
        r.losses,
        jobs,
        orders,
        tools,
        art,
        facilities,
        spent,
        upper,
        legacy,
      ].join(","),
    );
  }
}
