import { createApp, h, shallowRef } from "vue";
import ArtifactScene from "../src/artifact-growth/ArtifactScene.vue";
import { artifactPayoffCheckpoint } from "./artifact-payoff-checkpoint";
import { dispatch, validState, type Intent } from "../src/core";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const game = shallowRef(artifactPayoffCheckpoint());
let serial = 0;
createApp({
  render: () =>
    h("main", { style: { padding: "12px", maxWidth: "none" } }, [
      h("p", "隔离检查点：公共命令取得并温养潮纹剑；不读写正常玩家存档。"),
      h(ArtifactScene, {
        game: game.value,
        busy: false,
        onAct: (intent: Intent) => {
          const next = dispatch(game.value, {
            ...intent,
            id: `artifact-payoff-${++serial}`,
          });
          if (!validState(next)) throw Error("Invalid artifact payoff state");
          game.value = next;
        },
      }),
    ]),
}).mount("#app");
