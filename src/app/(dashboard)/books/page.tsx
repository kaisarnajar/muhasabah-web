import { getBooks, getBookFolders } from '@/features/books/actions';
import BooksDashboard from "@/features/books/components/BooksDashboard";

export default async function BooksPage() {
  const [books, folders] = await Promise.all([getBooks(), getBookFolders()]);

  return (
    <div className="container-max">
      <BooksDashboard initialBooks={books} initialFolders={folders} />
    </div>
  );
}
