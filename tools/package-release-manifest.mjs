import { extractFile } from "@electron/asar";
import { createHash } from "node:crypto";
import { readFile, writeFile, readdir } from "node:fs/promises";
const build = JSON.parse(await readFile("dist/build-info.json", "utf8"));
const packaged = JSON.parse(
  extractFile(
    "release/win-unpacked/resources/app.asar",
    "dist/build-info.json",
  ).toString(),
);
if (packaged.edition !== "demo" || packaged.id !== build.id || packaged.sourceSha256 !== build.sourceSha256)
  throw new Error(
    "Windows package and dist are different builds; rebuild before labeling artifacts",
  );
const names = (await readdir("release"))
  .filter(
    (n) =>
      n.startsWith(`QingXuanXingJi-Demo-${build.version}-Windows-`) &&
      /\.(exe|zip)$/.test(n),
  )
  .sort();
if (!names.length)
  throw new Error(
    "No matching Windows artifacts; run npm run package:win first",
  );
const artifacts = await Promise.all(
  names.map(async (name) => ({
    name,
    sha256: createHash("sha256")
      .update(await readFile(`release/${name}`))
      .digest("hex"),
  })),
);
await writeFile(
  "release/release-manifest.json",
  JSON.stringify(
    {
      ...build,
      createdAt: new Date().toISOString(),
      artifacts,
      acceptance: "candidate-only; see docs/windows-demo.md",
    },
    null,
    2,
  ),
);
await writeFile(
  "release/试玩说明.txt",
  `青玄行记 · Windows 免费试玩候选版 ${build.version}
构建 ${build.id} · 存档 v${build.saveVersion}

从听松入道，在炼气历练中取得筑基机缘。筑基后向季衡学御剑，完成第一次御剑远行并落地，即可完成试玩。试剑坡的练习飞行是远行前的准备。
试玩结尾可导出存档，在完整构建的「备份与迁移」中导入，继续同一角色。完整构建接续筑基行旅、金丹外海和元婴人界终章。升级前请先备份。
安装 Setup.exe 或完整解压 Windows-x64.zip 后运行 cultivation-life.exe；不要单独复制 exe。
无需 Node 或网页服务器，自动保存在当前用户的 AppData/Roaming/cultivation-life。
标题页和系统菜单均可查看版本与构建编号。
这是未签名候选包，尚未完成真实 Windows 设备验收；遇系统拦截请记录提示，不要关闭安全防护。
`,
);
console.log(JSON.stringify({ ...build, artifacts }, null, 2));
