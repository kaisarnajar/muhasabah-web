import { expect, it } from 'vitest';
import { formatMoney } from '@/lib/money';

it('writes amounts in rupees', () => {
  expect(formatMoney(125000)).toBe('₹1,25,000');
  expect(formatMoney('99.50')).toBe('₹99.5');
  expect(formatMoney(-40)).toBe('-₹40');
});
