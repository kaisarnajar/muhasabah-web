import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { DuaCategory } from '@prisma/client';

interface DuaFormModalProps {
  /** Editing opens on top of the details dialog. */
  mode: 'add' | 'edit';
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  title: string;
  setTitle: (title: string) => void;
  category: DuaCategory;
  setCategory: (category: DuaCategory) => void;
  content: string;
  setContent: (content: string) => void;
  translation: string;
  setTranslation: (translation: string) => void;
  loading: boolean;
}

export default function DuaFormModal({
  mode, onClose, onSubmit, title, setTitle, category, setCategory,
  content, setContent, translation, setTranslation, loading,
}: DuaFormModalProps) {
  const isEdit = mode === 'edit';

  return createPortal(
    <div
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: isEdit ? 1010 : 1000, padding: '16px', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: 'var(--shadow-lg)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="text-headline-sm" style={{ margin: 0, fontWeight: 700 }}>{isEdit ? 'Edit Dua' : 'Add Supplication / Dua'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-on-surface-variant)' }}><X size={20} /></button>
        </div>
        
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label className="text-label-md" style={{ fontWeight: 600 }}>Title / Subject</label>
            <input 
              type="text" 
              placeholder={isEdit ? undefined : 'e.g., Dua for Rizq, Dua for parents'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="search-input"
              style={{ width: '100%', borderRadius: '8px' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-label-md" style={{ fontWeight: 600 }}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DuaCategory)}
                className="search-input"
                style={{ borderRadius: '8px', padding: '8px 12px' }}
              >
                <option value="PERSONAL">Personal</option>
                <option value="FAMILY">Family</option>
                <option value="CAREER">Career</option>
                <option value="GENERAL">General</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label className="text-label-md" style={{ fontWeight: 600 }}>Dua Content (Arabic / Local language)</label>
            <textarea 
              placeholder={isEdit ? undefined : 'Paste or write your Dua here...'}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="search-input"
              style={{ width: '100%', minHeight: '100px', borderRadius: '8px', resize: 'vertical' }}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label className="text-label-md" style={{ fontWeight: 600 }}>Translation / Meaning / Notes (Optional)</label>
            <textarea 
              placeholder={isEdit ? undefined : 'Write the translation or notes...'}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              className="search-input"
              style={{ width: '100%', minHeight: '70px', borderRadius: '8px', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--c-outline-variant)', paddingTop: '16px', marginTop: '8px' }}>
            <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: '8px', backgroundColor: 'transparent', color: 'var(--c-on-surface-variant)', border: '1px solid var(--c-outline-variant)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" className="primary-btn" disabled={loading} style={{ padding: '10px 24px', borderRadius: '8px' }}>{loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Dua'}</button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
