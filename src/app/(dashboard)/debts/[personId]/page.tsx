import { getPersonById, deleteDebtRecord, deletePerson } from '@/features/debts/actions';
import AddDebtRecordForm from "@/features/debts/components/AddDebtRecordForm";
import Link from 'next/link';
import { ArrowLeft, Wallet } from 'lucide-react';
import { redirect } from 'next/navigation';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';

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
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <Link href="/debts" className="primary-btn" style={{ padding: '8px', borderRadius: '50%', background: 'var(--c-surface-container-high)', color: 'var(--c-on-surface)' }}>
          <ArrowLeft size={20} />
        </Link>
        <h2 className="text-headline-md" style={{ margin: 0 }}>{person.name}</h2>
        
        <div style={{ marginLeft: 'auto' }}>
          <DeleteConfirmButton 
            action={deletePersonAction} 
            iconSize={20} 
            title="Delete Person"
            message={`Are you sure you want to delete ${person.name}? This will permanently delete all associated credit and debit records.`}
          />
        </div>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
        <div style={{ padding: '16px', backgroundColor: netBalance > 0 ? 'var(--c-primary-container)' : netBalance < 0 ? 'var(--c-error-container)' : 'var(--c-surface-variant)', color: netBalance > 0 ? 'var(--c-primary)' : netBalance < 0 ? 'var(--c-error)' : 'var(--c-on-surface)', borderRadius: '16px' }}>
          <Wallet size={32} />
        </div>
        <div>
          <span className="text-label-md text-on-surface-variant">
            {netBalance > 0 ? 'THEY OWE YOU' : netBalance < 0 ? 'YOU OWE THEM' : 'SETTLED'}
          </span>
          <h3 className="text-title-md" style={{ color: netBalance > 0 ? 'var(--c-primary)' : netBalance < 0 ? 'var(--c-error)' : 'var(--c-on-surface)', margin: 0 }}>
            ${Math.abs(netBalance).toFixed(2)}
          </h3>
        </div>
      </div>

      <AddDebtRecordForm personId={person.id} />

      <div>
        <h3 className="text-title-md" style={{ marginBottom: '16px' }}>Transaction History</h3>
        {person.debts.length === 0 ? (
          <p className="text-on-surface-variant">No records found with {person.name}.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {paginatedDebts.map(debt => {
              const amt = Number(debt.amount);
              const isCredit = debt.type === 'CREDIT';
              const delAction = deleteDebtRecord.bind(null, debt.id, person.id);

              return (
                <div key={debt.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', borderRadius: '16px', border: `1.5px solid ${isCredit ? 'color-mix(in srgb, var(--c-primary) 25%, transparent)' : 'rgba(239,68,68,0.2)'}`, backgroundColor: 'var(--c-surface-container-low)', boxShadow: 'var(--shadow-sm)' }}>
                  {/* Top row: badge + date */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: isCredit ? 'color-mix(in srgb, var(--c-primary) 12%, transparent)' : 'rgba(239,68,68,0.1)', color: isCredit ? 'var(--c-primary)' : '#ef4444' }}>
                      {isCredit ? 'They Owe' : 'You Owe'}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--c-on-surface-variant)' }}>
                      {new Date(debt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  {/* Amount */}
                  <p className="text-headline-sm" style={{ margin: 0, fontWeight: 800, color: isCredit ? 'var(--c-primary)' : '#ef4444', lineHeight: 1 }}>
                    {isCredit ? '+' : '-'}${amt.toFixed(2)}
                  </p>

                  {/* Notes */}
                  {debt.notes && (
                    <p className="text-body-sm text-on-surface-variant" style={{ margin: 0, lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {debt.notes}
                    </p>
                  )}

                  {/* Footer: delete button */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', borderTop: '1px solid var(--c-outline-variant)', paddingTop: '12px', marginTop: 'auto' }}>
                    <DeleteConfirmButton
                      action={delAction}
                      iconSize={16}
                      title="Delete Record"
                      message="Are you sure you want to delete this debt record?"
                    />
                  </div>
                </div>
              );
            })}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
                {currentPage > 1 ? (
                  <Link href={`?page=${currentPage - 1}`} className="primary-btn" style={{ padding: '8px 16px', backgroundColor: 'var(--c-surface-container-high)', color: 'var(--c-on-surface)', boxShadow: 'none' }}>
                    Previous
                  </Link>
                ) : (
                  <button disabled className="primary-btn" style={{ padding: '8px 16px', backgroundColor: 'var(--c-surface-container-lowest)', color: 'var(--c-on-surface-variant)', opacity: 0.5, cursor: 'not-allowed', boxShadow: 'none' }}>
                    Previous
                  </button>
                )}
                
                <span className="text-body-md text-on-surface-variant" style={{ fontWeight: 600 }}>
                  Page {currentPage} of {totalPages}
                </span>

                {currentPage < totalPages ? (
                  <Link href={`?page=${currentPage + 1}`} className="primary-btn" style={{ padding: '8px 16px', backgroundColor: 'var(--c-surface-container-high)', color: 'var(--c-on-surface)', boxShadow: 'none' }}>
                    Next
                  </Link>
                ) : (
                  <button disabled className="primary-btn" style={{ padding: '8px 16px', backgroundColor: 'var(--c-surface-container-lowest)', color: 'var(--c-on-surface-variant)', opacity: 0.5, cursor: 'not-allowed', boxShadow: 'none' }}>
                    Next
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
