import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { rescueCheckpoint } from "../tools/early-combat-checkpoint";
// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import {
  dispatch,
  migrateSave,
  validState,
  type AdventureAction,
  type State,
} from "../src/core";
import { DamagedAutosave, load, save } from "../src/save";
const audio = vi.hoisted(() => ({
  cue: vi.fn(), stopCue: vi.fn(),
  settings: vi.fn(),
  scene: vi.fn(),
  hidden: vi.fn(),
    duck: vi.fn(),
    stopChannel: vi.fn(),
    primeCinema: vi.fn(),
  dispose: vi.fn(),
  unlock: vi.fn(async () => true),
}));
vi.mock("../src/audio", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/audio")>()),
  createSoundscape: () => audio,
}));
vi.mock("../src/save", async (original) => ({
  ...(await original<typeof import("../src/save")>()), load: vi.fn(), save: vi.fn(),
}));
// Hold the request open so the timeout case cannot race a headless canvas
// rejection. Successful decoding and playback use grand-cinema-ui.test.ts.
vi.mock("../src/presentation/prepare-film", () => ({ prepareFilm: () => new Promise(() => {}) }));
let app: VueApp;
const flush = async () => {
  for (let i = 0; i < 8; i++) await nextTick();
};
function button(label: string) {
  const b = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes(label),
  );
  if (!b) throw new Error(`Missing ${label}`);
  return b;
}
function home() {
  let s = createGame("回家", "wood", 42);
  for (const [i, action] of (
    [
      "inspect",
      "depart",
      "medicine",
      "prepare",
      "depart",
      "trail",
      "challenge",
    ] as AdventureAction[]
  ).entries())
    s = dispatch(s, { id: `home-${i}`, type: "adventure", action });
  return s;
}
async function mountTitle(s: State | null) {
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
}
async function mount(s: State) {
  await mountTitle(s);
  button("继续游戏").click();
  await flush();
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  localStorage.clear();
  vi.mocked(save).mockResolvedValue();
});
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});

it.each(["new", "male", "female"] as const)("keeps the title illustration separate from the %s journey", async mode => {
  const s = mode === "new" ? null : home();
  if (s) s.social.gender = mode === "female" ? "female" : "male";
  await mountTitle(s);
  expect(!!document.querySelector(".moon-gate-title")).toBe(mode !== "female");
  expect(document.querySelectorAll(".title-figures img")).toHaveLength(mode === "female" ? 1 : 0);
  button(s ? "继续游戏" : "新的旅程").click();
  await flush();
  expect(document.querySelector(".moon-gate-title, .title-figures")).toBeNull();
  expect(save).not.toHaveBeenCalled();
});

it.each(["win", "loss"] as const)("keeps the last saved shrine rescue strike before the %s result", async outcome => {
  const checkpoint = rescueCheckpoint();
  const battle = checkpoint.adventure.rescue!;
  expect(battle.turn).toBe(0);
  if (outcome === "win") battle.enemy = 1;
  else battle.hp = 1;
  expect(validState(checkpoint)).toBe(true);
  await mount(migrateSave(JSON.parse(JSON.stringify(checkpoint))));
  expect(vi.mocked(save)).not.toHaveBeenCalled();
  expect(document.querySelector(".combat-tell")?.textContent).toContain("第 1 合");
  button("截断残纹").click();
  await flush();

  expect(save).toHaveBeenCalledTimes(1);
  const saved = vi.mocked(save).mock.lastCall![0];
  expect(saved.adventure.rescue).toBeNull();
  expect(saved.adventure.step).toBe(outcome === "win" ? "home" : "shrine");
  expect(document.querySelector(".rescue-combat .combat-field")?.getAttribute("data-phase")).toBe("approach");
  expect(document.querySelector(".opening-stage .stage-world")?.getAttribute("style")).toContain("shrine");
  expect(document.querySelector(".battle-settlement, .opening-receipt, .receipt-dock, .feedback-layer")).toBeNull();
  expect(document.querySelector(".rescue-combat .combat-commands")).toBeNull();
  if (outcome === "win") button("跳过招式演出").click();
  else {
    await vi.advanceTimersByTimeAsync(180);
    expect(document.querySelector(".rescue-combat .combat-field")?.getAttribute("data-phase")).toBe("strike");
    await vi.advanceTimersByTimeAsync(240);
    expect(document.querySelector(".rescue-combat .combat-field")?.getAttribute("data-phase")).toBe("impact");
    expect(document.querySelector(".battle-settlement, .opening-receipt, .receipt-dock, .feedback-layer")).toBeNull();
    await vi.advanceTimersByTimeAsync(520);
  }
  await flush();

  const result = document.querySelector('.rescue-combat .battle-settlement');
  expect(result?.textContent).toContain(outcome === 'win' ? '药工脱险' : '营救受阻');
  expect(result?.textContent).toContain(outcome === 'win' ? '护着药工退到祠外' : '这次未救出药工');
  expect(document.querySelector('.receipt-dock, .feedback-layer')).toBeNull();
  button(outcome === 'win' ? '照看药工' : '回到祠门').click();
  await flush();
  expect(document.querySelector(".rescue-combat")).toBeNull();
  button("刚才发生的事").click();
  await flush();
  expect(document.querySelector(".opening-receipt .settled-response")?.textContent)
    .toContain(outcome === "win" ? "护着药工退到祠外" : "这次未救出药工");
  if (outcome === "win") expect(button("留下成株").disabled).toBe(false);
  expect(save).toHaveBeenCalledTimes(1);
  app.unmount();
  document.body.innerHTML = "";
  await mount(migrateSave(JSON.parse(JSON.stringify(saved))));
  expect(document.querySelector(".rescue-combat")).toBeNull();
  expect(save).toHaveBeenCalledTimes(1);
});

it("keeps Lu's single reply together with his words in the conversation dock", async () => {
  await mount(createGame("陆迟问路", "wood", 42));
  document.querySelector<HTMLButtonElement>('[data-object="luchi"]')!.click();
  await flush();
  const panel = document.querySelector(".stage-interaction.conversation-dock")!;
  expect(panel.querySelectorAll(".conversation-actions button")).toHaveLength(1);
  expect(panel.querySelector(".conversation-name")?.textContent).toBe("陆迟");
  expect(panel.querySelector(".spoken-dark")).toBeTruthy();
  expect(document.querySelector(".speech-bubble")).toBeNull();
  expect(button("问起铃声")).toBeTruthy();
});

it("keeps the selected destination and its action next to the early world map", async () => {
  let game = dispatch(home(), { id: "map-return", type: "adventure", action: "return" });
  game = dispatch(game, { id: "map-book", type: "learning", choice: "blade", equip: true });
  await mount(game);
  button("地图").click();
  await flush();
  const layout = document.querySelector(".story-atlas-layout");
  const map = document.querySelector(".world-atlas");
  const selection = document.querySelector('[aria-label="主线地标详情"]');
  expect(layout?.contains(map)).toBe(true);
  expect(layout?.contains(selection)).toBe(true);
  expect(selection?.querySelector("button")?.textContent).toContain("收起地图");
  expect(map?.querySelector<HTMLDetailsElement>(".atlas-regions")?.open).toBe(false);
});

it("shows both irreversible consequences before committing, and waits for persistence before sound and response", async () => {
  let finish!: () => void;
  vi.mocked(save).mockImplementation(
    () =>
      new Promise<void>((r) => {
        finish = r;
      }),
  );
  await mount(home());
  expect(document.querySelector(".stage-interaction.has-target")?.classList.contains("compact-target")).toBe(false);
  expect(button("留下成株").textContent).toContain("山下伤者需等下一队送药");
  expect(button("带回成株").textContent).toContain("灵草 4");
  expect(button("留下成株").textContent).toContain("下山");
  expect(button("带回成株").textContent).toContain("下山");
  button("再看看四周").click();
  await flush();
  expect(document.querySelector(".stage-interaction.has-target")).toBeNull();
  expect(save).not.toHaveBeenCalled();
  document.querySelector<HTMLButtonElement>('[data-object="herbs"]')!.click();
  await flush();
  button("带回成株").click();
  await flush();
  expect(audio.cue).not.toHaveBeenCalled();
  expect(vi.mocked(save).mock.calls[0]![0].adventure.rescueChoice).toBe(
    "supplies",
  );
  finish();
  await flush();
  expect(audio.cue).toHaveBeenCalledWith("choice");
  expect(document.querySelector(".feedback-layer")).toBeNull();
  expect(document.querySelector('[data-object="herbs"]')).toBeNull();
});
it("keeps the decision available with no success audio when saving fails", async () => {
  vi.mocked(save).mockRejectedValue(new Error("磁盘不可写"));
  await mount(home());
  button("留下成株").click();
  await flush();
  expect(document.body.textContent).toContain("磁盘不可写");
  expect(button("留下成株").disabled).toBe(false);
  expect(audio.cue).not.toHaveBeenCalled();
  expect(document.querySelector(".action-feedback")).toBeNull();
});
it("restores a completed choice without replaying rewards or audio", async () => {
  const s = dispatch(home(), {
    id: "chosen",
    type: "adventure",
    action: "return",
  });
  await mount(s);
  expect(document.querySelector('[data-object="herbs"]')).toBeNull();
  expect(save).not.toHaveBeenCalled();
  expect(audio.cue).not.toHaveBeenCalled();
});

it("exposes independent sound controls without touching game saves", async () => {
  await mount(home());
  button("菜单").click();
  await flush();
  button("画面与声音").click();
  await flush();
  const dialogueSpeed = document.querySelector<HTMLSelectElement>('[aria-label="对白文字速度"]');
  expect(dialogueSpeed).not.toBeNull();
  dialogueSpeed!.value = 'fast';
  dialogueSpeed!.dispatchEvent(new Event('change', { bubbles: true }));
  await flush();
  expect(localStorage.getItem('xxrs-dialogue-speed-v1')).toBe('fast');
  const sliders = document.querySelectorAll<HTMLInputElement>(
    'input[type="range"]',
  );
  expect(sliders).toHaveLength(3);
  sliders[0]!.value = "0.2";
  sliders[0]!.dispatchEvent(new Event("input", { bubbles: true }));
  await flush();
  expect(localStorage.getItem("xxrs-local-music-volume")).toBe("0.2");
  sliders[1]!.value = "0";
  sliders[1]!.dispatchEvent(new Event("input", { bubbles: true }));
  await flush();
  expect(audio.settings).toHaveBeenLastCalledWith(
    expect.objectContaining({ ambience: 0 }),
  );
  expect(save).not.toHaveBeenCalled();
});
it("restores the selected reading size when the game is reopened", async () => {
  await mountTitle(null);
  button("案头诸事").click();
  await flush();
  button("画面与声音").click();
  await flush();
  button("大字").click();
  await flush();
  expect(document.documentElement.classList.contains("large-reading")).toBe(true);
  app.unmount();
  document.documentElement.classList.remove("large-reading");
  await mountTitle(null);
  expect(document.documentElement.classList.contains("large-reading")).toBe(true);
  button("案头诸事").click();
  await flush();
  button("画面与声音").click();
  await flush();
  expect(button("大字").getAttribute("aria-pressed")).toBe("true");
  button("标准").click();
  await flush();
  expect(document.documentElement.classList.contains("large-reading")).toBe(false);
  expect(save).not.toHaveBeenCalled();
});

it("updates music from another window and leaves that volume intact when adjusting ambience", async () => {
  await mountTitle(null);
  button("案头诸事").click();
  await flush();
  button("画面与声音").click();
  await flush();
  const [music, ambience] = document.querySelectorAll<HTMLInputElement>('input[type="range"]');
  localStorage.setItem("xxrs-local-music-volume", "0.2");
  window.dispatchEvent(new StorageEvent("storage", { key: "xxrs-local-music-volume", newValue: "0.2" }));
  await flush();
  expect(music!.value).toBe("0.2");
  ambience!.value = "0.65";
  ambience!.dispatchEvent(new Event("input", { bubbles: true }));
  expect(localStorage.getItem("xxrs-local-music-volume")).toBe("0.2");
  expect(audio.settings).toHaveBeenLastCalledWith(expect.objectContaining({ ambience: 0.65 }));
  expect(save).not.toHaveBeenCalled();
});

it("自动存档损坏时可开新旅程，返回标题不写盘，保存失败可重试", async () => {
  vi.mocked(load).mockRejectedValueOnce(new DamagedAutosave(0));
  await mountTitle(null);
  expect(button("新的旅程").disabled).toBe(false);
  expect(document.body.textContent).not.toContain("Error:");
  button("新的旅程").click();
  await flush();
  expect(document.body.textContent).toContain("保留原档");
  button("返回标题").click();
  await flush();
  expect(save).not.toHaveBeenCalled();
  button("新的旅程").click();
  await flush();
  vi.mocked(save).mockRejectedValueOnce(new Error("无法写入"));
  button("踏入仙途").click();
  await flush();
  expect(document.body.textContent).toContain("无法写入");
  button("踏入仙途").click();
  await flush();
  expect(save).toHaveBeenCalledTimes(2);
  expect(save).toHaveBeenLastCalledWith(expect.anything(), undefined, 0);
  expect(document.querySelector(".creation")).toBeNull();
});
it.each(["较新版本", "数据库错误"])("%s依旧禁止开局", async message => {
  vi.mocked(load).mockRejectedValueOnce(new Error(message));
  await mountTitle(null);
  expect(button("新的旅程").disabled).toBe(true);
  expect(save).not.toHaveBeenCalled();
});
it("returns from the system menu without leaving character creation", async () => {
  await mountTitle(null);
  button("新的旅程").click();
  await flush();
  const field = document.querySelector<HTMLInputElement>(".name-input")!;
  field.value = "青山客";
  field.dispatchEvent(new Event("input", { bubbles: true }));
  button("菜单").click();
  await flush();
  button("返回创建角色").click();
  await flush();
  expect(field.isConnected).toBe(true);
  expect(field.value).toBe("青山客");
  expect(save).not.toHaveBeenCalled();
});

it.each(["键盘", "按钮", "资源超时"])("云门一瞥只在建角落盘后播放，%s退出不重复结算", async method => {
  await mountTitle(null);
  button("新的旅程").click();
  await flush();
  expect(document.body.textContent).not.toContain("两道泥印");
  vi.mocked(save).mockRejectedValueOnce(new Error("无法写入"));
  button("踏入仙途").click();
  await flush();
  expect(document.querySelector(".cloud-prologue")).toBeNull();
  button("踏入仙途").click();
  await flush();
  const opening = document.querySelector('.cloud-prologue[aria-busy="true"]');
  expect(opening?.querySelector('[role="status"]')?.textContent).toContain("云门一瞥");
  expect(document.querySelector<HTMLElement>(".immersive-shell")?.inert).toBe(true);
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "c", bubbles: true }));
  expect(opening?.querySelector("button")).toBeNull();
  if (method !== "资源超时") document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  if (method === "资源超时") await vi.advanceTimersByTimeAsync(15500);
  await flush();
  expect(document.querySelector(".cloud-prologue, [role=dialog]")).toBeNull();
  expect(document.querySelector(".arrival-verse .place")?.textContent).toContain("少年初入仙门");
  expect(document.querySelector(".arrival-verse .lines")?.textContent).toContain("药乡");
  expect(document.querySelector<HTMLElement>(".immersive-shell")?.inert).toBe(true);
  if (method === "按钮") button("药乡").click();
  else if (method === "键盘") document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  else await vi.advanceTimersByTimeAsync(6600);
  await flush();
  expect(document.querySelector(".arrival-verse")).toBeNull();
  expect(save).toHaveBeenCalledTimes(2);
  for (const label of ["抓牢船舷", "抓住船工"]) {
    expect(document.querySelector('[data-cinema="stillRiver"]')).toBeNull();
    const deck = document.querySelector(".crossing .deck");
    expect(deck?.querySelector(".mooring")).toBeTruthy();
    expect(!!deck?.querySelector(".loose")).toBe(label === "抓住船工");
    expect(!!document.querySelector(".crossing .bank")).toBe(label === "抓住船工");
    button(label).click();
    await flush();
  }
  expect(document.querySelector('[data-cinema="stillRiver"] canvas')?.getAttribute("aria-label")).toContain("一拂袖");
  expect(document.querySelector('[data-cinema="stillRiver"] button')).toBeNull();
  expect(document.querySelector<HTMLElement>(".immersive-shell")?.inert).toBe(true);
  if (method === "资源超时") {
    await vi.advanceTimersByTimeAsync(15500);
    expect(document.querySelector(".river-verse")?.textContent).toContain("一拂袖");
    await vi.advanceTimersByTimeAsync(6600);
  }
  else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await flush();
  expect(document.querySelector('[data-cinema="stillRiver"]')).toBeNull();
  button("扶稳药包").click();
  await flush();
  expect(document.querySelector<HTMLElement>(".immersive-shell")?.inert).toBe(false);
  expect(document.querySelector('[data-object="origin"]')).toBeTruthy();
  expect(save).toHaveBeenCalledTimes(5);
  const fresh = vi.mocked(save).mock.lastCall![0];
  expect(fresh.month).toBe(0);
  app.unmount();
  await mount(fresh);
  expect(document.querySelector('[data-cinema="stillRiver"]')).toBeNull();
  expect(document.querySelector(".cloud-prologue")).toBeNull();
  expect(document.querySelector(".arrival-verse")).toBeNull();
});

it("减少动态效果时保留江上抉择，文字交代平江", async () => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  Object.defineProperty(media, "matches", { value: true });
  const original = window.matchMedia.bind(window);
  const stub = vi.spyOn(window, "matchMedia").mockImplementation(query =>
    query.includes("prefers-reduced-motion") ? media : original(query));
  try {
    await mountTitle(null);
    button("新的旅程").click();
    await flush();
    expect(document.body.textContent).toContain("两道泥印");
    button("踏入仙途").click();
    await flush();
    expect(document.querySelector(".cloud-prologue")).toBeNull();
    expect(document.querySelector(".volume-view")).toBeTruthy();
    expect(document.querySelector(".arrival-verse")?.textContent).toContain("十四岁");
    expect(document.querySelector(".arrival-verse")?.textContent).toContain("水上有人动剑");
    button("十四岁").click();
    await flush();
    button("抓牢船舷").click();
    await flush();
    button("扑过去").click();
    await flush();
    expect(document.body.textContent).toContain("一袖平江");
    await flush();
    expect(document.querySelector('[data-cinema="stillRiver"]')).toBeNull();
    expect(document.querySelector(".arrival-verse")).toBeNull();
  } finally { stub.mockRestore(); }
});

it("offers another name on every roll and keeps the creation portrait when entering the game", async () => {
  await mountTitle(null);
  button("新的旅程").click();
  await flush();
  const field = document.querySelector<HTMLInputElement>(".name-input")!;
  const portrait = document.querySelector(".creation-naming img")?.getAttribute("src");
  expect(portrait).toBe("/art/hero-life/youth-portrait.webp");
  const roll = button("随机道号");
  const initial = field.value;
  roll.click();
  await flush();
  const first = field.value;
  expect(first).not.toBe(initial);
  expect(first).toMatch(/^\p{Script=Han}{3}$/u);
  roll.click();
  await flush();
  expect(field.value).not.toBe(first);
  expect(save).not.toHaveBeenCalled();
  field.value = "青山客";
  field.dispatchEvent(new Event("input", { bubbles: true }));
  button("踏入仙途").click();
  await flush();
  expect(vi.mocked(save).mock.lastCall?.[0].name).toBe("青山客");
  expect(document.querySelector(".volume-view .child")?.getAttribute("src")).toContain("youth");
  expect(document.querySelector(".game-hud")).toBeNull();
  // The portrait belongs to the shore HUD. On the boat the player sees
  // the full figure, and no hidden copy of the legacy interface.
  for (const label of ["Esc", "跳过序幕", "抓牢船舷", "抓住船工", "Esc", "扶稳药包"]) {
    if (label === "Esc") document.dispatchEvent(new KeyboardEvent("keydown", { key:"Escape", bubbles:true }));
    else button(label).click();
    await flush();
  }
  expect(document.querySelector(".avatar-seal img")?.getAttribute("src")).toBe(portrait);
});
it("travels from the map only after a successful save and exposes local scenery", async () => {
  const state = dispatch(createGame("行者", "wood", 42), {
    id: "clue",
    type: "adventure",
    action: "inspect",
  });
  await mount(state);
  button("地图").click();
  await flush();
  const pin = document.querySelector<HTMLButtonElement>(
    '[aria-label="山门药庐，可前往"]',
  )!;
  expect(pin).not.toBeNull();
  pin.click();
  await flush();
  expect(save).not.toHaveBeenCalled();
  vi.mocked(save).mockRejectedValueOnce(new Error("磁盘不可写"));
  button("沿路前往").click();
  await flush();
  expect(document.querySelector('[aria-label="地区旅行地图"]')).not.toBeNull();
  expect(document.querySelector(".river-flight")).toBeNull();
  expect(document.querySelector(".story-travel")?.textContent).toContain("听松渡口");
  expect(document.querySelector(".tingsong-gate")).toBeNull();
  expect(audio.scene).not.toHaveBeenCalledWith(expect.anything(), "mountain-wind", "grand-mountains");
  expect(document.body.textContent).toContain("磁盘不可写");
  expect(button("动身前往").disabled).toBe(false);
  vi.mocked(save).mockResolvedValueOnce(undefined);
  button("动身前往").click();
  await flush();
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.step).toBe("apothecary");
  const gate = document.querySelector(".tingsong-gate")!;
  expect(gate.getAttribute("aria-label")).toBe("初见青岳宗");
  expect(gate.querySelector(".gate-front")?.getAttribute("src")).toContain("tingsong-ascent.webp");
  expect(gate.querySelector(".gate-peaks")?.getAttribute("src")).toContain("tingsong-peaks.webp");
  expect(document.querySelector(".story-travel .path-traveler")).toBeNull();
  expect(audio.scene).toHaveBeenLastCalledWith(expect.anything(), "mountain-wind", "grand-mountains");
  const audioCalls = audio.scene.mock.calls.length;
  const saved = vi.mocked(save).mock.calls.length;
  button("驻足看景").click();
  await flush();
  expect(gate.classList.contains("playing")).toBe(false);
  expect(gate.classList.contains("distant")).toBe(true);
  expect(gate.textContent).toContain("丹堂");
  expect(gate.textContent).toContain("剑院");
  button("回望山门").click();
  await flush();
  expect(gate.classList.contains("distant")).toBe(false);
  expect(gate.querySelector(".gate-front")?.getAttribute("style")).toBeNull();
  button("遥望诸峰").click();
  await flush();
  expect(audio.scene).toHaveBeenCalledTimes(audioCalls);
  expect(save).toHaveBeenCalledTimes(saved);
  button("继续赶路").click();
  await flush();
  expect(document.querySelector('[aria-label="地区旅行地图"]')).toBeNull();
  expect(document.querySelector(".opening-stage")?.textContent).toContain(
    "温蘅 · 药炉",
  );
  expect(audio.scene).toHaveBeenLastCalledWith("warm", "rain-shelter", "herb-lamplight");
});
it("keeps legacy exploration available from the new route atlas", async () => {
  await mount(home());
  button("地图").click();
  await flush();
  button("道友寻亲").click();
  await flush();
  for (const title of ["回春谷", "雾岭古道", "雾海孤灯"]) {
    const atlas = document.querySelector<HTMLDetailsElement>(".family-atlas")!;
    atlas.open = true;
    atlas.dispatchEvent(new Event("toggle"));
    await flush();
    atlas.querySelector<HTMLButtonElement>(`button[aria-label^="${title}，"]`)!.click();
    await flush();
    expect(
      document.querySelector(`[aria-label="${title}探索操作区"]`),
    ).not.toBeNull();
  }
});
it("applies a mute made in another same-origin game tab without writing a save", async () => {
  await mount(home());
  button("开启声音").click();
  await flush();
  window.dispatchEvent(
    new StorageEvent("storage", {
      key: "xxrs-sound-v1",
      newValue: JSON.stringify({
        enabled: false,
        ambience: 0.25,
        effects: 0.35,
      }),
    }),
  );
  await flush();
  expect(audio.settings).toHaveBeenLastCalledWith(
    expect.objectContaining({ enabled: false }),
  );
  expect(save).not.toHaveBeenCalled();
});
it("建角翻阅三册只作预览，资质独立，入山时没有自动学会或装配", async () => {
  await mountTitle(null);
  button("新的旅程").click();
  await flush();
  button("山岳之骨").click();
  await flush();
  expect(document.querySelector(".origin-skill")?.textContent).toContain("徒手扳开石缝取钥");
  button("明心善悟").click();
  await flush();
  expect(document.querySelector(".origin-skill")?.textContent).toContain("分流法");
  button("灵台清明").click();
  const preview = document.querySelector<HTMLDetailsElement>("details.path-preview")!;
  expect(preview.open).toBe(false);
  expect(document.querySelector(".creation-form")?.textContent).toContain("到听松药坪求学后，再选第一册功法");
  button("听风").click();
  preview.querySelector("summary")!.click();
  expect(preview.open).toBe(true);
  await flush();
  expect(document.querySelector(".origin-skill")?.textContent).toContain("古阵听风 · 灵台清明，有效神识达 10 可辨泉底银纹");
  for (const [book, cue] of [["长春诀","活药"],["归元息","风声"],["听松剑经","缠绳"]] as const) {
    button(book).click();
    await flush();
    expect(button(book).getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector(".path-scene")?.textContent).toContain(cue);
    expect(button("灵台清明").getAttribute("aria-pressed")).toBe("true");
  }
  expect(save).not.toHaveBeenCalled();
  button("踏入仙途").click();
  await flush();
  const s = vi.mocked(save).mock.calls.at(-1)![0];
  expect(s.journey.main).toBeNull();
  expect(s.journey.known).toEqual([]);
  expect(s.sense).toBe(7);
  expect(s.path).toBe("sword");
});

it("keeps sound muted on reset and restores focus when leaving settings", async () => {
  await mountTitle(null);
  button("案头诸事").click();
  await flush();
  button("画面与声音").click();
  await flush();
  const sliders = document.querySelectorAll<HTMLInputElement>('input[type="range"]');
  for (const slider of sliders) {
    slider.value = "0";
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  }
  await flush();
  button("恢复默认音量").click();
  await flush();
  expect(Array.from(sliders, el => el.value)).toEqual(["0.45", "0.25", "0.35"]);
  expect(JSON.parse(localStorage.getItem("xxrs-sound-v1")!)).toEqual({
    enabled: false, ambience: 0.25, effects: 0.35,
  });
  expect(localStorage.getItem("xxrs-local-music-volume")).toBe("0.45");
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await flush();
  expect(document.activeElement).toBe(button("画面与声音"));
  expect(save).not.toHaveBeenCalled();
});

it("remembers battle presentation choices independently of the character", async () => {
  await mountTitle(null);
  button("案头诸事").click();
  await flush();
  button("画面与声音").click();
  await flush();
  expect(document.querySelector(".dialogue-settings")).toBeNull();
  button("快速").click();
  document.querySelector<HTMLButtonElement>('[aria-label="开战时展开招解"]')!.click();
  await flush();
  app.unmount();
  await mountTitle(null);
  button("案头诸事").click();
  await flush();
  button("画面与声音").click();
  await flush();
  expect(button("快速").getAttribute("aria-pressed")).toBe("true");
  expect(button("已开启").getAttribute("aria-pressed")).toBe("true");
  expect(save).not.toHaveBeenCalled();
});
