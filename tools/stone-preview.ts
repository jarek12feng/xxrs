import { createApp, h, ref, shallowRef } from "vue";
import { dispatch, validState, type Intent } from "../src/core";
import { auctionFixture } from "./auction-checkpoint";
import AuctionScene from "../src/auction/AuctionScene.vue";
import InventoryPanel from "../src/InventoryPanel.vue";
import WorkshopPanel from "../src/workshop/WorkshopPanel.vue";
import "../src/style.css";
import "../src/readability.css";
// Artificial amount boundary fixture. No IndexedDB/localStorage access or normal-save mutation.
const initial = auctionFixture();
initial.stones = 1_012_345;
const game = shallowRef(initial),
  view = ref("auction");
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
      h("nav", { style: "display:flex;gap:12px;margin-bottom:8px" }, [
        ...[
          ["auction", "拍卖"],
          ["inventory", "行囊"],
          ["workshop", "炉房"],
        ].map(([id, name]) =>
          h(
            "button",
            {
              onClick: () => {
                view.value = id!;
              },
            },
            name,
          ),
        ),
      ]),
      view.value === "auction"
        ? h(AuctionScene, {
            game: game.value,
            busy: false,
            venue: "market",
            onAct: act,
          })
        : h(view.value === "inventory" ? InventoryPanel : WorkshopPanel, {
            game: game.value,
            busy: false,
            onAct: act,
          }),
    ]),
}).mount("#app");
