"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** Click-drag to pan horizontally + edge blur when more content exists. */
export function DragScrollFade({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    startScroll: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const [edges, setEdges] = useState({ left: false, right: false });

  const updateEdges = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({
      left: el.scrollLeft > 2,
      right: max > 2 && el.scrollLeft < max - 2,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    updateEdges();
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", updateEdges, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", updateEdges);
    };
  }, [updateEdges, children]);

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select, [data-no-pan]")) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current;
    const el = ref.current;
    if (!state || state.pointerId !== e.pointerId || !el) return;
    const dx = e.clientX - state.startX;
    if (Math.abs(dx) <= 6) return;
    if (!state.moved) {
      state.moved = true;
      el.setPointerCapture(e.pointerId);
    }
    el.scrollLeft = state.startScroll - dx;
    e.preventDefault();
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current;
    const el = ref.current;
    if (!state || state.pointerId !== e.pointerId) return;
    if (state.moved) {
      suppressClick.current = true;
      try {
        el?.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
    }
    drag.current = null;
  }

  function onClickCapture(e: ReactMouseEvent<HTMLDivElement>) {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  }

  return (
    <div className={cn("relative", className)}>
      <div
        ref={ref}
        className={cn(
          "cursor-grab overflow-x-auto overflow-y-hidden py-2 active:cursor-grabbing",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        {children}
      </div>

      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-10 w-16 transition-opacity",
          "bg-gradient-to-r from-background via-background/80 to-transparent",
          "backdrop-blur-[1.5px] [mask-image:linear-gradient(to_right,black,transparent)]",
          edges.left ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 z-10 w-16 transition-opacity",
          "bg-gradient-to-l from-background via-background/80 to-transparent",
          "backdrop-blur-[1.5px] [mask-image:linear-gradient(to_left,black,transparent)]",
          edges.right ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
