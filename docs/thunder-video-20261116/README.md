# 元婴劫后环境短片小样（2026-11-16）

## 范围与结论

产出真正的 8 秒、1920×1080、24 fps、H.264 MP4：`public/video/thunder-cloudbreak-v1.mp4`。以已有渡劫台风暴图和云开图作柔边区域转场与轻微镜头拉远，是程序渲染短片，不是 AI 生成的连续人物动作；无音轨，未新增配乐或配音。

环境画面没有烘焙主角、女主、法宝和来客；末尾仍由实时组件按存档境界显示人物。避免固定衣装与境界、分支不符。表现不修改规则、随机数、年月或存档格式。

本次视觉收益主要是天光过渡更柔和，尚不足以支持所有重要场景全面视频化。正式游戏仍默认实时演出。只在隔离预览页开启实验选项：进入 `/tools/thunder-climax-preview.html`，切换“当前：实时演出”为“当前：视频小样”，点击“凝婴”。可随时切回比较，不读写存档。

## 播放边界

`EnvironmentFilm.vue` 按需播放，允许跳过；加载、解码或缓冲失败回退原有演出。组件卸载时暂停并释放媒体源。继承天劫播放控制器的减少动态效果、切后台与退出取消行为。原游戏入口不传 experimentalFilm，因此不会请求视频资源。成功播放后衔接原有元婴亮相。

## 复现

在 macOS 安装 WebP CLI 后，从仓库根目录执行：

```sh
dwebp public/art/nascent-tribulation/tribulation-platform-v1.webp -o /tmp/thunder-storm.png
dwebp public/art/nascent-tribulation/tribulation-cleared-v1.webp -o /tmp/thunder-clear.png
swift tools/video/render-thunder.swift /tmp/thunder-storm.png /tmp/thunder-clear.png public/video/thunder-cloudbreak-v1.mp4
```

使用系统 AVFoundation/CoreImage 编码，无新增应用依赖。视频播放为浏览器原生 video；渲染工具仅在制作时运行。

## 验证与边界

- 全量测试：309 文件、1925 测试通过，包括视频单次完成、错误/加载/缓冲回退、释放资源与天劫回退后状态不变。
- 浏览器实播观测：duration=8、videoWidth=1920、videoHeight=1080、readyState=4、currentTime=3.499，无媒体错误；播放结束恢复现场操作，跳过恢复现场操作。
- 1280×720 浏览器截图：`film-browser.png`。
- 构建与 diff 检查通过。
- 未验证 Windows/Steam 媒体解码、低端硬件或正常长线存档全过程；未将样片视作最终电影级演出验收。
