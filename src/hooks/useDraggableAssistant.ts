import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ASSISTANT_EDGE_MARGIN,
  ASSISTANT_MIN_MARGIN,
  AssistantPosition,
  assistantPositionStorageKey,
  clampAssistantPosition,
  clearStoredAssistantPosition,
  defaultAssistantPosition,
  readStoredAssistantPosition,
  storeAssistantPosition
} from '../services/assistantPosition';

export type AssistantScope = 'public' | 'interns_os';

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  startLeft: number;
  startTop: number;
  latest: AssistantPosition;
  moved: boolean;
}

interface UseDraggableAssistantOptions {
  scope: AssistantScope;
  margin?: number;
  keyboardStep?: number;
}

export interface DraggableAssistant {
  containerRef: React.RefObject<HTMLDivElement>;
  style: React.CSSProperties;
  isDragging: boolean;
  position: AssistantPosition | null;
  startDrag: (event: React.PointerEvent<HTMLElement>) => void;
  consumeDrag: () => boolean;
  handleKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  resetPosition: () => void;
}

interface Size { width: number; height: number }

function viewportSize(): Size {
  if (typeof window === 'undefined') return { width: 0, height: 0 };
  return { width: window.innerWidth, height: window.innerHeight };
}

/**
 * Makes a fixed-position assistant draggable with pointer and keyboard input.
 *
 * - The chosen position survives refreshes and route changes via localStorage.
 * - The widget is clamped to the viewport on resize and when it changes size.
 * - When the launcher/panel dimensions change, the previous top-left position
 *   is translated so the same visual corner is preserved before clamping.
 * - The drag handle is a real button; Arrow keys move it and Home resets it.
 * - A click that did not move the widget is still treated as an activation by
 *   the caller through consumeDrag().
 */
export function useDraggableAssistant({
  scope,
  margin = ASSISTANT_EDGE_MARGIN,
  keyboardStep = 16
}: UseDraggableAssistantOptions): DraggableAssistant {
  const storageKey = assistantPositionStorageKey(scope);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const movedRef = useRef(false);
  const positionRef = useRef<AssistantPosition | null>(null);
  const [position, setPosition] = useState<AssistantPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const previousElementSizeRef = useRef<Size | null>(null);

  const applyPosition = useCallback((next: AssistantPosition | null) => {
    // Keep the ref in sync immediately so repeated reclamp/drag callbacks in
    // the same frame never recompute from a stale React state value.
    positionRef.current = next;
    setPosition(next);
  }, []);

  const elementSize = useCallback((): Size => {
    const rect = containerRef.current?.getBoundingClientRect();
    return { width: rect?.width ?? 0, height: rect?.height ?? 0 };
  }, []);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;

    const stored = readStoredAssistantPosition(storageKey);
    const next = stored
      ? clampAssistantPosition(stored, viewportSize(), element, ASSISTANT_MIN_MARGIN)
      : defaultAssistantPosition(viewportSize(), element, margin);
    previousElementSizeRef.current = { width: element.width, height: element.height };
    applyPosition(next);
  }, [applyPosition, elementSize, margin, storageKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reclamp = () => {
      const element = elementSize();
      if (element.width === 0 || element.height === 0) return;

      const current = positionRef.current;
      if (!current) {
        previousElementSizeRef.current = { width: element.width, height: element.height };
        return;
      }

      const previous = previousElementSizeRef.current;
      let candidate = current;
      if (previous && (previous.width !== element.width || previous.height !== element.height)) {
        // Preserve the widget's visual anchor when launcher/panel dimensions
        // change, or when a responsive breakpoint changes its dimensions.
        candidate = {
          left: current.left + (previous.width - element.width),
          top: current.top + (previous.height - element.height)
        };
      }

      const next = clampAssistantPosition(candidate, viewportSize(), element, ASSISTANT_MIN_MARGIN);
      previousElementSizeRef.current = { width: element.width, height: element.height };
      applyPosition(next);
    };

    window.addEventListener('resize', reclamp);
    window.addEventListener('orientationchange', reclamp);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(reclamp);
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', reclamp);
      window.removeEventListener('orientationchange', reclamp);
      observer?.disconnect();
    };
  }, [applyPosition, elementSize]);

  useEffect(() => {
    if (!isDragging || typeof window === 'undefined') return;

    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        drag.moved = true;
        movedRef.current = true;
      }

      const next = clampAssistantPosition(
        { left: drag.startLeft + dx, top: drag.startTop + dy },
        viewportSize(),
        elementSize(),
        ASSISTANT_MIN_MARGIN
      );
      drag.latest = next;
      applyPosition(next);
    };

    const endDrag = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;

      if (drag.moved) {
        storeAssistantPosition(storageKey, drag.latest);
      }
      dragRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, [applyPosition, elementSize, isDragging, storageKey]);

  const startDrag = useCallback((event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0 && event.pointerType !== 'touch') return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startLeft: rect.left,
      startTop: rect.top,
      latest: { left: rect.left, top: rect.top },
      moved: false
    };
    movedRef.current = false;
    setIsDragging(true);

    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Pointer capture is best-effort; window listeners still track the drag.
    }
  }, []);

  const consumeDrag = useCallback((): boolean => {
    const moved = movedRef.current;
    movedRef.current = false;
    return moved;
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Home') {
      event.preventDefault();
      const element = elementSize();
      if (element.width === 0 || element.height === 0) return;
      const next = defaultAssistantPosition(viewportSize(), element, margin);
      applyPosition(next);
      clearStoredAssistantPosition(storageKey);
      return;
    }

    let dx = 0;
    let dy = 0;
    const step = event.shiftKey ? keyboardStep * 3 : keyboardStep;

    if (event.key === 'ArrowLeft') dx = -step;
    else if (event.key === 'ArrowRight') dx = step;
    else if (event.key === 'ArrowUp') dy = -step;
    else if (event.key === 'ArrowDown') dy = step;
    else return;

    event.preventDefault();
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;

    const current = positionRef.current ?? defaultAssistantPosition(viewportSize(), element, margin);
    const next = clampAssistantPosition(
      { left: current.left + dx, top: current.top + dy },
      viewportSize(),
      element,
      ASSISTANT_MIN_MARGIN
    );
    applyPosition(next);
    storeAssistantPosition(storageKey, next);
  }, [applyPosition, elementSize, keyboardStep, margin, storageKey]);

  const resetPosition = useCallback(() => {
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;
    const next = defaultAssistantPosition(viewportSize(), element, margin);
    applyPosition(next);
    clearStoredAssistantPosition(storageKey);
  }, [applyPosition, elementSize, margin, storageKey]);

  return {
    containerRef,
    style: position
      ? { left: `${position.left}px`, top: `${position.top}px` }
      : { right: `${margin}px`, bottom: `${margin}px` },
    isDragging,
    position,
    startDrag,
    consumeDrag,
    handleKeyDown,
    resetPosition
  };
}
