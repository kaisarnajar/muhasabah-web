'use client';

import { useState, useEffect } from 'react';
import { RelapseLog } from '@prisma/client';
import { addRelapseLog, updateRelapseLog, deleteRelapseLog } from '@/features/relapse/actions';
import { useToast } from '@/context/ToastContext';
import { matchesFilterTab } from '@/lib/period';
import PeriodPicker, { FILTER_TABS } from '@/components/ui/PeriodPicker';

// Subcomponents
import RelapseHeatmap from './RelapseHeatmap';
import StreakAndActionBlock from './StreakAndActionBlock';
import LogList from './LogList';
import LogFormModal from './LogFormModal';
import ViewLogModal from './ViewLogModal';


export default function RelapseDashboard({ initialLogs }: { initialLogs: RelapseLog[] }) {
  const { showToast } = useToast();
  const [filterPeriod, setFilterPeriod] = useState('ALL');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [mounted, setMounted] = useState(false);

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<RelapseLog | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Form states
  const [logDate, setLogDate] = useState('');
  const [logTime, setLogTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  /** Fills the date and time inputs, in local time. */
  const fillDateTime = (date: Date) => {
    const pad = (value: number) => String(value).padStart(2, '0');
    setLogDate(`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`);
    setLogTime(`${pad(date.getHours())}:${pad(date.getMinutes())}`);
  };

  const openAddModal = () => {
    fillDateTime(new Date());
    setNotes('');
    setIsAddOpen(true);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const combinedDateTime = new Date(`${logDate}T${logTime}`);
      await addRelapseLog(combinedDateTime, notes);
      setIsAddOpen(false);
      setCurrentPage(1);
      showToast('Occurrence logged.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to log occurrence', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLog) return;
    setLoading(true);
    try {
      const combinedDateTime = new Date(`${logDate}T${logTime}`);
      await updateRelapseLog(selectedLog.id, combinedDateTime, notes);
      setIsEditOpen(false);
      setSelectedLog(null);
      showToast('Log updated.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to update log', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (logId: number) => {
    if (!confirm('Are you sure you want to delete this log entry?')) return;
    try {
      await deleteRelapseLog(logId);
      setSelectedLog(null);
      showToast('Log entry deleted.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to delete log', 'error');
    }
  };

  // Filter logs by period
  const filteredLogs = initialLogs.filter(log => {
    const d = new Date(log.date);
    if (filterPeriod === 'TODAY') {
      return d.toDateString() === new Date().toDateString();
    }
    return matchesFilterTab(d, filterPeriod, customStart, customEnd);
  });

  const PAGE_SIZE = 20;
  const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE) || 1;
  const activePage = currentPage > totalPages ? totalPages : currentPage;
  const paginatedLogs = filteredLogs.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE);

  const formProps = { logDate, setLogDate, logTime, setLogTime, notes, setNotes, loading };

  return (
    <div>
      {/* Streak and Action Block */}
      <StreakAndActionBlock 
        initialLogs={initialLogs} 
        onOpenAddModal={openAddModal} 
      />

      {/* Heatmap calendar */}
      <RelapseHeatmap initialLogs={initialLogs} />

      <div className="toolbar" style={{ marginBottom: '8px' }}>
        <PeriodPicker
          options={FILTER_TABS}
          value={filterPeriod}
          onChange={period => { setFilterPeriod(period); setCurrentPage(1); }}
          start={customStart}
          end={customEnd}
          onDates={(start, end) => {
            setCustomStart(start);
            setCustomEnd(end);
            setFilterPeriod('CUSTOM');
            setCurrentPage(1);
          }}
        />
        <span className="text-on-surface-variant num">{filteredLogs.length} logged</span>
      </div>

      {/* List of logs */}
      <LogList 
        paginatedLogs={paginatedLogs} 
        setSelectedLog={setSelectedLog}
        currentPage={activePage} 
        totalPages={totalPages}
        setCurrentPage={setCurrentPage} 
      />

      {/* Modals */}
      {mounted && (
        <>
          {isAddOpen && <LogFormModal mode="add" onClose={() => setIsAddOpen(false)} onSubmit={handleAdd} {...formProps} />}

          <ViewLogModal 
            selectedLog={selectedLog} 
            onClose={() => setSelectedLog(null)} 
            onEdit={() => {
              if (selectedLog) {
                fillDateTime(new Date(selectedLog.date));
                setNotes(selectedLog.notes || '');
                setIsEditOpen(true);
              }
            }} 
            onDelete={handleDelete} 
            mounted={mounted}
          />

          {isEditOpen && selectedLog && (
            <LogFormModal mode="edit" onClose={() => setIsEditOpen(false)} onSubmit={handleUpdate} {...formProps} />
          )}
        </>
      )}
    </div>
  );
}
