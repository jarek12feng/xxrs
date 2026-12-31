import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Interpose only on the drivers' public dispatch calls. Leave all game code untouched.
const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL("matrix.ts", import.meta.url))],
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
  plugins: [
    {
      name: "journey-observer",
      setup(builder) {
        builder.onLoad(
          {
            filter:
              /[\\/]verification[\\/](first-volume-1228|second-volume-1228|high-1229)[\\/]play\.ts$/,
          },
          ({ path }) => ({
            loader: "ts",
            contents: readFileSync(path, "utf8").replaceAll(
              '"../../../src/core"',
              '"../fourth-1231/stress/observe"',
            ),
          }),
        );
      },
    },
  ],
});
const run = new Function("require", outputFiles[0].text);
run(createRequire(import.meta.url));
