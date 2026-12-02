import { onBeforeUnmount } from "vue";

export function blockRepeatedCommand(event: KeyboardEvent) {
  if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
}

function focusCommand(button: HTMLButtonElement | null | undefined) {
  button?.focus({ preventScroll: true });
  button?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}

/** Follow a focused command through save and playback, and yield if the player moves elsewhere. */
export function useCombatCommandFocus(commands: () => HTMLElement | undefined, locked: () => boolean) {
  let stopWatching: (() => void) | undefined;
  const stop = () => { stopWatching?.(); stopWatching = undefined; };
  onBeforeUnmount(stop);

  return (event: MouseEvent) => {
    const controls = commands();
    const origin = event.currentTarget;
    if (event.detail !== 0 || !(origin instanceof HTMLButtonElement) || !controls?.isConnected) return;
    const doc = controls.ownerDocument;
    if (doc.activeElement !== origin) return;
    const scope = controls.closest("[data-combat-focus-scope], .narrative-stage, .rescue-combat, .escort-field") ?? controls.parentElement;
    if (!scope) return;
    stop();

    const key = origin.dataset.combatCommand;
    function watchFocus(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || target === origin || target === doc.body) return;
      if (scope?.contains(target) && target.hasAttribute("data-combat-skip")) return;
      stop();
    }
    function watchPointer(event: PointerEvent) {
      const skip = event.target instanceof Element && event.target.closest("[data-combat-skip]");
      if (!skip || !scope?.contains(skip)) stop();
    }

    const observer = new MutationObserver(() => {
      if (!scope.isConnected || scope.closest("[inert]")) { stop(); return; }
      const active = doc.activeElement;
      if (active !== origin && active !== doc.body && !active?.hasAttribute("data-combat-skip")) {
        stop();
        return;
      }
      const playback = scope.querySelector('.combat-field[data-phase]:not([data-phase="ready"])');
      if (playback) {
        const skip = playback.querySelector<HTMLButtonElement>("[data-combat-skip]");
        if (skip && active !== skip) focusCommand(skip);
        return;
      }
      if (!controls.isConnected || controls.closest("[inert]")) { stop(); return; }
      if (locked()) return;
      const enabled = [...controls.querySelectorAll<HTMLButtonElement>("button[data-combat-command]:not(:disabled)")];
      const target = enabled.find(button => button.dataset.combatCommand === key) ?? enabled[0] ??
        controls.querySelector<HTMLButtonElement>('.combat-tabs button[aria-pressed="true"]:not(:disabled)');
      stop();
      focusCommand(target);
    });
    stopWatching = () => {
      observer.disconnect();
      doc.removeEventListener("focusin", watchFocus);
      doc.removeEventListener("pointerdown", watchPointer, true);
    };
    observer.observe(scope, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-phase", "disabled"] });
    doc.addEventListener("focusin", watchFocus);
    doc.addEventListener("pointerdown", watchPointer, true);
  };
}
