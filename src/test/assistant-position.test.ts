import { describe, expect, it } from 'vitest';
import {
  ASSISTANT_EDGE_MARGIN,
  ASSISTANT_MIN_MARGIN,
  clampAssistantPosition,
  defaultAssistantPosition,
  parseAssistantPosition,
  readStoredAssistantPosition,
  storeAssistantPosition,
  clearStoredAssistantPosition,
  assistantPositionStorageKey
} from '../services/assistantPosition';

describe('movable assistant position', () => {
  it('defaults to the bottom-right corner with the configured margin', () => {
    const position = defaultAssistantPosition({ width: 1280, height: 800 }, { width: 430, height: 560 });
    expect(position.left).toBe(1280 - 430 - ASSISTANT_EDGE_MARGIN);
    expect(position.top).toBe(800 - 560 - ASSISTANT_EDGE_MARGIN);
  });

  it('clamps positions that would leave the viewport', () => {
    const clamped = clampAssistantPosition({ left: -100, top: 10_000 }, { width: 1000, height: 700 }, { width: 300, height: 200 });
    expect(clamped.left).toBe(ASSISTANT_MIN_MARGIN);
    expect(clamped.top).toBe(700 - 200 - ASSISTANT_MIN_MARGIN);
  });

  it('keeps a minimum margin when the widget is larger than the viewport', () => {
    const clamped = clampAssistantPosition({ left: 5, top: 5 }, { width: 300, height: 400 }, { width: 400, height: 500 });
    expect(clamped.left).toBe(ASSISTANT_MIN_MARGIN);
    expect(clamped.top).toBe(ASSISTANT_MIN_MARGIN);
  });

  it('rejects malformed stored positions', () => {
    expect(parseAssistantPosition(null)).toBeNull();
    expect(parseAssistantPosition('not json')).toBeNull();
    expect(parseAssistantPosition(JSON.stringify({ left: -1, top: 10 }))).toBeNull();
    expect(parseAssistantPosition(JSON.stringify({ left: 10, top: 'x' }))).toBeNull();
  });

  it('round-trips a position through localStorage', () => {
    const storageKey = assistantPositionStorageKey('public');
    const store = new Map<string, string>();
    const previous = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, String(value)),
      removeItem: (key: string) => store.delete(key)
    };

    try {
      storeAssistantPosition(storageKey, { left: 120, top: 240 });
      expect(readStoredAssistantPosition(storageKey)).toEqual({ left: 120, top: 240 });
      clearStoredAssistantPosition(storageKey);
      expect(readStoredAssistantPosition(storageKey)).toBeNull();
    } finally {
      (globalThis as any).localStorage = previous;
    }
  });
});
