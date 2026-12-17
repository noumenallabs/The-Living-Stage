"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { X } from "@/components/ui/icons";
import type { Locale } from "@/lib/i18n/strings";
import { prefersReducedMotion } from "@/styles/motion";

const DISMISS_THRESHOLD_PX = 80;

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  id: string;
  title: string;
  closeLabel: string;
  locale: Locale;
  returnFocusRef?: RefObject<HTMLElement | null>;
  maxWidthClass?: string;
  children: ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  id,
  title,
  closeLabel,
  locale,
  returnFocusRef,
  maxWidthClass = "max-w-lg",
  children,
}: BottomSheetProps) {
  "use no memo";
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dragStartY = useRef<number | null>(null);
  const dragOffset = useRef(0);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Body scroll lock, Escape close, Tab focus trap, and focus restoration.
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    const restoreEl = returnFocusRef?.current ?? null;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (ev.key !== "Tab") return;
      const sheet = sheetRef.current;
      if (!sheet) return;
      const focusables = sheet.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;
      if (ev.shiftKey) {
        if (active === first || !sheet.contains(active)) {
          ev.preventDefault();
          last.focus();
        }
      } else if (active === last || !sheet.contains(active)) {
        ev.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      restoreEl?.focus();
    };
  }, [open, returnFocusRef]);

  const handlePointerDown = (ev: PointerEvent<HTMLDivElement>) => {
    if (ev.button !== 0 && ev.pointerType === "mouse") return;
    if ((ev.target as HTMLElement).closest("button, a, input, select")) return;
    dragStartY.current = ev.clientY;
    dragOffset.current = 0;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    if (sheetRef.current) sheetRef.current.dataset.dragging = "true";
  };

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const dy = Math.max(0, ev.clientY - dragStartY.current);
    dragOffset.current = dy;
    if (sheetRef.current && !prefersReducedMotion()) {
      sheetRef.current.style.transform = `translate3d(0, ${dy}px, 0)`;
    }
  };

  const finishDrag = (ev: PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const dy = dragOffset.current;
    dragStartY.current = null;
    dragOffset.current = 0;
    if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
      ev.currentTarget.releasePointerCapture(ev.pointerId);
    }
    const sheet = sheetRef.current;
    if (sheet) {
      delete sheet.dataset.dragging;
      sheet.style.transform = "";
    }
    if (dy > DISMISS_THRESHOLD_PX) {
      onClose();
    }
  };

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60]">
      <div
        aria-hidden="true"
        data-sheet-backdrop=""
        onClick={onClose}
        className="mobile-sheet-backdrop fixed inset-0 bg-backdrop backdrop-blur-xs"
      />
      <div
        ref={sheetRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`mobile-sheet site-dock fixed inset-x-0 bottom-0 z-[60] mx-auto max-h-[85svh] overflow-y-auto ${maxWidthClass} rounded-t-2xl border-t border-line-strong bg-surface px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] shadow-2xl md:bottom-4 md:rounded-2xl md:border md:pb-6`}
      >
        <div
          data-sheet-handle=""
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="touch-none select-none"
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-fg/25" aria-hidden="true" />
          <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
            <span className="display-serif text-xl text-fg" lang={locale}>
              {title}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="native-press touch-target inline-flex items-center justify-center rounded-full border border-line text-fg hover:text-accent-strong"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
