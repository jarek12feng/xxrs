# 第二卷至第五卷现场试玩 · 2027-01-01

男主江畔。两条验证线分开记录。长线用游戏命令，Chrome 试玩用隔离配置，从游戏导入入口读入沿途存档，再用真实界面点击和按键。没有直接改角色数值。打开图片可看原分辨率。

| 卷 | 实际操作与画面 |
| --- | --- |
| 二 | 点掌门后焦点落到请教，方向键换项，Esc 回人物。逐一试演[听松](form-blade.jpg)、[长春](form-spring.jpg)、[归元](form-breath.jpg)，退出不落步。确认听松，刷新续入试法阵。[开阵](trial-fight.jpg)见守简使。点[照玄玉简](jade.jpg)看四种取舍，确认让贺崇受法，进入出府。与裴逐风分别试[守势](s-ring-after.jpg)和[反击](s-ring-strike.jpg)。 |
| 三 | 先看刀意并退回，再看[账页与半印](fire.jpg)，保住账页进入云壁。叶问苓一战试[守势](h-contest-after.jpg)与[辨影](h-contest-discern.jpg)。裂丹时手动[挡第一道雷](h-storm1-guard.jpg)。 |
| 四 | 北台对贺崇出招后进入弟子场景。点[碑阴原图](stele.jpg)，缺石的同拓项不可确认，方向键跳过。选择[入阵授剑](pupil.jpg)后回三峰。两处闭关分别看时长、灵石与错失机会，确认[三峰闭关](cultivate-middle.jpg)，落到[收念](cultivate-after.jpg)。 |
| 五 | 拆[梨花旧帖](letter.jpg)，在裂界关送出[回灯](lamp.jpg)。[定标关](h-mark-after.jpg)从低气势开局，手动守势后自动续战，[失手](h-mark-result.jpg)见伤势、拆招与再战。另读已过关的天门存档，先在[减少动态效果](gate-still.jpg)下退出，再启用动效，检查[起步](stride.jpg)和[临阶](gate.jpg)，确认飞升后刷新，续入[行卷](end.jpg)。 |

1280×720 主流程检查了敌招保留、焦点回人物、招式末项滚动、确认前不推进、资源不足、确认与重读。1920×1080 抽查试法阵、擂台、劫雷、碑阴及天门。两组 Chrome 均未捕获页面异常或 HTTP 错误。第一卷共用操作另从新档回测到听松剑经初成。

## 规则回放

[生成沿途档](routes.ts)复用分卷脚本，按场景及是否交战记录首次遇到的有效存档。三条命令路线都抵达飞升，结束月份依次为听松 7142 第 9916 月、归元 1937 第 9001 月、长春 5123 第 8374 月。浏览器取代表性节点，未逐月连续玩完三条线。

## 复验

本地启动 Vite 后，在项目根目录运行以下 PowerShell 命令。将 GAME_URL 指向正在运行的地址。浏览器脚本需能加载 Playwright，使用本机 Chrome。

```powershell
$env:OUT = Join-Path $env:TEMP "xxrs-later-0101"
$env:GAME_URL = "http://127.0.0.1:5173/"
node_modules\.bin\esbuild.cmd docs/verification/later-0101/routes.ts --bundle --platform=node --outfile="$env:OUT/routes.cjs"
node "$env:OUT/routes.cjs" "$env:OUT"
node docs/verification/later-0101/play.cjs --check
node docs/verification/later-0101/play.cjs --wide
```

专项 15 文件 166 项、类型检查通过。音频沿用原命令触发和静音设置，仅核对接线，未试听。未穷举同行、旧约和结局变体，未验收窄屏或 Steam 包。
