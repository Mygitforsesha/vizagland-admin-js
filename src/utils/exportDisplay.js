export function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined || bytes <= 0) {
    return '—';
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const exportFormatColors = {
  xlsx: 'bg-success-100 text-success-700',
  pdf: 'bg-error-100 text-error-700',
  csv: 'bg-primary-100 text-primary-700',
};

export const exportFormatIcons = {
  xlsx: 'Excel',
  pdf: 'PDF',
  csv: 'CSV',
};

export const exportStatusColors = {
  pending: 'badge-warning',
  processing: 'badge-primary',
  completed: 'badge-success',
  failed: 'badge-error',
};

export function resolveDateRangePreset(preset) {
  const today = new Date();
  const to = today.toISOString().slice(0, 10);

  if (preset === 'last_7_days') {
    const fromDate = new Date(today);
    fromDate.setDate(fromDate.getDate() - 6);
    return { date_from: fromDate.toISOString().slice(0, 10), date_to: to };
  }

  if (preset === 'last_30_days') {
    const fromDate = new Date(today);
    fromDate.setDate(fromDate.getDate() - 29);
    return { date_from: fromDate.toISOString().slice(0, 10), date_to: to };
  }

  if (preset === 'last_90_days') {
    const fromDate = new Date(today);
    fromDate.setMonth(fromDate.getMonth() - 3);
    return { date_from: fromDate.toISOString().slice(0, 10), date_to: to };
  }

  return {};
}
