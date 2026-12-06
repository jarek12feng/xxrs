import type { CacheMove } from "./state";

export const cacheInscription = "沉井未复。余年已尽，栖尘戒与沉纹髓留待来人。";

export const cacheCues = [
  {
    tell: "外环微微松动，两道刻线在潮痕下露了出来。戒还压在内沿。",
    observe: "你顺着潮痕摸到两道错开的刻线，外环随之松开。",
    brace: "你托稳了匣底，潮痕下的刻线仍错在原处。",
    reach: "指尖碰到戒边。松动的外环被带偏，两重纹路被扯开，水却沿着指缝倒灌进来。",
  },
  {
    tell: "水声忽然回头，匣边两处石脚一下轻、一下重。暗流正往戒下卷。",
    observe: "你看清了回水下面那道纹，匣脚却从掌下滑开一截。",
    brace: "你托住发颤的石脚，回水从匣底泄过去，松开一道阵纹。",
    reach: "戒刚离槽，回卷便咬住你的腕子。三重纹路被扯开，半边石匣也跟着翻起。",
  },
  {
    tell: "回水已低过匣沿。石缝正在合拢，戒沿露在水面上。",
    observe: "你辨清了最后掠过的一道纹，石缝已窄到难以伸指。",
    brace: "石脚在掌下站稳，匣沿的缝却仍一点点合了起来。",
    reach: "你从合拢的石缝间托起戒沿。匣盖擦过指节，剩下的几重纹路一齐崩开。",
  },
] as const satisfies ReadonlyArray<Record<CacheMove | "tell", string>>;
