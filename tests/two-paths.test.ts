import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { audioUrl } from "../src/foundation-audio";
import { realmEffects } from "../src/presentation/realm-effects";
import { stormSound } from "../src/presentation/realm-effects";
import { encounter } from "../src/retreat-rift/encounter";

it("各境阵务与劫云战场音效可独立载入", () => {
  for (const cue of realmEffects) {
    const bytes = readFileSync("public" + audioUrl(cue));
    expect(bytes.subarray(0,4).toString()).toBe("OggS");
    expect(bytes.length).toBeGreaterThan(4096);
  }
});


it("天印与雷蛟按来势配音，守招与破招有别", () => {
  const seal = encounter(3,1,0), wyrm = encounter(3,2,0);
  expect(stormSound(seal.image,"guard")).toBe("thunder-seal");
  expect(stormSound(wyrm.image,"guard")).toBe("storm-wyrm");
  for(const enemy of [seal,wyrm]){
    expect(new Set((["guard","discern","strike"] as const).map(m=>stormSound(enemy.image,m))).size).toBe(3);
    expect(readFileSync("public/art/"+enemy.image+".webp").subarray(8,12).toString()).toBe("WEBP");
  }
});
