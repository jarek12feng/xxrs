import { inject, provide, ref, type InjectionKey, type Ref } from 'vue';

interface BattleTempo {
  playing: Ref<boolean>;
  rate: Ref<number>;
}

const key: InjectionKey<BattleTempo> = Symbol('battleTempo');

// One field and its command bar share playback state only within this encounter.
export function provideBattleTempo() {
  const tempo = { playing: ref(false), rate: ref(1) };
  provide(key, tempo);
  return tempo;
}

export function useBattleTempo() {
  return inject(key, null);
}
