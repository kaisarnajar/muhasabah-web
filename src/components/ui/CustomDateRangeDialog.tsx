'use client';

import { useState } from 'react';
import Dialog from './Dialog';

interface CustomDateRangeDialogProps {
  initialStartDate: string;
  initialEndDate: string;
  onApply: (startDate: string, endDate: string) => void;
  onClose: () => void;
}

export default function CustomDateRangeDialog({ initialStartDate, initialEndDate, onApply, onClose }: CustomDateRangeDialogProps) {
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);

  return (
    <Dialog title="Choose dates" onClose={onClose}>
      <form className="form" onSubmit={e => { e.preventDefault(); onApply(startDate, endDate); }}>
        <div className="pair">
          <label className="field">
            From
            <input type="date" className="search-input" value={startDate} max={endDate || undefined} onChange={e => setStartDate(e.target.value)} required />
          </label>
          <label className="field">
            To
            <input type="date" className="search-input" value={endDate} min={startDate || undefined} onChange={e => setEndDate(e.target.value)} required />
          </label>
        </div>
        <div className="dialog-actions" style={{ marginTop: 0 }}><button type="submit" className="primary-btn">Show</button></div>
      </form>
    </Dialog>
  );
}
