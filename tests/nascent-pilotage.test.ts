import { describe, expect, it } from "vitest";
import { pilotageError, resolvePilotage } from "../src/nascent-journey/pilotage";
import { freshNascentJourney } from "../src/nascent-journey/state";
import { trialReadings } from "../src/nascent-journey/tide-readings";

describe("how earlier choices help at a shoal", () => {
  it("needs both exchanges before Que can help, and leaves the lamp intact", () => {
    const j = freshNascentJourney();
    j.voyage.adrift = true;
    j.voyage.lamp = "ready";
    j.valley.outcome = "shared";
    expect(pilotageError(j, "queTow")).toBeTruthy();
    j.furnace.outcome = "shared";
    expect(pilotageError(j, "queTow")).toBe("");
    resolvePilotage(j, "queTow");
    expect(j.voyage).toMatchObject({ adrift:false, lamp:"ready", fused:false });
  });
  it("only the cultivated mother plant reaches the orchard bank, and each measured staff keeps its own level", () => {
    const j = freshNascentJourney();
    Object.assign(j.voyage, { adrift:true, bank:"ridge", nearRead:true });
    j.valley.outcome = "seed";
    expect(pilotageError(j, "rootTow")).toBeTruthy();
    expect(trialReadings(j).farText).toBe("");
    Object.assign(j.voyage, { bank:"orchard", farRead:true });
    expect(trialReadings(j).nearText).toContain("第二格");
    expect(trialReadings(j).farText).toContain("零格");
    expect(pilotageError(j, "rootTow")).toBe("");
    resolvePilotage(j, "rootTow");
    expect(j.voyage.adrift).toBe(false);
  });
});
