import { getNotes, getNoteFolders } from '@/features/notes/actions';
import NotesDashboard from "@/features/notes/components/NotesDashboard";

export default async function NotesPage() {
  const [notes, folders] = await Promise.all([getNotes(), getNoteFolders()]);

  return (
    <div className="container-max">
      <NotesDashboard initialNotes={notes} initialFolders={folders} />
    </div>
  );
}
