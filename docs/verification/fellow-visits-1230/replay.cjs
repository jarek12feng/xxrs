// Run from the project root. Instrument the three existing route drivers in
// memory so subsequent choices use the state returned by the real dispatcher.
const { build } = require("esbuild");
const { readFileSync } = require("node:fs");
const { execFileSync } = require("node:child_process");
async function main() {
  const result = await build({
    entryPoints: [__dirname + "/replay.ts"],
    platform: "node",
    bundle: true,
    write: false,
    plugins: [
      {
        name: "before-route-action",
        setup(b) {
          b.onLoad(
            {
              filter:
                /verification\/(first-volume-1228|second-volume-1228|high-1229)\/play\.ts$/,
            },
            ({ path }) => {
              const code = readFileSync(path, "utf8");
              const pattern =
                /for \(let (step|i) = 0; \1 < (240|540|800); \1\+\+\) \{/g;
              if (code.match(pattern)?.length !== 1)
                throw Error("Check route loop in " + path);
              return {
                loader: "ts",
                contents: code.replace(
                  pattern,
                  "$&\n s = globalThis.replyIfPresent(s);",
                ),
              };
            },
          );
        },
      },
    ],
  });
  execFileSync(process.execPath, ["-"], {
    input: result.outputFiles[0].contents,
    stdio: ["pipe", "inherit", "inherit"],
  });
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
