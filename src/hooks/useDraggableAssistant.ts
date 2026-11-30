import React, { useRef } from 'react';

export type AssistantScope = 'public' | 'interns_os';

interface UseDraggableAssistantOptions {
  scope: AssistantScope;
  margin?: number;
  keyboardStep?: number;
}

export interface DraggableAssistant {
  containerRef: React.RefObject<HTMLDivElement>;
  style: React.CSSProperties;
  isDragging: boolean;
  position: null;
  startDrag: (event: React.PointerEvent<HTMLElement>) => void;
  consumeDrag: () => boolean;
  handleKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  resetPosition: () => void;
}

/**
 * Provides a stationary fixed-position assistant anchored to the bottom-right
 * corner. Dragging has been intentionally removed: the assistant button never
 * moves when touched, swiped, or dragged.
 *
 * The original DraggableAssistant interface is fully preserved so that
 * PublicAIAssistant and InternsOSAIAssistant compile without changes.
 */
export function useDraggableAssistant({
  // scope, margin, and keyboardStep kept in signature for interface compatibility
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  scope: _scope,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  margin: _margin,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  keyboardStep: _keyboardStep,
}: UseDraggableAssistantOptions): DraggableAssistant {
  const containerRef = useRef<HTMLDivElement>(null);

  return {
    containerRef,
    style: {
      position: 'fixed',
      bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)',
      right: 'calc(env(safe-area-inset-right, 0px) + 1rem)',
    },
    isDragging: false,
    position: null,
    startDrag: () => { /* no-op: dragging disabled */ },
    consumeDrag: () => false,
    handleKeyDown: () => { /* no-op: keyboard repositioning disabled */ },
    resetPosition: () => { /* no-op: position is always fixed */ },
  };
}
