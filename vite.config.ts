import { defineConfig } from "vitest/config";
import { buildInfo } from "./tools/build-info";
import vue from "@vitejs/plugin-vue";
import { createReadStream, existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
/** 需要 DOM 的用例逐文件隔离；纯规则用例共用 worker，避免每条用例重复启动环境的开销。 */
const testFiles = readdirSync("tests").filter((f) => f.endsWith(".test.ts"));
const domTests = testFiles.filter((f) =>
  readFileSync(resolve("tests", f), "utf8").includes("vitest-environment happy-dom"),
);
export default defineConfig(({ command, mode }) => {
  const info = buildInfo(mode === "demo" ? "demo" : "full");
  return {
    define: { __BUILD_INFO__: JSON.stringify(info) },
    // 首次进入渡口才加载渲染器，预先处理 Phaser，避免 Vite 在开场中途重新打包并刷新页面。
    optimizeDeps: { include: ["phaser"] },
    test: {
      projects: [
        {
          test: {
            name: "rules",
            // External SFC styles depend on the parent descriptor in this Vite process.
            fsModuleCache: false,
            include: ["tests/**/*.test.ts"],
            exclude: domTests.map((f) => `tests/${f}`),
            isolate: false,
            pool: "forks",
            maxWorkers: 4,
            testTimeout: 180000,
            hookTimeout: 180000,
          },
        },
        {
          test: {
            name: "scene",
            // External SFC styles depend on the parent descriptor in this Vite process.
            fsModuleCache: false,
            include: domTests.map((f) => `tests/${f}`),
            isolate: true,
            pool: "forks",
            maxWorkers: 4,
            testTimeout: 180000,
            hookTimeout: 180000,
          },
        },
      ],
    },
    plugins: [
      // 单元测试里 /art 与 /scenes 都在 public 下，无需打包重写；关闭模板资源改写，
      // 否则插件会把静态 src 当作模块解析并传给 Node 的路径 API（file:///art/... 报错）。
      vue(mode === "test" ? { template: { transformAssetUrls: false } } : {}),
      {
        name: "build-identity",
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "build-info.json",
            source: JSON.stringify(info, null, 2),
          });
        },
      },
      ...(command === "serve" && mode === "local-music"
        ? [
            {
              name: "local-music-only",
              configureServer(server: import("vite").ViteDevServer) {
                server.middlewares.use((req, res, next) => {
                  const match =
                    /^\/__local-music\/(home|trial|journey|vista|mystery)\.wav$/.exec(
                      req.url || "",
                    );
                  if (!match) return next();
                  const path = resolve(".local-music", `${match[1]}.wav`);
                  if (!existsSync(path)) {
                    res.statusCode = 404;
                    res.end();
                    return;
                  }
                  res.setHeader("Content-Type", "audio/wav");
                  res.setHeader("Cache-Control", "no-store");
                  const stream = createReadStream(path);
                  stream.on("error", () => {
                    res.destroy();
                  });
                  stream.pipe(res);
                });
              },
            },
          ]
        : []),
    ],
  };
});
