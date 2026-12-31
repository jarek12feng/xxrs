import { inject, onUnmounted, provide, ref, watch, type InjectionKey, type Ref } from "vue";

const paceKey = "xxrs-auto-pace-v1";
const hintsKey = "xxrs-battle-hints-v1";
const key: InjectionKey<ReturnType<typeof provideBattlePreferences>> = Symbol("battlePreferences");

export function provideBattlePreferences() {
  const swift = ref(false);
  const hints = ref(false);
  const notice = ref("");

  function sync(event: StorageEvent) {
    if (event.key === paceKey || event.key === null) swift.value = event.newValue === "fast";
    if (event.key === hintsKey || event.key === null) hints.value = event.newValue === "open";
  }
  try {
    swift.value = localStorage.getItem(paceKey) === "fast";
    hints.value = localStorage.getItem(hintsKey) === "open";
  } catch { /* Use the session defaults. */ }
  window.addEventListener("storage", sync);
  onUnmounted(() => window.removeEventListener("storage", sync));

  function save(name: string, value: string) {
    try {
      localStorage.setItem(name, value);
      notice.value = "";
    } catch {
      notice.value = "本次调整已生效，未能记住设置。";
    }
  }
  function setPace(fast: boolean) {
    swift.value = fast;
    save(paceKey, fast ? "fast" : "normal");
  }
  function setHints(open: boolean) {
    hints.value = open;
    save(hintsKey, open ? "open" : "closed");
  }
  const prefs = { swift, hints, notice, setPace, setHints };
  provide(key, prefs);
  return prefs;
}

export function useBattlePreferences() {
  return inject(key, null);
}

// A manual change lasts for this fight. Non-combat previews always start closed.
export function useBattleReading(fighting: Readonly<Ref<boolean>>, scene: () => string | undefined) {
  const hints = useBattlePreferences()?.hints ?? ref(false);
  const reading = ref(false);
  watch([fighting, scene, hints], () => {
    reading.value = fighting.value && hints.value;
  }, { immediate: true });
  return reading;
}
