import { z } from 'zod';
import { dateString, money, requiredText } from '@/lib/api/validation';

export const transactionSchema = z.object({
  amount: money,
  description: requiredText(500),
  category: requiredText(50),
  type: z.enum(['INCOME', 'EXPENSE']),
  date: dateString,
});
