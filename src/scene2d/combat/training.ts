import {
  computed,
  inject,
  provide,
  ref,
  type InjectionKey,
  type Ref,
} from "vue";
import { cultivationStageIndex } from "../../progression/cultivation";
import type { State } from "../../world";

const key: InjectionKey<Readonly<Ref<boolean>>> = Symbol("combatTraining");
const qiKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol("qiBattle");
export const useQiBattle = () =>
  inject(
    qiKey,
    computed(() => false),
  );
const preference = "xxrs.combatTraining";
export function teachingAvailable(game?: State | null) {
  return !!game && game.realm === 0 && cultivationStageIndex(game) < 2;
}
// Standalone teaching scenes can also run outside a game session.
export function useTraining() {
  return inject(
    key,
    computed(() => true),
  );
}
export function provideTraining(game: Readonly<Ref<State | null | undefined>>) {
  const enabled = ref(true),
    notice = ref("");
  try {
    enabled.value = localStorage.getItem(preference) !== "off";
  } catch {
    /* session only */
  }
  const eligible = computed(() => teachingAvailable(game.value));
  const active = computed(() => enabled.value && eligible.value);
  provide(key, active);
  provide(
    qiKey,
    computed(() => {
      const s = game.value;
      return (
        !!s &&
        s.realm === 0 &&
        s.qi >= 120 &&
        !!(s.qiJourney.duel || s.qiJourney.narrative?.duel)
      );
    }),
  );
  function toggle() {
    enabled.value = !enabled.value;
    try {
      localStorage.setItem(preference, enabled.value ? "on" : "off");
      notice.value = "";
    } catch {
      notice.value = "本次调整已生效，无法记住偏好。";
    }
  }
  return { enabled, eligible, notice, toggle };
}
