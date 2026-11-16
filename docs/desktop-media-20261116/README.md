# 声音与桌面验收（2026-11-16）

本批只修改桌面媒体协议、验收工具、Windows工作流与包内范围说明；不改并行中的audio.ts、file-effects.ts、天劫/成长演出或游戏状态。存档v66、来源xxrs://game/、用户数据目录不变。

## 已复现并修复

- 自定义协议未声明stream，环境MP4的play抛NotSupportedError；声明后真实Chromium可解码1080p/8秒影片。
- 仅把Range头转发给net.fetch(file:)仍得到200，影片seek到4秒却回到0。新增仅针对OGG/MP4的媒体响应，验证路径后按需流式返回206、Content-Range/Content-Length，支持开放与尾段区间，非法范围416；无整文件复制。
- Windows发布说明仍写“金丹及后续未开放”，改为当前金丹、凝婴及首次护渡范围，元婴长期与灵界仍不开放。

## 检查方法与边界

新增 tools/test-desktop-media.cjs 在临时档案通过真实xxrs协议解码构建中的每个OGG，检查非空非静音、记录峰值/RMS；实际调用HTMLAudioElement/Video的play及seek，然后停止并释放。测试播放静音，不冒充真人试听。父进程仍严格检查退出码，SIGSEGV不会忽略。

共享构建68个OGG成功解码，最大峰值0.7004；音乐12秒、seek至6秒，视频1920×1080、8秒、seek至4秒。local-media-results.json记录技术指标；包含并行新增音频，只代表本次共享构建，不代表本批新增这些资源。

本机完整存档烟测四阶段断言通过，但recovered进程以SIGSEGV退出，故整体失败。2026-11-16 11:33:54崩溃报告faultingThread顶层OPENSSL_strcasecmp/OPENSSL_LH_retrieve位于/usr/local/.OCular/dylib/libSC.dylib；最小空白Electron退出本次单次正常，结合历史偶发复现，仅能定位到外部环境，未禁用该软件或改强退掩盖。真实Windows结果另记，不能用macOS结果代替。

Windows CI增加源目录和已安装ASAR两次媒体检查，安装路径含中文；这不是中文Windows用户名、实体声卡或DPI目视验收。

Steam尚无本机客户端和可用游戏AppID/测试授权，未上传或发布。依照[Steam构建审查](https://partner.steamgames.com/doc/store/review_process)和[发布流程](https://partner.steamgames.com/doc/store/releasing)，启动项、库内运行、覆盖层、商店声明与构建审查必须以实际Steam配置验收；本地EXE成功不等于Steam通过。真人试听、Windows实体设备及Steam客户端验收仍未关闭。

协议依据：[Electron protocol](https://www.electronjs.org/docs/latest/api/protocol)的stream媒体声明。最终独立验证和Windows工作流结果追加如下。

独立检出基于42c1cea：312文件1931项测试、生产构建和差异检查通过；真实桌面媒体64个OGG解码、音乐播放/定位、1080p MP4播放/4秒定位通过，进程正常退出。
