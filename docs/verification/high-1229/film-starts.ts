// Collect pre-action saves from actual characters. No flags are patched into them.
import { run } from "./play";
import { dispatch, type State } from "../../../src/core";
import { volumeFilm } from "../../../src/high-realms/films";
import { writeFileSync } from "node:fs";
const shots: Record<string, { s: State; action: string; after: string }> = {};
for (const plan of [
  {},
  { truthSky: ["teachMap"], gate: ["stay"] },
  { beyond: ["teach"] },
] as Record<string, string[]>[]) {
  run(
    "spring",
    33041,
    "late",
    (s, action) => {
      const n = dispatch(s, {
        id: "film-" + s.qiJourney.volume!.step,
        action,
        type: "volume",
        step: s.qiJourney.volume!.step,
      });
      const film = volumeFilm(s, n);
      if (film && !shots[film.kind])
        shots[film.kind] = { s, action, after: n.high!.scene };
    },
    plan,
  );
}
writeFileSync(process.argv[2]!, JSON.stringify(shots));
