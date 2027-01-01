import { shallowRef, type Ref } from "vue";

export function browseActions(event: KeyboardEvent, offset: number) {
  const actions = Array.from((event.currentTarget as HTMLElement)
    .querySelectorAll<HTMLButtonElement>(":is([data-step],[data-commit]):enabled"))
    .filter(el => el.offsetHeight);
  const i = actions.indexOf(event.target as HTMLButtonElement);
  if (i < 0) return;
  event.preventDefault();
  actions[(i + offset + actions.length) % actions.length]?.focus();
}

/** Move between the scene and its action list without confirming a command. */
export function useFieldControls(dock: Ref<HTMLElement | undefined>) {
  const inspecting = shallowRef<HTMLElement>();
  function returnToField(event: KeyboardEvent) {
    if (!inspecting.value?.isConnected) return;
    event.stopPropagation();
    event.preventDefault();
    inspecting.value.focus();
    inspecting.value = undefined;
  }
  function leaveActions(event: FocusEvent) {
    if (!dock.value?.contains(event.relatedTarget as Node | null)) inspecting.value = undefined;
  }
  return { inspecting, returnToField, leaveActions, browseActions };
}
