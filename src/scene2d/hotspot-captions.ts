import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue';

interface Box { x: number; y: number; w: number; h: number }
interface Marker extends Box { labelWidth: number; labelHeight: number }
const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));
function overlap(a: Box, b: Box) {
  return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
    * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
}

/** Keep the authored marker on its object. Try the nearest free caption first. */
export function captionPositions(width: number, height: number, markers: Marker[]) {
  const occupied: Box[] = markers.slice();
  return markers.map(marker => {
    const w = marker.labelWidth, h = marker.labelHeight;
    const cx = marker.x + marker.w / 2, cy = marker.y + marker.h / 2;
    const xs = [cx - w / 2, marker.x + marker.w + 3, marker.x - w - 3];
    const ys = [marker.y + marker.h + 2, marker.y - h - 2, cy - h / 2];
    let best = { x: 0, y: 0, w, h };
    let bestScore = Infinity;
    for (let row = 0; row < 3; row++) {
      for (const y of ys) for (const x of xs) {
        const candidate = {x: clamp(x, width - w), y: clamp(y + row * (h + 4), height - h), w, h};
        const area = occupied.reduce((sum, rect) => sum + overlap(candidate, rect), 0);
        const score = area * (width + height + 1) + Math.hypot(candidate.x + w/2 - cx, candidate.y + h/2 - cy);
        if (score < bestScore) { bestScore = score; best = candidate; }
      }
    }
    occupied.push(best);
    return { left: best.x - marker.x, top: best.y - marker.y };
  });
}

interface Point { id: string; x: number; y: number; label: string }
export function useHotspotCaptions(world: Ref<HTMLElement | undefined>, points: () => readonly Point[]) {
  let observer: ResizeObserver | undefined;
  let buttons: HTMLButtonElement[] = [];
  function measure() {
    const field = world.value;
    if (!field?.clientWidth || !field.clientHeight) return;
    const markers = buttons.map(button => {
      const label = button.querySelector<HTMLElement>('.hotspot-label')!;
      return {x: button.offsetLeft - button.offsetWidth/2, y: button.offsetTop - button.offsetHeight/2,
        w: button.offsetWidth, h: button.offsetHeight, labelWidth: label.offsetWidth, labelHeight: label.offsetHeight};
    });
    captionPositions(field.clientWidth, field.clientHeight, markers).forEach((pos, i) => {
      buttons[i].style.setProperty('--caption-left', pos.left + 'px');
      buttons[i].style.setProperty('--caption-top', pos.top + 'px');
    });
  }
  function track() {
    const field = world.value;
    if (!observer || !field) return;
    observer.disconnect();
    buttons = Array.from(field.querySelectorAll(':scope > .narrative-hotspot:not(.person-point)'));
    observer.observe(field);
    buttons.forEach(b => observer!.observe(b.querySelector('.hotspot-label')!));
    measure();
  }
  onMounted(() => {
    if (!world.value?.closest('.later-story') || typeof ResizeObserver === 'undefined') return;
    observer = new ResizeObserver(measure);
    track();
    // Animated actors can recreate the hotspot array without moving a marker.
    watch(points, (next, previous) => {
      if (next.length === previous.length && next.every((p, i) =>
        p.id === previous[i].id && p.x === previous[i].x && p.y === previous[i].y && p.label === previous[i].label)) return;
      track();
    }, {flush: 'post'});
  });
  onBeforeUnmount(() => observer?.disconnect());
}
