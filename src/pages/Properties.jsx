import { useCallback, useEffect, useMemo, useState, Fragment } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Download,
} from 'lucide-react';
import PropertyColumnPicker from '../components/properties/PropertyColumnPicker';
import PropertyExpandedRow from '../components/properties/PropertyExpandedRow';
import PropertyReviewActionModal, {
} from '../components/properties/PropertyReviewActionModal';
import PropertyRowActions, {
} from '../components/properties/PropertyRowActions';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { ApiError } from '../services/api';
import { createExport } from '../services/exportService';
import {
  approveProperty,
  archiveProperty,
  fetchAdminProperties,
  rejectProperty,
  resolveProperty,
  restoreProperty,
} from '../services/propertyService';
import { formatApiErrors } from '../utils/apiErrors';
import {
  formatPrice,
  recordTypeLabels,
  statusColors,
  statusLabels,
} from '../utils/propertyDisplay';
import {
  downloadPropertyTableCsv,
  downloadPropertyTableExcel,
  getColumnCellValue,
  getVisibleColumnDefs,
  loadVisibleColumns,
  normalizeVisibleColumns,
  propertyHasExpandableData,
  saveVisibleColumns,
} from '../utils/propertyTable';

const STATUS_FILTER_OPTIONS = [
  'draft',
  'pending_review',
  'approved',
  'rejected',
  'request_changes',
  'resolved',
  'archived',
  'published',
  'lead',
];

function renderColumnCell(property, columnId) {
  switch (columnId) {
    case 'property_id':
      return (
        <Link
          to={`/properties/${property.property_id}`}
          className="font-medium text-primary-600 hover:text-primary-700"
        >
          {property.property_id}
        </Link>
      );
    case 'property_record_type':
      return (
        <span
          className={
            property.property_record_type === 'vizagland_copy'
              ? 'badge-primary whitespace-nowrap'
              : 'badge-neutral whitespace-nowrap'
          }
        >
          {recordTypeLabels[property.property_record_type]}
        </span>
      );
    case 'property_status':
      return (
        <span className={statusColors[property.property_status] || 'badge-neutral'}>
          {statusLabels[property.property_status] ?? property.property_status}
        </span>
      );
    case 'property_price':
      return <span className="font-medium">{formatPrice(property.property_price)}</span>;
    case 'property_is_featured':
      return property.property_is_featured == null ? (
        '—'
      ) : property.property_is_featured ? (
        <span className="badge-success">Yes</span>
      ) : (
        <span className="badge-neutral">No</span>
      );
    default:
      return getColumnCellValue(property, columnId);
  }
}

export default function Properties() {
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [recordTypeFilter, setRecordTypeFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [approvalAuthorityFilter, setApprovalAuthorityFilter] = useState('');
  const [createdByFilter, setCreatedByFilter] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [exportError, setExportError] = useState(null);

  const [visibleColumns, setVisibleColumns] = useState(loadVisibleColumns);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [openMenuId, setOpenMenuId] = useState(null);
  const [processingPropertyId, setProcessingPropertyId] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [isModalSubmitting, setIsModalSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const debouncedSearch = useDebounce(searchTerm);
  const debouncedDistrict = useDebounce(districtFilter);
  const debouncedApprovalAuthority = useDebounce(approvalAuthorityFilter);
  const debouncedCreatedBy = useDebounce(createdByFilter);

  const listParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      property_status: statusFilter || undefined,
      property_record_type: recordTypeFilter || undefined,
      property_district: debouncedDistrict || undefined,
      property_approval_authority: debouncedApprovalAuthority || undefined,
      created_by: debouncedCreatedBy || undefined,
      property_is_featured: featuredFilter === '' ? undefined : Number(featuredFilter),
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
      page,
      per_page: 20,
    }),
    [
      debouncedSearch,
      statusFilter,
      recordTypeFilter,
      debouncedDistrict,
      debouncedApprovalAuthority,
      debouncedCreatedBy,
      featuredFilter,
      dateFrom,
      dateTo,
      page,
    ],
  );

  useEffect(() => {
    setPage(1);
  }, [
    debouncedSearch,
    statusFilter,
    recordTypeFilter,
    debouncedDistrict,
    debouncedApprovalAuthority,
    debouncedCreatedBy,
    featuredFilter,
    dateFrom,
    dateTo,
  ]);

  const loadProperties = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchAdminProperties(listParams);
      setProperties(response.data);
      setPagination(response.pagination);
    } catch {
      setProperties([]);
      setPagination(null);
      setError('Unable to load properties');
    } finally {
      setIsLoading(false);
    }
  }, [listParams]);

  useEffect(() => {
    void loadProperties();
  }, [loadProperties]);

  const handleVisibleColumnsChange = (columns) => {
    const normalized = normalizeVisibleColumns(columns);
    setVisibleColumns(normalized);
    saveVisibleColumns(normalized);
  };

  const toggleExpanded = (propertyId) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(propertyId)) {
        next.delete(propertyId);
      } else {
        next.add(propertyId);
      }
      return next;
    });
  };

  const refreshAfterAction = async () => {
    setActiveModal(null);
    setOpenMenuId(null);
    await loadProperties();
  };

  const handleRowAction = (property, action) => {
    setOpenMenuId(null);
    setActionError(null);

    if (action === 'restore') {
      setProcessingPropertyId(property.property_id);
      void restoreProperty(property.property_id)
        .then((response) => {
          showToast(response.message || 'Property restored successfully.', 'success');
          return refreshAfterAction();
        })
        .catch((err) => {
          setActionError(err instanceof ApiError ? formatApiErrors(err) : 'Unable to restore property.');
        })
        .finally(() => setProcessingPropertyId(null));
      return;
    }

    setActiveModal({ propertyId: property.property_id, action });
  };

  const handleModalSubmit = async (value) => {
    if (!activeModal) {
      return;
    }

    setIsModalSubmitting(true);
    setActionError(null);

    try {
      let response;

      switch (activeModal.action) {
        case 'approve':
          response = await approveProperty(activeModal.propertyId, value || undefined);
          break;
        case 'reject':
          response = await rejectProperty(activeModal.propertyId, value);
          break;
        case 'archive':
          response = await archiveProperty(activeModal.propertyId, value);
          break;
        case 'resolve':
          response = await resolveProperty(activeModal.propertyId, value || undefined);
          break;
        default:
          return;
      }

      showToast(response.message || 'Action completed successfully.', 'success');
      await refreshAfterAction();
    } catch (err) {
      setActionError(err instanceof ApiError ? formatApiErrors(err) : 'Unable to process request.');
      throw err;
    } finally {
      setIsModalSubmitting(false);
    }
  };

  const handleExportVisible = (format) => {
    setExportError(null);

    if (properties.length === 0) {
      setExportError('No visible data to export.');
      return;
    }

    const filename = `properties-visible-${new Date().toISOString().slice(0, 10)}`;

    if (format === 'csv') {
      downloadPropertyTableCsv(properties, visibleColumns, `${filename}.csv`);
    } else {
      downloadPropertyTableExcel(properties, visibleColumns, filename);
    }
  };

  const handleExportFiltered = async (format) => {
    setExportError(null);
    setIsExporting(true);

    try {
      const response = await createExport({
        export_type: 'properties',
        export_format: format,
        search: debouncedSearch || undefined,
        property_status: statusFilter || undefined,
        property_record_type: recordTypeFilter || undefined,
        property_district: debouncedDistrict || undefined,
        property_approval_authority: debouncedApprovalAuthority || undefined,
        created_by: debouncedCreatedBy || undefined,
        property_is_featured: featuredFilter === '' ? undefined : Number(featuredFilter),
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      });
      showToast(response.message || 'Export job created. Check Downloads for the file.', 'success');
    } catch (err) {
      setExportError(err instanceof ApiError ? formatApiErrors(err) : 'Failed to create export.');
    } finally {
      setIsExporting(false);
    }
  };

  const visibleColumnDefs = useMemo(
    () => getVisibleColumnDefs(visibleColumns),
    [visibleColumns],
  );

  const totalColSpan = visibleColumnDefs.length + 2;
  const currentPage = pagination?.current_page ?? 1;
  const totalPages = pagination?.last_page ?? 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Properties Management</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Admin review table for property listings</p>
        </div>
        <button className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Property
        </button>
      </div>

      <div className="card p-4 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Reference ID, owner, phone, village, district, LP/plot..."
              className="input-field pl-9"
            />
          </div>
          <select
            className="input-field w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            {STATUS_FILTER_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
          <select
            className="input-field w-auto"
            value={recordTypeFilter}
            onChange={(e) => setRecordTypeFilter(e.target.value)}
          >
            <option value="">All Record Types</option>
            <option value="original">Original Property</option>
            <option value="vizagland_copy">VizagLand Copy</option>
          </select>
          <input
            type="text"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            placeholder="District"
            className="input-field w-auto min-w-[140px]"
          />
          <input
            type="text"
            value={approvalAuthorityFilter}
            onChange={(e) => setApprovalAuthorityFilter(e.target.value)}
            placeholder="Approval Authority"
            className="input-field w-auto min-w-[160px]"
          />
          <input
            type="text"
            value={createdByFilter}
            onChange={(e) => setCreatedByFilter(e.target.value)}
            placeholder="Created By"
            className="input-field w-auto min-w-[140px]"
          />
          <select
            className="input-field w-auto"
            value={featuredFilter}
            onChange={(e) => setFeaturedFilter(e.target.value)}
          >
            <option value="">All Featured</option>
            <option value="1">Featured</option>
            <option value="0">Not Featured</option>
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="input-field w-auto"
            title="Date from"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="input-field w-auto"
            title="Date to"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-between pt-1 border-t border-neutral-100">
          <PropertyColumnPicker
            visibleColumns={visibleColumns}
            onChange={handleVisibleColumnsChange}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <details className="relative">
              <summary className="btn-secondary flex items-center gap-2 text-sm list-none cursor-pointer [&::-webkit-details-marker]:hidden">
                <Download className="w-4 h-4" />
                Export Visible
              </summary>
              <div className="absolute right-0 top-full mt-2 z-20 w-44 bg-white rounded-lg shadow-lg border border-neutral-200 py-1">
                <button
                  type="button"
                  onClick={() => handleExportVisible('csv')}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50"
                >
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => handleExportVisible('xlsx')}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50"
                >
                  Excel
                </button>
              </div>
            </details>
            <details className="relative">
              <summary className="btn-secondary flex items-center gap-2 text-sm list-none cursor-pointer [&::-webkit-details-marker]:hidden disabled:opacity-60">
                <Download className="w-4 h-4" />
                {isExporting ? 'Exporting...' : 'Export Filtered'}
              </summary>
              <div className="absolute right-0 top-full mt-2 z-20 w-44 bg-white rounded-lg shadow-lg border border-neutral-200 py-1">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => void handleExportFiltered('csv')}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 disabled:opacity-60"
                >
                  CSV
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => void handleExportFiltered('xlsx')}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 disabled:opacity-60"
                >
                  Excel
                </button>
              </div>
            </details>
          </div>
        </div>
      </div>

      {(actionError || exportError) && (
        <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {actionError ?? exportError}
        </div>
      )}

      <div className="card overflow-hidden">
        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-error-600">{error}</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-neutral-500">No properties found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="table-header w-10" />
                  {visibleColumnDefs.map((column) => (
                    <th key={column.id} className="table-header whitespace-nowrap">
                      {column.label}
                    </th>
                  ))}
                  <th className="table-header w-[72px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {properties.map((property) => {
                  const isOriginal = property.property_record_type === 'original';
                  const isExpanded = expandedRows.has(property.property_id);
                  const canExpand = propertyHasExpandableData(property);
                  const isProcessing = processingPropertyId === property.property_id;

                  return (
                    <Fragment key={property.property_id}>
                      <tr
                        className={`transition-colors ${
                          isOriginal ? 'bg-neutral-100 hover:bg-neutral-100/80' : 'hover:bg-neutral-50/50'
                        }`}
                      >
                        <td className="table-cell w-10">
                          {canExpand ? (
                            <button
                              type="button"
                              onClick={() => toggleExpanded(property.property_id)}
                              className="p-1 rounded-md hover:bg-neutral-200/60 text-neutral-500"
                              aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          ) : null}
                        </td>
                        {visibleColumnDefs.map((column) => (
                          <td key={column.id} className="table-cell whitespace-nowrap">
                            {renderColumnCell(property, column.id)}
                          </td>
                        ))}
                        <td className="table-cell">
                          <PropertyRowActions
                            property={property}
                            isOpen={openMenuId === property.property_id}
                            isProcessing={isProcessing}
                            onToggle={() =>
                              setOpenMenuId(
                                openMenuId === property.property_id ? null : property.property_id,
                              )
                            }
                            onAction={(action) => handleRowAction(property, action)}
                          />
                        </td>
                      </tr>
                      {isExpanded && canExpand && (
                        <PropertyExpandedRow property={property} colSpan={totalColSpan} />
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !error && pagination && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-100">
            <p className="text-sm text-neutral-500">
              Page {currentPage} of {totalPages}
              {pagination.total > 0 && (
                <>
                  {' '}
                  · Showing {pagination.from}-{pagination.to} of{' '}
                  {pagination.total.toLocaleString()} properties
                </>
              )}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage <= 1}
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm text-neutral-600">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage >= totalPages}
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {activeModal && (
        <PropertyReviewActionModal
          action={activeModal.action}
          isOpen
          isSubmitting={isModalSubmitting}
          onClose={() => setActiveModal(null)}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
}
