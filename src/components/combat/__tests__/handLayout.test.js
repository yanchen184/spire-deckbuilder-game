import { describe, expect, it } from 'vitest';
import { HAND_GAP, cardSlot, computeHandLayout } from '../handLayout';

const CARD = { cardWidth: 120, cardHeight: 165, reveal: 40 };

const slots = (layout, count) => Array.from({ length: count }, (_, i) => cardSlot(layout, i));

describe('computeHandLayout', () => {
  it('uses one row without overlap when the cards fit', () => {
    const layout = computeHandLayout({ ...CARD, width: 800, count: 5 });
    expect(layout.mode).toBe('row');
    expect(layout.scale).toBe(1);
    const s = slots(layout, 5);
    s.slice(1).forEach((slot, i) => {
      expect(slot.left - s[i].left).toBeGreaterThanOrEqual(CARD.cardWidth);
      expect(slot.top).toBe(0);
    });
  });

  describe.each([6, 7, 8, 9, 10])('stagger with %i cards', (count) => {
    const widths = [560, 420, 300];

    it.each(widths)('stays inside a %ipx hand and keeps every header strip uncovered', (width) => {
      const layout = computeHandLayout({ ...CARD, width, count });
      expect(layout.mode).toBe('stagger');
      const w = CARD.cardWidth * layout.scale;
      const s = slots(layout, count);
      expect(s[0].left).toBeGreaterThanOrEqual(0);
      expect(s[count - 1].left + w).toBeLessThanOrEqual(width + 0.001);
      // Cards in the same row never overlap.
      for (let i = 2; i < count; i += 1) {
        expect(s[i].left - s[i - 2].left).toBeGreaterThanOrEqual(w + HAND_GAP - 0.001);
        expect(s[i].top).toBe(s[i - 2].top);
      }
      // A front card starts below the header strip of the back cards it covers.
      for (let i = 1; i < count; i += 2) {
        expect(s[i].top).toBeCloseTo(CARD.reveal * layout.scale);
        expect(s[i].zIndex).toBeGreaterThan(s[i - 1].zIndex);
      }
      expect(layout.height).toBeCloseTo((CARD.cardHeight + CARD.reveal) * layout.scale);
    });
  });

  it('scales the cards down only when the stagger cannot fit at full size', () => {
    expect(computeHandLayout({ ...CARD, width: 600, count: 8 }).scale).toBe(1);
    expect(computeHandLayout({ ...CARD, width: 300, count: 10 }).scale).toBeLessThan(1);
  });
});
