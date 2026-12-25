'use client';

import { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Dialog from './Dialog';

interface DeleteConfirmButtonProps {
  action: () => Promise<void> | void;
  title?: string;
  message?: string;
  /** Words on the button. Without them it is only the icon. */
  label?: string;
}

export default function DeleteConfirmButton({
  action, title = 'Delete this?', message = 'This cannot be undone.', label,
}: DeleteConfirmButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { showToast } = useToast();

  const handleConfirm = () => startTransition(async () => {
    try {
      await action();
      setIsOpen(false);
    } catch (error) {
      console.error(error);
      showToast('It was not deleted. Try again.', 'error');
    }
  });

  return (
    <>
      <button
        type="button"
        className={label ? 'danger-btn' : 'icon-btn'}
        onClick={e => { e.stopPropagation(); setIsOpen(true); }}
        aria-label={label ? undefined : title}
      >
        <Trash2 size={18} /> {label}
      </button>
      {isOpen && (
        <Dialog title={title} onClose={() => setIsOpen(false)} width={420}>
          <p>{message}</p>
          <div className="dialog-actions">
            <button type="button" className="secondary-btn" onClick={() => setIsOpen(false)} disabled={isPending}>Cancel</button>
            <button type="button" className="danger-btn" onClick={handleConfirm} disabled={isPending}>
              {isPending ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
