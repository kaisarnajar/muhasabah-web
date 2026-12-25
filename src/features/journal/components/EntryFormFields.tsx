'use client';

import { useState } from 'react';
import type { JournalCategory, JournalEntry } from '@prisma/client';
import { getTodayDateString } from '@/lib/dateUtils';
import { MISC_ACTIVITIES, PREDEFINED_TOPICS, RELIGIOUS_TOPICS, WORK_TYPES } from './constants';

const OTHER = 'OTHER';

const optionsOf = (values: string[], saved?: string | null) =>
  (saved && !values.includes(saved) ? [saved, ...values] : values).map(value => <option key={value} value={value}>{value}</option>);

/** What was learnt: one of the listed topics, or any words of your own. */
function TopicField({ topics, saved }: { topics: string[]; saved: string }) {
  const isListed = saved === '' || topics.includes(saved);
  const [topic, setTopic] = useState(isListed ? saved : OTHER);
  return (
    <>
      <label className="field">
        Topic (optional)
        <select name={topic === OTHER ? undefined : 'subject'} className="search-input" value={topic} onChange={e => setTopic(e.target.value)}>
          <option value="">No topic</option>
          {optionsOf(topics)}
          <option value={OTHER}>Something else</option>
        </select>
      </label>
      {topic === OTHER && (
        <label className="field">
          Your topic
          <input name="subject" className="search-input" defaultValue={isListed ? '' : saved} />
        </label>
      )}
    </>
  );
}

/** The fields of a journal entry; which ones depends on the journal. */
export default function EntryFormFields({ category, entry }: { category: JournalCategory; entry?: JournalEntry }) {
  return (
    <>
      <label className="field">
        {category === 'LEARNING' || category === 'RELIGIOUS' ? 'What did you learn?' : 'What did you do?'}
        <textarea name="content" className="search-input" rows={6} defaultValue={entry?.content} required autoFocus={!entry} />
      </label>

      {(category === 'LEARNING' || category === 'RELIGIOUS') && (
        <TopicField topics={category === 'RELIGIOUS' ? RELIGIOUS_TOPICS : PREDEFINED_TOPICS} saved={entry?.subject ?? ''} />
      )}

      {category === 'OFFICE' && (
        <>
          <div className="pair">
            <label className="field">
              Project (optional)
              <input name="project" className="search-input" defaultValue={entry?.project ?? ''} />
            </label>
            <label className="field">
              Kind of work
              <select name="workType" className="search-input" defaultValue={entry?.workType || 'Feature'}>{optionsOf(WORK_TYPES, entry?.workType)}</select>
            </label>
          </div>
          <div className="pair">
            <label className="field">
              Ticket (optional)
              <input name="ticketId" className="search-input" defaultValue={entry?.ticketId ?? ''} />
            </label>
            <label className="field">
              Time spent (optional)
              <input name="duration" className="search-input" defaultValue={entry?.duration ?? ''} placeholder="2.5h or 45m" />
            </label>
          </div>
        </>
      )}

      {category === 'MISC' && (
        <>
          <div className="pair">
            <label className="field">
              Place (optional)
              <input name="location" className="search-input" defaultValue={entry?.location ?? ''} />
            </label>
            <label className="field">
              Activity
              <select name="activity" className="search-input" defaultValue={entry?.activity || 'Other'}>{optionsOf(MISC_ACTIVITIES, entry?.activity)}</select>
            </label>
          </div>
          <label className="field">
            Occasion (optional)
            <input name="tag" className="search-input" defaultValue={entry?.tag ?? ''} placeholder="Weekend trip, dinner outside" />
          </label>
        </>
      )}

      <label className="field">
        Date
        <input name="date" type="date" className="search-input" defaultValue={entry ? new Date(entry.date).toISOString().slice(0, 10) : getTodayDateString()} required />
      </label>
    </>
  );
}
