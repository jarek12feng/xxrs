import { pulseArt } from "../progression/trial-preparation";
import type { Page } from "./page";

// The outer seal has not closed yet. After the pact, only the player's
// own unsteady pulse can bring him back. Never replay the first claim.
export function secondSearch(p: Page) {
  const { v, f, s, fight, go } = p;
  const pact = v.scene === "outer" && p.pact.stage === "none";
  if (!pact && (v.scene !== "stable" || p.q.growth.steady !== "none")) return;
  // A failed trial can send the player back for the missing half of a form.
  const supplement = !pact && !!pulseArt(s);
  if (supplement && !v.lost.pulse) return;
  if (pact && (f.chill || f.root || f.array || f.free)) return;
  if (pact && !v.duel)
    p.frame.story +=
      " 他换了左手握剑。叶照压低声音。“下回开阵还早。你若能寻来寒髓或参根，他这右手兴许还有救。”";
  for (const snow of [true, false]) {
    const sword = p.main === "blade" && !f.chill;
    const vial =
      p.main === "spring" &&
      !f.keptRoot &&
      !(f.root && p.q.won.includes("salamander"));
    if (supplement && !(snow ? sword : vial)) continue;
    const item = snow ? "寒髓" : "参根";
    const id = snow ? "seekShard" : "seekRoot";
    fight(
      id,
      snow ? "探雪岭背阴坡，取寒髓" : "探药谷支脉，护参根",
      (snow ? "过霜角鹿" : "退玄鳞螈") +
        " · 三月 · " +
        (pact
          ? "可替贺崇续脉，留取玉简"
          : snow && sword
            ? "寒髓合二阶剑，换攻破招"
            : !snow && vial
              ? "参根合二阶瓶，转守护脉"
              : "胜后凭" + item + "导脉"),
      snow ? "snow" : "estate",
      (win, left) => {
        if (win) {
          p.won(snow ? "deer" : "salamander");
          if (snow) f.chill = true;
          else f.root = true;
        }
        go(
          v.scene,
          (win
            ? snow
              ? "鹿蹄踏破薄冰，你挑出一片寒髓。"
              : "玄鳞螈钻入地底，你用湿苔裹住参根。"
            : (left ? "你循旧迹退出。" : "守兽封住了去路。") +
              item +
              "未取，可再探。") +
            (pact
              ? "回到照玄阵外，贺崇还在以左手试剑。"
              : "你沿山路回到静室。"),
        );
      },
      "",
      undefined,
      3,
    );
  }
}
