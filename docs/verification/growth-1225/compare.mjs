// Run from repository root with node docs/verification/growth-1225/compare.mjs.
// Keep the historical policy and its recordings unchanged.
import { buildSync } from "esbuild";
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";

const path = "docs/verification/diversity-1224/policy.ts";
const loop = "for (const { intent: c, id } of lines) {";
const policy = readFileSync(path, "utf8");
assert.ok(policy.includes(loop));
// Two recordings predate the faster victory from the new cloud techniques.
const source = policy.replace(
  loop,
  `for (const [i, { intent: c, id }] of lines.entries()) {
  if (c.type==="conclave" && c.action.kind==="move" && !s.conclave.duel) {
    if (!((m==="blade" && i===446) || (m==="breath" && i===408)) ||
       s.conclave.victories.at(-1)?.turns!==5 || dispatch(s,{...c,id})!==s)
        throw Error("unexpected stale move "+m+i);
    continue;
  }`,
);
for (const [file, contents] of [
  [path, source],
  ["docs/verification/cloud-study-1224/replay.mjs", null],
]) {
  const built = buildSync({
    stdin: {
      contents: contents ?? readFileSync(file, "utf8"),
      resolveDir: dirname(file),
      loader: "ts",
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
  });
  execFileSync(process.execPath, ["-"], {
    input: built.outputFiles[0].contents,
    stdio: ["pipe", "inherit", "inherit"],
  });
}
