import { createApp, h, shallowRef, ref } from "vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { estateSnowDepartureCheckpoint } from "./estate-snow-checkpoint";
import { foundationMapCheckpoint } from "./foundation-sites-checkpoint";
import { journeyPlayer } from "./foundation-journey-checkpoint";
import { dispatch, validState, type Intent } from "../src/core";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const game = shallowRef(estateSnowDepartureCheckpoint()),
  revision = ref(0);
let serial = 0;
createApp({
  render: () =>
    h("main", { style: { margin: 0, padding: "12px", maxWidth: "none" } }, [
      h("nav", { "aria-label": "开发检查点" }, [
        h(
          "button",
          {
            onClick: () => {
              game.value = estateSnowDepartureCheckpoint();
              revision.value++;
            },
          },
          "药庄出发前",
        ),
        h(
          "button",
          {
            onClick: () => {
              const p = journeyPlayer(estateSnowDepartureCheckpoint());
              p.act({ kind: "travel", destination: "snow" });
              game.value = p.state;
              revision.value++;
            },
          },
          "雪线抵达",
        ),
        h(
          "button",
          {
            onClick: () => {
              const p = journeyPlayer(foundationMapCheckpoint());
              p.act({ kind: "mapPlan", plan: "public" });
              game.value = p.state;
              revision.value++;
            },
          },
          "交图后歇脚",
        ),
      ]),
      h(
        "p",
        `隔离检查 · 公开命令生成，不读写玩家存档 · 第${game.value.month}月 · 灵石${game.value.stones} · 灵草${game.value.herbs} · 护脉丹${game.value.workshop.ward}`,
      ),
      h(FoundationPanel, {
        key: revision.value,
        game: game.value,
        busy: false,
        onAct: (intent: Intent) => {
          const n = dispatch(game.value, {
            ...intent,
            id: `route-preview-${++serial}`,
          });
          if (!validState(n)) throw Error("Invalid checkpoint");
          game.value = n;
        },
      }),
    ]),
}).mount("#app");
