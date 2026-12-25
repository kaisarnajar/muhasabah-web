import { RelapseLog } from '@prisma/client';
import Pager from '@/components/ui/Pager';

interface LogListProps {
  paginatedLogs: RelapseLog[];
  setSelectedLog: (log: RelapseLog) => void;
  currentPage: number;
  totalPages: number;
  setCurrentPage: (page: number) => void;
}

export default function LogList({
  paginatedLogs,
  setSelectedLog,
  currentPage,
  totalPages,
  setCurrentPage,
}: LogListProps) {
  return (
    <>
      <div className="entries two">
        {paginatedLogs.map(log => (
          <button key={log.id} type="button" className="entry" onClick={() => setSelectedLog(log)}>
            <span className="entry-main">
              <span className="entry-title">
                {new Date(log.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              <span className="entry-sub clamp">{log.notes}</span>
            </span>
            <span className="entry-end entry-sub">
              {new Date(log.date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
            </span>
          </button>
        ))}
      </div>
      {paginatedLogs.length === 0 && <p className="empty">Nothing logged for this time. Keep going.</p>}
      <Pager page={currentPage} totalPages={totalPages} onPage={setCurrentPage} />
    </>
  );
}
