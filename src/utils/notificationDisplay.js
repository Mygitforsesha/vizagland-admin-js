export function formatNotificationTime(value) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) {
    return 'Just now';
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays < 7) {
    return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function mapNotificationTypeToUiKey(type) {
  if (type.startsWith('property_')) {
    return 'property';
  }

  if (type === 'duplicate_detected') {
    return 'duplicate';
  }

  if (type === 'user_registered') {
    return 'user';
  }

  if (type === 'report_generated') {
    return 'report';
  }

  return 'system';
}
