'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { JournalCategory } from '@prisma/client';
import { addJournalEntry } from '@/actions/index';
import EntryFormFields, { EMPTY_FIELDS } from './EntryFormFields';
import { useToast } from '@/context/ToastContext';

const TITLES: Partial<Record<JournalCategory, string>> = {
  OFFICE: 'Log Office Work',
  LEARNING: 'What did I learn today?',
  RELIGIOUS: 'Log Religious Learning',
  MISC: 'Log Life Event',
};

const CONTENT_PLACEHOLDERS: Partial<Record<JournalCategory, string>> = {
  OFFICE: 'Write about what work you accomplished...',
  MISC: 'Describe your activity (e.g. Went for dining, sightseeing...)',
};

/** Today in local time as YYYY-MM-DD; toISOString alone could give the day before. */
function localToday(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  category: JournalCategory;
  onSuccess: () => void;
}

export default function AddEntryModal({ isOpen, onClose, category, onSuccess }: Props) {
  const { showToast } = useToast();
  const [fields, setFields] = useState(() => ({ ...EMPTY_FIELDS, date: localToday() }));
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleAdd = async () => {
    if (!fields.content.trim()) return;
    setLoading(true);
    try {
      const formData = new FormData();
      const append = (name: string, value: string) => {
        if (value.trim()) formData.append(name, value.trim());
      };

      formData.append('content', fields.content);
      formData.append('category', category);
      append('date', fields.date);

      if (category === 'LEARNING') {
        append('subject', fields.topic === 'OTHER' ? fields.subject : fields.topic);
      }
      if (category === 'RELIGIOUS') {
        append('subject', fields.topic && fields.topic !== 'OTHER' ? fields.topic : fields.subject);
      }
      if (category === 'OFFICE') {
        append('project', fields.project);
        append('ticketId', fields.ticketId);
        append('workType', fields.workType);
        append('duration', fields.duration);
      }
      if (category === 'MISC') {
        append('location', fields.location);
        append('activity', fields.activity);
        append('tag', fields.tag);
      }

      await addJournalEntry(formData);
      setFields({ ...EMPTY_FIELDS, date: localToday() });

      showToast('Entry added successfully!', 'success');
      onSuccess();
    } catch (error) {
      console.error(error);
      showToast('Failed to add entry', 'error');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '16px', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--c-outline-variant)', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 className="text-headline-sm" style={{ margin: 0, fontWeight: 700 }}>
            {TITLES[category] ?? 'New Journal Entry'}
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-on-surface-variant)' }}><X size={20} /></button>
        </div>

        <EntryFormFields
          category={category}
          fields={fields}
          onChange={(changes) => setFields(current => ({ ...current, ...changes }))}
          contentPlaceholder={CONTENT_PLACEHOLDERS[category] ?? 'Write entry details...'}
          autoFocusContent
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--c-outline-variant)', paddingTop: '16px', marginTop: '4px' }}>
          <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: '8px', backgroundColor: 'transparent', color: 'var(--c-on-surface-variant)', border: '1px solid var(--c-outline-variant)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleAdd} className="primary-btn" disabled={loading} style={{ padding: '10px 24px', borderRadius: '8px' }}>{loading ? 'Saving...' : 'Save Entry'}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
