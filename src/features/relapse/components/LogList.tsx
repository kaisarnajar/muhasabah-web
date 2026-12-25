import { AlertTriangle, Clock } from 'lucide-react';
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
        {paginatedLogs.length === 0 ? (
          <p className="text-on-surface-variant text-body-md" style={{ textAlign: 'center', padding: '40px', gridColumn: '1 / -1' }}>No logged occurrences found for this period. Stay strong, keep moving forward!</p>
        ) : (
          paginatedLogs.map((log) => {
            const dateObj = new Date(log.date);
            const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
            const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div 
                key={log.id} 
                className="card"
                onClick={() => setSelectedLog(log)}
                style={{ 
                  padding: '16px', 
                  cursor: 'pointer',
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '12px',
                  borderRadius: '12px',
                  border: '1px solid var(--c-outline-variant)',
                  justifyContent: 'space-between',
                  minHeight: '120px',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span 
                      style={{ 
                        fontSize: '13px', 
                        fontWeight: 700, 
                        backgroundColor: 'color-mix(in srgb, var(--c-error) 12%, transparent)', 
                        color: 'var(--c-error)', 
                        padding: '2px 8px', 
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <AlertTriangle size={10} /> Logged
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span className="text-body-md" style={{ fontWeight: 700, color: 'var(--c-on-surface)' }}>
                      {dateStr}
                    </span>
                    <span className="text-label-sm text-on-surface-variant" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {timeStr}
                    </span>
                  </div>

                  {log.notes && (
                    <p 
                      className="text-body-md"
                      style={{ 
                        whiteSpace: 'pre-wrap', 
                        margin: '4px 0 0 0',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        lineHeight: 1.5,
                        color: 'var(--c-on-surface-variant)'
                      }}
                    >
                      {log.notes}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onPage={setCurrentPage} />
    </>
  );
}
