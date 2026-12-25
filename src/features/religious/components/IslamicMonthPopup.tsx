import Dialog from '@/components/ui/Dialog';
import { ISLAMIC_EVENTS_DATA, MONTH_DETAILS, type EventCategory } from '@/lib/islamicEvents';

const CATEGORY_LABELS: Record<EventCategory, string> = {
  EID: 'Major Eid',
  SUNNAH_FAST: 'Sunnah fasting',
  SPECIAL_NIGHT: 'Night of worship',
  HISTORICAL: 'Historical event',
  SACRED_MONTH: 'Sacred month',
};

export default function IslamicMonthPopup({ monthNum, onClose }: { monthNum: number; onClose: () => void }) {
  const month = MONTH_DETAILS[monthNum];
  const events = ISLAMIC_EVENTS_DATA.filter(event => event.monthNum === monthNum);

  return (
    <Dialog title={month.name} note={month.isSacred ? 'Sacred month' : undefined} onClose={onClose} width={600}>
      <p>{month.overview}</p>
      {events.map(event => (
        <div key={event.id} style={{ padding: '18px 0', borderBottom: '1px solid var(--c-outline-variant)' }}>
          <p className="entry-title">{event.dayLabel}: {event.title}</p>
          <p className="entry-sub">{CATEGORY_LABELS[event.category]}</p>
          <p style={{ marginTop: '6px' }}>{event.description}</p>
        </div>
      ))}
      {events.length === 0 && <p className="empty">No widely observed dates in this month.</p>}
    </Dialog>
  );
}
