import type { ReactNode } from 'react';
import { JournalCategory } from '@prisma/client';
import { PREDEFINED_TOPICS, RELIGIOUS_TOPICS, WORK_TYPES, MISC_ACTIVITIES } from './constants';

export interface EntryFields {
  content: string;
  /** A listed topic, 'OTHER' for the free text in `subject`, or empty. */
  topic: string;
  subject: string;
  project: string;
  ticketId: string;
  workType: string;
  duration: string;
  location: string;
  activity: string;
  tag: string;
  date: string;
}

export const EMPTY_FIELDS: EntryFields = {
  content: '', topic: '', subject: '', project: '', ticketId: '', workType: 'Feature',
  duration: '', location: '', activity: 'Other', tag: '', date: '',
};

export function topicsFor(category: JournalCategory): string[] {
  return category === 'RELIGIOUS' ? RELIGIOUS_TOPICS : PREDEFINED_TOPICS;
}

const inputStyle = { width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px' };
const boxedInputStyle = {
  ...inputStyle,
  padding: '10px 14px',
  backgroundColor: 'var(--c-surface-container-high)',
  border: '1px solid var(--c-outline-variant)',
};
const rowStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' };

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--c-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

interface EntryFormFieldsProps {
  category: JournalCategory;
  fields: EntryFields;
  onChange: (changes: Partial<EntryFields>) => void;
  contentPlaceholder?: string;
  autoFocusContent?: boolean;
}

export default function EntryFormFields({
  category, fields, onChange, contentPlaceholder, autoFocusContent,
}: EntryFormFieldsProps) {
  const textInput = (name: keyof EntryFields, placeholder: string) => (
    <input
      type="text"
      placeholder={placeholder}
      value={fields[name]}
      onChange={(e) => onChange({ [name]: e.target.value })}
      className="search-input"
      style={inputStyle}
    />
  );

  const select = (name: keyof EntryFields, options: ReactNode) => (
    <select
      value={fields[name]}
      onChange={(e) => onChange({ [name]: e.target.value })}
      className="search-input"
      style={boxedInputStyle}
    >
      {options}
    </select>
  );

  const optionsOf = (values: string[]) => values.map(value => <option key={value} value={value}>{value}</option>);

  return (
    <>
      <Field label="Date">
        <input
          type="date"
          value={fields.date}
          onChange={(e) => onChange({ date: e.target.value })}
          className="search-input"
          style={boxedInputStyle}
          required
        />
      </Field>

      {(category === 'LEARNING' || category === 'RELIGIOUS') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Field label="Subject / Topic (Optional)">
            {select('topic', (
              <>
                <option value="">Select a topic (Optional)</option>
                {optionsOf(topicsFor(category))}
                <option value="OTHER">Other...</option>
              </>
            ))}
          </Field>

          {fields.topic === 'OTHER' && (
            <Field label="Enter Custom Topic">
              {textInput('subject', category === 'RELIGIOUS' ? 'e.g. Surah Al-Kahf Tafseer, Tajweed rules' : 'e.g. Next.js, System Design')}
            </Field>
          )}
        </div>
      )}

      {category === 'RELIGIOUS' && (
        <Field label="Subject / Topic (Optional)">
          {textInput('subject', 'e.g. Tafseer, Seerah, Hadith, Fiqh')}
        </Field>
      )}

      {category === 'OFFICE' && (
        <>
          <div style={rowStyle}>
            <Field label="Project (Optional)">{textInput('project', 'e.g. Payment Gateway')}</Field>
            <Field label="Work Type">{select('workType', optionsOf(WORK_TYPES))}</Field>
          </div>
          <div style={rowStyle}>
            <Field label="Ticket ID (Optional)">{textInput('ticketId', 'e.g. JIRA-4021')}</Field>
            <Field label="Duration (Optional)">{textInput('duration', 'e.g. 2.5h, 45m')}</Field>
          </div>
        </>
      )}

      {category === 'MISC' && (
        <>
          <div style={rowStyle}>
            <Field label="Location / Place (Optional)">{textInput('location', 'e.g. Bengaluru, Nandi Hills')}</Field>
            <Field label="Activity Type">{select('activity', optionsOf(MISC_ACTIVITIES))}</Field>
          </div>
          <Field label="Tag / Occasion (Optional)">
            {textInput('tag', 'e.g. two days trip, dinner outside, weekend outing')}
          </Field>
        </>
      )}

      <Field label="Description">
        <textarea
          placeholder={contentPlaceholder}
          value={fields.content}
          onChange={(e) => onChange({ content: e.target.value })}
          className="search-input"
          style={{ width: '100%', borderRadius: '10px', resize: 'vertical', minHeight: '120px', lineHeight: 1.6 }}
          required
          autoFocus={autoFocusContent}
        />
      </Field>
    </>
  );
}
