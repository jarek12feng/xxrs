import { createApp, h, shallowRef } from "vue";
import Panel from "../src/conclave/ConclavePanel.vue";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { conclaveCalendar } from "../src/conclave/calendar";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const key = "conclave-tournament-isolated-v63";
const stored = localStorage.getItem(key);
let s = migrateSave(
  stored
    ? JSON.parse(stored)
    : await fetch(
        "/docs/lizhao-continuation-20261113/normal-save-month2921.json",
      ).then((r) => r.json()),
);
let serial = s.seen.length;
function command(intent: Intent) {
  const n = dispatch(s, {
    ...intent,
    id: `tournament-preview-${s.month}-${++serial}`,
  });
  if (n === s || !validState(n))
    throw Error("Preview command rejected: " + JSON.stringify(intent));
  s = n;
}
if (!stored) {
  // A copy of the normal month-2921 save; all further preparation uses real commands.
  const open = conclaveCalendar(s).next!.openAt;
  for (let guard = 0; s.month < open && guard < 50; guard++)
    command({
      type: "advance",
      activity: "work",
      months: Math.min(12, open - s.month),
    });
  for (let guard = 0; s.herbs < 24 && guard < 20; guard++)
    command({ type: "supplies" });
  command({ type: "conclave", action: { kind: "visit" } });
  command({ type: "conclave", action: { kind: "training", style: "ward" } });
}
const game = shallowRef(s);
localStorage.setItem(key, JSON.stringify(s));
createApp({
  render: () =>
    h(Panel, {
      game: game.value,
      busy: false,
      entryObject: "arena",
      onAct: (intent: Intent) => {
        command(intent);
        localStorage.setItem(key, JSON.stringify(s));
        game.value = s;
      },
    }),
}).mount("#app");
