export function formatCurrency(amountInCents, currency = 'ZAR') {
  if (amountInCents == null) return '—';
  const value = (amountInCents / 100).toLocaleString(undefined, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  });
  return value;
}

export function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatNumber(n) {
  if (n == null) return '—';
  return new Intl.NumberFormat().format(n);
}
