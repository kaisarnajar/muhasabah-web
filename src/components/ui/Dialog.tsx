'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface DialogProps {
  title: ReactNode;
  /** A line under the title. */
  note?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  width?: number;
}

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

/** The one dialog of the app: closes with Escape, the cross or a press outside, and keeps the keyboard inside. */
export default function Dialog({ title, note, onClose, children, width = 480 }: DialogProps) {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    if (!box.current?.contains(opener)) box.current?.focus();
    return () => opener?.focus?.();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // A dialog opened from this one is its React child, so its keys arrive here as well.
    e.stopPropagation();
    if (e.key === 'Escape') close.current();
    if (e.key !== 'Tab' || !box.current) return;
    const stops = box.current.querySelectorAll<HTMLElement>(FOCUSABLE);
    const [first, last] = [stops[0], stops[stops.length - 1]];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="dialog-back"
      onMouseDown={e => { if (e.target === e.currentTarget) close.current(); }}
      onClick={e => e.stopPropagation()}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={box}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ maxWidth: width }}
      >
        <header>
          <div>
            <h2 id={titleId}>{title}</h2>
            {note && <p>{note}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  );
}
