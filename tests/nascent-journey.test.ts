import { pearGateMemory } from "../src/proof-chronicle/reflection";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, runNascentJourney, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { freshNascentJourney, validNascentJourney } from "../src/nascent-journey/state";
import { nascentJourneyView } from "../src/nascent-journey/view";

const baseline = JSON.parse(readFileSync("docs/nascent-after-20261116/normal-save-month3533.json", "utf8"));
const fresh = () => migrateSave(structuredClone(baseline));
function play(s: State, ...moves: NascentJourneyMove[]) {
  for (const kind of moves) {
    expect(nascentJourneyQuote(s, kind).error).toBe("");
    const n = dispatch(s, { id: "test-journey-" + s.seen.length + "-" + s.month + "-" + kind, type: "nascentJourney", action: { kind } });
    expect(n).not.toBe(s);
    expect(validState(n)).toBe(true);
    s = n;
  }
  return s;
}

describe("first Nascent chapter from the completed crossing", () => {
  it("migrates at zero and accepts any clue first; lights and the orchard have independent facts", () => {
    const old = fresh();
    expect(old.nascentJourney).toEqual(freshNascentJourney());
    expect(old.outerSea.cultivation).toBe(1200);
    const s = play(old, "visitFerry", "readLetter", "visitOrchard", "inspectTree", "returnFerry");
    expect(s.month).toBe(old.month + 4);
    expect(s.nascentJourney.boat).toMatchObject({ blade: false, inscription: false, letter: true, tree: true });
    expect(nascentJourneyQuote(s, "flyFurnace").error).toBe("");
    const held = play(s, "examineBlade");
    expect(nascentJourneyQuote(held, "flyFurnace").error).toContain("按回");
    expect(dispatch(held, { id: "no-work-on-quay", type: "advance", activity: "work", months: 1 })).toBe(held);
    const back = play(held, "sheathBlade", "returnHome", "visitFerry");
    expect(back.nascentJourney.note).not.toContain("坠");
  });

  it.each([
    ["claimBlade", "blade", true, "外侧炉桥坠入云海"],
    ["shareFlame", "shared", false, "两道余火已经分炉"],
    ["traceRune", "rubbing", false, "引锋符拓"],
  ] as const)("earns one evidence by %s and bills the real way back", (choice, outcome, broken, feedback) => {
    let s = play(fresh(), "visitFerry", "rubNames", "flyFurnace", "readVein", "turnSea", choice, "recall");
    expect(s.nascentJourney.growth.cultivation).toBe(180);
    expect(s.nascentJourney.furnace).toMatchObject({ recalled: true, outcome, bridgeBroken: broken });
    expect(nascentJourneyView(migrateSave(JSON.parse(JSON.stringify(s)))).description).toContain(feedback);
    expect(nascentJourneyQuote(s, "recall").error).toBeTruthy();
    expect(nascentJourneyQuote(s, "returnFerry").months).toBe(broken ? 4 : 3);
    s = play(s, "returnFerry", "returnHome");
    expect(nascentJourneyQuote(s, "advanceMiddle").error).toContain("599");
    expect(s.outerSea.cultivation).toBe(1200);
  });

  it("allows reading before anchoring, shows the new seam and preserves the bridge", () => {
    const s = play(fresh(), "visitFerry", "rubNames", "flyFurnace", "readVein", "fixFoot", "turnSea");
    expect(s.nascentJourney.furnace).toMatchObject({ fixed: true, seam: "mountain", dispersed: true });
    const recovered = play(s, "steadyMind", "turnMountain", "claimBlade");
    expect(recovered.month).toBe(s.month + 1);
    expect(recovered.nascentJourney.furnace.bridgeBroken).toBe(false);
    const retreated = play(s, "returnFerry", "flyFurnace", "turnMountain", "traceRune", "recall");
    expect(retreated.nascentJourney.growth.cultivation).toBe(180);
  });

  it("lets a direct turn risk the bridge and a slipped turn be caught at the foot", () => {
    const gate = play(fresh(), "visitFerry", "rubNames", "flyFurnace");
    const fast = play(gate, "turnSea", "claimBlade", "recall", "returnFerry");
    const prepared = play(gate, "fixFoot", "readVein", "turnMountain", "claimBlade", "recall", "returnFerry");
    expect(fast.month).toBe(prepared.month + 1);
    expect(fast.nascentJourney.furnace.bridgeBroken).toBe(true);
    const miss = play(gate, "turnMountain");
    expect(miss.nascentJourney.furnace).toMatchObject({ dispersed: true, turned: false, recalled: false });
    expect(nascentJourneyQuote(miss, "claimBlade").error).toBeTruthy();
    const caught = play(migrateSave(miss), "fixFoot");
    expect(caught.month).toBe(miss.month + 1);
    expect(caught.nascentJourney.furnace).toMatchObject({ dispersed: false, seam: "mountain", fixed: true });
    const salvaged = play(caught, "turnMountain", "claimBlade", "recall", "returnFerry");
    expect(salvaged.nascentJourney.furnace).toEqual(prepared.nascentJourney.furnace);
    expect(salvaged.nascentJourney.growth).toEqual(prepared.nascentJourney.growth);
    expect(salvaged.month).toBe(prepared.month + 1);
  });

  it("keeps the bridge workshop or takes the sword blank, including on a return visit", () => {
    const gate = migrateSave(JSON.parse(readFileSync("docs/wenlan-cloud-forge-20261120/before-forge.json", "utf8")));
    const fast = play(gate, "turnSea", "claimBlade");
    expect(fast.journey.relics.sword).toBe(1);
    expect(fast.journey.equipped).toBe(gate.journey.equipped);
    expect(nascentJourneyQuote(fast, "forgeFlow").error).toBeTruthy();
    expect(nascentJourneyQuote(fast, "claimBlade").error).toBeTruthy();
    for (const rank of [1, 2] as const) {
      const armed = structuredClone(gate);
      armed.journey.relics.sword = rank;
      const result = play(armed, "turnSea", "claimBlade");
      expect(result.journey.relics.sword).toBe(2);
      expect(result.workshop.iron).toBe(armed.workshop.iron + Number(rank === 2));
    }
    const returned = play(gate, "fixFoot", "turnMountain", "claimBlade", "recall", "returnFerry", "flyFurnace");
    const marked = play(migrateSave(returned), "forgeFlow");
    expect(marked.workshop.temper.vial).toBe("flow");
    expect(nascentJourneyQuote(marked, "forgeFlow").error).toBeTruthy();
    expect(nascentJourneyQuote(marked, "forgeKeen").error).toBeTruthy();
    expect(play(marked, "forgeShell").workshop.temper.vial).toBe("shell");
    expect(marked.journey.relics.sword).toBe(0);
    expect(marked.nascentJourney.growth).toEqual(returned.nascentJourney.growth);
  });

  it("keeps the outstanding months on interruption, including an event on arrival", () => {
    const s = play(fresh(), "visitFerry", "rubNames");
    const travel = (n: State, at: number, kind: NascentJourneyMove, id: string) =>
      runNascentJourney(n, { kind }, id, x => ({
        ...x, age: x.age + 1, month: x.month + 1,
        pending: x.month + 1 === at ? { id: "interrupt", kind: "meeting" as const } : null,
      }));
    const paused = travel(s, s.month + 1, "flyFurnace", "first");
    expect(paused.nascentJourney.travel).toEqual({ to: "furnace", total: 3, remaining: 2 });
    expect(nascentJourneyQuote(paused, "continueTravel").error).toBeTruthy();
    paused.pending = null;
    const arrived = travel(paused, s.month + 3, "continueTravel", "second");
    expect(arrived.nascentJourney.location).toBe("ferry");
    expect(arrived.nascentJourney.travel!.remaining).toBe(0);
    arrived.pending = null;
    const settled = play(arrived, "continueTravel");
    expect(settled.nascentJourney.location).toBe("furnace");
    expect(settled.month).toBe(s.month + 3);
  });

  it("requires physical attendance and rejects invented evidence, crossings, and remote returns", () => {
    const s = fresh();
    s.outerSea.location = "home";
    expect(nascentJourneyQuote(s, "visitFerry").error).toContain("外海古渡");
    s.outerSea.location = "ferry";
    const lost = structuredClone(s.nascentJourney);
    lost.furnace.recalled = true;
    expect(validNascentJourney(lost, s)).toBe(false);
    const boat = play(s, "visitFerry", "rubNames");
    expect(nascentJourneyQuote(boat, "advanceMiddle").error).toBeTruthy();
    expect(nascentJourneyQuote(boat, "returnFerry").error).toBeTruthy();
    expect(boat.correspondence.letters.map(l => l.id)).toEqual(expect.arrayContaining(["nascent:blade-letter", "nascent:lamp-letter"]));
    const wrongCoast = structuredClone(boat);
    wrongCoast.outerSea.location = "home";
    expect(validState(wrongCoast)).toBe(false);
    const conflictingTrial = structuredClone(boat);
    conflictingTrial.nascentSoul.trial = { turn: 0, power: 1, body: 1, mind: 1, seals: 1 };
    expect(validNascentJourney(conflictingTrial.nascentJourney, conflictingTrial)).toBe(false);
    s.nascentSoul.ability = "none";
    expect(validNascentJourney(boat.nascentJourney, s)).toBe(false);
  });
});

it("百年量梨只落笔一次，旧档不补写约定，也不冒领家书线索", () => {
  const old = fresh();
  old.social.gender = "male";
  old.proofChronicle = {entries:[{ fact:"pouch", month:12, realm:0 }]};
  const command = {id:"pear", type:"proofChronicle", action:{kind:"pear", choice:"pearKnot"}} as const;
  expect(dispatch(old, command)).toBe(old);
  const unlettered = play(old, "visitFerry");
  unlettered.nascentJourney.location = "orchard";
  const measured = dispatch(unlettered, command);
  expect(measured.proofChronicle?.entries.at(-1)?.fact).toBe("pearKnot");
  expect(nascentJourneyQuote(measured,"inspectTree").error).toContain("年轮");
  expect(nascentJourneyView(measured).description).not.toContain("家书所问");
  const s = play(old, "visitFerry", "readLetter", "visitOrchard");
  expect(migrateSave({...s,version:131})).toEqual(s);
  for (const choice of ["pearKnot","pearBook"] as const) {
    const n = dispatch(s, {...command, action:{kind:"pear", choice}});
    expect(n.proofChronicle?.entries.at(-1)?.fact).toBe(choice);
    expect(pearGateMemory(s)).toBe("");
    expect(pearGateMemory(migrateSave(n))).toContain(choice === "pearBook" ? "白纸" : "尺结");
    expect(n.nascentJourney.boat.tree).toBe(false);
    expect(n.month).toBe(s.month);
    expect(migrateSave(n)).toEqual(n);
    expect(() => migrateSave({...n,version:131})).toThrow();
    expect(dispatch(n,{...command,id:"again"})).toBe(n);
    expect(validState({...n,proofChronicle:{entries:[...n.proofChronicle!.entries,{fact:"pearBook",month:s.month,realm:3}]}})).toBe(false);
  }
});
