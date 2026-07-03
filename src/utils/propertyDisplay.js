export function hasValue(value) {
  return value !== null && value !== undefined && value !== '';
}

export function displayValue(value, fallback = '—') {
  if (!hasValue(value)) {
    return fallback;
  }

  return String(value);
}

export function formatPrice(price) {
  if (!hasValue(price)) {
    return '—';
  }

  return `Rs. ${new Intl.NumberFormat('en-IN').format(Number(price))}`;
}

export function formatDate(value) {
  if (!hasValue(value)) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!hasValue(value)) {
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

export const recordTypeLabels = {
  original: 'Original Property',
  vizagland_copy: 'VizagLand Copy',
};

export const statusLabels = {
  lead: 'Lead',
  draft: 'Draft',
  pending_review: 'Pending Review',
  request_changes: 'Request Changes',
  approved: 'Approved',
  rejected: 'Rejected',
  resolved: 'Resolved',
  published: 'Published',
  archived: 'Archived',
};

export const statusColors = {
  lead: 'badge-neutral',
  draft: 'badge-neutral',
  pending_review: 'badge-warning',
  request_changes: 'badge-warning',
  approved: 'badge-success',
  rejected: 'badge-error',
  resolved: 'badge-primary',
  published: 'badge-success',
  archived: 'badge-neutral',
};
