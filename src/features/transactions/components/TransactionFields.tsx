'use client';

import { useState } from 'react';
import { getTodayDateString } from '@/lib/dateUtils';

export type TransactionType = 'INCOME' | 'EXPENSE';

const CATEGORIES: Record<TransactionType, string[]> = {
  INCOME: ['Salary', 'Freelance', 'Business', 'Gift', 'Tax Refund', 'ITR', 'General', 'Other'],
  EXPENSE: [
    'Rent', 'Home Transfer', 'Donation', 'Education', 'Electronics & Repair', 'Travel', 'Family & Gifts', 'Shopping',
    'Food & Dining', 'Bills & Utilities', 'Home Appliances', 'Health & Fitness', 'General', 'Other',
  ],
};

interface Props {
  type: TransactionType;
  /** The saved transaction. Its type can be changed, that of a new one cannot. */
  saved?: { amount: number; description: string; category: string; date: string };
}

export default function TransactionFields({ type: initialType, saved }: Props) {
  const [type, setType] = useState(initialType);
  const isSavedType = saved !== undefined && type === initialType;
  // An older entry may have a category that is no longer offered.
  const categories = isSavedType && !CATEGORIES[type].includes(saved.category)
    ? [saved.category, ...CATEGORIES[type]]
    : CATEGORIES[type];

  return (
    <>
      <input type="hidden" name="type" value={type} />
      {saved && (
        <div className="segments" role="group" aria-label="Kind" style={{ justifySelf: 'start' }}>
          {(['EXPENSE', 'INCOME'] as const).map(value => (
            <button key={value} type="button" className={type === value ? 'active' : ''} aria-pressed={type === value} onClick={() => setType(value)}>
              {value === 'EXPENSE' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>
      )}
      <label className="field">
        Amount in ₹
        <input name="amount" type="number" step="0.01" min="0" inputMode="decimal" className="search-input num" defaultValue={saved?.amount} required autoFocus={!saved} />
      </label>
      <label className="field">
        What for
        <input name="description" className="search-input" defaultValue={saved?.description} required />
      </label>
      <div className="pair">
        <label className="field">
          Category
          <select key={type} name="category" className="search-input" defaultValue={isSavedType ? saved.category : CATEGORIES[type][0]}>
            {categories.map(category => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label className="field">
          Date
          <input name="date" type="date" className="search-input" defaultValue={saved?.date ?? getTodayDateString()} required />
        </label>
      </div>
    </>
  );
}
