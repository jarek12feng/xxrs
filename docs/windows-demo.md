# Windows 免费试玩候选版

Windows 免费试玩候选版 v0.15.1，存档 v84。从听松入道、炼气历练走到筑基后第一次御剑远行落地。试剑坡的练习是出发前的准备。完成后可在结尾导出存档，在完整构建的「备份与迁移」中导入，继续同一角色。

完整本地构建接续筑基行旅和凝丹准备。结丹后可穿云壁、探外海遗府，最终在元婴人界终章决定天门前的去留。开发构建已有[三种终章路线的续档实玩](nascent-endings-20261120/README.md)，试玩版的可玩范围止于首次远行落地。

2026-11-16 验收更新：应用v0.15.0、存档v66。已提交42c1cea的Windows云端全量1928项、桌面存档四阶段、安装包生成、安装后读档及原生EXE启动/退出通过，见[工作流](https://github.com/jarek12feng/xxrs/actions/runs/43798898892)。修复版f04e77a在Windows云端1931项及中文路径安装、源/包内媒体解码播放定位也已通过，[追加工作流](https://github.com/jarek12feng/xxrs/actions/runs/43799787147)。桌面媒体协议补修与追加验收见[本轮记录](desktop-media-20261116/README.md)。云端运行不代表实体声卡、显示缩放或Steam客户端通过。此前v18的旧包属于历史记录，分发须核对当前构建指纹。

目标 Windows 10/11 x64，本地单机，无需 Node、网页服务器或账号。尚未发布到 Steam，没有付费功能。

## 生成与识别

```sh
npm ci
npm test
npm run test:desktop
node tools/test-desktop-media.cjs
npm run package:win
node tools/package-playtest.mjs
node tools/package-release-manifest.mjs
git diff --check
```

Windows 包位于 `release/`，文件名为 `QingXuanXingJi-Demo-0.15.1-Windows-x64-Setup.exe` 和同版本完整 ZIP。`package:win` 使用 Demo 构建模式，普通 `npm run build` 使用完整内容。标题页、系统菜单、包内 `build-info.json` 和交付清单共用内容指纹。应用版本相同但内容指纹不同，应分别记录反馈。

`release/试玩说明.txt` 和 `release/release-manifest.json` 由当前构建生成。ZIP 必须全部解压后运行 `cultivation-life.exe`，不能只复制 EXE。`package:playtest` 生成的 `release/playtest-<指纹>/web/` 是网页包，不能当作 Windows 安装包。

## 保存与迁移

- 自动存档、手动档及备份导入导出继续可用；升级前先在“备份与迁移”导出。
- 数据目录 `%APPDATA%\cultivation-life`，应用 ID `com.xxrs.cultivationlife`，来源 `xxrs://game/` 不变；安装目录与存档分离，卸载配置保留用户数据。
- 网页版与桌面版存储独立，请使用 JSON 导出、导入迁移；不要复制单个 LevelDB 文件。

## 自动检查与真实 Windows 验收

本地桌面烟测使用临时档案，检查写入、跨进程读取、当前快照损坏回退及再次读取，父进程必须确认每阶段以 0 退出。`node tools/test-desktop.cjs --repeat 3` 可连续验证三轮，不会忽略失败或重试到绿。

已加入 `.github/workflows/windows-demo.yml`，可手动触发 Windows 构建、桌面测试、静默安装、启动和关闭检查；不自动发布、不创建 Release。2026-11-16已运行远端workflow并通过基线版本；追加版检查中文安装路径、真实音频解码及MP4播放/定位。它仍不能替代实际Windows缩放和声音设备验收。

公开分发前须完成：普通用户安装；中文用户名路径；125%/150% 缩放；断网运行；导出/导入；覆盖更新、卸载重装后读档；重复启动；关闭进程无崩溃；长时间音频与前台运行。仅在复制的测试档案中破坏快照。

当前包未签名，不要求玩家关闭安全防护。本机 macOS 的外部动态库退出崩溃及当前验证边界见 [免费试玩修复记录](steam-playtest-review/README.md)。Windows 实机验收没有完成，不应宣称桌面发布门已通过。
