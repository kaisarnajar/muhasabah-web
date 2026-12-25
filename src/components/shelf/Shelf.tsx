'use client';

import { useState, type ReactNode } from 'react';
import { ArrowLeft, ChevronDown, Edit, Folder, FolderPlus, Plus } from 'lucide-react';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import Pager from '@/components/ui/Pager';
import SearchInput from '@/components/ui/SearchInput';
import { textOf } from '@/lib/forms';

export interface ShelfFolder { id: number; name: string }
export interface ShelfItem { id: number; title: string; folderId: number | null; createdAt: Date; isPinned?: boolean }

interface ShelfProps<Item extends ShelfItem> {
  /** What is kept here, as in "book" and "books". */
  one: string;
  many: string;
  items: Item[];
  folders: ShelfFolder[];
  /** The words of an item that a search looks through, besides its title. */
  words: (item: Item) => Array<string | null>;
  /** The line under a title. */
  line: (item: Item) => ReactNode;
  /** Buttons at the end of a line. */
  end?: (item: Item) => ReactNode;
  /** The open item, inside a dialog. */
  view: (item: Item) => ReactNode;
  /** The fields of an item besides its title and folder; without an item they are for a new one. */
  fields: (item?: Item) => ReactNode;
  onSave: (id: number | null, data: FormData, folderId: number | null) => Promise<unknown>;
  onDelete: (id: number) => Promise<unknown>;
  onAddFolder: (name: string) => Promise<unknown>;
  onRenameFolder: (id: number, name: string) => Promise<unknown>;
  onDeleteFolder: (id: number) => Promise<unknown>;
}

type Open = { kind: 'view' | 'edit'; id: number } | { kind: 'add' | 'add-folder' | 'rename-folder' };

const SORTS = {
  newest: { label: 'Newest first', compare: (a: ShelfItem, b: ShelfItem) => b.createdAt.getTime() - a.createdAt.getTime() },
  oldest: { label: 'Oldest first', compare: (a: ShelfItem, b: ShelfItem) => a.createdAt.getTime() - b.createdAt.getTime() },
  title: { label: 'By title', compare: (a: ShelfItem, b: ShelfItem) => a.title.localeCompare(b.title) },
};

const PAGE_SIZE = 24;

/** Books, documents and notes: folders, a search and a list. */
export default function Shelf<Item extends ShelfItem>({
  one, many, items, folders, words, line, end, view, fields, onSave, onDelete, onAddFolder, onRenameFolder, onDeleteFolder,
}: ShelfProps<Item>) {
  const [folderId, setFolderId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<keyof typeof SORTS>('newest');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Open | null>(null);

  const folder = folders.find(f => f.id === folderId) ?? null;
  const openItem = open && 'id' in open ? items.find(item => item.id === open.id) : undefined;
  const close = () => setOpen(null);
  const goTo = (id: number | null) => { setFolderId(id); setSearch(''); setPage(1); };

  // A search from the first page looks inside the folders too.
  const term = search.trim().toLowerCase();
  const found = items
    .filter(item => (folder ? item.folderId === folder.id : term !== '' || item.folderId === null))
    .filter(item => [item.title, ...words(item)].some(text => text?.toLowerCase().includes(term)))
    .sort((a, b) => Number(b.isPinned ?? false) - Number(a.isPinned ?? false) || SORTS[sort].compare(a, b));

  const totalPages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const activePage = Math.min(page, totalPages);
  const shown = found.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE);
  const showFolders = !folder && term === '' && folders.length > 0;

  return (
    <div>
      <div className="toolbar">
        <div className="grow">
          <SearchInput
            placeholder={folder ? `Search ${folder.name}` : `Search all ${many}`}
            value={search}
            onChange={value => { setSearch(value); setPage(1); }}
            isClientSide
          />
        </div>
        <span className="picker">
          <select aria-label="Order" value={sort} onChange={e => setSort(e.target.value as keyof typeof SORTS)}>
            {Object.entries(SORTS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </span>
        {!folder && (
          <button type="button" className="secondary-btn" onClick={() => setOpen({ kind: 'add-folder' })}>
            <FolderPlus size={18} /> New folder
          </button>
        )}
        <button type="button" className="primary-btn" onClick={() => setOpen({ kind: 'add' })}>
          <Plus size={18} /> Add {one}
        </button>
      </div>

      {folder && (
        <div className="section-head" style={{ marginTop: 0 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" className="icon-btn" onClick={() => goTo(null)} aria-label={`Back to all ${many}`}>
              <ArrowLeft size={20} />
            </button>
            <h2>{folder.name}</h2>
          </span>
          <span style={{ display: 'flex' }}>
            <button type="button" className="icon-btn" onClick={() => setOpen({ kind: 'rename-folder' })} aria-label="Rename folder">
              <Edit size={18} />
            </button>
            <DeleteConfirmButton
              title={`Delete the folder ${folder.name}?`}
              message={`The ${many} in it are kept, outside any folder.`}
              action={async () => { await onDeleteFolder(folder.id); goTo(null); }}
            />
          </span>
        </div>
      )}

      {showFolders && (
        <div className="folders">
          {folders.map(f => {
            const count = items.filter(item => item.folderId === f.id).length;
            return (
              <button key={f.id} type="button" onClick={() => goTo(f.id)}>
                <Folder size={22} aria-hidden="true" />
                <span>{f.name}</span>
                <small className="num">{count} {count === 1 ? one : many}</small>
              </button>
            );
          })}
        </div>
      )}

      <div className="entries two">
        {shown.map(item => (
          <div key={item.id} className="entry">
            <button type="button" className="entry-main" style={{ textAlign: 'left' }} onClick={() => setOpen({ kind: 'view', id: item.id })}>
              <span className="entry-title">{item.title}</span>
              <span className="entry-sub clamp" style={{ WebkitLineClamp: 2 }}>{line(item)}</span>
            </button>
            {end?.(item)}
          </div>
        ))}
      </div>
      {shown.length === 0 && (
        <p className="empty">
          {term ? `Nothing found for “${search.trim()}”.` : folder ? 'This folder is empty.' : showFolders ? `Every one of your ${many} is in a folder.` : `No ${many} yet.`}
        </p>
      )}
      <Pager page={activePage} totalPages={totalPages} onPage={setPage} />

      {open?.kind === 'view' && openItem && (
        <Dialog
          title={openItem.title}
          note={folders.find(f => f.id === openItem.folderId)?.name}
          onClose={close}
          width={620}
        >
          {view(openItem)}
          <div className="dialog-actions">
            <DeleteConfirmButton
              label="Delete"
              title={`Delete this ${one}?`}
              action={async () => { await onDelete(openItem.id); close(); }}
            />
            <button type="button" className="secondary-btn" onClick={() => setOpen({ kind: 'edit', id: openItem.id })}>
              <Edit size={18} /> Edit
            </button>
          </div>
        </Dialog>
      )}

      {(open?.kind === 'add' || (open?.kind === 'edit' && openItem)) && (
        <Dialog title={openItem ? `Edit ${one}` : `Add ${one}`} onClose={close} width={560}>
          <DialogForm
            onClose={close}
            onSave={data => onSave(openItem?.id ?? null, data, Number(data.get('folderId')) || null)}
          >
            <label className="field">
              Title
              <input name="title" className="search-input" defaultValue={openItem?.title} required autoFocus={!openItem} />
            </label>
            {fields(openItem)}
            {folders.length > 0 && (
              <label className="field">
                Folder
                <select name="folderId" className="search-input" defaultValue={(openItem ? openItem.folderId : folderId) ?? ''}>
                  <option value="">No folder</option>
                  {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </label>
            )}
          </DialogForm>
        </Dialog>
      )}

      {(open?.kind === 'add-folder' || (open?.kind === 'rename-folder' && folder)) && (
        <Dialog title={open.kind === 'add-folder' ? 'New folder' : 'Rename folder'} onClose={close} width={420}>
          <DialogForm
            onClose={close}
            onSave={data => {
              const name = textOf(data, 'name');
              return open.kind === 'rename-folder' && folder ? onRenameFolder(folder.id, name) : onAddFolder(name);
            }}
          >
            <label className="field">
              Name
              <input name="name" className="search-input" defaultValue={open.kind === 'rename-folder' ? folder?.name : ''} required autoFocus />
            </label>
          </DialogForm>
        </Dialog>
      )}
    </div>
  );
}
