const { buildSync } = require("esbuild");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { readWindowLayout } = require("../desktop/window-layout.cjs");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "xxrs-desktop-"));
const bundle = path.join(temp, "probe.js");
const args = process.argv.slice(2);
const measureIndex = args.indexOf("--measure");
if (measureIndex >= 0) args.splice(measureIndex, 1);
const repeatIndex = args.indexOf("--repeat");
const repeat = repeatIndex < 0 ? 1 : Number(args.splice(repeatIndex, 2)[1]);
if (!Number.isInteger(repeat) || repeat < 1 || repeat > 20)
  throw new Error("--repeat must be 1..20");
try {
  buildSync({
    entryPoints: ["tools/desktop-probe.ts"],
    outfile: bundle,
    bundle: true,
    format: "iife",
    platform: "browser",
  });
  for (let run = 0; run < repeat; run++) {
    const profile = path.join(temp, `profile-${run}`);
    for (const phase of ["write", "read", "corrupt", "recovered"]) {
      const result = spawnSync(
        require("electron"),
        [
          "tools/desktop-smoke.cjs",
          profile,
          phase,
          bundle,
          ...(args[0] ? [path.resolve(args[0])] : []),
        ],
        { stdio: "inherit", timeout: 45000,
          env: { ...process.env, XXRS_MEASURE: measureIndex >= 0 ? "1" : "" } },
      );
      if (result.status !== 0)
        throw (
          result.error ||
          new Error(
            `Desktop ${phase} failed: status=${result.status}, signal=${result.signal}, error=${result.error?.message}`,
          )
        );
      if (
        phase === "write" &&
        !readWindowLayout(path.join(profile, "cultivation-life", "window-layout.json"))
      ) throw new Error("Quitting from the game did not save the window layout");
    }
    console.log(
      JSON.stringify({
        run: run + 1,
        phases: 4,
        assertionsAndProcessExitPassed: true,
      }),
    );
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
