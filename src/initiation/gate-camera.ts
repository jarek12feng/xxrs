// Presentation time only. The front plane is 1254px square with the lintel at
// y=258 and threshold at y=634. The distant ridge has its own vanishing point.
export const ridgeArrival = 10200;
export const ascentDuration = ridgeArrival + 3100;

function ease(ms: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (ms - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function gateCamera(ms: number) {
  const lift = ease(ms, 350, 4600);
  const climb = ease(ms, 0, 4900);
  const lookThrough = ease(ms, 5550, 8850);
  const pass = ease(ms, 5350, 9700);
  const light = ease(ms, 5200, 8300);
  const stride = Math.sin(ms * Math.PI / 510) * Math.sin(Math.PI * climb);
  return {
    // Optical axis on the near plane, and distance travelled towards it.
    y: .733 - .524 * lift + .147 * lookThrough + .002 * stride,
    z: 185 + 178 * climb + 276 * pass,
    ridgeY: 5 * (1 - lookThrough),
    ridgeScale: 1 + .045 * ease(ms, 5400, ridgeArrival),
    light,
    music: (.13 + .42 * lift + .45 * ease(ms, 5050, 7850)) * (1 - ease(ms, ridgeArrival, ascentDuration)),
    opacity: 1 - ease(ms, ascentDuration - 1150, ascentDuration),
  };
}
