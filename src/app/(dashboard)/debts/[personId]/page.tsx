import { getPersonById, deleteDebtRecord, deletePerson } from '@/features/debts/actions';
import AddDebtRecordForm from "@/features/debts/components/AddDebtRecordForm";
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { formatMoney } from '@/lib/money';
import { redirect } from 'next/navigation';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Pager from '@/components/ui/Pager';

export default async function PersonDebtPage(props: { 
  params: Promise<{ personId: string }>,
  searchParams?: Promise<{ [key: string]: string | undefined }>
}) {
  const { personId } = await props.params;
  const searchParams = await props.searchParams;
  const id = Number(personId);
  const person = await getPersonById(id);

  if (!person) {
    redirect('/debts');
  }

  let netBalance = 0;
  person.debts.forEach(debt => {
    const amt = Number(debt.amount);
    if (debt.type === 'CREDIT') {
      netBalance += amt;
    } else {
      netBalance -= amt;
    }
  });

  const deletePersonAction = deletePerson.bind(null, person.id);

  // Pagination Logic
  const currentPageStr = searchParams?.page || '1';
  let currentPage = parseInt(currentPageStr, 10);
  if (isNaN(currentPage) || currentPage < 1) currentPage = 1;
  const PAGE_SIZE = 25;
  const totalPages = Math.ceil(person.debts.length / PAGE_SIZE) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  const paginatedDebts = person.debts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="container-max">
      <Link href="/debts" className="text-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <ArrowLeft size={18} /> Everyone
      </Link>
      <div className="section-head" style={{ marginTop: '8px' }}>
        <h2 style={{ fontSize: '32px' }}>{person.name}</h2>
        <DeleteConfirmButton
          action={deletePersonAction}
          iconSize={20}
          title="Delete Person"
          message={`Are you sure you want to delete ${person.name}? This will permanently delete all associated credit and debit records.`}
        />
      </div>

      <div className="figures">
        <div>
          <p>{netBalance > 0 ? 'They owe you' : netBalance < 0 ? 'You owe them' : 'Settled'}</p>
          <p className="value">{formatMoney(Math.abs(netBalance))}</p>
        </div>
      </div>

      <AddDebtRecordForm personId={person.id} />

      <div className="section-head"><h2>Records</h2></div>
      <div className="entries two">
        {paginatedDebts.map(debt => {
          const isCredit = debt.type === 'CREDIT';
          return (
            <div key={debt.id} className="entry">
              <span className="entry-main">
                <span className="entry-title">{isCredit ? 'They owe you' : 'You owe them'}</span>
                <span className="entry-sub">
                  {new Date(debt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {debt.notes && `, ${debt.notes}`}
                </span>
              </span>
              <span className="entry-end" style={{ color: isCredit ? 'var(--c-primary)' : 'var(--c-error)' }}>
                {isCredit ? '+' : '−'}{formatMoney(debt.amount)}
              </span>
              <DeleteConfirmButton
                action={deleteDebtRecord.bind(null, debt.id, person.id)}
                title="Delete Record"
                message="Are you sure you want to delete this debt record?"
              />
            </div>
          );
        })}
      </div>
      {person.debts.length === 0 && <p className="empty">Nothing between you and {person.name} yet.</p>}
      <Pager page={currentPage} totalPages={totalPages} href={page => `?page=${page}`} />
    </div>
  );
}
