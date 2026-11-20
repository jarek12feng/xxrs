export interface BuildInfo {
  version: string;
  id: string;
  sourceSha256: string;
  baseCommit: string;
}
declare const __BUILD_INFO__: BuildInfo;
export const build =
  typeof __BUILD_INFO__ === "undefined"
    ? {
        version: "development",
        id: "development",
        sourceSha256: "",
        baseCommit: "unknown",
      }
    : __BUILD_INFO__;
export const playableScope =
  "本地试玩版 · 从炼气入门走到元婴圆满。立碑之后，可以留在人间，也可以亲自叩天门。";
