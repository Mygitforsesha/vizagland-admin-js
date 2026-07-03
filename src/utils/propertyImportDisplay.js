export const ACCEPTED_IMPORT_EXTENSIONS = ['.xlsx', '.xls', '.csv'];
export const ACCEPTED_IMPORT_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
  'application/csv',
  'text/plain',
];

export const importStatusColors = {
  pending: 'badge-warning',
  processing: 'badge-primary',
  completed: 'badge-success',
  partial: 'badge-warning',
  failed: 'badge-error',
};

export function isImportInProgress(status){
  return status === 'pending' || status === 'processing';
}

export function isImportTerminal(status){
  return status === 'completed' || status === 'partial' || status === 'failed';
}

export function getImportProgressPercent(job){
  if (job.property_import_status === 'pending') {
    return 0;
  }

  if (job.property_import_status === 'processing') {
    if (job.property_import_total_rows > 0) {
      const processed = job.property_import_success_rows + job.property_import_failed_rows;
      return Math.min(99, Math.round((processed / job.property_import_total_rows) * 100));
    }

    return null;
  }

  return 100;
}

export function validateImportFile(file){
  const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;

  if (!ACCEPTED_IMPORT_EXTENSIONS.includes(extension)) {
    return 'File must be xlsx, xls, or csv.';
  }

  if (file.size > 50 * 1024 * 1024) {
    return 'File must be 50 MB or smaller.';
  }

  return null;
}

export function escapeCsvValue(value){
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export function downloadCsvFile(filename, headers, rows){
  const csv = [headers.join(','), ...rows.map((row) => row.map(escapeCsvValue).join(','))].join(
    '\n',
  );
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadImportErrorReport(job){
  const errors = job.property_import_errors ?? [];

  downloadCsvFile(
    `import-${job.property_import_job_id}-errors.csv`,
    ['Row Number', 'Error Message'],
    errors.map((error) => [
      String(error.property_import_row_number),
      error.property_import_error_message,
    ]),
  );
}

export function downloadImportSummaryReport(job){
  downloadCsvFile(
    `import-${job.property_import_job_id}-summary.csv`,
    ['Field', 'Value'],
    [
      ['Import ID', String(job.property_import_job_id)],
      ['File Name', job.property_import_file_name],
      ['Total Rows', String(job.property_import_total_rows)],
      ['Success Rows', String(job.property_import_success_rows)],
      ['Failed Rows', String(job.property_import_failed_rows)],
      ['Status', job.property_import_status_label],
      ['Started At', job.property_import_started_at ?? '—'],
      ['Completed At', job.property_import_completed_at ?? '—'],
      ['Created By', job.created_by_user?.user_full_name ?? '—'],
    ],
  );
}
