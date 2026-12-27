import { ref, watch, type Ref } from "vue";

export function useActionPages(actions: Readonly<Ref<HTMLElement | null>>) {
  const overflow = ref(false);
  const atEnd = ref(false);
  function readScroll() {
    const list = actions.value;
    overflow.value = !!list && list.scrollHeight > list.clientHeight + 2;
    atEnd.value = !!list && list.scrollTop + list.clientHeight >= list.scrollHeight - 2;
  }
  function scroll() {
    const list = actions.value;
    if (list) list.scrollTop = atEnd.value ? 0 : list.scrollTop + Math.max(40, list.clientHeight - 36);
  }
  return { overflow, atEnd, readScroll, scroll };
}

/** A split chapter field can be much narrower than its centred dialogue.
 * Measure the actor in that field, keeping the camera independent of the HUD. */
export function useConversationFraming(
  world: Ref<HTMLElement | undefined>,
  panel: Ref<HTMLElement | undefined>,
  actions: Readonly<Ref<HTMLElement | null>>,
  actorId: () => string | undefined,
) {
  const { overflow, atEnd, readScroll, scroll } = useActionPages(actions);
  watch([world, panel, actions, actorId], ([field, dock, list, id], _, clean) => {
    overflow.value = false;
    if (!field || !dock || !id) return;
    const actor = field.querySelector<HTMLElement>(`[data-hotspot="${id}"]`);
    // A person hotspot can be taller than the drawing. Measure the cast as
    // well, including the listener who walks into frame after the dock opens.
    const cast = field.querySelectorAll<HTMLElement>(
      '.scene-actor, .walking-actor, .road-npc, .mist-luchi, .lizhao-hero, .foundation-companion, .court-person, .manual-student',
    );
    function place() {
      readScroll();
      if (!actor || !dock || !field) return;
      const person = actor.getBoundingClientRect();
      const box = dock.getBoundingClientRect();
      const stage = field.getBoundingClientRect();
      if (!person.width || !box.width || !stage.height) return;
      const center = person.left + person.width / 2;
      dock.style.setProperty("--speaker-x", `${center - box.left - 4}px`);
      // The actor and the painting move together. Subtracting their two tops
      // removes the previous pan, including during its easing transition.
      let shift = 0;
      for (const figure of [actor, ...cast]) {
        const rect = figure === actor ? person : figure.getBoundingClientRect();
        if (!rect.height || !rect.width) continue;
        const x = rect.left + rect.width / 2;
        if (x < box.left - 22 || x > box.right + 22) continue;
        // In a split view a bottom-aligned portrait may be limited by width.
        // Its transparent letterbox above the head cannot count as clearance.
        const image = figure instanceof HTMLImageElement ? figure : figure.querySelector<HTMLImageElement>('img:not(.walk-crop img)');
        const paintedHeight = image?.naturalWidth && getComputedStyle(image).objectFit === 'contain'
          ? Math.min(rect.height, rect.width * image.naturalHeight / image.naturalWidth)
          : rect.height;
        const head = rect.bottom - paintedHeight - stage.top + field.offsetTop;
        if (dock.offsetHeight && dock.offsetTop + dock.offsetHeight <= head) continue;
        const shoulder = head + Math.min(96, paintedHeight * .4);
        shift = Math.max(shift, shoulder + 16 - dock.offsetTop);
      }
      field.style.setProperty("--dialogue-pan", `${-Math.round(Math.min(stage.height * .32, shift))}px`);
    }
    place();
    field.addEventListener("load", place, true);
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(place);
    const movement = typeof MutationObserver === "undefined" ? undefined : new MutationObserver(place);
    for (const figure of cast) {
      if (figure.matches(".walking-actor")) movement?.observe(figure, { attributeFilter: ["data-moving"] });
    }
    for (const node of [field, dock, actor, list, ...cast, ...Array.from(list?.children ?? [])]) {
      if (node) observer?.observe(node);
    }
    clean(() => {
      observer?.disconnect();
      movement?.disconnect();
      field.removeEventListener("load", place, true);
      field.style.removeProperty("--dialogue-pan");
      dock.style.removeProperty("--speaker-x");
    });
  }, { flush: "post" });
  return { overflow, atEnd, readScroll, scroll };
}
