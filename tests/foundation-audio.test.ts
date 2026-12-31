import { expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import {
  foundationMusic,
  grandScores,
  foundationEffects,
  foundationAmbience,
  audioUrl,
} from "../src/foundation-audio";

it("registers every delivered asset with a real file, reserving memorial for a future confirmed event", () => {
  const manifest = JSON.parse(
    readFileSync("docs/audio-candidates/20261030/manifest.json", "utf8"),
  );
  const cues = [
    ...Object.keys(foundationMusic),
    ...Object.keys(grandScores),
    ...foundationEffects,
    ...foundationAmbience,
  ];
  expect(cues.sort()).toEqual(
    manifest.assets.map((a: { id: string }) => a.id).sort(),
  );
  for (const cue of cues)
    expect(existsSync(`public${audioUrl(cue)}`)).toBe(true);
  expect(readFileSync("src/action-sound.ts", "utf8")).not.toContain(
    'return "memorial"',
  );
});
