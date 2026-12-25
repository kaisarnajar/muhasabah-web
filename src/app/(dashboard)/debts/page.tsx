import { getPersons } from '@/features/debts/actions';
import Link from 'next/link';
import { formatMoney } from '@/lib/money';
import AddPersonDialog from "@/features/debts/components/AddPersonDialog";
import SearchInput from "@/components/ui/SearchInput";
import Pager from '@/components/ui/Pager';

export default async function DebtsPage(props: { searchParams?: Promise<{ [key: string]: string | undefined }> }) {
  const searchParams = await props.searchParams;
  const persons = await getPersons();
  const search = searchParams?.search || '';

  // Calculate Net Balances per person
  // Credit (+): They owe me money.
  // Debit (-): I owe them money.
  const enrichedPersons = persons.map(person => {
    let netBalance = 0;
    person.debts.forEach(debt => {
      const amt = Number(debt.amount);
      if (debt.type === 'CREDIT') {
        netBalance += amt;
      } else {
        netBalance -= amt;
      }
    });

    return { ...person, netBalance };
  });
  const totalTheyOweMe = enrichedPersons.reduce((sum, p) => sum + Math.max(p.netBalance, 0), 0);
  const totalIOweThem = enrichedPersons.reduce((sum, p) => sum + Math.max(-p.netBalance, 0), 0);

  const filteredPersons = enrichedPersons.filter(person => 
    person.name.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination Logic
  const currentPageStr = searchParams?.page || '1';
  let currentPage = parseInt(currentPageStr, 10);
  if (isNaN(currentPage) || currentPage < 1) currentPage = 1;
  const PAGE_SIZE = 24;
  const totalPages = Math.ceil(filteredPersons.length / PAGE_SIZE) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  const paginatedPersons = filteredPersons.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="container-max">
      <div className="toolbar">
        <div className="grow"><SearchInput placeholder="Search people" /></div>
        <AddPersonDialog />
      </div>

      <div className="figures">
        <div><p>They owe you</p><p className="value">{formatMoney(totalTheyOweMe)}</p></div>
        <div><p>You owe them</p><p className="value">{formatMoney(totalIOweThem)}</p></div>
      </div>

      <div className="entries two">
        {paginatedPersons.map(({ id, name, netBalance, debts }) => (
          <Link key={id} href={`/debts/${id}`} className="entry">
            <span className="entry-main">
              <span className="entry-title">{name}</span>
              <span className="entry-sub">{debts.length} {debts.length === 1 ? 'record' : 'records'}</span>
            </span>
            <span className="entry-end">
              {netBalance === 0 ? 'Settled' : formatMoney(Math.abs(netBalance))}
              {netBalance !== 0 && (
                <span className="entry-sub" style={{ color: netBalance > 0 ? 'var(--c-primary)' : 'var(--c-error)' }}>
                  {netBalance > 0 ? 'they owe you' : 'you owe them'}
                </span>
              )}
            </span>
          </Link>
        ))}
      </div>
      {paginatedPersons.length === 0 && (
        <p className="empty">{search ? 'No one by that name.' : 'Add someone to start tracking what you lend and borrow.'}</p>
      )}
      <Pager page={currentPage} totalPages={totalPages} href={page => `?page=${page}${search ? `&search=${encodeURIComponent(search)}` : ''}`} />
    </div>
  );
}
