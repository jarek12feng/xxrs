exports.roster = [
  ["周临溪", "blade", 27107, false, "fair"],
  ["周岑", "breath", 48313, true, "cold"],
  ["周闻笛", "spring", 72109, false, "give"],
  ["周冬青", "blade", 12583, true, "break"],
  ["周长宁", "breath", 91339, false, "fair"],
  ["周小满", "spring", 45763, true, "cold"],
  ["周北辰", "blade", 3571, false, "fair"],
  ["周采苓", "spring", 3571, false, "fair"],
  ["周淮", "spring", 3571, true, "break"],
  ["周远", "spring", 3571, true, "break"],
];
exports.copy = (i) => i === 3 || i === 5;
exports.plan = (i, plan, has, last) => {
  if (i === 0 || i === 4) return;
  Object.assign(plan, {
    peak: ["wheel", "climb", ...plan.peak],
    cartRoad: ["cart", "lift"],
    ravine: [
      "lu",
      "witness",
      "sheathe",
      "trace",
      "return",
      "redeem",
      "readBed",
      "depart",
    ],
    snow: ["swordFriend", "trace", "scout", "claim"],
    westGate: ["testGate", "repair", "protect", "public", "back"],
    fourth: ["showStep"],
    estate: [last === "decline" ? "scout" : "roots", "scout", "claim"],
    herbBed: ["graft", "tend", "decline"],
    escape: ["stake", "out"],
    stake: ["hold", "pull"],
    core: ["kettle", ...plan.core],
    tea: ["sendChart", "drink"],
    river: ["rise", "mountain", "lu", "post", "shore", "forge", "end"],
    father: ["trail", "salute"],
    needle: ["ji", "thread"],
    verdict: ["payDebt", "forgive", "keepDebt"],
    shoreMap: ["map", "own"],
    oldForge: [i === 1 ? "askQin" : "compare"],
  });
  if (i === 9 && has("replacePill")) plan.core = ["kettle", "replacePill"];
  if (i === 2) plan.inn = ["spar", "clear", "practice"];
  if (i === 7 || i === 5) {
    plan.herbBed = ["tend", "graft", "decline"];
    plan.ore = ["keep", "take"];
  }
  if (i === 5) plan.pool = has("measure") ? ["measure"] : ["skip"];
};
