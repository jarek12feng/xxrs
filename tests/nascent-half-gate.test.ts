import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { gateScene } from "../src/nascent-journey/gate";
import { nascentJourneyView } from "../src/nascent-journey/view";
import lateSave from "../docs/nascent-voyage-20261120/normal-late.json";

function act(start:State, ...kinds:NascentJourneyMove[]) {
  let s = start;
  for (const kind of kinds) {
    expect(nascentJourneyQuote(s, kind).error, kind).toBe("");
    s = dispatch(s, {type:"nascentJourney", action:{kind}, id:`gate-${s.seen.length}-${kind}-${s.month}`});
    expect(validState(s),kind).toBe(true);
  }
  return s;
}

describe("the half-open gate preserves actual bank and physical evidence", () => {
  it.each(["haulGateBoat", "brakeGate", "shieldGateBank"] as const)("survives %s and needs the lost evidence from a second source", response => {
    let s = act(migrateSave(lateSave),"visitFerry","visitGate","halfOpen");
    expect(nascentJourneyQuote(s,"returnFerry").error).toBeTruthy();
    expect(nascentJourneyQuote(s,"readGateArchive").error).toBeTruthy();
    expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    const forged = structuredClone(s);
    forged.nascentJourney.location = "home";
    expect(validState(forged)).toBe(false);
    s = act(s,response,"readGateArchive","returnFerry","readGateNear");
    if (response === "shieldGateBank") s = act(s,"recoverLampLog");
    if (response === "brakeGate") {
      expect(nascentJourneyView(s).actions.find(a => a.kind === "flySteles"))
        .toMatchObject({ label:"赴碑林补拓副刻", months:4 });
      s = act(s,"flySteles","rubGateCopy","returnFerry");
    }
    s = act(s,"followBoat","readGateFar");
    if (response === "shieldGateBank") expect(s.nascentJourney.note).toContain("灯房两张更签对得上");
    if (response === "haulGateBoat") s = act(s,"salvageBoatGauge");
    expect(s.nascentJourney.note).toContain("循灯回古渡石埠");
    s = act(s,"returnFerry");
    expect(nascentJourneyView(s).actions.find(a => a.kind === "flyValley"))
      .toMatchObject({ label:"赴断潮山测根泉", months:4 });
    s = act(s,"flyValley","soundSideVein","returnFerry","visitGate");
    expect(gateScene(s.nascentJourney)).toMatchObject({nearDark:true,site:"valley"});
    expect(s.nascentJourney.gate.solved).toBe(false);
    const missing = structuredClone(s); missing.nascentJourney.gate.backup = false;
    expect(nascentJourneyQuote(missing,"traceSideVein").error).toBeTruthy();
    const base = {month:s.month, stones:s.stones, cultivation:s.nascentJourney.growth.cultivation};
    const wrong = act(s,"blameDarkBank","blameOpenGate");
    expect(wrong.nascentJourney.gate.solved).toBe(false);
    s = act(wrong,"traceSideVein");
    expect(s.nascentJourney.gate.solved).toBe(true);
    expect(nascentJourneyQuote(s,"traceSideVein").error).toBeTruthy();
    expect({month:s.month,stones:s.stones,cultivation:s.nascentJourney.growth.cultivation}).toEqual(base);
    const skipped = structuredClone(s); skipped.nascentJourney.gate.farRead = false;
    expect(validState(skipped)).toBe(false);
    const skippedWorks = structuredClone(s); skippedWorks.nascentJourney.growth.cultivation = 1800;
    expect(validState(skippedWorks)).toBe(false);
  });

  it("the orchard sailing route loses its far lights and opens the root well even without a family letter", () => {
    const former = structuredClone(lateSave);
    former.nascentJourney.voyage.bank = "orchard";
    former.nascentJourney.boat.tree = former.nascentJourney.boat.letter = false;
    let s = act(migrateSave(former),"visitFerry","visitGate","halfOpen","shieldGateBank","returnFerry");
    expect(gateScene(s.nascentJourney)).toMatchObject({nearDark:false,site:"orchard"});
    expect(nascentJourneyView(s).actions.find(a => a.kind === "visitOrchard"))
      .toMatchObject({ label:"赴旧梨园测根井", months:2 });
    s=act(s,"visitOrchard","soundSideVein");
    expect(s.nascentJourney.boat.letter).toBe(false);
    expect(nascentJourneyQuote(s,"inspectTree").error).toBeTruthy();
    expect(s.nascentJourney.gate.veinRead).toBe(true);
  });
});
