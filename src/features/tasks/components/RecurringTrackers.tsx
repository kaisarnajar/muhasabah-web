'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { RecurringTracker } from '@prisma/client';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { addRecurringTracker, deleteRecurringTracker, updateRecurringLastDone } from '@/features/tasks/actions';
import { daysAgo } from '@/features/tasks/weeks';
import { getLocalDateString, getTodayDateString } from '@/lib/dateUtils';

/** Care that comes round now and then, such as a haircut, with how long ago it was last done. */
export default function RecurringTrackers({ initialTrackers }: { initialTrackers: RecurringTracker[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<RecurringTracker | null>(null);

  const save = (action: () => Promise<unknown>, done: string) => startTransition(async () => {
    try {
      await action();
      setIsAdding(false);
      setEditing(null);
      showToast(done, 'success');
      router.refresh();
    } catch {
      showToast('That was not saved. Try again.', 'error');
    }
  });

  return (
    <section>
      <div className="section-head">
        <h2>Last done</h2>
        <button type="button" className="secondary-btn" onClick={() => setIsAdding(true)}>
          <Plus size={18} /> Add
        </button>
      </div>

      <div className="entries two">
        {initialTrackers.map(tracker => (
          <div key={tracker.id} className="entry">
            <button type="button" className="entry-main" style={{ textAlign: 'left' }} onClick={() => setEditing(tracker)}>
              <span className="entry-title">{tracker.title}</span>
              <span className="entry-sub">{tracker.lastDone ? daysAgo(tracker.lastDone) : 'Not logged yet'}</span>
            </button>
            <button
              type="button"
              className="secondary-btn"
              disabled={isPending}
              onClick={() => save(() => updateRecurringLastDone(tracker.id, getTodayDateString()), `${tracker.title}: done today`)}
            >
              Done today
            </button>
          </div>
        ))}
      </div>
      {initialTrackers.length === 0 && <p className="empty">Nothing here yet.</p>}

      {isAdding && (
        <Dialog title="Keep track of" onClose={() => setIsAdding(false)}>
          <form
            onSubmit={e => {
              e.preventDefault();
              const title = String(new FormData(e.currentTarget).get('title')).trim();
              if (title) save(() => addRecurringTracker(title), 'Added');
            }}
          >
            <label className="field">
              Name
              <input name="title" className="search-input" placeholder="Haircut, car wash" autoFocus required />
            </label>
            <div className="dialog-actions"><button type="submit" className="primary-btn" disabled={isPending}>Add</button></div>
          </form>
        </Dialog>
      )}

      {editing && (
        <Dialog title={editing.title} onClose={() => setEditing(null)}>
          <form
            onSubmit={e => {
              e.preventDefault();
              const date = String(new FormData(e.currentTarget).get('date'));
              save(() => updateRecurringLastDone(editing.id, date || null), 'Saved');
            }}
          >
            <label className="field">
              Last done on
              <input
                type="date"
                name="date"
                className="search-input"
                defaultValue={editing.lastDone ? getLocalDateString(editing.lastDone, 'UTC') : ''}
                max={getTodayDateString()}
              />
              <small>Leave it empty to clear the date.</small>
            </label>
            <div className="dialog-actions" style={{ alignItems: 'center' }}>
              <span style={{ flex: 'none', marginRight: 'auto' }}>
                <DeleteConfirmButton
                  action={async () => {
                    await deleteRecurringTracker(editing.id);
                    setEditing(null);
                    router.refresh();
                  }}
                  title={`Delete ${editing.title}`}
                  message="It will no longer be tracked."
                />
              </span>
              <button type="submit" className="primary-btn" disabled={isPending}>Save</button>
            </div>
          </form>
        </Dialog>
      )}
    </section>
  );
}
