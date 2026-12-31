import { createApp, h, shallowRef } from "vue";
import ArtifactCast from "../src/scene2d/combat/ArtifactCast.vue";
import { artifactEffects } from "../src/scene2d/combat/artifact-effects";
import type { CombatPhase } from "../src/scene2d/combat/sequence";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const effectPhase = shallowRef<CombatPhase>("impact");
createApp({
  render: () =>
    h("main", { style: { margin: 0, padding: "6px", maxWidth: "none" } }, [
      h("h1", "法宝演出分阶段检查"),
      h("section", { "aria-label": "法宝演出复用检查" }, [
        ...(["approach", "strike", "impact", "return"] as const).map(
          (phase, index) =>
            h(
              "button",
              { onClick: () => (effectPhase.value = phase) },
              ["离手", "施放", "命中", "收势"][index],
            ),
        ),
        h(
          "div",
          {
            style: {
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: "12px",
            },
          },
          Object.entries(artifactEffects).map(([id, effect]) =>
            h(
              "div",
              {
                style: {
                  position: "relative",
                  height: "260px",
                  background: "#19372f",
                  overflow: "hidden",
                },
              },
              [
                h(
                  "p",
                  { style: { color: "#eee", padding: "12px" } },
                  id === "sealAnchor"
                    ? "镇潮印 · 升空放大镇压"
                    : id === "tideCut"
                      ? "潮纹剑 · 离手回潮"
                      : "定神珠 · 悬浮反照",
                ),
                h(ArtifactCast, {
                  effect: effect!,
                  phase: effectPhase.value,
                  reflected: true,
                  style: {
                    left: "16%",
                    right: "20%",
                    top: "28%",
                    bottom: "12%",
                  },
                }),
              ],
            ),
          ),
        ),
      ]),
    ]),
}).mount("#app");
