import { ref, shallowRef, type Ref } from "vue";
import type { State } from "../core";
import { DamagedAutosave, load, save } from "../save";
type Storage = { load: typeof load; save: typeof save };
/** Owns the persistence boundary: failed writes never publish candidate game state. */
export function useGameSession(
  busy: Ref<boolean>,
  stop: () => void,
  accepted: () => void,
  storage: Storage = { load, save },
) {
  const game = shallowRef<State | null>(null);
  const ready = ref(false),
    loadError = ref(false),
    damagedGeneration = ref<number>(),
    notice = ref("");
  async function restore() {
    try {
      const result = await storage.load();
      game.value = result.state;
      notice.value = result.recovered ? "已恢复上一份备份" : "";
      loadError.value = false;
      damagedGeneration.value = undefined;
    } catch (e) {
      damagedGeneration.value = e instanceof DamagedAutosave ? e.damagedGeneration : undefined;
      loadError.value = damagedGeneration.value === undefined;
      notice.value = e instanceof Error ? e.message : "无法读取进度，请刷新后重试。";
    } finally {
      ready.value = true;
    }
  }
  async function persist(state: State, checkpoint?: Parameters<typeof save>[1], beforePublish?: () => void) {
    if (busy.value || loadError.value) return false;
    busy.value = true;
    try {
      await storage.save(state, checkpoint, damagedGeneration.value);
      damagedGeneration.value = undefined;
      beforePublish?.();
      game.value = state;
      notice.value = "";
      accepted();
      return true;
    } catch (e) {
      notice.value = e instanceof DOMException && e.name === "QuotaExceededError"
        ? "存储空间不足。请腾出空间后重试。"
        : e instanceof Error && !(e instanceof DOMException) ? e.message : "进度未能保存，请重试。";
      stop();
      return false;
    } finally {
      busy.value = false;
    }
  }
  return { game, ready, loadError, damagedGeneration, notice, restore, persist };
}
