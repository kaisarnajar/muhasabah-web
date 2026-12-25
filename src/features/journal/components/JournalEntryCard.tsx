'use client';

import { useState } from 'react';
import { JournalEntry, JournalCategory } from '@prisma/client';
import { Pin } from 'lucide-react';
import { togglePinJournalEntry } from '@/features/journal/actions';
import { useToast } from '@/context/ToastContext';

interface Props {
  entry: JournalEntry;
  category: JournalCategory;
  onClick: (entry: JournalEntry) => void;
}

/** What an entry is about, and the small facts beside its date. */
function describe(entry: JournalEntry, category: JournalCategory): { title: string; facts: Array<string | null> } {
  switch (category) {
    case 'OFFICE':
      return { title: entry.project || 'General work', facts: [entry.workType, entry.ticketId, entry.duration] };
    case 'MISC':
      return { title: entry.location || 'Everyday', facts: [entry.activity, entry.tag] };
    default:
      return { title: entry.subject || 'General', facts: [] };
  }
}

export default function JournalEntryCard({ entry, category, onClick }: Props) {
  const { showToast } = useToast();
  const [isPinning, setIsPinning] = useState(false);
  const { title, facts } = describe(entry, category);
  const date = new Date(entry.date || entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const handleTogglePin = async () => {
    setIsPinning(true);
    try {
      await togglePinJournalEntry(entry.id);
      showToast(entry.isPinned ? 'Unpinned' : 'Pinned to the top', 'success');
    } catch {
      showToast('The pin was not changed. Try again.', 'error');
    } finally {
      setIsPinning(false);
    }
  };

  return (
    <article className="entry" style={{ alignItems: 'flex-start', padding: '18px 0' }}>
      <button type="button" className="entry-main" style={{ textAlign: 'left' }} onClick={() => onClick(entry)}>
        <span className="entry-title">{title}</span>
        <span className="entry-sub">{[date, ...facts].filter(Boolean).join(', ')}</span>
        <span className="clamp" style={{ marginTop: '8px', fontSize: '15px', lineHeight: 1.55, overflowWrap: 'anywhere' }}>
          {entry.content}
        </span>
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={handleTogglePin}
        disabled={isPinning}
        aria-pressed={entry.isPinned}
        aria-label={entry.isPinned ? 'Unpin' : 'Pin to the top'}
        style={{ marginTop: '-8px', color: entry.isPinned ? 'var(--c-primary)' : undefined }}
      >
        <Pin size={18} fill={entry.isPinned ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}
