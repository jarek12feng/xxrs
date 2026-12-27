import { restoreOldForecast } from "./legacy-knock";
// @vitest-environment happy-dom
import { it, expect } from "vitest";
import { createApp, h } from "vue";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import { dispatch, migrateSave, type State, validState } from "../src/core";
import { endingTrialPreview } from "../src/nascent-journey/ending-trials";
import {
  validEnding,
  trialScore,
  trialBonus,
} from "../src/nascent-journey/ending-state";
import {
  nascentBaseGain,
  nascentPracticeMonth,
} from "../src/nascent-journey/growth";
import {
  nascentJourneyQuote,
  type NascentJourneyMove,
} from "../src/nascent-journey/rules";
import EndingPreview from "../src/nascent-journey/EndingPreview.vue";
import { warTell, warRound } from "../src/nascent-journey/war/bout";
import { flagBearer } from "../src/nascent-journey/war/flag";
import { warReview } from "../src/nascent-journey/war/news";
import { cast, terms } from "../src/nascent-journey/war/story";
import { nascentJourneyGoal } from "../src/nascent-journey/view";
import type { War } from "../src/nascent-journey/war/record";

function step(initial: State, ...moves: NascentJourneyMove[]) {
  let s = initial;
  for (const kind of moves) {
    const next = dispatch(s, {
      type: "nascentJourney",
      action: { kind },
      id: "gate-war-" + kind,
    });
    expect(next, kind).not.toBe(s);
    s = next;
  }
  return s;
}
function gate() {
  return step(migrateSave(lamp), "returnHome", "visitFerry", "visitGate");
}

// Isolate the gate calculation from the campaign's acquisition order.
function possessions(s: State): War {
  const won = { at: s.month, method: "win" } as const;
  return {
    origin: "legacy",
    at: s.month,
    opened: s.month,
    side: "house",
    signed: s.month,
    claims: {
      furnace: won,
      trialBank: won,
      steles: won,
      gate: won,
      valley: won,
    },
    losses: {},
  };
}
function forecast(s: State) {
  const host = document.createElement("div");
  const app = createApp({ render: () => h(EndingPreview, { game: s }) });
  app.mount(host);
  const text = host.textContent;
  app.unmount();
  return text;
}

it("天门石台只报当地动静，五桩尽取后不再说有余桩供阵", () => {
  const s = gate();
  expect(nascentJourneyGoal(s)).not.toMatch(/末畦|解围/);
  const w = (s.nascentJourney.war = possessions(s));
  expect(nascentJourneyGoal(s)).toContain("天门石台 · 三宗争渡");
  expect(cast(s).text).toContain("无一回应");
  delete w.claims.gate;
  expect(cast(s).text).toContain("还有 1 处为他供阵");
  expect(cast(s).text).toContain("定界神石");
  expect(terms(s, "league")).toContain("出阵资");
  w.siege = "shared";
  expect(nascentJourneyGoal(s)).toContain("侧门");
  expect(nascentJourneyGoal(s)).not.toContain("解围");
});

it("有战利品才须先破围。旧角色空手叩门不受阻，割让只扣失去的宝物", () => {
  const s = gate();
  const w = (s.nascentJourney.war = possessions(s));
  expect(nascentJourneyQuote(s, "startKnock").error).toContain(
    "天门石台 · 三宗争渡",
  );
  expect(forecast(s)).toContain("三宗争渡尚未落定");
  expect(nascentJourneyQuote(s, "proveReturnLine").error).toBe("");
  const unarmed = structuredClone(s);
  unarmed.nascentJourney.war!.claims = {};
  expect(nascentJourneyQuote(unarmed, "startKnock").error).toBe("");
  expect(endingTrialPreview(unarmed).snapshot).not.toHaveProperty("frontBonus");
  w.siege = "ceded";
  w.ceded = "gate";
  w.finale = s.month;
  expect(endingTrialPreview(s).bonus).toEqual([5, 6, 3]);
  expect(forecast(s)).toContain("已让出定界神石");
  expect(nascentJourneyQuote(s, "startKnock").error).toBe("");
  const entered = step(s, "startKnock");
  expect(validState(entered)).toBe(true);
  expect(endingTrialPreview(entered).snapshot.frontBonus).toEqual([5, 6, 3]);
});

it("获胜加分随三关冻结，预演与实际相符，伪造加分和丢失依据均不通过", () => {
  const s = gate();
  const base = endingTrialPreview(s);
  const regular = step(
    s,
    "startKnock",
    "splitSeam",
    "guardRecall",
    "anchorReverse",
  );
  s.nascentJourney.war = { ...possessions(s), siege: "broke", finale: s.month };
  const gains = [7, 8, 9];
  expect(endingTrialPreview(s).conservative).toEqual(
    base.conservative.map((v, i) => v + gains[i]),
  );
  expect(forecast(s)).toContain("裂界 +7 · 护婴 +8 · 定标 +9");
  const first = step(s, "startKnock", "splitSeam");
  expect(migrateSave(JSON.parse(JSON.stringify(first)))).toEqual(first);
  expect(first.nascentJourney.note).toContain("含争渡所得 7.0 分");
  expect(validEnding(first.nascentJourney, first)).toBe(true);
  const final = step(first, "guardRecall", "anchorReverse");
  expect(final.nascentJourney.ending.rounds.map((r) => r.score)).toEqual(
    regular.nascentJourney.ending.rounds.map((r, i) => r.score + gains[i]),
  );
  expect(validEnding(final.nascentJourney, final)).toBe(true);
  for (const tamper of [
    (j: State["nascentJourney"]) => {
      delete j.war!.claims.furnace;
    },
    (j: State["nascentJourney"]) => {
      delete j.ending.snapshot!.frontBonus;
    },
    (j: State["nascentJourney"]) => {
      j.ending.snapshot!.frontBonus![2]++;
    },
    (j: State["nascentJourney"]) => {
      j.ending.snapshot!.frontBonus!.push(0);
    },
    (j: State["nascentJourney"]) => {
      delete j.war!.siege;
    },
  ]) {
    const bad = structuredClone(first);
    tamper(bad.nascentJourney);
    expect(validEnding(bad.nascentJourney, bad)).toBe(false);
  }
});

it("旧叩门快照不补争渡加分，旧版本夹带加分拒绝", () => {
  const old = step(gate(), "startKnock");
  expect(validState(old)).toBe(true);
  restoreOldForecast(old);
  expect(migrateSave({ ...old, version: 106 })).toEqual(old);
  old.nascentJourney.ending.snapshot!.frontBonus = [0, 0, 0];
  expect(validState(old)).toBe(false);
  expect(() => migrateSave({ ...old, version: 106 })).toThrow();
});

it("舍去失标处不加分，关分封顶且只展示实际所得", () => {
  const model = { w: 100, b: 100, s: 100, p: 100 };
  const extra = { ...model, frontBonus: [7, 8, 9] };
  for (const i of [0, 1, 2]) {
    expect(trialScore(extra, i, 0)).toBe(trialScore(model, i, 0));
    expect(trialScore(extra, i, 100)).toBe(100);
    expect(trialBonus(extra, i, 100)).toBe(0);
    expect(trialBonus(extra, i, 75)).toBe(100 - trialScore(model, i, 75));
  }
});

it("上古灵脉的额外修为计入按月累计，灵脉让出后即止", () => {
  const s = gate();
  const base = nascentBaseGain(s, 620);
  const w = (s.nascentJourney.war = possessions(s));
  expect(nascentBaseGain(s, 620) - base).toBeCloseTo(0.12);
  const grow = () =>
    nascentPracticeMonth(
      { cultivation: 620, remainder: 0, insight: 0 },
      nascentBaseGain(s, 620),
      1,
    );
  const before = grow();
  w.siege = "ceded";
  w.ceded = "valley";
  const after = grow();
  expect(
    (before.cultivation - after.cultivation) * 1000 +
      before.remainder -
      after.remainder,
  ).toBe(120);
  expect(nascentBaseGain(s, 620)).toBe(base);
});

it("从旧行卷实取晶石与灵脉，七宗共开和割石旁渡分别冻结", () => {
  let s = step(migrateSave(lamp), "returnHome");
  s = dispatch(s, {type: "advance", activity: "work", months: 6, id: "war-array-funds"});
  for (let n = 0; n < 8 && s.herbs < 10; n++) {
    if (s.stones < 8)
      s = dispatch(s, {
        type: "advance",
        activity: "work",
        months: 6,
        id: "war-stones-" + n,
      });
    s = dispatch(s, { type: "supplies", id: "war-herbs-" + n });
  }
  let sequence = 0;
  const send = (...moves: NascentJourneyMove[]) => {
    for (const move of moves) {
      const id = "war-journey-" + ++sequence + move;
      expect(nascentJourneyQuote(s, move).error).toBe("");
      const next = dispatch(s, {
        type: "nascentJourney",
        action: { kind: move },
        id,
      });
      expect(next, move).not.toBe(s);
      s = migrateSave(JSON.parse(JSON.stringify(next)));
    }
  };
  send("visitFerry", "hearCouncil", "league", "flyFurnace");
  const bridge = s;
  send(
    "takeSite",
    "returnFerry",
    "flyValley",
    "takeSite",
    "returnFerry",
    "visitGate",
    "takeSite",
  );
  const gateState = s;
  const alone = step(gateState, "fightSiege");
  s = bridge;
  send(
    "tendScout",
    "takeSite",
    "returnFerry",
    "flyValley",
    "takeSite",
    "returnFerry",
    "visitGate",
    "takeSite",
  );
  expect(cast(s).text).toContain("打了结");
  expect(terms(s, "shareSiege")).toContain("阵资减半");
  expect(terms(gateState, "shareSiege")).toContain("阵资 ");
  const atGate = s;
  const herbs = s.herbs;
  send("shareSiege");
  expect(s.herbs).toBe(herbs);
  expect(atGate.stones-s.stones).toBe(32000);
  expect(s.nascentJourney.note).toContain("阿砚");
  expect(nascentJourneyQuote(s, "shareSiege").error).toBeTruthy();
  s = atGate;
  send("fightSiege");
  expect(warTell(s)).toContain("阿砚");
  expect(
    warRound(alone, "strike")!.incoming - warRound(s, "strike")!.incoming,
  ).toBe(12);
  s = gateState;
  send(
    "fightSiege",
    "warStrike",
    "warGuard",
    "warRead",
    "warGuard",
  );
  // The fourth seal now pushes the player into the counter window a round earlier.
  expect(warRound(s,"strike")?.reaction).toContain("反送一击");
  send("warStrike");
  expect(s.nascentJourney.war?.siege).toBe("broke");
  expect(endingTrialPreview(s).snapshot.frontBonus).toEqual([7, 2, 6]);
  s = gateState;
  send("fightSiege", "warRetreat");
  expect(s.nascentJourney.war?.ceded).toBe("gate");
  expect(endingTrialPreview(s).snapshot.frontBonus).toEqual([5, 0, 0]);
  s = gateState;
  expect(nascentJourneyQuote(s, "startKnock").error).toContain("三宗争渡");
  send("shareSiege", "startKnock", "splitSeam", "guardRecall", "anchorReverse");
  const shared = s;
  expect(shared.nascentJourney.ending.snapshot!.frontBonus).toEqual([5, 0, 4]);
  s = gateState;
  send("cedeSiege", "startKnock", "splitSeam", "guardRecall", "anchorReverse");
  expect(s.nascentJourney.ending.snapshot!.frontBonus).toEqual([5, 0, 0]);
  expect(
    shared.nascentJourney.ending.rounds[2].score -
      s.nascentJourney.ending.rounds[2].score,
  ).toBe(4);
});

it("执旗人跟裹伤当月起算，二十年带徒，六十年后接旗；归卷按当时在场的人写", () => {
  const s = gate();
  const w: War = { ...possessions(s), scout: 115 };
  expect(flagBearer(possessions(s), s.month)).toBeUndefined();
  expect(flagBearer(w, 354)?.voice).not.toContain("徒弟");
  expect(flagBearer(w, 355)?.voice).toContain("20年");
  expect(flagBearer(w, 834)?.name).toBe("阿砚");
  expect(flagBearer(w, 835)?.name).toBe("执旗后辈");
  s.nascentJourney.war = { ...w, siege: "broke", finale: 834 };
  expect(warReview(s).join("")).toContain("阿砚带着徒弟");
  s.nascentJourney.war.finale = 835;
  expect(warReview(s).join("")).toContain("接旗的后辈");
});
