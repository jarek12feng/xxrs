import { createApp, h, ref, shallowRef } from "vue";
import { createCultivator } from "./cultivator-fixture";
import { dispatch, type Intent } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import FirstPractice from "../src/scene2d/FirstPractice.vue";
import OpeningScene from "../src/scene2d/OpeningScene.vue";
import RoadPanel from "../src/RoadPanel.vue";
import ActionFeedback from "../src/ActionFeedback.vue";
import CultivationOutlook from "../src/CultivationOutlook.vue";
import ShortLoopBoard from "../src/short-loop/ShortLoopBoard.vue";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const game = shallowRef(createCultivator("隔离复验", "wood", 42));
const mode = ref("开场对白");
const receipt = shallowRef<ReturnType<typeof actionReceipt>>(null);
let serial = 0;
function act(intent: Intent) {
  const before = game.value;
  game.value = dispatch(before, {
    ...intent,
    id: `feedback-preview-${++serial}`,
  });
  receipt.value = actionReceipt(before, game.value, intent);
}
function select(value: string) {
  mode.value = value;
  game.value = createCultivator("隔离复验", "wood", 42);
  receipt.value = null;
  if (value === "开场对白") return;
  if (value === "准备失效") {
    for (const action of [
      "inspect",
      "depart",
      "medicine",
      "prepare",
      "depart",
      "shortcut",
    ] as const)
      act({ type: "adventure", action });
    return;
  }
  if (value === "试招缺草" || value === "首功法回执") {
    for (const action of [
      "inspect",
      "depart",
      "medicine",
      "prepare",
      "depart",
      "trail",
      "challenge",
      "return",
    ] as const)
      act({ type: "adventure", action });
    act({ type: "learning", choice: "spring", equip: true });
    return;
  }
  game.value.adventure.step = "done";
  if (value === "坊市对白" || value === "短差") {
    game.value.adventure.road.stage = "market";
    game.value.adventure.road.commission = true;
    game.value.stones = 12;
  }
  if (value === "战败回执") {
    const before = structuredClone(game.value);
    before.qiJourney.duel = { hp: 1, enemy: 100, turn: 0, effect: "" };
    const after = structuredClone(before);
    after.qiJourney.duel = null;
    after.injury = 1;
    after.qiJourney.last = "气势耗尽，退回山口。";
    after.log.unshift({
      month: after.month,
      text: after.qiJourney.last,
      kind: "story",
    });
    game.value = after;
    receipt.value = actionReceipt(before, after, {
      type: "qiJourney",
      action: "guard",
    });
  }
}
createApp({
  render: () =>
    h("main", { style: { padding: "12px", maxWidth: "none" } }, [
      h(
        "p",
        "隔离检查：不读写玩家存档。场景由测试角色/公共命令构造，战败回执使用明确的结算样本。",
      ),
      h(
        "nav",
        { style: { display: "flex", gap: "8px", marginBottom: "12px" } },
        [
          "开场对白",
          "准备失效",
          "试招缺草",
          "首功法回执",
          "坊市对白",
          "短差",
          "闭关预估",
          "战败回执",
        ].map((name) => h("button", { onClick: () => select(name) }, name)),
      ),
      mode.value === "开场对白" || mode.value === "准备失效"
        ? h(OpeningScene, { game: game.value, busy: false, onAct: act })
        : mode.value === "试招缺草"
          ? h(FirstPractice, {
              game: game.value,
              busy: false,
              standalone: true,
            })
          : mode.value === "坊市对白"
            ? h(RoadPanel, { game: game.value, busy: false, onAct: act })
            : mode.value === "短差"
              ? h(ShortLoopBoard, { game: game.value, busy: false, onAct: act })
              : mode.value === "闭关预估"
                ? h(CultivationOutlook, {
                    game: game.value,
                    busy: false,
                    automatic: true,
                    onAct: act,
                  })
                : receipt.value
                  ? h(ActionFeedback, {
                      key: mode.value,
                      receipt: receipt.value,
                      expanded: true,
                    })
                  : null,
    ]),
}).mount("#app");
