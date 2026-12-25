import type { JournalEntry, JournalCategory } from '@prisma/client';
import { togglePinJournalEntry } from '@/features/journal/actions';
import PinButton from '@/components/ui/PinButton';

interface Props {
  entry: JournalEntry;
  category: JournalCategory;
  onClick: () => void;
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
  const { title, facts } = describe(entry, category);
  const date = new Date(entry.date || entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <article className="entry" style={{ alignItems: 'flex-start', padding: '18px 0' }}>
      <button type="button" className="entry-main" style={{ textAlign: 'left' }} onClick={onClick}>
        <span className="entry-title">{title}</span>
        <span className="entry-sub">{[date, ...facts].filter(Boolean).join(', ')}</span>
        <span className="clamp" style={{ marginTop: '8px', fontSize: '15px', lineHeight: 1.55, overflowWrap: 'anywhere' }}>
          {entry.content}
        </span>
      </button>
      <PinButton isPinned={entry.isPinned} onToggle={() => togglePinJournalEntry(entry.id)} />
    </article>
  );
}
