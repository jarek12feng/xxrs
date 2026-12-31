// Use the same command policy as high-1229. Run in memory between saves
// and reuse the character's identical first two volumes for all six branches.
const fs = require("node:fs");
const es = require("esbuild");
const path = require("node:path");
es.build({
  entryPoints: [path.join(__dirname, "routes.ts")],
  platform: "node",
  bundle: true,
  outfile: process.argv[2],
  plugins: [
    {
      name: "continuous",
      setup(b) {
        b.onLoad({ filter: /high-1229[\\/]play\.ts$/ }, ({ path }) => {
          let contents = fs.readFileSync(path, "utf8");
          function edit(old, replacement) {
            if (!contents.includes(old))
              throw Error("Recheck playthrough policy: " + old);
            contents = contents.replace(old, replacement);
          }
          edit(
            "export function run(",
            "let cache,previous; export function run(",
          );
          edit(
            "const first = journey(",
            "const key = [main,seed,style].join('/'); const first = key===previous ? cache : journey(",
          );
          edit(
            "let s = first.state;",
            "cache=first;previous=key;let s=structuredClone(first.state);",
          );
          edit(
            "if (n === s || !validState(n))",
            "if (n === s || ((!i || n.high?.scene==='finish' || n.realm!==s.realm || n.high?.scene==='assembly' || n.high?.scene==='auction') && !validState(n)))",
          );
          edit("s = migrateSave(JSON.parse(JSON.stringify(n)))!;", "s = n;");
          return { contents, loader: "ts" };
        });
      },
    },
  ],
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
