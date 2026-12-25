import { getDocuments, getDocumentFolders } from '@/features/documents/actions';
import DocumentsDashboard from "@/features/documents/components/DocumentsDashboard";

export default async function DocumentsPage() {
  const [documents, folders] = await Promise.all([getDocuments(), getDocumentFolders()]);

  return (
    <div className="container-max">
      <DocumentsDashboard initialDocuments={documents} initialFolders={folders} />
    </div>
  );
}
