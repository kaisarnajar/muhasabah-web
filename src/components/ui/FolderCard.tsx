'use client';

import { Folder, Pencil, Trash2 } from 'lucide-react';

interface Props<T> {
  folder: T;
  count: number;
  /** What the folder holds, in the singular. */
  itemLabel?: string;
  onClick: (id: number) => void;
  onRename: (folder: T, e: React.MouseEvent) => void;
  onDelete: (id: number, e: React.MouseEvent) => void;
}

export default function FolderCard<T extends { id: number; name: string }>({
  folder, count, itemLabel = 'item', onClick, onRename, onDelete,
}: Props<T>) {
  return (
    <div onClick={() => onClick(folder.id)} className="card"
      style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '18px 20px', borderRadius: '14px', border: '1px solid var(--c-outline-variant)', cursor: 'pointer', transition: 'all 0.2s ease', backgroundColor: 'var(--c-surface-container-low)' }}>
      <Folder size={28} color="var(--c-primary)" style={{ flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: '14px', color: 'var(--c-on-surface)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', wordBreak: 'break-word', lineHeight: 1.3 }}>{folder.name}</p>
        <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: 'var(--c-on-surface-variant)', fontWeight: 600 }}>{count} {itemLabel}{count !== 1 ? 's' : ''}</p>
      </div>
      <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
        <button onClick={(e) => onRename(folder, e)}
          style={{ padding: '5px', background: 'none', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'var(--c-on-surface-variant)', display: 'flex' }}
          title="Rename folder"><Pencil size={13} /></button>
        <button onClick={(e) => onDelete(folder.id, e)}
          style={{ padding: '5px', background: 'none', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'var(--c-error)', display: 'flex' }}
          title="Delete folder"><Trash2 size={13} /></button>
      </div>
    </div>
  );
}
