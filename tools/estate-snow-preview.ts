import { createApp, h, shallowRef } from "vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { estateSnowCheckpoint } from "./estate-snow-checkpoint";
import { dispatch, validState, type Intent } from "../src/core";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const game = shallowRef(estateSnowCheckpoint());
let serial = 0;
createApp({
  render: () =>
    h("main", { style: { padding: "12px", maxWidth: "none" } }, [
      h(
        "p",
        "隔离检查点：已通过公共命令护运、求教、赴雪线并取晶；不读写玩家存档。",
      ),
      h(FoundationPanel, {
        game: game.value,
        busy: false,
        onAct: (intent: Intent) => {
          const next = dispatch(game.value, {
            ...intent,
            id: `snow-preview-${++serial}`,
          });
          if (!validState(next)) throw Error("Invalid snow payoff state");
          game.value = next;
        },
      }),
    ]),
}).mount("#app");
