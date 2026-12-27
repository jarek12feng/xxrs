import type { Intent } from "../src/core";

// Only translate complete, recognisable segments of the old Qi recordings.
// Preserve command count and the preparation budget. The actual replay still has to
// win each exchange and pay every price through dispatch.
export function adaptQiRecordings(steps: Intent[], updated: Intent[]) {
  const tokens = steps.map((c) => {
    if (c.type === "qiJourney") return c.action + (c.art ? "/" + c.art : "");
    if (c.type === "advance" && Object.keys(c).length === 3) return c.activity + c.months;
    return c.type;
  });
  // 旧路线炼化后连买两次才筹钱。先挣足药钱，保持这段共十八个月。
  const provision = (start: number, purchases: number, work: number) => {
    updated[start] = { type: "advance", activity: "cultivate", months: 18 - work };
    updated[start + purchases] = { type: "advance", activity: "work", months: work };
    updated[start + purchases + 1] = { type: "supplies" };
  };
  // 两次半年劳作改为先做十一月，再以一个月接下送药委托。
  // 仍由正式规则验药、扣月与发放工钱。
  const deliverMedicine = (firstPurchase: number, firstJob: number, secondJob: number) => {
    updated[firstPurchase] = { type: "advance", activity: "work", months: 11 };
    updated[firstJob] = { type: "supplies" };
    updated[secondJob] = { type: "qiJourney", action: "commission:healing" };
  };
  const springVault =
    "cutPin discern strike guard guard strike supplies refine cultivation:herb " +
    "cultivation:brace cultivation:harvest ".repeat(3);
  for (let i = 0; i < tokens.length; i++) {
    const matches = (line: string, offset = 0) => line.split(" ").every((word, j) => tokens[i + offset + j] === word);
    switch (tokens[i]) {
      case "stoneKey":
        if (
          matches(
            "stoneKey guard strike strike refine cultivate12 supplies supplies work6 supplies learn work6 trainTechnique",
          )
        ) {
          provision(i + 5, 2, 6);
          updated[i + 9] = steps[i + 11]!;
          updated[i + 11] = steps[i + 9]!;
        }
        // 独自闯关的旧路线直到出府后才有第二次短工，不能套用入府前送药。
        if (matches("stoneKey guard strike refine cultivate12 supplies supplies work6 trainTechnique supplies") &&
            matches("prep:sect:trial guard discern strike cave:depart", 13)) {
          provision(i + 4, 2, 12);
        } else if (matches("cave:return supplies work6 enter:medicine", 27)) {
          if (matches("stoneKey guard strike refine cultivate12 supplies supplies work6 trainTechnique supplies"))
            deliverMedicine(i + 5, i + 7, i + 29);
          if (matches("stoneKey guard strike refine cultivate12 supplies work6 supplies trainTechnique supplies"))
            deliverMedicine(i + 5, i + 6, i + 29);
        }
        break;
      case "traceEcho":
        if (matches("traceEcho guard strike guard strike refine cultivate12 supplies supplies work6 supplies learn"))
          provision(i + 6, 2, 8);
        if (
          tokens[i - 1] === "discern/qiWave" &&
          matches("traceEcho guard strike strike refine cultivate12 supplies work6 supplies learn")
        ) {
          updated[i + 3] = { type: "qiJourney", action: "discern" };
          provision(i + 5, 1, 10);
        }
        if (
          matches(
            "traceEcho guard discern guard strike refine cultivate12 supplies work6 supplies learn work6 trainTechnique",
          )
        )
          deliverMedicine(i + 7, i + 8, i + 11);
        break;
      case "liftRoot":
        if (matches("liftRoot guard strike guard strike refine cultivate12 supplies supplies supplies learn")) {
          updated[i + 1] = { type: "qiJourney", action: "strike" };
          updated[i + 2] = { type: "qiJourney", action: "discern" };
        }
        break;
      case "findSpring":
        if (matches("findSpring guard discern strike guard guard discern strike refine"))
          updated[i + 1] = { type: "qiJourney", action: "strike" };
        break;
      case "readSeal":
        if (matches("readSeal discern strike guard guard strike refine")) {
          if (tokens[i - 2] === "herbs") updated[i + 5] = { type: "qiJourney", action: "discern", art: "qiWave" };
          if (tokens[i - 2] === "followCircuit") updated[i + 4] = { type: "qiJourney", action: "discern" };
        }
        break;
      case "enter:medicine":
        // 先备好入府路费，原本出府后才做的短工提前到出发前。
        if (
          tokens[i - 1] === "supplies" &&
          matches(
            "enter:medicine discern strike guard strike herbs guard cutPin discern strike guard strike work6 refine",
          )
        )
          updated.splice(i, 13, steps[i + 12]!, ...steps.slice(i, i + 12));
        break;
      case "cutPin":
        if (matches(springVault + "work6 supplies") || matches(springVault + "supplies prepare")) {
          updated[i + 2] = { type: "qiJourney", action: "strike", art: "offerBlood" };
          updated[i + 4] = { type: "qiJourney", action: "strike", art: "releaseEdge" };
          updated[i + 5] = { type: "qiJourney", action: "discern" };
          // 将原来的半年劳作移到补药前。
          if (tokens[i + 15] === "work6") updated.splice(i + 6, 10, steps[i + 15]!, ...steps.slice(i + 6, i + 15));
        }
    }
  }
}
