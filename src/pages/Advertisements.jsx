import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MoveVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Power,
  PowerOff,
} from 'lucide-react';
import AdvertisementFormModal from '../components/advertisements/AdvertisementFormModal';
import DeleteAdvertisementDialog from '../components/advertisements/DeleteAdvertisementDialog';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { ApiError } from '../services/api';
import {
  createAdminAdvertisement,
  deleteAdminAdvertisement,
  fetchAdminAdvertisements,
  updateAdminAdvertisement,
  updateAdminAdvertisementStatus,
} from '../services/advertisementService';
import {
  ADVERTISEMENT_TYPE_OPTIONS,
  formatAdvertisementDate,
  formatAdvertisementDateTime,
  getAdvertisementStatusColor,
  getAdvertisementStatusLabel,
  matchesAdvertisementDateRange,
} from '../utils/advertisementDisplay';
import { formatApiErrors } from '../utils/apiErrors';

const PER_PAGE = 20;

function filterAdvertisements(items, search, dateFrom, dateTo,
){
  const trimmedSearch = search.trim();
  const isNumericSearch = /^\d+$/.test(trimmedSearch);

  return items.filter((ad) => {
    const matchesSearch =
      !trimmedSearch ||
      (!isNumericSearch &&
        (ad.advertisement_title.toLowerCase().includes(trimmedSearch.toLowerCase()) ||
          (ad.advertisement_description ?? '')
            .toLowerCase()
            .includes(trimmedSearch.toLowerCase()))) ||
      (isNumericSearch && String(ad.advertisement_id).includes(trimmedSearch));

    const matchesDates = matchesAdvertisementDateRange(ad, dateFrom, dateTo);

    return matchesSearch && matchesDates;
  });
}

function paginateItems(items, page, perPage){
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
}

function buildClientPagination(total, page, perPage){
  const lastPage = Math.max(1, Math.ceil(total / perPage));

  return {
    current_page: page,
    per_page: perPage,
    total,
    last_page: lastPage,
    from: total === 0 ? 0 : (page - 1) * perPage + 1,
    to: Math.min(page * perPage, total),
  };
}

export default function Advertisements() {
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const [advertisements, setAdvertisements] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [openMenuId, setOpenMenuId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingAdvertisement, setEditingAdvertisement] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(searchTerm);

  const usesClientFiltering = useMemo(() => {
    const trimmedSearch = debouncedSearch.trim();
    return Boolean(dateFrom || dateTo || /^\d+$/.test(trimmedSearch));
  }, [debouncedSearch, dateFrom, dateTo]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, typeFilter, dateFrom, dateTo]);

  const loadAdvertisements = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const trimmedSearch = debouncedSearch.trim();
      const isNumericSearch = /^\d+$/.test(trimmedSearch);

      const response = await fetchAdminAdvertisements({
        search: isNumericSearch ? undefined : trimmedSearch || undefined,
        advertisement_type: typeFilter !== 'All' ? typeFilter : undefined,
        advertisement_is_active:
          statusFilter === 'Active' ? true : statusFilter === 'Inactive' ? false : undefined,
        page,
        per_page: PER_PAGE,
      });

      let items = response.data;

      if (usesClientFiltering) {
        items = filterAdvertisements(items, debouncedSearch, dateFrom, dateTo);
        const paginated = paginateItems(items, page, PER_PAGE);
        setAdvertisements(paginated);
        setPagination(buildClientPagination(items.length, page, PER_PAGE));
      } else {
        setAdvertisements(items);
        setPagination(response.pagination);
      }
    } catch {
      setAdvertisements([]);
      setPagination(null);
      setError('Unable to load advertisements');
    } finally {
      setIsLoading(false);
    }
  }, [
    debouncedSearch,
    statusFilter,
    typeFilter,
    dateFrom,
    dateTo,
    page,
    usesClientFiltering,
  ]);

  useEffect(() => {
    void loadAdvertisements();
  }, [loadAdvertisements]);

  const handleCreate = () => {
    setEditingAdvertisement(null);
    setFormOpen(true);
  };

  const handleEdit = (advertisement) => {
    setOpenMenuId(null);
    setEditingAdvertisement(advertisement);
    setFormOpen(true);
  };

  const handleFormSubmit = async (values, image) => {
    setIsSubmitting(true);

    try {
      if (editingAdvertisement) {
        const response = await updateAdminAdvertisement(
          editingAdvertisement.advertisement_id,
          values,
          image,
        );
        showToast(response.message, 'success');
      } else {
        if (!image) {
          throw new Error('Advertisement image is required.');
        }

        const response = await createAdminAdvertisement(values, image);
        showToast(response.message, 'success');
      }

      setFormOpen(false);
      setEditingAdvertisement(null);
      await loadAdvertisements();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      throw new Error(
        error instanceof Error ? error.message : 'Unable to save advertisement.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (advertisement) => {
    setProcessingId(advertisement.advertisement_id);
    setActionError(null);
    setOpenMenuId(null);

    try {
      const response = await updateAdminAdvertisementStatus(
        advertisement,
        !advertisement.advertisement_is_active,
      );
      showToast(response.message, 'success');
      await loadAdvertisements();
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Unable to update advertisement status.';
      setActionError(message);
      showToast(message, 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);
    setActionError(null);

    try {
      const response = await deleteAdminAdvertisement(deleteTarget.advertisement_id);
      showToast(response.message, 'success');
      setDeleteTarget(null);
      await loadAdvertisements();
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Unable to delete advertisement.';
      setActionError(message);
      showToast(message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const currentPage = pagination?.current_page ?? 1;
  const totalPages = pagination?.last_page ?? 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Advertisements</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {pagination
              ? `${pagination.total.toLocaleString()} advertisement(s)`
              : 'Manage promotional banners and ads'}
          </p>
        </div>
        <button type="button" onClick={handleCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Create Advertisement
        </button>
      </div>

      {(actionError || error) && (
        <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {actionError ?? error}
        </div>
      )}

      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          <div className="relative xl:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title or advertisement ID"
              className="input-field pl-9"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="All">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input-field"
          >
            <option value="All">All Types</option>
            {ADVERTISEMENT_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void loadAdvertisements()}
            className="btn-secondary flex items-center justify-center gap-2 text-sm"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">Date From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">Date To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <LoadingSpinner label="Loading advertisements..." />
        ) : advertisements.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-neutral-500">No advertisements found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="table-header whitespace-nowrap">Advertisement ID</th>
                  <th className="table-header whitespace-nowrap">Image Preview</th>
                  <th className="table-header whitespace-nowrap">Title</th>
                  <th className="table-header whitespace-nowrap">Type</th>
                  <th className="table-header whitespace-nowrap">Display Order</th>
                  <th className="table-header whitespace-nowrap">Start Date</th>
                  <th className="table-header whitespace-nowrap">End Date</th>
                  <th className="table-header whitespace-nowrap">Status</th>
                  <th className="table-header whitespace-nowrap">Created Date</th>
                  <th className="table-header w-[72px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {advertisements.map((ad) => {
                  const isProcessing = processingId === ad.advertisement_id;

                  return (
                    <tr key={ad.advertisement_id} className="hover:bg-neutral-50/50">
                      <td className="table-cell font-medium text-neutral-800">
                        {ad.advertisement_id}
                      </td>
                      <td className="table-cell">
                        <div className="w-16 h-12 rounded-md overflow-hidden bg-neutral-100 border border-neutral-200">
                          <img
                            src={ad.advertisement_image_url}
                            alt={ad.advertisement_title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="table-cell">
                        <p className="font-medium text-neutral-800 max-w-[220px] truncate">
                          {ad.advertisement_title}
                        </p>
                        {ad.advertisement_redirect_url && (
                          <p className="text-xs text-neutral-500 truncate max-w-[220px]">
                            {ad.advertisement_redirect_url}
                          </p>
                        )}
                      </td>
                      <td className="table-cell whitespace-nowrap">
                        {ad.advertisement_type_label}
                      </td>
                      <td className="table-cell">{ad.advertisement_display_order}</td>
                      <td className="table-cell whitespace-nowrap">
                        {formatAdvertisementDate(ad.advertisement_start_date)}
                      </td>
                      <td className="table-cell whitespace-nowrap">
                        {formatAdvertisementDate(ad.advertisement_end_date)}
                      </td>
                      <td className="table-cell">
                        <span className={getAdvertisementStatusColor(ad)}>
                          {getAdvertisementStatusLabel(ad)}
                        </span>
                      </td>
                      <td className="table-cell whitespace-nowrap">
                        {formatAdvertisementDateTime(ad.advertisement_created_at)}
                      </td>
                      <td className="table-cell">
                        <div className="relative">
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              setOpenMenuId(
                                openMenuId === ad.advertisement_id ? null : ad.advertisement_id,
                              )
                            }
                            className="p-1.5 rounded-md hover:bg-neutral-100 transition-colors disabled:opacity-60"
                          >
                            <MoreVertical className="w-4 h-4 text-neutral-500" />
                          </button>
                          {openMenuId === ad.advertisement_id && (
                            <div className="absolute right-0 top-8 z-10 w-48 bg-white rounded-lg shadow-lg border border-neutral-200 py-1">
                              <button
                                type="button"
                                onClick={() => handleEdit(ad)}
                                className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 flex items-center gap-2"
                              >
                                <Pencil className="w-4 h-4 text-neutral-500" /> Edit
                              </button>
                              {ad.advertisement_is_active ? (
                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  onClick={() => void handleToggleStatus(ad)}
                                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 flex items-center gap-2 disabled:opacity-60"
                                >
                                  <PowerOff className="w-4 h-4 text-neutral-500" /> Deactivate
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  onClick={() => void handleToggleStatus(ad)}
                                  className="w-full text-left px-3 py-2 text-sm hover:bg-success-50 text-success-700 flex items-center gap-2 disabled:opacity-60"
                                >
                                  <Power className="w-4 h-4" /> Activate
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDeleteTarget(ad);
                                }}
                                className="w-full text-left px-3 py-2 text-sm hover:bg-error-50 text-error-600 flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <p className="text-sm text-neutral-500">
            Showing {pagination.from ?? 0}–{pagination.to ?? 0} of {pagination.total}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="btn-secondary p-2 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-neutral-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="btn-secondary p-2 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <AdvertisementFormModal
        isOpen={formOpen}
        isSubmitting={isSubmitting}
        advertisement={editingAdvertisement}
        onClose={() => {
          setFormOpen(false);
          setEditingAdvertisement(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteAdvertisementDialog
        advertisement={deleteTarget}
        isOpen={deleteTarget !== null}
        isDeleting={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
