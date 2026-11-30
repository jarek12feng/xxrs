export interface BuildInfo {
  edition: "full" | "demo";
  version: string;
  id: string;
  sourceSha256: string;
  baseCommit: string;
}
declare const __BUILD_INFO__: BuildInfo;
export const build =
  typeof __BUILD_INFO__ === "undefined"
    ? {
        edition: "full" as const,
        version: "development",
        id: "development",
        sourceSha256: "",
        baseCommit: "unknown",
      }
    : __BUILD_INFO__;
export const playableScope = build.edition === "demo"
  ? "免费试玩 · 从听松入道，到筑基后第一次驾剑远行。"
  : "本地试玩版 · 从炼气入门走到元婴圆满。立碑之后，可以留在人间，也可以亲自叩天门。";
