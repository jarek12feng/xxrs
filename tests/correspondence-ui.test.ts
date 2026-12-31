// @vitest-environment happy-dom
import { withoutChronicle } from './legacy-world';
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import {
journeyCheckpoint,
journeyPlayer,
} from "../tools/foundation-journey-checkpoint";
import CorrespondencePanel from "../src/correspondence/CorrespondencePanel.vue";
import { actionReceipt } from "../src/action-feedback";
import { companionNews } from "./realm-fixtures";
it("长信箱可在列表上方翻页，翻页不读信", async () => {
  const game = companionNews();
  for (let i = 0; i < 6; i++) game.correspondence.letters.push({
    id: "letter-" + i, kind: "news", sender: "苏婉宁", title: "山中近况 · " + i,
    body: "山中又下了一场雪。", received: game.month - i, read: false, followed: false,
    response: "none", reliability: "personal", destination: "relationship", expires: null,
  });
  const actions: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp(CorrespondencePanel, { game, busy: false, onAct: (i: Intent) => actions.push(i) });
  app.mount(host);
  try {
    const first = host.querySelector(".mail-card")?.textContent;
    expect(host.querySelectorAll(".mail-card")).toHaveLength(4);
    expect(host.querySelector(".mail-list")?.firstElementChild?.classList.contains("mail-pages")).toBe(true);
    host.querySelector<HTMLButtonElement>(".mail-pages button:last-child")!.click();
    await nextTick();
    expect(host.querySelector(".mail-card")?.textContent).not.toBe(first);
    host.querySelector<HTMLButtonElement>(".mail-pages button:first-child")!.click();
    await nextTick();
    expect(host.querySelector(".mail-card")?.textContent).toBe(first);
    expect(actions.some(i => i.type === "correspondence" && i.action.kind === "read")).toBe(false);
  } finally { app.unmount(); }
});
it("展开、回信、关注、筛选、导航与读档均经真实命令", async () => {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  const state = shallowRef(withoutChronicle(p.state)),
    host = document.createElement("div");
  let serial = 0,
    destination = "";
  const app = createApp({
    render: () =>
      h(CorrespondencePanel, {
        game: state.value,
        busy: false,
        onNavigate: (v: string) => {
          destination = v;
        },
        onAct: (i: Intent) => {
          const before = state.value;
          state.value = dispatch(before, { ...i, id: `mail-ui-${++serial}` });
          expect(validState(state.value)).toBe(true);
          expect(actionReceipt(before, state.value, i)).toBeNull();
        },
      }),
  });
  app.mount(host);
  async function click(text: string) {
    const b = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes(text),
    )!;
    expect(b, text).toBeTruthy();
    expect(b.disabled, text).toBe(false);
    b.click();
    await nextTick();
  }
  try {
    expect(host.textContent).toContain("1 封未读");
    expect(host.querySelector('.mail-highlights')?.textContent).toContain('照玄');
    expect(host.querySelector(".mail-card .mail-read-badge")?.textContent).toBe(
      "未读 1",
    );
    const highlighted = host.querySelector<HTMLButtonElement>('.mail-highlights button')!;
    highlighted.click();
    await nextTick();
    expect(host.querySelector('.mail-highlights')).toBeNull();
    expect(host.querySelector(".mail-card .mail-read-badge")?.textContent).toBe(
      "已读",
    );
    host.querySelector("select")!.value = "read";
    host.querySelector("select")!.dispatchEvent(new Event("change"));
    await nextTick();
    expect(host.querySelectorAll(".mail-card")).toHaveLength(1);
    host.querySelector("select")!.value = "unread";
    host.querySelector("select")!.dispatchEvent(new Event("change"));
    await nextTick();
    expect(host.querySelectorAll(".mail-card")).toHaveLength(0);
    host.querySelector("select")!.value = "all";
    host.querySelector("select")!.dispatchEvent(new Event("change"));
    await nextTick();
    expect(host.textContent).toContain("0 封未读");
    expect(state.value.secretPact.stage).toBe("none");
    await click("暂且谢绝");
    expect(state.value.secretPact.stage).toBe("declined");
    await click("愿意同行");
    expect(state.value.secretPact.stage).toBe("promised");
    expect(host.querySelectorAll(".mail-card")).toHaveLength(1);
    expect(host.querySelectorAll(".mail-thread button")).toHaveLength(2);
    expect(
      state.value.correspondence.letters.find((l) => l.id === "pact:accepted")
        ?.read,
    ).toBe(false);
    expect(host.textContent).toContain("我的约定与关注会期");
    await click("记下此事");
    const select = host.querySelector("select")!;
    select.value = "followed";
    select.dispatchEvent(new Event("change"));
    await nextTick();
    expect(host.querySelectorAll(".mail-card")).toHaveLength(1);
    await click("查看地图与去路");
    expect(destination).toBe("world");
    const location = state.value.foundationJourney.location;
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    await nextTick();
    expect(host.textContent).toContain("已关注");
    expect(host.querySelector(".mail-card .mail-read-badge")?.textContent).toBe(
      "未读 1",
    );
    expect(host.textContent).toContain("已约同行");
    expect(state.value.foundationJourney.location).toBe(location);
  } finally {
    app.unmount();
  }
});

it("主动写信保留已读发件，等待回音时禁用重复联络", async () => {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  const state = shallowRef(withoutChronicle(p.state)),
    host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(CorrespondencePanel, {
        game: state.value,
        busy: false,
        onAct: (i: Intent) => {
          state.value = dispatch(state.value, {
            ...i,
            id: `personal-ui-${state.value.seen.length}`,
          });
        },
      }),
  });
  app.mount(host);
  try {
    const send = [...host.querySelectorAll("button")].find(
      (b) => b.textContent?.trim() === "捎信报平安",
    )!;
    expect(send.disabled).toBe(false);
    send.click();
    await nextTick();
    expect(send.disabled).toBe(true);
    expect(host.textContent).toContain("信已寄出，尚在候回音");
    expect(host.textContent).toContain("1 封未读 · 2 封留存");
    expect(host.textContent).toContain("已寄出，候回音");
    expect(validState(state.value)).toBe(true);
    expect(migrateSave(JSON.parse(JSON.stringify(state.value)))).toEqual(
      state.value,
    );
  } finally {
    app.unmount();
    host.remove();
  }
});
