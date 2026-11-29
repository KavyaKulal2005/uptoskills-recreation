/**
 * Presentation-only configuration for assistant responses.
 *
 * The backend currently returns a complete JSON answer. The frontend may reveal
 * that already completed answer progressively as a temporary presentation
 * fallback, but this is not genuine streaming and must never be described as
 * live token streaming.
 */

const STORAGE_KEY = 'uptoskills_assistant_progressive_reveal';

export function isAssistantProgressiveRevealEnabled(): boolean {
  if (typeof window !== 'undefined') {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
    } catch {
      // Ignore matchMedia failures in restricted environments.
    }

    try {
      const configured = window.localStorage.getItem(STORAGE_KEY);
      if (configured === 'false' || configured === '0') return false;
      if (configured === 'true' || configured === '1') return true;
    } catch {
      // Ignore storage failures.
    }
  }

  return true;
}
