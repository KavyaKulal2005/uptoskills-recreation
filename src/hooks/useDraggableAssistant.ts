import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ASSISTANT_EDGE_MARGIN,
  ASSISTANT_MIN_MARGIN,
  AssistantAnchor,
  AssistantPosition,
  anchorFromRect,
  anchorFromTopLeft,
  assistantAnchorStorageKey,
  clampAssistantPosition,
  clearStoredAssistantAnchor,
  defaultAssistantAnchor,
  positionFromAnchor,
  readStoredAssistantAnchor,
  storeAssistantAnchor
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

type ReclampReason = 'size' | 'viewport';

function viewportSize(): Size {
  if (typeof window === 'undefined') return { width: 0, height: 0 };
  return { width: window.innerWidth, height: window.innerHeight };
}

/**
 * Makes a fixed-position assistant draggable with pointer and keyboard input.
 *
 * The user's last intentionally chosen location is stored as a viewport-space
 * centre anchor. That anchor is deliberately independent of the widget's
 * current dimensions, so switching between the launcher and the expanded
 * panel, opening, closing, rerendering or navigating never changes it. Only
 * an intentional drag/keyboard move writes a new anchor, plus a viewport
 * resize when safe clamping requires a boundary correction.
 */
export function useDraggableAssistant({
  scope,
  margin = ASSISTANT_EDGE_MARGIN,
  keyboardStep = 16
}: UseDraggableAssistantOptions): DraggableAssistant {
  const anchorStorageKey = assistantAnchorStorageKey(scope);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const movedRef = useRef(false);
  const positionRef = useRef<AssistantPosition | null>(null);
  const anchorRef = useRef<AssistantAnchor | null>(null);
  const [position, setPosition] = useState<AssistantPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const applyPosition = useCallback((next: AssistantPosition | null) => {
    // Keep refs in sync immediately so repeated reclamp/drag callbacks in the
    // same frame never recompute from a stale React state value.
    positionRef.current = next;
    setPosition(next);
  }, []);

  const elementSize = useCallback((): Size => {
    const rect = containerRef.current?.getBoundingClientRect();
    return { width: rect?.width ?? 0, height: rect?.height ?? 0 };
  }, []);

  const commitAnchor = useCallback((anchor: AssistantAnchor) => {
    anchorRef.current = anchor;
    storeAssistantAnchor(anchorStorageKey, anchor);
  }, [anchorStorageKey]);

  const syncFromAnchor = useCallback((reason: ReclampReason) => {
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;

    let anchor = anchorRef.current;
    if (!anchor) {
      const stored = readStoredAssistantAnchor(anchorStorageKey);
      anchor = stored ?? defaultAssistantAnchor(viewportSize(), element, margin);
      anchorRef.current = anchor;
      if (!stored) storeAssistantAnchor(anchorStorageKey, anchor);
    }

    const next = positionFromAnchor(anchor, element, viewportSize(), ASSISTANT_MIN_MARGIN);
    applyPosition(next);

    // A viewport size change may force a boundary correction. Persist only
    // that legitimate correction, never a launcher/panel dimension change.
    if (reason === 'viewport') {
      const clampedAnchor = anchorFromTopLeft(next, element);
      if (Math.abs(clampedAnchor.x - anchor.x) > 0.5 || Math.abs(clampedAnchor.y - anchor.y) > 0.5) {
        commitAnchor(clampedAnchor);
      }
    }
  }, [applyPosition, anchorStorageKey, commitAnchor, elementSize, margin]);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    syncFromAnchor('size');
  }, [syncFromAnchor]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onViewportChange = () => syncFromAnchor('viewport');
    const onSizeChange = () => syncFromAnchor('size');

    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(onSizeChange);
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      observer?.disconnect();
    };
  }, [syncFromAnchor]);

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
        // Only an intentional drag writes the user's chosen anchor.
        commitAnchor(anchorFromTopLeft(drag.latest, elementSize()));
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
  }, [applyPosition, commitAnchor, elementSize, isDragging]);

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
      commitAnchor(defaultAssistantAnchor(viewportSize(), element, margin));
      syncFromAnchor('size');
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

    const current = positionRef.current ?? positionFromAnchor(
      anchorRef.current ?? defaultAssistantAnchor(viewportSize(), element, margin),
      element,
      viewportSize(),
      ASSISTANT_MIN_MARGIN
    );
    const next = clampAssistantPosition(
      { left: current.left + dx, top: current.top + dy },
      viewportSize(),
      element,
      ASSISTANT_MIN_MARGIN
    );
    applyPosition(next);
    commitAnchor(anchorFromTopLeft(next, element));
  }, [applyPosition, commitAnchor, elementSize, keyboardStep, margin, syncFromAnchor]);

  const resetPosition = useCallback(() => {
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;
    clearStoredAssistantAnchor(anchorStorageKey);
    anchorRef.current = defaultAssistantAnchor(viewportSize(), element, margin);
    syncFromAnchor('size');
  }, [anchorStorageKey, elementSize, margin, syncFromAnchor]);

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
