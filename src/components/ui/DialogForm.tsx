'use client';

import { useState, type ReactNode } from 'react';
import { useToast } from '@/context/ToastContext';

interface DialogFormProps {
  /** Saves the fields by their names. What was typed stays when it throws. */
  onSave: (data: FormData) => Promise<unknown>;
  onClose: () => void;
  saveLabel?: string;
  children: ReactNode;
}

/** The form inside a dialog: it saves, says so and closes. */
export default function DialogForm({ onSave, onClose, saveLabel = 'Save', children }: DialogFormProps) {
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      await onSave(new FormData(e.currentTarget));
      showToast('Saved.', 'success');
      onClose();
    } catch (error) {
      console.error(error);
      showToast('It was not saved. Try again.', 'error');
      setIsSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      {children}
      <div className="dialog-actions">
        <button type="button" className="secondary-btn" onClick={onClose} disabled={isSaving}>Cancel</button>
        <button type="submit" className="primary-btn" disabled={isSaving}>{isSaving ? 'Saving…' : saveLabel}</button>
      </div>
    </form>
  );
}
