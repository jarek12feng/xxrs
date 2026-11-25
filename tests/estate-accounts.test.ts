import { expect, it } from "vitest";
import { foundationSiteCheckpoint } from "../tools/foundation-sites-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { estateWitness } from "../src/foundation-journey/estate-accounts";

it("护圃后可问到老渠，三种交接后许芦出现在他实际停留的地方", () => {
  const ready = foundationSiteCheckpoint("estate", true);
  expect(estateWitness(ready)?.speech).toContain("我爹和隔壁两家挖的");
  for (const outcome of ["heir", "shared", "split"] as const) {
    const p = journeyPlayer(ready);
    p.act({kind:"sideResolve", side:"estate", outcome});
    expect(!!estateWitness(p.state)).toBe(outcome !== "split");
    p.act({kind:"revisit", side:"estate"});
    expect(!!estateWitness(p.state)).toBe(outcome === "shared");
    if (outcome === "shared") expect(estateWitness(p.state)?.speech).toContain("轮到我这垄");
  }
});
