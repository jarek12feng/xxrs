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
      const head = person.top - stage.top + field.offsetTop;
      const shoulder = head + Math.min(82, person.height * .32);
      const overActor = center > box.left - 22 && center < box.right + 22;
      const aboveHead = dock.offsetHeight > 0 && dock.offsetTop + dock.offsetHeight <= head;
      const shift = overActor && !aboveHead ? Math.min(stage.height * .32, shoulder + 16 - dock.offsetTop) : 0;
      field.style.setProperty("--dialogue-pan", `${-Math.max(0, Math.round(shift))}px`);
    }
    place();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(place);
    for (const node of [field, dock, actor, list, ...Array.from(list?.children ?? [])]) {
      if (node) observer?.observe(node);
    }
    clean(() => {
      observer?.disconnect();
      field.style.removeProperty("--dialogue-pan");
      dock.style.removeProperty("--speaker-x");
    });
  }, { flush: "post" });
  return { overflow, atEnd, readScroll, scroll };
}
