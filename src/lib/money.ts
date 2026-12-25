const RUPEES = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** An amount as ₹1,25,000 or ₹99.5. */
export function formatMoney(amount: number | string | { toString(): string }): string {
  return RUPEES.format(Number(amount));
}
