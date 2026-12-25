'use client';

import { ExternalLink } from 'lucide-react';
import type { Document, DocumentFolder } from '@prisma/client';
import {
  addDocument, addDocumentFolder, deleteDocument, deleteDocumentFolder, renameDocumentFolder, updateDocument,
} from '@/features/documents/actions';
import Shelf from '@/components/shelf/Shelf';
import { textOf } from '@/lib/forms';

interface Props { initialDocuments: Document[]; initialFolders: DocumentFolder[] }

export default function DocumentsDashboard({ initialDocuments, initialFolders }: Props) {
  return (
    <Shelf
      one="document"
      many="documents"
      items={initialDocuments}
      folders={initialFolders}
      words={document => [document.notes]}
      line={document => document.notes || `Saved ${document.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
      end={document => (
        <a href={document.link} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`Open ${document.title}`}>
          <ExternalLink size={18} />
        </a>
      )}
      view={document => (
        <>
          {document.notes && <p className="long-text">{document.notes}</p>}
          <a href={document.link} target="_blank" rel="noopener noreferrer" className="primary-btn" style={{ marginTop: '20px' }}>
            <ExternalLink size={18} /> Open the document
          </a>
        </>
      )}
      fields={document => (
        <>
          <label className="field">
            Link
            <input name="link" type="url" className="search-input" defaultValue={document?.link} placeholder="https://" required />
          </label>
          <label className="field">
            Notes (optional)
            <textarea name="notes" className="search-input" defaultValue={document?.notes ?? ''} />
          </label>
        </>
      )}
      onSave={(id, data, folderId) => {
        const [title, link, notes] = ['title', 'link', 'notes'].map(name => textOf(data, name));
        return id === null ? addDocument(title, link, notes, folderId) : updateDocument(id, title, link, notes, folderId);
      }}
      onDelete={deleteDocument}
      onAddFolder={addDocumentFolder}
      onRenameFolder={renameDocumentFolder}
      onDeleteFolder={deleteDocumentFolder}
    />
  );
}
