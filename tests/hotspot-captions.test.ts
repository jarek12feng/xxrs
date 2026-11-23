import { expect, it } from 'vitest';
import { captionPositions } from '../src/scene2d/hotspot-captions';

it('keeps the ferry letter and meeting captions clear of neighboring targets in a short window', () => {
  const field = {width: 707, height: 430};
  const markers = [[62,52,116], [68,48,72], [82,58,112], [81,76,141]].map(([x,y,labelWidth]) => ({
    x: field.width*x/100 - 22, y: field.height*y/100 - 22, w: 44, h: 44, labelWidth, labelHeight: 28,
  }));
  const captions = captionPositions(field.width, field.height, markers).map((pos, i) => ({
    x: markers[i].x + pos.left, y: markers[i].y + pos.top, w: markers[i].labelWidth, h: markers[i].labelHeight,
  }));
  for (const [i, a] of captions.entries()) {
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.x + a.w).toBeLessThanOrEqual(field.width);
    for (const b of [...markers,...captions.slice(i + 1)]) {
      expect(a.x+a.w <= b.x || b.x+b.w <= a.x || a.y+a.h <= b.y || b.y+b.h <= a.y).toBe(true);
    }
  }
});
