export const roleColors = {
  Admin: 'bg-error-100 text-error-700',
  'Super Admin': 'bg-error-100 text-error-700',
  Employee: 'bg-primary-100 text-primary-700',
  Agent: 'bg-warning-100 text-warning-700',
  Member: 'bg-neutral-100 text-neutral-700',
};

export function formatUserDate(value) {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatUserDateTime(value) {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function displayValue(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  return value;
}

export function displayList(values) {
  if (!values || values.length === 0) {
    return '—';
  }

  return values.join(', ');
}
