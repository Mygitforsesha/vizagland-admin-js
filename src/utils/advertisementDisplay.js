export const ADVERTISEMENT_TYPE_OPTIONS = [
  { value: 'banner', label: 'Banner' },
  { value: 'hero_banner', label: 'Hero Banner' },
  { value: 'sidebar_banner', label: 'Sidebar Banner' },
  { value: 'popup_banner', label: 'Popup Banner' },
  { value: 'featured_ad', label: 'Featured Ad' },
];

export const advertisementTypeLabels = {
  banner: 'Banner',
  hero_banner: 'Hero Banner',
  sidebar_banner: 'Sidebar Banner',
  popup_banner: 'Popup Banner',
  featured_ad: 'Featured Ad',
};

export function formatAdvertisementDate(value) {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatAdvertisementDateTime(value) {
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

export function getAdvertisementStatusLabel(ad) {
  if (!ad.advertisement_is_active) {
    return 'Inactive';
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (ad.advertisement_start_date) {
    const start = new Date(ad.advertisement_start_date);
    start.setHours(0, 0, 0, 0);
    if (start > today) {
      return 'Scheduled';
    }
  }

  if (ad.advertisement_end_date) {
    const end = new Date(ad.advertisement_end_date);
    end.setHours(0, 0, 0, 0);
    if (end < today) {
      return 'Expired';
    }
  }

  return 'Active';
}

export function getAdvertisementStatusColor(ad) {
  const status = getAdvertisementStatusLabel(ad);

  switch (status) {
    case 'Active':
      return 'badge-success';
    case 'Scheduled':
      return 'badge-warning';
    case 'Expired':
      return 'badge-neutral';
    case 'Inactive':
    default:
      return 'badge-neutral';
  }
}

export function matchesAdvertisementDateRange(ad, dateFrom, dateTo) {
  const rangeStart = dateFrom ? new Date(dateFrom) : null;
  const rangeEnd = dateTo ? new Date(dateTo) : null;

  if (rangeStart) {
    rangeStart.setHours(0, 0, 0, 0);
  }

  if (rangeEnd) {
    rangeEnd.setHours(23, 59, 59, 999);
  }

  const adStart = ad.advertisement_start_date ? new Date(ad.advertisement_start_date) : null;
  const adEnd = ad.advertisement_end_date ? new Date(ad.advertisement_end_date) : null;

  if (adStart) {
    adStart.setHours(0, 0, 0, 0);
  }

  if (adEnd) {
    adEnd.setHours(23, 59, 59, 999);
  }

  if (rangeStart && adEnd && adEnd < rangeStart) {
    return false;
  }

  if (rangeEnd && adStart && adStart > rangeEnd) {
    return false;
  }

  return true;
}
