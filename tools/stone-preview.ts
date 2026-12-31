import { createApp, h, shallowRef } from "vue";
import { dispatch, validState, type Intent } from "../src/core";
import { createCultivator } from "./cultivator-fixture";
import InventoryPanel from "../src/InventoryPanel.vue";
import "../src/style.css";
import "../src/readability.css";
// Artificial amount boundary fixture. No IndexedDB/localStorage access or normal-save mutation.
const initial = createCultivator("行囊验收", "wood", 823);
initial.stones = 1_012_345;
const game = shallowRef(initial);
let serial = 0;
function act(intent: Intent) {
  const next = dispatch(game.value, {
    ...intent,
    id: `stone-preview-${++serial}`,
  });
  if (!validState(next)) throw Error("Invalid preview state");
  game.value = next;
}
createApp({
  setup: () => () =>
    h("main", { style: "padding:12px" }, [
      h(
        "p",
        "隔离金额边界验收：人工大额钱包，不读写正常存档，不代表收入已调整。",
      ),
      h(InventoryPanel, {
        game: game.value,
        busy: false,
        onAct: act,
      }),
    ]),
}).mount("#app");
