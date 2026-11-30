import { inject, onScopeDispose, provide, ref, type InjectionKey } from "vue";

const registerFlight = Symbol() as InjectionKey<() => () => void>;

/** The journey can belong to the world map, the local scene or a story overlay. */
export function provideFlightPresentation() {
  const active = ref(0);
  provide(registerFlight, () => {
    active.value += 1;
    return () => { active.value -= 1; };
  });
  return active;
}

export function holdForFlightPresentation() {
  const release = inject(registerFlight, undefined)?.();
  if (release) onScopeDispose(release);
}
