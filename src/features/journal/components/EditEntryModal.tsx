'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { JournalCategory, JournalEntry } from '@prisma/client';
import { editJournalEntry } from '@/actions/index';
import EntryFormFields, { EMPTY_FIELDS, topicsFor, type EntryFields } from './EntryFormFields';
import { useToast } from '@/context/ToastContext';

function fieldsOf(entry: JournalEntry, category: JournalCategory): EntryFields {
  const subject = entry.subject || '';
  const isListed = topicsFor(category).includes(subject);
  return {
    content: entry.content,
    topic: isListed || !subject ? subject : 'OTHER',
    // Religious entries always show the subject box, so it is filled for a listed topic too.
    subject: isListed && category !== 'RELIGIOUS' ? '' : subject,
    project: entry.project || '',
    ticketId: entry.ticketId || '',
    workType: entry.workType || EMPTY_FIELDS.workType,
    duration: entry.duration || '',
    location: entry.location || '',
    activity: entry.activity || EMPTY_FIELDS.activity,
    tag: entry.tag || '',
    date: entry.date ? new Date(entry.date).toISOString().split('T')[0] : '',
  };
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  category: JournalCategory;
  selectedEntry: JournalEntry | null;
  onSuccess: () => void;
}

export default function EditEntryModal({ isOpen, onClose, category, selectedEntry, onSuccess }: Props) {
  const { showToast } = useToast();

  const [fields, setFields] = useState(EMPTY_FIELDS);

  useEffect(() => {
    if (isOpen && selectedEntry) setFields(fieldsOf(selectedEntry, category));
  }, [isOpen, selectedEntry, category]);

  if (!isOpen || !selectedEntry) return null;

  const handleEdit = async () => {
    try {
      const hasTopic = category === 'LEARNING' || category === 'RELIGIOUS';
      const isOffice = category === 'OFFICE';
      const isMisc = category === 'MISC';
      const topic = fields.topic === 'OTHER' ? fields.subject.trim() : fields.topic;

      await editJournalEntry(
        selectedEntry.id,
        fields.content,
        hasTopic ? topic || null : null,
        isOffice ? fields.project.trim() || null : null,
        isOffice ? fields.ticketId.trim() || null : null,
        isOffice ? fields.workType : null,
        isOffice ? fields.duration.trim() || null : null,
        isMisc ? fields.location.trim() || null : null,
        isMisc ? fields.activity : null,
        isMisc ? fields.tag.trim() || null : null,
        fields.date || null
      );

      showToast('Entry updated!', 'success');
      onSuccess();
    } catch (error) {
      console.error(error);
      showToast('Failed to update entry', 'error');
    }
  };

  return createPortal(
    <div
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1010, padding: '16px', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--c-outline-variant)', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 className="text-headline-sm" style={{ margin: 0, fontWeight: 700 }}>Edit Entry</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-on-surface-variant)' }}><X size={20} /></button>
        </div>

        <EntryFormFields
          category={category}
          fields={fields}
          onChange={(changes) => setFields(current => ({ ...current, ...changes }))}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--c-outline-variant)', paddingTop: '16px', marginTop: '4px' }}>
          <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: '8px', backgroundColor: 'transparent', color: 'var(--c-on-surface-variant)', border: '1px solid var(--c-outline-variant)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button
            onClick={handleEdit}
            className="primary-btn" style={{ padding: '10px 24px', borderRadius: '8px' }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
