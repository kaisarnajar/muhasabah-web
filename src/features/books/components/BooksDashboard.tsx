'use client';

import { ExternalLink } from 'lucide-react';
import type { Book, BookFolder } from '@prisma/client';
import { addBook, addBookFolder, deleteBook, deleteBookFolder, renameBookFolder, updateBook } from '@/features/books/actions';
import Shelf from '@/components/shelf/Shelf';
import { textOf } from '@/lib/forms';

export default function BooksDashboard({ initialBooks, initialFolders }: { initialBooks: Book[]; initialFolders: BookFolder[] }) {
  return (
    <Shelf
      one="book"
      many="books"
      items={initialBooks}
      folders={initialFolders}
      words={book => [book.author, book.notes]}
      line={book => book.author || book.notes}
      view={book => (
        <>
          {book.author && <p className="text-on-surface-variant">By {book.author}</p>}
          {book.notes && <p className="long-text">{book.notes}</p>}
          {book.driveLink && (
            <a href={book.driveLink} target="_blank" rel="noopener noreferrer" className="primary-btn" style={{ marginTop: '20px' }}>
              <ExternalLink size={18} /> Open the book
            </a>
          )}
        </>
      )}
      fields={book => (
        <>
          <label className="field">
            Author (optional)
            <input name="author" className="search-input" defaultValue={book?.author ?? ''} />
          </label>
          <label className="field">
            Link (optional)
            <input name="driveLink" type="url" className="search-input" defaultValue={book?.driveLink ?? ''} placeholder="https://" />
          </label>
          <label className="field">
            Notes (optional)
            <textarea name="notes" className="search-input" defaultValue={book?.notes ?? ''} />
          </label>
        </>
      )}
      onSave={(id, data, folderId) => {
        const [title, author, link, notes] = ['title', 'author', 'driveLink', 'notes'].map(name => textOf(data, name));
        return id === null ? addBook(title, author, link, notes, folderId) : updateBook(id, title, author, link, notes, folderId);
      }}
      onDelete={deleteBook}
      onAddFolder={addBookFolder}
      onRenameFolder={renameBookFolder}
      onDeleteFolder={deleteBookFolder}
    />
  );
}
