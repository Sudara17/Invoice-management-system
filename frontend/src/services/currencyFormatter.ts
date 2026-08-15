export const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export function formatCurrency(value: number | undefined | null) {
  const v = typeof value === 'number' ? value : 0;
  return INR.format(v);
}

export default { formatCurrency };
