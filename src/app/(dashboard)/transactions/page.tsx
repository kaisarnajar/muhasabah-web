import { getTransactions } from '@/actions/index';
import { formatMoney } from '@/lib/money';
import AddTransactionForm from "@/features/transactions/components/AddTransactionForm";
import TransactionFilter from "@/features/transactions/components/TransactionFilter";
import ExportButton from "@/features/transactions/components/ExportButton";
import TransactionGrid from "@/features/transactions/components/TransactionGrid";
import Link from 'next/link';
import SearchInput from "@/components/ui/SearchInput";
import Pager from '@/components/ui/Pager';

export default async function TransactionsPage(props: { searchParams?: Promise<{ [key: string]: string | undefined }> }) {
  const searchParams = await props.searchParams;
  // Decimals cannot be handed to the browser.
  const allTransactions = (await getTransactions()).map(t => ({ ...t, amount: t.amount.toString() }));
  const search = searchParams?.search || '';
  
  const filterType = searchParams?.filter || 'month';
  const filterDate = searchParams?.date || new Date().toISOString().substring(0, 7);
  const filterStart = searchParams?.start || '';
  const filterEnd = searchParams?.end || '';
  const activeTab = searchParams?.tab === 'income' ? 'INCOME' : 'EXPENSE';
  const activeCategory = searchParams?.category || 'all';

  const allCategories = Array.from(new Set(
    allTransactions
      .filter(t => t.type === activeTab)
      .map(t => t.category)
  )).sort();

  // Calculate Date Boundaries
  let startBoundary = new Date(0);
  let endBoundary = new Date(8640000000000000);

  try {
    if (filterType === 'all') {
      startBoundary = new Date(0);
      endBoundary = new Date(8640000000000000);
    } else if (filterType === 'day') {
      startBoundary = new Date(filterDate);
      startBoundary.setHours(0, 0, 0, 0);
      endBoundary = new Date(filterDate);
      endBoundary.setHours(23, 59, 59, 999);
    } else if (filterType === 'week') {
      const [year, week] = filterDate.split('-W');
      if (year && week) {
        const y = parseInt(year);
        const w = parseInt(week);
        const simple = new Date(y, 0, 1 + (w - 1) * 7);
        const dow = simple.getDay();
        const ISOweekStart = simple;
        if (dow <= 4)
          ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
        else
          ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
        
        startBoundary = new Date(ISOweekStart);
        startBoundary.setHours(0, 0, 0, 0);
        endBoundary = new Date(ISOweekStart);
        endBoundary.setDate(endBoundary.getDate() + 6);
        endBoundary.setHours(23, 59, 59, 999);
      }
    } else if (filterType === 'month') {
      const [year, month] = filterDate.split('-');
      if (year && month) {
        startBoundary = new Date(parseInt(year), parseInt(month) - 1, 1);
        endBoundary = new Date(parseInt(year), parseInt(month), 0);
        endBoundary.setHours(23, 59, 59, 999);
      }
    } else if (filterType === 'quarter') {
      const [yearStr, qStr] = filterDate.split('-');
      if (yearStr && qStr) {
        const y = parseInt(yearStr);
        const q = parseInt(qStr.replace('Q', ''));
        const startMonth = (q - 1) * 3;
        startBoundary = new Date(y, startMonth, 1);
        endBoundary = new Date(y, startMonth + 3, 0);
        endBoundary.setHours(23, 59, 59, 999);
      }
    } else if (filterType === 'year') {
      const y = parseInt(filterDate);
      if (y) {
        startBoundary = new Date(y, 0, 1);
        endBoundary = new Date(y, 11, 31);
        endBoundary.setHours(23, 59, 59, 999);
      }
    } else if (filterType === 'custom') {
      if (filterStart) {
        startBoundary = new Date(filterStart);
        startBoundary.setHours(0, 0, 0, 0);
      }
      if (filterEnd) {
        endBoundary = new Date(filterEnd);
        endBoundary.setHours(23, 59, 59, 999);
      }
    }
  } catch {
    // defaults remain
  }

  // Filter Transactions by Date
  const transactionsInPeriod = allTransactions.filter(t => {
    const d = new Date(t.date);
    return d >= startBoundary && d <= endBoundary;
  });

  // Calculate Metrics
  const totalIncome = transactionsInPeriod.filter(t => t.type === 'INCOME').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = transactionsInPeriod.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + Number(t.amount), 0);

  // Filter Transactions by Active Tab, Category, and Search
  const displayTransactions = transactionsInPeriod
    .filter(t => t.type === activeTab)
    .filter(t => activeCategory === 'all' || t.category === activeCategory)
    .filter(t => {
      if (!search) return true;
      const term = search.toLowerCase();
      return (
        (t.description && t.description.toLowerCase().includes(term)) ||
        t.category.toLowerCase().includes(term)
      );
    });

  const categoryTotal = displayTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

  // Pagination Logic
  const currentPageStr = searchParams?.page || '1';
  let currentPage = parseInt(currentPageStr, 10);
  if (isNaN(currentPage) || currentPage < 1) currentPage = 1;
  const PAGE_SIZE = 25;
  const totalPages = Math.ceil(displayTransactions.length / PAGE_SIZE) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  const paginatedTransactions = displayTransactions.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Helper to build URLs preserving params
  const buildUrl = (updates: Record<string, string>) => {
    const params = new URLSearchParams();
    if (searchParams) {
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== undefined) params.set(key, value.toString());
      });
    }
    Object.entries(updates).forEach(([key, value]) => {
      params.set(key, value);
    });
    return `?${params.toString()}`;
  };

  const byCategory = Object.entries(
    transactionsInPeriod
      .filter(t => t.type === activeTab)
      .reduce<Record<string, number>>((sums, t) => ({ ...sums, [t.category]: (sums[t.category] ?? 0) + Number(t.amount) }), {}),
  ).sort((a, b) => b[1] - a[1]);
  const typeTotal = activeTab === 'INCOME' ? totalIncome : totalExpense;

  return (
    <div className="container-max">
      <div className="toolbar">
        <TransactionFilter categories={allCategories} />
        <div className="grow"><SearchInput placeholder="Search transactions" /></div>
        <ExportButton transactions={transactionsInPeriod} />
      </div>

      <div className="figures">
        <div><p>In</p><p className="value">{formatMoney(totalIncome)}</p></div>
        <div><p>Out</p><p className="value">{formatMoney(totalExpense)}</p></div>
        <div><p>Left</p><p className="value">{formatMoney(totalIncome - totalExpense)}</p></div>
      </div>

      <div className="with-side">
        <section>
          <div className="section-head">
            <div className="segments">
              <Link href={buildUrl({ tab: 'expense', category: 'all', page: '1' })} className={activeTab === 'EXPENSE' ? 'active' : ''}>
                Expenses
              </Link>
              <Link href={buildUrl({ tab: 'income', category: 'all', page: '1' })} className={activeTab === 'INCOME' ? 'active' : ''}>
                Income
              </Link>
            </div>
            <AddTransactionForm type={activeTab} />
          </div>
          {(activeCategory !== 'all' || search) && (
            <p className="text-on-surface-variant num">
              {displayTransactions.length} found, {formatMoney(categoryTotal)} in total
            </p>
          )}
          <TransactionGrid transactions={paginatedTransactions} />
          <Pager page={currentPage} totalPages={totalPages} href={page => buildUrl({ page: String(page) })} />
        </section>

        {byCategory.length > 0 && (
          <section className="panel" style={{ alignSelf: 'start' }}>
            <div className="section-head"><h2>{activeTab === 'INCOME' ? 'Where it came from' : 'Where it went'}</h2></div>
            {byCategory.map(([name, amount]) => (
              <Link
                key={name}
                href={buildUrl({ category: activeCategory === name ? 'all' : name, page: '1' })}
                aria-current={activeCategory === name || undefined}
                style={{ display: 'block', padding: '9px 0', opacity: activeCategory === 'all' || activeCategory === name ? 1 : 0.5 }}
              >
                <span style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '6px' }}>
                  <span>{name}</span>
                  <span className="num">{formatMoney(amount)}</span>
                </span>
                <span className="meter" style={{ display: 'block' }}>
                  <i style={{ width: `${(amount / typeTotal) * 100}%` }} />
                </span>
              </Link>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
