'use client';

import { useState, useEffect } from 'react';
import { Edit, Plus, X } from 'lucide-react';
import { addFitnessLog, deleteFitnessLog, editFitnessLog } from '@/features/fitness/actions';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import { matchesFilterTab } from '@/lib/period';
import PeriodPicker, { FILTER_TABS } from '@/components/ui/PeriodPicker';
import { useToast } from '@/context/ToastContext';
import { FitnessLog } from '@prisma/client';
import { getTodayDateString, getLocalDateString } from '@/lib/dateUtils';
import Pager from '@/components/ui/Pager';

const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Full Body',
  'Other'
];

const SPORTS_ACTIVITIES = [
  'Cricket',
  'Badminton',
  'Football',
  'Basketball',
  'Tennis',
  'Table Tennis',
  'Volleyball',
  'Squash'
];

export default function FitnessDashboard({ initialLogs }: { initialLogs: FitnessLog[] }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter and Custom range states
  const [filterPeriod, setFilterPeriod] = useState('WEEK');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');

  // Form states
  const [activity, setActivity] = useState('Gym');
  const [duration, setDuration] = useState('30');
  const [distance, setDistance] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('Chest');
  const [exercisesCount, setExercisesCount] = useState('');
  const [setsCount, setSetsCount] = useState('');
  const [repsCount, setRepsCount] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [editId, setEditId] = useState<number | null>(null);
  const [isViewOnly, setIsViewOnly] = useState(false);

  const openModal = (log?: FitnessLog, viewOnly: boolean = false) => {
    setIsViewOnly(viewOnly);
    if (log) {
      setEditId(log.id);
      setActivity(log.activity);
      setDuration(log.duration.toString());
      setDistance(log.distance ? log.distance.toString() : '');
      setMuscleGroup(log.muscleGroup || 'Chest');
      setExercisesCount(log.exercisesCount !== null ? log.exercisesCount.toString() : '');
      setSetsCount(log.setsCount !== null ? log.setsCount.toString() : '');
      setRepsCount(log.repsCount !== null ? log.repsCount.toString() : '');
      setNotes(log.notes || '');
      setDate(getLocalDateString(new Date(log.date), 'UTC'));
    } else {
      setEditId(null);
      setActivity('Gym');
      setDuration('30');
      setDistance('');
      setMuscleGroup('Chest');
      setExercisesCount('');
      setSetsCount('');
      setRepsCount('');
      setNotes('');
      setDate(getTodayDateString());
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const durNum = parseInt(duration, 10);
    if (isNaN(durNum) || durNum <= 0) {
      showToast('Please enter a valid duration.', 'error');
      return;
    }
    const distNum = distance.trim() ? parseFloat(distance) : null;
    if (distNum !== null && (isNaN(distNum) || distNum < 0)) {
      showToast('Please enter a valid distance.', 'error');
      return;
    }

    const exNum = activity === 'Gym' && exercisesCount.trim() ? parseInt(exercisesCount, 10) : null;
    const setsNum = activity === 'Gym' && setsCount.trim() ? parseInt(setsCount, 10) : null;
    const repsNum = activity === 'Gym' && repsCount.trim() ? parseInt(repsCount, 10) : null;

    if (exNum !== null && (isNaN(exNum) || exNum < 0)) {
      showToast('Please enter a valid number of exercises.', 'error');
      return;
    }
    if (setsNum !== null && (isNaN(setsNum) || setsNum < 0)) {
      showToast('Please enter a valid number of sets.', 'error');
      return;
    }
    if (repsNum !== null && (isNaN(repsNum) || repsNum < 0)) {
      showToast('Please enter a valid number of reps.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (editId) {
        await editFitnessLog(
          editId,
          activity,
          durNum,
          distNum,
          notes.trim() || null,
          new Date(date),
          activity === 'Gym' ? muscleGroup : null,
          exNum,
          setsNum,
          repsNum
        );
        showToast('Workout updated successfully!', 'success');
      } else {
        await addFitnessLog(
          activity,
          durNum,
          distNum,
          notes.trim() || null,
          new Date(date),
          activity === 'Gym' ? muscleGroup : null,
          exNum,
          setsNum,
          repsNum
        );
        setCurrentPage(1); // Reset page on add
        showToast('Workout logged successfully!', 'success');
      }
      closeModal();
    } catch (error) {
      console.error(error);
      showToast('Failed to log fitness activity.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const availableYears = Array.from(
    new Set([
      new Date().getFullYear(),
      ...initialLogs
        .map(l => l.date ? new Date(l.date).getFullYear() : null)
        .filter((y): y is number => y !== null)
    ])
  ).sort((a, b) => b - a);

  // Filter logs by period
  const filteredLogs = initialLogs.filter(log => {
    const d = new Date(log.date);
    if (selectedYear !== 'all') {
      if (d.getFullYear().toString() !== selectedYear) {
        return false;
      }
    }

    if (filterPeriod === 'TODAY') {
      return getLocalDateString(d, 'UTC') === getTodayDateString();
    }
    return matchesFilterTab(d, filterPeriod, customStart, customEnd, 'monday');
  });

  // pagination
  const PAGE_SIZE = 25;
  const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE) || 1;
  const activePage = currentPage > totalPages ? totalPages : currentPage;
  const paginatedLogs = filteredLogs.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE);

  // Gym Stats
  const gymLogs = filteredLogs.filter(log => log.activity === 'Gym');
  const gymCount = gymLogs.length;

  const muscleBreakdown: Record<string, number> = {
    Chest: 0,
    Back: 0,
    Legs: 0,
    Shoulders: 0,
    Arms: 0,
    Core: 0,
    'Full Body': 0,
    Other: 0
  };
  gymLogs.forEach(log => {
    const focus = log.muscleGroup || 'Other';
    if (focus in muscleBreakdown) {
      muscleBreakdown[focus]++;
    } else {
      muscleBreakdown['Other']++;
    }
  });

  // Sports Stats
  const sportsLogs = filteredLogs.filter(log => SPORTS_ACTIVITIES.includes(log.activity));
  const sportsCount = sportsLogs.length;
  const sportsMinutes = sportsLogs.reduce((sum, log) => sum + log.duration, 0);

  // Running Stats
  const runningLogs = filteredLogs.filter(log => log.activity === 'Running');
  const runningMinutes = runningLogs.reduce((sum, log) => sum + log.duration, 0);
  const runningDistance = runningLogs.reduce((sum, log) => sum + (log.distance ? Number(log.distance) : 0), 0);

  // Total active minutes in period
  const totalMinutes = filteredLogs.reduce((sum, log) => sum + log.duration, 0);

  return (
    <div>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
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
          years={availableYears}
          year={selectedYear}
          onYear={year => {
            setSelectedYear(year);
            if (year !== 'all') setFilterPeriod('ALL');
            setCurrentPage(1);
          }}
        />
        <button type="button" onClick={() => openModal()} className="primary-btn">
          <Plus size={18} /> Log activity
        </button>
      </div>

      <div className="figures">
        <div><p>Active</p><p className="value">{totalMinutes} min</p></div>
        <div>
          <p>Gym</p>
          <p className="value">{gymCount}</p>
          <p className="note">
            {Object.entries(muscleBreakdown).filter(([, count]) => count > 0).map(([focus, count]) => `${focus} ${count}`).join(', ')}
          </p>
        </div>
        <div>
          <p>Running</p>
          <p className="value">{runningDistance.toFixed(1)} km</p>
          <p className="note">{runningMinutes} min</p>
        </div>
        <div><p>Sports</p><p className="value">{sportsCount}</p><p className="note">{sportsMinutes} min</p></div>
      </div>

      <div className="entries two">
        {paginatedLogs.map(log => (
          <div key={log.id} className="entry">
            <button type="button" className="entry-main" style={{ textAlign: 'left' }} onClick={() => openModal(log, true)}>
              <span className="entry-title">{log.activity}{log.activity === 'Gym' && log.muscleGroup ? `, ${log.muscleGroup.toLowerCase()}` : ''}</span>
              <span className="entry-sub">
                {[
                  new Date(log.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
                  log.distance && `${Number(log.distance)} km`,
                  log.exercisesCount && `${log.exercisesCount} exercises`,
                  log.setsCount && `${log.setsCount} sets`,
                  log.repsCount && `${log.repsCount} reps`,
                ].filter(Boolean).join(', ')}
              </span>
              {log.notes && <span className="entry-sub clamp">{log.notes}</span>}
            </button>
            <span className="entry-end">{log.duration} min</span>
            <span style={{ display: 'flex', marginRight: '-10px' }}>
              <button type="button" className="icon-btn" onClick={() => openModal(log, false)} aria-label="Edit activity">
                <Edit size={17} />
              </button>
              <DeleteConfirmButton
                action={async () => {
                  await deleteFitnessLog(log.id);
                  setCurrentPage(1);
                }}
                title="Delete Activity"
                message="Are you sure you want to delete this activity log?"
              />
            </span>
          </div>
        ))}
      </div>
      {filteredLogs.length === 0 && <p className="empty">Nothing logged for this time.</p>}
      <Pager page={activePage} totalPages={totalPages} onPage={setCurrentPage} />

      {/* Log Workout Modal */}
      {isModalOpen && mounted && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '16px', backdropFilter: 'blur(6px)' }}>
          <div className="card" style={{ width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '24px', position: 'relative', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--c-outline-variant)' }}>
            <button 
              onClick={closeModal} 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-on-surface-variant)' }}
            >
              <X size={20} />
            </button>

            <h3 className="text-headline-sm" style={{ margin: 0, fontWeight: 700 }}>
              {isViewOnly ? 'View Fitness Activity' : editId ? 'Edit Fitness Activity' : 'Log Fitness Activity'}
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Activity Type</label>
                <select 
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  disabled={isViewOnly}
                  className="search-input"
                  style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                  required
                >
                  <optgroup label="Workouts & Fitness">
                    <option value="Gym">Gym / Workout</option>
                    <option value="Running">Running</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Cycling">Cycling</option>
                    <option value="Walking">Walking</option>
                    <option value="Yoga">Yoga</option>
                  </optgroup>
                  <optgroup label="Sports & Outdoor Games">
                    <option value="Cricket">Cricket</option>
                    <option value="Badminton">Badminton</option>
                    <option value="Football">Football</option>
                    <option value="Basketball">Basketball</option>
                    <option value="Tennis">Tennis</option>
                    <option value="Table Tennis">Table Tennis</option>
                    <option value="Volleyball">Volleyball</option>
                    <option value="Squash">Squash</option>
                  </optgroup>
                  <optgroup label="Other">
                    <option value="Other">Other</option>
                  </optgroup>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Date</label>
                  <input 
                    type="date" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    disabled={isViewOnly}
                    className="search-input"
                    style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)', color: 'var(--c-on-surface)' }}
                    required
                  />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Duration (mins)</label>
                  <input 
                    type="number" 
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    disabled={isViewOnly}
                    className="search-input"
                    placeholder="e.g. 45"
                    style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Distance (km) <span style={{ opacity: 0.5, fontWeight: 500 }}>(Optional)</span></label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    disabled={isViewOnly}
                    className="search-input"
                    placeholder="e.g. 5.2"
                    style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Muscle Focus <span style={{ opacity: 0.5, fontWeight: 500 }}>(Optional)</span></label>
                  <select 
                    value={muscleGroup}
                    onChange={(e) => setMuscleGroup(e.target.value)}
                    disabled={isViewOnly || activity !== 'Gym'}
                    className="search-input"
                    style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                  >
                    {MUSCLE_GROUPS.map(mg => (
                      <option key={mg} value={mg}>{mg}</option>
                    ))}
                  </select>
                </div>
              </div>

              {activity === 'Gym' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Exercises</label>
                    <input 
                      type="number" 
                      value={exercisesCount}
                      onChange={(e) => setExercisesCount(e.target.value)}
                      disabled={isViewOnly}
                      className="search-input"
                      placeholder="e.g. 6"
                      style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Sets</label>
                    <input 
                      type="number" 
                      value={setsCount}
                      onChange={(e) => setSetsCount(e.target.value)}
                      disabled={isViewOnly}
                      className="search-input"
                      placeholder="e.g. 15"
                      style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Reps</label>
                    <input 
                      type="number" 
                      value={repsCount}
                      onChange={(e) => setRepsCount(e.target.value)}
                      disabled={isViewOnly}
                      className="search-input"
                      placeholder="e.g. 150"
                      style={{ width: '100%', borderRadius: '10px', fontWeight: 600, fontSize: '14px', padding: '10px 14px', backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-label-md" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-on-surface-variant)' }}>Notes / Context</label>
                <textarea 
                  placeholder="How did it go? (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isViewOnly}
                  className="search-input"
                  style={{ width: '100%', minHeight: '90px', borderRadius: '10px', resize: 'vertical', fontSize: '14px', lineHeight: 1.6, backgroundColor: 'var(--c-surface-container-high)', border: '1px solid var(--c-outline-variant)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--c-outline-variant)', paddingTop: '16px', marginTop: '8px' }}>
                <button 
                  type="button" 
                  onClick={closeModal} 
                  style={{ padding: '10px 20px', borderRadius: '8px', backgroundColor: 'transparent', color: 'var(--c-on-surface-variant)', border: '1px solid var(--c-outline-variant)', fontWeight: 600, cursor: 'pointer' }}
                >
                  {isViewOnly ? 'Close' : 'Cancel'}
                </button>
                {!isViewOnly && (
                  <button 
                    type="submit" 
                    className="primary-btn"
                    disabled={submitting}
                  >
                    {submitting ? 'Saving...' : editId ? 'Save Changes' : 'Save Activity'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
