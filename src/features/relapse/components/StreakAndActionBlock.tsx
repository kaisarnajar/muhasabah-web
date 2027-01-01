import { Plus } from 'lucide-react';
import { RelapseLog } from '@prisma/client';
import { calculateStreak } from './utils';

interface StreakAndActionBlockProps {
  initialLogs: RelapseLog[];
  onOpenAddModal: () => void;
}

export default function StreakAndActionBlock({ initialLogs, onOpenAddModal }: StreakAndActionBlockProps) {
  const { days, text } = calculateStreak(initialLogs);

  return (
    <section className="panel" style={{ marginBottom: '20px' }}>
      <p style={{ fontWeight: 600 }}>Clean for</p>
      <p className="display num" style={{ fontSize: 'clamp(44px, 12vw, 64px)', lineHeight: 1.1 }}>{days} {days === 1 ? 'day' : 'days'}</p>
      <p className="text-on-surface-variant" style={{ margin: '4px 0 20px', fontSize: '17px' }}>{text}</p>
      <button type="button" onClick={onOpenAddModal} className="secondary-btn">
        <Plus size={18} /> Log an occurrence
      </button>
    </section>
  );
}
