import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { mistCheckpoint } from "../tools/mist-checkpoint";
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
import { load, save } from "../src/save";
const audio = vi.hoisted(() => ({
  cue: vi.fn(), stopCue: vi.fn(),
  settings: vi.fn(),
  scene: vi.fn(),
  hidden: vi.fn(),
    duck: vi.fn(),
    stopChannel: vi.fn(),
  dispose: vi.fn(),
  unlock: vi.fn(async () => true),
}));
vi.mock("../src/audio", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/audio")>()),
  createSoundscape: () => audio,
}));
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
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
async function finishTravel() {
  const calls = vi.mocked(save).mock.calls.length;
  expect(document.body.textContent).not.toContain("略过行旅");
  const arrival = [...document.querySelectorAll<HTMLButtonElement>(".river-flight button, .story-travel button")]
    .find(b => b.textContent?.trim() === "跳过演出");
  if (arrival) { arrival.click(); await flush(); }
  expect(document.querySelector(".river-flight")).toBeNull();
  expect(save).toHaveBeenCalledTimes(calls);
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

it("puts currently trainable manuals first and keeps unlearned manuals available on demand", async () => {
  let game = dispatch(home(), { id: "skills-return", type: "adventure", action: "return" });
  game = dispatch(game, { id: "skills-book", type: "learning", choice: "blade", equip: true });
  game.journey.known.push("guard");
  game.growth.training.blade = 1;
  game.study = 2;
  game.stones = 30;
  game.herbs = 2;
  await mount(game);
  button("功法 K").click();
  await flush();
  const skills = document.querySelector('[aria-label="功法操作区"]')!;
  expect(skills.querySelector(".technique-card")?.textContent).toContain("研修护身诀");
  const unlearned = skills.querySelector<HTMLDetailsElement>(".unlearned-techniques")!;
  expect(unlearned.open).toBe(false);
  unlearned.open = true;
  expect(unlearned.textContent).toContain("坊市求教");
  expect(button("研修护身诀").disabled).toBe(false);
  button("研修护身诀").click();
  await flush();
  expect(vi.mocked(save).mock.lastCall?.[0].growth.training.guard).toBe(1);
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
  expect(document.querySelector('[aria-label="挑选谢礼"]')?.textContent).toContain("药工");
  expect(document.body.textContent).toContain("入道功法木匣");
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
it("restores choice consequences and contextual guidance without replaying rewards or audio", async () => {
  const s = dispatch(home(), {
    id: "chosen",
    type: "adventure",
    action: "return",
  });
  await mount(s);
  expect(document.body.textContent).toContain("护根");
  expect(document.querySelector('[aria-label="挑选谢礼"]')).not.toBeNull();
  expect(document.querySelector('[aria-label="初入仙途指引"]')).toBeNull();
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
  if (method === "键盘") document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  if (method === "按钮") button("跳过").click();
  if (method === "资源超时") await vi.advanceTimersByTimeAsync(5000);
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
  for (const label of ["循剑鸣", "抓住船工"]) {
    expect(document.querySelector('[data-cinema="stillRiver"]')).toBeNull();
    button(label).click();
    await flush();
  }
  expect(document.querySelector('[data-cinema="stillRiver"] canvas')?.getAttribute("aria-label")).toContain("一拂袖");
  expect(document.querySelector<HTMLElement>(".immersive-shell")?.inert).toBe(true);
  if (method === "资源超时") await vi.advanceTimersByTimeAsync(11000);
  else button("跳过演出").click();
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
    button("循剑鸣").click();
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
  expect(document.querySelector(".avatar-seal img")?.getAttribute("src")).toBe(portrait);
});
it.each(['skip', 'complete'] as const)("first guidance equips earned power and goes straight to practice after %s", async (playback) => {
  const s = dispatch(home(), {
    id: "chosen",
    type: "adventure",
    action: "return",
  });
  await mount(s);
  expect(save).not.toHaveBeenCalled();
  button("入道功法木匣").click();
  await flush();
  button("学会并主修 · 长春诀").click();
  await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0].journey.known).toContain(
    "spring",
  );
  expect(vi.mocked(save).mock.calls.at(-1)![0].journey.main).toBe("spring");
  const calls = vi.mocked(save).mock.calls.length;

  expect(document.querySelector('.milestone-stage[data-kind="manual"]')).not.toBeNull();
  if (playback === 'skip') button("跳过演出 · 去药坪试招").click();
  else await vi.advanceTimersByTimeAsync(4200);
  await flush();
  expect(document.querySelector('.feedback-layer')).toBeNull();
  const borrow = button("借一株草，试守回气");
  expect(document.activeElement).toBe(document.querySelector('.first-practice-yard [data-hotspot="target"]'));
  expect(document.querySelector('.practice-moves [aria-pressed="true"]')).toBeNull();
  borrow.click();
  await flush();
  expect(
    document.querySelector('[aria-label="第一册功法试招"]')?.textContent,
  ).toContain("不耗年月与物资");
  expect(document.querySelector('.exchange-reading tbody tr:last-child')?.textContent).toBe('回气07');
  expect(document.querySelector('.practice-target img[alt="横剑扫来的练习阵影"]')).not.toBeNull();
  expect(vi.mocked(save).mock.calls).toHaveLength(calls);
  button("结束试招").click();
  await flush();
  expect(document.querySelector(".road-panel")?.textContent).toContain("替药工按住篓底");
  expect(vi.mocked(save).mock.calls).toHaveLength(calls);
  expect(document.querySelector('[aria-label="洞府当前目标"]')).toBeNull();
  expect(document.querySelector('[aria-label="走出听松山主线"]')).not.toBeNull();
  button("温蘅").click();
  await flush();
  button("替药工按住篓底").click();
  await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0].adventure.road.thanked).toBe(
    true,
  );
});

it("first retreat shows its real yield and visit before exposing the full controls", async () => {
  let state = dispatch(home(), { type: 'adventure', action: 'return', id: 'opening-retreat-return' });
  state = dispatch(state, { type: 'learning', choice: 'spring', equip: true, id: 'opening-retreat-book' });
  await mount(state);
  button('洞府修行').click();
  await flush();
  button('蒲团 · 打坐修行').click();
  await flush();
  const intro = document.querySelector<HTMLElement>('.opening-retreat')!;
  const controls = document.querySelector<HTMLElement>('.cultivation-panel-footer')!;
  expect(intro.textContent).toContain('第 3 月，陆迟会在渡口等你');
  expect(controls.style.display).toBe('none');
  button('查看完整修行安排').click();
  await flush();
  expect(controls.style.display).not.toBe('none');
  button('收起完整修行安排').click();
  await flush();
  const quotedGain = Number(intro.textContent?.match(/预计修为 \+(\d+)/)?.[1]);
  intro.querySelector('button')!.click();
  await flush();
  const saved = vi.mocked(save).mock.lastCall![0];
  expect(saved.month).toBe(3);
  expect(saved.qi - state.qi).toBe(quotedGain);
  expect(saved.pending?.kind).toBe('meeting');
  expect(intro.isConnected).toBe(false);
  expect(document.querySelector('.event-options')).toBeNull();
  button('快进本段').click();
  await flush();
  expect(document.body.textContent).toContain(`第 ${saved.story.deadline} 月赴约`);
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
it("plays the corresponding cultivation figure only after persistence succeeds, and stops after its beat", async () => {
  const s = home();
  s.story.stage = "waiting";
  await mount(s);
  button("洞府修行").click();
  await flush();
  button("案几 · 修行与杂务").click();
  await flush();
  button("劳作").click();
  await flush();
  expect(
    document.querySelector(".practice-stage")?.getAttribute("data-activity"),
  ).toBe("work");
  expect(
    document.querySelector(".practice-stage")?.getAttribute("data-playing"),
  ).toBe("false");
  vi.mocked(save).mockRejectedValueOnce(new Error("磁盘不可写"));
  button("行动一月").click();
  await flush();
  expect(
    document.querySelector(".practice-stage")?.getAttribute("data-playing"),
  ).toBe("false");
  vi.mocked(save).mockResolvedValueOnce(undefined);
  button("行动一月").click();
  await flush();
  expect(
    document.querySelector(".practice-stage")?.getAttribute("data-playing"),
  ).toBe("true");
  expect(
    document
      .querySelector(".practice-stage .practice-actor image")
      ?.getAttribute("href"),
  ).toContain("/art/hero-life/youth-daily.webp");
  expect(
    document
      .querySelector(".practice-stage .practice-landscape")
      ?.getAttribute("src"),
  ).toContain("/art/practice/spirit-field-v1.webp");
  expect(document.querySelector(".practice-stage .practice-actor")?.getAttribute("data-facing")).toBe("1");
  await vi.advanceTimersByTimeAsync(3600);
  await flush();
  expect(
    document.querySelector(".practice-stage")?.getAttribute("data-playing"),
  ).toBe("false");
});
it("automatic work emits a single death cue rather than a routine work cue", async () => {
  const s = home();
  s.age = s.limit - 1;
  await mount(s);
  button("洞府修行").click();
  await flush();
  button("案几 · 修行与杂务").click();
  await flush();
  button("劳作").click();
  await flush();
  audio.cue.mockClear();
  button("自动行动").click();
  await flush();
  await vi.advanceTimersByTimeAsync(900);
  await flush();
  expect(audio.cue).toHaveBeenCalledWith("death");
  expect(audio.cue).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1600);
  expect(audio.cue).toHaveBeenCalledTimes(1);
});

it("returns from the cave to the unfinished expedition after breakthrough without spending resources", async () => {
  const { expeditionSession } = await import("../tools/expedition-simulation");
  const p = expeditionSession();
  p.prepare();
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  p.fight();
  p.send({ type: "expedition", action: "studyArray" });
  expect(p.state.expedition.cleared).toBe(2);
  await mount(p.state);
  button("洞府修行").click();
  await flush();
  button("案几 · 修行与杂务").click();
  await flush();
  const savesBefore = vi.mocked(save).mock.calls.length;
  const links = [...document.querySelectorAll("button")].filter((b) =>
    b.textContent?.includes("回到行路，重返旧阵"),
  );
  expect(links.length).toBe(2);
  links[1]!.click();
  await flush();
  expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('road');
  document.querySelector<HTMLButtonElement>('.road-panel [data-hotspot="prepare"]')!.click();
  await flush();
  expect(document.body.textContent).toContain("蚀阵木魈");
  expect(vi.mocked(save).mock.calls.length).toBe(savesBefore);
});

it("first relic coaching opens equipment and equips the earned item through a saved command", async () => {
  const { expeditionSession } = await import("../tools/expedition-simulation");
  const p = expeditionSession();
  p.send({ type: "equip", technique: "spring" });
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  p.resolve();
  if (!p.state.expedition.duel) p.send({ type: "expedition", action: "enter" });
  p.fight();
  expect(p.state.expedition.cleared).toBe(1);
  expect(p.state.realm).toBe(0);
  await mount(p.state);
  button("洞府修行").click();
  await flush();
  button("案几 · 修行与杂务").click();
  await flush();
  button("查看并装配首件灵器").click();
  await flush();
  expect(
    document.querySelector('[role="dialog"]')?.getAttribute("data-panel"),
  ).toBe("gear");
  const equip = button("装配归元灵瓶");
  expect(equip.disabled).toBe(false);
  equip.click();
  await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0].journey.equipped).toBe("vial");
  expect(document.body.textContent).not.toContain("药队送来的灵器，还未装配");
});

it.each(["vial", "sword"] as const)("首件 %s 可直接装配，连点只保存一次，失败仍可重试", async relic => {
  const { openingRun } = await import("../tools/opening-pace");
  await mount(openingRun("spring",false).finish);
  document.querySelector<HTMLButtonElement>('.road-panel [data-hotspot="prepare"]')!.click();
  await flush();
  const name = relic === "sword" ? "听松灵剑" : "归元灵瓶";
  button(`收下${name}`).click();
  await flush();
  await vi.advanceTimersByTimeAsync(4300);
  await flush();
  const gift = vi.mocked(save).mock.lastCall![0];
  expect(gift.journey.equipped).toBeNull();
  expect(button("暂不装配")).toBeTruthy();
  if (relic === "sword") vi.mocked(save).mockRejectedValueOnce(Error("save failed"));
  const wear = button(`当场装配${name}`);
  wear.click();
  wear.click();
  await flush();
  expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
  if (relic === "sword") {
    const retry = document.querySelector(".inventory-layout .item-detail")!;
    expect(retry.textContent).toContain(name);
    [...retry.querySelectorAll("button")].find(b=>b.textContent?.trim() === "装配"+name)!.click();
    await flush();
    expect(vi.mocked(save)).toHaveBeenCalledTimes(3);
  } else expect(document.querySelector(".inventory-layout")).toBeNull();
  const equipped = vi.mocked(save).mock.lastCall![0];
  expect(equipped.journey.equipped).toBe(relic);
  expect(equipped.month).toBe(gift.month);
  expect(equipped.stones).toBe(gift.stones);
  expect(equipped.seed).toBe(gift.seed);
});

it.each(["sword", "vial"] as const)("the escort thank-you opens the earned %s in the bag and waits for a saved equip command", async relic => {
  const { expeditionSession } = await import("../tools/expedition-simulation");
  const { encounters } = await import("../src/expedition/content");
  const p = expeditionSession();
  p.send({ type: "equip", technique: "spring" });
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  let state = p.state;
  for (let i = 0; state.expedition.duel && i < 12; i++) {
    const pattern = encounters[0]!.pattern;
    state = dispatch(state, { type: "expedition", action: pattern[i % pattern.length]!, id: `escort-gift-turn-${i}` });
  }
  expect(state.expedition.cleared).toBe(1);
  expect(state.journey.learning.relic).toBe(false);
  await mount(state);
  document.querySelector<HTMLButtonElement>('.road-panel [data-hotspot="prepare"]')!.click();
  await flush();
  const name = relic === "sword" ? "听松灵剑" : "归元灵瓶";
  button(`收下${name}`).click();
  await flush();
  expect(vi.mocked(save).mock.lastCall![0].journey.relics[relic]).toBe(1);
  expect(vi.mocked(save).mock.lastCall![0].journey.equipped).toBeNull();
  const skip = [...document.querySelectorAll<HTMLButtonElement>(".feedback-layer button")].find(b => b.textContent?.includes("跳过"));
  skip?.click();
  await vi.advanceTimersByTimeAsync(4300);
  await flush();

  const review = button(`查看并装配${name}`);
  review.click();
  review.click();
  await flush();
  expect(document.querySelector('[role="dialog"]')?.getAttribute("data-panel")).toBe("inventory");
  const detail = document.querySelector(".inventory-layout .item-detail")!;
  expect(detail.querySelector("h3")?.textContent).toBe(name);
  expect(detail.querySelector(".growth-preview")?.textContent).toContain(relic === "sword" ? "交锋基础伤害" : "交锋基础减伤");
  expect(vi.mocked(save)).toHaveBeenCalledTimes(1);

  const equipButton = () => [...detail.querySelectorAll("button")].find(b => b.textContent?.trim() === `装配${name}`)!;
  vi.mocked(save).mockRejectedValueOnce(Error("equip save rejected"));
  equipButton().click();
  await flush();
  expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
  expect(equipButton().disabled).toBe(false);
  equipButton().click();
  await flush();
  const equipped = vi.mocked(save).mock.lastCall![0];
  expect(equipped.journey.equipped).toBe(relic);
  expect(equipped.month).toBe(state.month);
  expect(equipped.stones).toBe(state.stones);

  document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await flush();
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(document.querySelector(".expedition-panel")?.textContent).toContain("温养草根");
  expect(button(relic === "sword" ? "截断主涌" : "接住回流").disabled).toBe(false);
  expect(vi.mocked(save)).toHaveBeenCalledTimes(3);
});

it("completes the companion field test through persisted UI commands and the actual skill panel", async () => {
  await mount(mistCheckpoint(42, "wood", "female"));
  const relation = [
    ...document.querySelectorAll<HTMLButtonElement>("button"),
  ].find(
    (b) =>
      b.getAttribute("aria-label") === "人物关系" ||
      b.textContent?.includes("人物关系"),
  );
  expect(relation).toBeDefined();
  relation!.click();
  await flush();
  document.querySelector<HTMLButtonElement>('.companionship-panel [data-hotspot="companion"]')!.click();
  await flush();
  button("商量这次同行").click();
  await flush();
  await finishTravel();
  document.querySelector<HTMLButtonElement>('.companionship-panel [data-hotspot="route"]')!.click();
  await flush();
  button("辨认回流阵眼").click();
  await flush();
  document.querySelector<HTMLButtonElement>('.companionship-panel [data-hotspot="companion"]')!.click();
  await flush();
  button("两名渡工轮流试灯").click();
  await flush();
  document.querySelector<HTMLButtonElement>('.companionship-panel [data-hotspot="route"]')!.click();
  await flush();
  button("打开功法，装配护身诀").click();
  await flush();
  expect(document.querySelector('[data-panel="skills"]')).not.toBeNull();
  const guard = [...document.querySelectorAll(".technique-card")].find(card =>
    card.querySelector("h3")?.textContent?.includes("护身诀"),
  );
  expect(guard).toBeDefined();
  if (vi.mocked(save).mock.lastCall?.[0].journey.support === "guard") {
    expect(guard?.textContent).toContain("装配中");
  } else {
    button("装配护身诀").click();
    await flush();
  }
  expect(vi.mocked(save).mock.calls.at(-1)![0].journey.support).toBe("guard");
  document
    .querySelector<HTMLButtonElement>('button[aria-label="关闭面板"]')!
    .click();
  await flush();
  const reopen = [
    ...document.querySelectorAll<HTMLButtonElement>("button"),
  ].find(
    (b) =>
      b.getAttribute("aria-label") === "人物关系" ||
      b.textContent?.includes("人物关系"),
  );
  reopen!.click();
  await flush();
  document.querySelector<HTMLButtonElement>('.companionship-panel [data-hotspot="route"]')!.click();
  await flush();
  button("亲自试走归路").click();
  await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0].companionship.stage).toBe(
    "done",
  );
  expect(document.body.textContent).toContain("一人报信，一人验船");
});

it('restores the selected qi journey on reload without a game command', async () => {
  let s = dispatch(home(), {id:'resume-gift', type:'adventure', action:'return'});
  s.journey.learning.book=true; s.journey.main='spring'; s.journey.known=['spring'];
  await mount(s);
  button('炼气历练').click(); await flush();
  expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('qi');
  app.unmount(); document.body.innerHTML='';
  await mount(s);
  expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('qi');
  expect(save).not.toHaveBeenCalled();
});
it('foundation cave no longer presents qi breakthrough actions', async () => {
  const s=home();s.realm=1;s.adventure.step='done';
  await mount(s);button('洞府修行').click();await flush();
  button('丹炉 · 突破筹备').click();await flush();
  expect(document.querySelector('[aria-label="突破与固本准备"]')).toBeNull();
  expect(button('山门 · 筑基行旅').disabled).toBe(false);
  expect(document.body.textContent).toContain('先以筑基之力走通青嶂关');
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

it("药队谢礼装配落档后，玩家能当场重试旧敌，不另行扣月或保存", async () => {
  const { openingRun } = await import("../tools/opening-pace");
  await mount(openingRun("spring", false).finish);
  document.querySelector<HTMLButtonElement>('.road-panel [data-hotspot="prepare"]')!.click();
  await flush();
  expect(document.querySelector(".cart-gifts")?.textContent).toContain("井下镇流");
  expect(document.querySelector(".cart-gifts")?.textContent).toContain("关前截刀");
  button("收下归元灵瓶").click();
  await flush();
  await vi.advanceTimersByTimeAsync(4300);
  await flush();
  const gift = vi.mocked(save).mock.lastCall![0];
  button("装配并试锋").click();
  await flush();
  await vi.advanceTimersByTimeAsync(300);
  await flush();
  const panel = document.querySelector("dialog.first-proof[open]");
  expect(panel?.textContent).toContain("出战 · 归元灵瓶");
  expect(panel?.querySelector(".strikes .suggested")?.textContent).toContain("凝神辨影");
  const equipped = vi.mocked(save).mock.lastCall![0];
  expect(equipped.journey.equipped).toBe("vial");
  expect(equipped.month).toBe(gift.month);
  expect(equipped.seed).toBe(gift.seed);
  expect(save).toHaveBeenCalledTimes(2);
});

it.each(["refine", "practice", "later", "invitation"] as const)("洞府直达山下 %s，只打开现场，不代替玩家花费或推进", async mode => {
  const s = dispatch(home(), { id: "go-home", type: "adventure", action: mode === "practice" || mode === "later" ? "takeHerbs" : "return" });
  s.qiJourney.essence = mode === "refine";
  s.qiJourney.gates = mode === "refine" ? 0 : 1;
  s.qiJourney.preparations[0]!.medicine = 3;
  s.qiJourney.cultivation.middle = true;
  s.story.stage = mode === "later" ? "resolved" : "waiting";
  s.qi = 180;
  await mount(s);
  button("洞府修行").click();
  await flush();
  const saves = vi.mocked(save).mock.calls.length;
  button({
    refine: "去山下炼化凝露草",
    practice: "赴约前 · 药谷修行",
    later: "凝元历练 · 药谷修行",
    invitation: "许照岚邀你 · 双岸引蟒",
  }[mode]).click();
  await flush();
  expect(document.querySelector(mode === "refine" ? '[aria-label="炼化凝露草"]' : '[aria-label="晋升成长路线"]')).not.toBeNull();
  expect(save).toHaveBeenCalledTimes(saves);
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
