/**
 * Position math for the movable AI assistants.
 *
 * The assistants are fixed-position widgets. Their position is persisted as a
 * top-left pixel pair in localStorage, then clamped to the visible viewport
 * whenever the widget or the window changes size. Keeping the math in a pure
 * module makes it testable without a DOM and keeps both assistants consistent.
 */

export interface ViewportSize {
  width: number;
  height: number;
}

export interface ElementSize {
  width: number;
  height: number;
}

export interface AssistantPosition {
  left: number;
  top: number;
}

export const ASSISTANT_POSITION_STORAGE_PREFIX = 'uptoskills_assistant_position_';

export const ASSISTANT_EDGE_MARGIN = 16;
export const ASSISTANT_MIN_MARGIN = 8;

export function assistantPositionStorageKey(scope: 'public' | 'interns_os'): string {
  return `${ASSISTANT_POSITION_STORAGE_PREFIX}${scope}`;
}

function finiteNonNegative(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

/**
 * Clamps a position so the widget remains fully visible. If the widget is
 * larger than the viewport (for example a very narrow phone), the minimum
 * margin wins and the widget may overflow to the right/bottom; callers should
 * keep widget dimensions inside the viewport via responsive CSS.
 */
export function clampAssistantPosition(
  position: AssistantPosition,
  viewport: ViewportSize,
  element: ElementSize,
  margin = ASSISTANT_MIN_MARGIN
): AssistantPosition {
  const safeMargin = Math.max(0, margin);
  const maxLeft = Math.max(safeMargin, viewport.width - element.width - safeMargin);
  const maxTop = Math.max(safeMargin, viewport.height - element.height - safeMargin);

  return {
    left: Math.min(Math.max(safeMargin, position.left), maxLeft),
    top: Math.min(Math.max(safeMargin, position.top), maxTop)
  };
}

export function defaultAssistantPosition(
  viewport: ViewportSize,
  element: ElementSize,
  margin = ASSISTANT_EDGE_MARGIN
): AssistantPosition {
  return clampAssistantPosition(
    {
      left: viewport.width - element.width - margin,
      top: viewport.height - element.height - margin
    },
    viewport,
    element,
    margin
  );
}

export function parseAssistantPosition(raw: string | null | undefined): AssistantPosition | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { left?: unknown; top?: unknown };
    const left = finiteNonNegative(parsed?.left);
    const top = finiteNonNegative(parsed?.top);
    if (left === null || top === null) return null;
    return { left, top };
  } catch {
    return null;
  }
}

export function readStoredAssistantPosition(storageKey: string): AssistantPosition | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return parseAssistantPosition(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

export function storeAssistantPosition(storageKey: string, position: AssistantPosition): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(storageKey, JSON.stringify(position));
  } catch {
    // Storage can be unavailable in private browsing or restricted embeds.
  }
}

export function clearStoredAssistantPosition(storageKey: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage failures.
  }
}
