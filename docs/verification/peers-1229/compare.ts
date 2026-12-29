import {
  auctions,
  cast,
  ids,
  get,
  purse,
} from "../../../src/economy/peers/house";
import { run } from "../high-1229/play";
import { holdings } from "../../../src/economy/holdings";

const seeds = [9337, 64229, 29173, 56873, 38947, 68669, 73783, 19447, 93961];
console.log(
  "seed,main,bond,strategy,end,month,goldWork,soulWork,goldLow,soulLow,wins,losses,ordinaryMonths,orders,refined,learned,facilities,upperSpent,upperLeft,legacy,sand,bud,fire,gem,helpers,refinedCrystals,usedCrystals,he,ruan,decisions",
);
for (const [i, seed] of seeds.entries()) {
  const main = ["blade", "breath", "spring"][i % 3]!;
  const type = ["qin", "none", "su"][(i + Math.floor(i / 3)) % 3]!;
  for (const strategy of ["wages", "estate", "speed"]) {
    const invest = strategy !== "wages";
    const trace: string[] = [];
    let positions: (string | number)[] = [];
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

        if (
          /^(take-|challenge-|share-|yield-|favor-|settle-|fast|rushCrystal|reforge|also-|hunt|sellHorn|stormHorn|sow|guardLotus|cropBarter|openVault|takeCore|reserveGem|temper-|wake|spirit-|duty-|beacon|mirrorArt|takeGate|anchor-|studyArt|elixir|lot-|offerUpper|mendRift)/.test(
            action,
          )
        )
          trace.push(action);
        if (v.scene === "beyond") {
          const households = s.estate!.peers!;
          const entries = Object.values(households.people);
          positions = [
            ...auctions.map((key) => {
              const d = households.deals[key];
              if (!d) return "none";
              const id = d.rival;
              return [
                cast[id][0],
                d.way,
                d.price,
                d.partner || "-",
                get(s, id)!.relation,
                purse(s, id).upper,
                purse(s, id).supreme,
              ].join("/");
            }),
            ids
              .filter((k) => get(s, k)?.assist)
              .map((k) => cast[k][0])
              .join("/"),
            entries.filter((h) => h.crystal).length,
            entries.reduce((n, h) => n + h.used, 0),
            get(s, "he")?.made ?? 0,
            get(s, "ruan")?.made ?? 0,
          ];
        }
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
          for (const key of ["sand", "bud", "fire", "gem"]) {
            const options =
              strategy === "estate" ? ["share-", "challenge-"] : ["yield-"];
            for (const prefix of options)
              if (ready(prefix + key)) return prefix + key;
          }
          if (strategy === "speed") {
            const ally = list.find(
              (a) => a.id.startsWith("favor-") && !a.blocked,
            );
            if (ally) return ally.id;
          }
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
          if (strategy === "speed") {
            if (ready("rushCrystal")) return "rushCrystal";
            if (ready("fast")) return "fast";
            if (ready("grow") && ready("exchangeUpper") && s.realm === 3)
              return "exchangeUpper";
            if (ready("takeCore")) return "takeCore";
          }
          const want =
            strategy === "speed"
              ? []
              : [
                  ...(main === "spring"
                    ? [
                        "build-garden",
                        "spring-crop",
                        "sowLotus",
                        "guardLotus",
                        "cropBarter",
                        "elixir",
                      ]
                    : []),
                  ...(main === "blade"
                    ? ["huntHorn", "sellHorn", "duty-free"]
                    : main === "spring"
                      ? ["huntHorn", "stormHorn", "duty-home"]
                      : [
                          "duty-guest",
                          "anchor-spiritPearl",
                          "anchor-tideSeal",
                        ]),
                  "mendRift",
                  ...(main === "blade"
                    ? [
                        "refine-tideSeal2",
                        "temper-tideSeal",
                        "reforge",
                        "wakeSoul",
                        "spirit-tideSeal",
                      ]
                    : []),
                  "takeCore",
                  "openVault",
                  "takeGate",
                  ...(main === "spring" && type !== "none"
                    ? ["reserveGem"]
                    : []),
                  ...(main === "breath"
                    ? ["build-study", "mirrorArt", "studyArt", "also-spring"]
                    : []),
                  "beacon",
                ];
          const chosen = want.find(ready);
          if (chosen) return chosen;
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
    if (positions.length !== 9) throw Error("missing final ledger");
    if (r.end !== "ascend" || r.bond !== type)
      throw Error([r.seed, r.bond, type, r.end].join());
    console.log(
      [
        seed,
        main,
        r.bond,
        strategy,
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
        ...positions,
        trace.join(" "),
      ].join(","),
    );
  }
}
