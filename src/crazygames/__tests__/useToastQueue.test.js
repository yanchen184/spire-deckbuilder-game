import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_VISIBLE_TOASTS, TOAST_MS, useToastQueue } from '../useToastQueue';
import { heroColor } from '../../components/combat/Card';

describe('useToastQueue', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows at most MAX_VISIBLE_TOASTS and queues the rest in order', () => {
    const { result } = renderHook(() => useToastQueue());
    act(() => result.current.push(['a', 'b', 'c']));
    expect(result.current.visible.map((t) => t.text)).toEqual(['a', 'b', 'c'].slice(0, MAX_VISIBLE_TOASTS));

    act(() => vi.advanceTimersByTime(TOAST_MS));
    expect(result.current.visible[0].text).toBe(['a', 'b', 'c'][MAX_VISIBLE_TOASTS]);
  });

  it('starts each toast timer only once it becomes visible', () => {
    const { result } = renderHook(() => useToastQueue());
    act(() => result.current.push(['a', 'b']));
    act(() => vi.advanceTimersByTime(TOAST_MS));
    act(() => vi.advanceTimersByTime(TOAST_MS - 1));
    expect(result.current.visible.map((t) => t.text)).toEqual(MAX_VISIBLE_TOASTS === 1 ? ['b'] : []);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.visible).toEqual([]);
  });

  it('ignores an empty push', () => {
    const { result } = renderHook(() => useToastQueue());
    act(() => result.current.push([]));
    expect(result.current.visible).toEqual([]);
  });
});

describe('heroColor', () => {
  it('uses the hero colour for hero cards and grey for neutral cards', () => {
    expect(heroColor({ character: 'hearthguard' })).toBe('#d9622b');
    expect(heroColor({ character: 'ashwalker' })).toBe('#5fa39a');
    expect(heroColor({ character: 'steamwright' })).toBe('#c9a227');
    expect(heroColor({})).toBe('#8a8f94');
  });
});
