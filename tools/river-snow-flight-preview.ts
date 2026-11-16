import { createApp, h, shallowRef } from "vue";
import RiverSnowFlight from "../src/wayfaring/RiverSnowFlight.vue";
import TravelMap from "../src/wayfaring/TravelMap.vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import {
  journeyCheckpoint,
  journeyPlayer,
} from "./foundation-journey-checkpoint";
import { dispatch, validState, type Intent } from "../src/core";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const p = journeyPlayer(journeyCheckpoint());
p.send({ type: "wayfaring", action: { kind: "study" } });
p.act({ kind: "travel", destination: "ferry" });
p.fight("well");
p.act({ kind: "inherit", technique: "spring" });
p.fight("exit");
p.act({ kind: "ferryOutcome", outcome: "escort" });
p.act({ kind: "travel", destination: "estate", mode: "flight" });
if (p.state.foundationJourney.location !== "estate")
  throw new Error("Preview did not reach estate");
const game = shallowRef(p.state),
  map = shallowRef(true);
const appearance = shallowRef<number | null>(null);
let serial = 0;
createApp({
  setup: () => () =>
    h("main", [
      h(
        "p",
        {
          "data-audit": "",
          style:
            "position:fixed;top:0;left:0;z-index:50;background:#142b2f;color:white;font:12px monospace;margin:0;padding:3px",
        },
        `隔离命令检查点 · 不读写玩家存档 · 月 ${game.value.month} · ${game.value.foundationJourney.location} · RNG ${game.value.seed}`,
      ),
      h(
        "nav",
        {
          style:
            "position:fixed;top:0;right:0;z-index:51;display:flex;gap:4px;font-size:12px",
        },
        [
          ...([1, 2, 3] as const).map((realm, index) =>
            h(
              "button",
              { onClick: () => (appearance.value = realm) },
              ["筑基姿态预览", "金丹姿态预览", "元婴姿态预览"][index],
            ),
          ),
        ],
      ),
      appearance.value !== null
        ? h(RiverSnowFlight, {
            key: appearance.value,
            game: { ...game.value, realm: appearance.value },
            to: "snow",
            fromName: "晴川药庄",
            toName: "雪线旧门",
            onClose: () => (appearance.value = null),
          })
        : null,
      h("button", { onClick: () => (map.value = true) }, "展开御剑路图"),
      appearance.value === null
        ? h(map.value ? TravelMap : FoundationPanel, {
            game: game.value,
            busy: false,
            destination:
              game.value.foundationJourney.location === "estate"
                ? "snow"
                : "estate",
            onClose: () => (map.value = false),
            onAct: (intent: Intent) => {
              const next = dispatch(game.value, {
                ...intent,
                id: `flight-play-${++serial}`,
              });
              if (!validState(next)) throw new Error("Invalid flight result");
              game.value = next;
            },
          })
        : null,
    ]),
}).mount("#app");
