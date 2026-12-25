'use client';

import { useTransition } from 'react';
import { Pin } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

/** Keeps something at the top of its list. */
export default function PinButton({ isPinned, onToggle }: { isPinned: boolean; onToggle: () => Promise<unknown> }) {
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const handleClick = () => startTransition(async () => {
    try {
      await onToggle();
    } catch {
      showToast('The pin was not changed. Try again.', 'error');
    }
  });

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={isPinned}
      aria-label={isPinned ? 'Unpin' : 'Pin to the top'}
      style={isPinned ? { color: 'var(--c-primary)' } : undefined}
    >
      <Pin size={18} fill={isPinned ? 'currentColor' : 'none'} />
    </button>
  );
}
