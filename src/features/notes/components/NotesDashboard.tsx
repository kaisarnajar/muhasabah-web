'use client';

import type { Note, NoteFolder } from '@prisma/client';
import {
  addNote, addNoteFolder, deleteNote, deleteNoteFolder, renameNoteFolder, togglePinNote, updateNote,
} from '@/features/notes/actions';
import Shelf from '@/components/shelf/Shelf';
import PinButton from '@/components/ui/PinButton';
import { textOf } from '@/lib/forms';

export default function NotesDashboard({ initialNotes, initialFolders }: { initialNotes: Note[]; initialFolders: NoteFolder[] }) {
  return (
    <Shelf
      one="note"
      many="notes"
      items={initialNotes}
      folders={initialFolders}
      words={note => [note.content]}
      line={note => note.content}
      end={note => <PinButton isPinned={note.isPinned} onToggle={() => togglePinNote(note.id)} />}
      view={note => (
        <>
          <p className="long-text">{note.content}</p>
          <p className="text-on-surface-variant" style={{ marginTop: '16px', fontSize: '14px' }}>
            Written {note.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </>
      )}
      fields={note => (
        <label className="field">
          Note
          <textarea name="content" className="search-input" defaultValue={note?.content} rows={9} required />
        </label>
      )}
      onSave={(id, data, folderId) => {
        const [title, content] = [textOf(data, 'title'), textOf(data, 'content')];
        return id === null ? addNote(title, content, folderId) : updateNote(id, title, content, folderId);
      }}
      onDelete={deleteNote}
      onAddFolder={addNoteFolder}
      onRenameFolder={renameNoteFolder}
      onDeleteFolder={deleteNoteFolder}
    />
  );
}
