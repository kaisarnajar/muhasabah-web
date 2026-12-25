'use client';

import { useState } from 'react';
import { ChevronDown, Edit, Plus } from 'lucide-react';
import type { Dua, DuaCategory } from '@prisma/client';
import { addDua, deleteDua, updateDua } from '@/features/dua/actions';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import Pager from '@/components/ui/Pager';
import SearchInput from '@/components/ui/SearchInput';
import { textOf } from '@/lib/forms';
import { isArabicText } from '@/lib/text';

const CATEGORIES: Record<DuaCategory, string> = { PERSONAL: 'Personal', FAMILY: 'Family', CAREER: 'Career', GENERAL: 'General' };
const PAGE_SIZE = 20;

/** The words of a dua, right to left and in the Quran font when they are Arabic. */
function DuaText({ text, clamp }: { text: string; clamp?: boolean }) {
  const isArabic = isArabicText(text);
  return (
    <span
      className={`${isArabic ? 'arabic-text' : ''} ${clamp ? 'clamp' : 'long-text'}`}
      lang={isArabic ? 'ar' : undefined}
      style={{ display: clamp ? undefined : 'block', marginTop: '10px', fontSize: isArabic ? (clamp ? '24px' : '30px') : '16px' }}
    >
      {text}
    </span>
  );
}

export default function DuaDashboard({ initialDuas }: { initialDuas: Dua[] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<DuaCategory | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const open = initialDuas.find(dua => dua.id === openId);
  const close = () => { setOpenId(null); setIsFormOpen(false); };

  const term = search.trim().toLowerCase();
  const duas = initialDuas
    .filter(dua => category === 'ALL' || dua.category === category)
    .filter(dua => [dua.title, dua.content, dua.translation].some(text => text?.toLowerCase().includes(term)));
  const totalPages = Math.max(1, Math.ceil(duas.length / PAGE_SIZE));
  const activePage = Math.min(page, totalPages);

  return (
    <div>
      <div className="toolbar">
        <div className="grow">
          <SearchInput placeholder="Search duas" value={search} onChange={value => { setSearch(value); setPage(1); }} isClientSide />
        </div>
        <span className="picker">
          <select aria-label="Kind" value={category} onChange={e => { setCategory(e.target.value as typeof category); setPage(1); }}>
            <option value="ALL">All duas</option>
            {Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </span>
        <button type="button" className="primary-btn" onClick={() => setIsFormOpen(true)}><Plus size={18} /> Add dua</button>
      </div>

      <div className="entries two">
        {duas.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE).map(dua => (
          <button key={dua.id} type="button" className="entry" style={{ alignItems: 'flex-start', padding: '18px 0' }} onClick={() => setOpenId(dua.id)}>
            <span className="entry-main">
              <span className="entry-title">{dua.title}</span>
              <span className="entry-sub">{CATEGORIES[dua.category]}</span>
              <DuaText text={dua.content} clamp />
              {dua.translation && <span className="entry-sub clamp" style={{ marginTop: '8px' }}>{dua.translation}</span>}
            </span>
          </button>
        ))}
      </div>
      {duas.length === 0 && <p className="empty">{term || category !== 'ALL' ? 'No duas found.' : 'No duas yet.'}</p>}
      <Pager page={activePage} totalPages={totalPages} onPage={setPage} />

      {open && !isFormOpen && (
        <Dialog title={open.title} note={CATEGORIES[open.category]} onClose={close} width={620}>
          <DuaText text={open.content} />
          {open.translation && <p className="long-text text-on-surface-variant" style={{ marginTop: '18px' }}>{open.translation}</p>}
          <div className="dialog-actions">
            <DeleteConfirmButton label="Delete" title="Delete this dua?" action={async () => { await deleteDua(open.id); close(); }} />
            <button type="button" className="secondary-btn" onClick={() => setIsFormOpen(true)}><Edit size={18} /> Edit</button>
          </div>
        </Dialog>
      )}

      {isFormOpen && (
        <Dialog title={open ? 'Edit dua' : 'Add dua'} onClose={close} width={560}>
          <DialogForm
            onClose={close}
            onSave={data => {
              const [title, content, translation] = ['title', 'content', 'translation'].map(name => textOf(data, name));
              const kind = textOf(data, 'category') as DuaCategory;
              return open ? updateDua(open.id, title, content, translation, kind) : addDua(title, content, translation, kind);
            }}
          >
            <label className="field">
              Title
              <input name="title" className="search-input" defaultValue={open?.title} required autoFocus={!open} />
            </label>
            <label className="field">
              Kind
              <select name="category" className="search-input" defaultValue={open?.category ?? 'PERSONAL'}>
                {Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="field">
              Dua
              <textarea name="content" className="search-input" dir="auto" defaultValue={open?.content} rows={5} required />
            </label>
            <label className="field">
              Meaning or notes (optional)
              <textarea name="translation" className="search-input" defaultValue={open?.translation ?? ''} />
            </label>
          </DialogForm>
        </Dialog>
      )}
    </div>
  );
}
