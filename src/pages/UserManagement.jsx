import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Ban,
  Key,
  ChevronLeft,
  ChevronRight,
  MoveVertical,
  Eye,
  MoreVertical,
} from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useDebounce } from '../hooks/useDebounce';
import { ApiError } from '../services/api';
import { fetchAdminUsers, updateAdminUserStatus } from '../services/userService';
import { formatApiErrors } from '../utils/apiErrors';
import { formatUserDate, roleColors } from '../utils/userDisplay';

const roleCards = [
  { value: 'All', label: 'All Roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'employee', label: 'Employee' },
  { value: 'agent', label: 'Agent' },
  { value: 'member', label: 'Member' },
];

const statusColors = {
  Active: 'badge-success',
  Inactive: 'badge-neutral',
};

export default function UserManagement() {
  const navigate = useNavigate();

  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const debouncedSearch = useDebounce(searchTerm);

  const listParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      user_role: roleFilter !== 'All' ? roleFilter : undefined,
      user_is_active:
        statusFilter === 'active' ? 1 : statusFilter === 'inactive' ? 0 : undefined,
      page,
      per_page: 20,
    }),
    [debouncedSearch, roleFilter, statusFilter, page],
  );

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, roleFilter, statusFilter]);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchAdminUsers(listParams);
      setUsers(response.data ?? []);
      setPagination(response.pagination ?? null);
    } catch {
      setUsers([]);
      setPagination(null);
      setError('Unable to load users');
    } finally {
      setIsLoading(false);
    }
  }, [listParams]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (user) => {
    setUpdatingUserId(user.user_id);
    setActionError(null);
    setOpenMenu(null);

    try {
      const response = await updateAdminUserStatus(user.user_id, !user.user_is_active);
      const updatedUser = response.data;

      setUsers((prev) =>
        prev.map((item) =>
          item.user_id === user.user_id
            ? updatedUser
              ? { ...item, ...updatedUser }
              : { ...item, user_is_active: !user.user_is_active }
            : item,
        ),
      );
    } catch (err) {
      setActionError(err instanceof ApiError ? formatApiErrors(err) : 'Unable to update user status.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const currentPage = pagination?.current_page ?? 1;
  const totalPages = pagination?.last_page ?? 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">User Management</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {pagination ? `${pagination.total.toLocaleString()} total users` : 'Manage portal users'}
          </p>
        </div>
        <Link to="/users/new" className="btn-primary flex items-center gap-2 text-sm">
          <UserPlus className="w-4 h-4" /> Add User
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {roleCards.map((role) => (
          <div
            key={role.value}
            onClick={() => setRoleFilter(roleFilter === role.value ? 'All' : role.value)}
            className={`card p-3 cursor-pointer transition-all hover:shadow-md ${roleFilter === role.value ? 'ring-2 ring-primary-500' : ''}`}
          >
            <p className="text-sm font-semibold text-neutral-900">{role.label}</p>
            <p className="text-xs text-neutral-500">Filter by role</p>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="All">All Roles</option>
            <option value="admin">Admin</option>
            <option value="employee">Employee</option>
            <option value="agent">Agent</option>
            <option value="member">Member</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="All">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {actionError}
        </div>
      )}

      <div className="card overflow-hidden">
        {isLoading ? (
          <LoadingSpinner label="Loading users..." />
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-error-600">{error}</p>
          </div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-neutral-500">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="table-header">User ID</th>
                  <th className="table-header">Full Name</th>
                  <th className="table-header">Phone</th>
                  <th className="table-header">Email</th>
                  <th className="table-header">Role</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Created Date</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((user) => (
                  <tr key={user.user_id} className="hover:bg-neutral-50 transition-colors">
                    <td className="table-cell font-medium">{user.user_id}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium text-sm">
                          {user.user_full_name?.charAt(0) ?? '?'}
                        </div>
                        <p className="font-medium text-neutral-800">{user.user_full_name}</p>
                      </div>
                    </td>
                    <td className="table-cell">{user.user_phone}</td>
                    <td className="table-cell">{user.user_email ?? '—'}</td>
                    <td className="table-cell">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[user.user_role_label] ?? 'bg-neutral-100 text-neutral-700'}`}>
                        {user.user_role_label}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={statusColors[user.user_is_active ? 'Active' : 'Inactive']}>
                        {user.user_is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-cell text-neutral-500">{formatUserDate(user.user_created_at)}</td>
                    <td className="table-cell">
                      <div className="relative">
                        <button
                          onClick={() => setOpenMenu(openMenu === user.user_id ? null : user.user_id)}
                          className="p-1.5 rounded-md hover:bg-neutral-100 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4 text-neutral-500" />
                        </button>
                        {openMenu === user.user_id && (
                          <div className="absolute right-0 top-8 z-10 w-48 bg-white rounded-lg shadow-lg border border-neutral-200 py-1">
                            <Link
                              to={`/users/${user.user_id}`}
                              onClick={() => setOpenMenu(null)}
                              className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 flex items-center gap-2"
                            >
                              <Eye className="w-4 h-4 text-neutral-500" /> View User
                            </Link>
                            <button
                              onClick={() => {
                                setOpenMenu(null);
                                navigate(`/users/${user.user_id}`, { state: { openResetPassword: true } });
                              }}
                              className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 flex items-center gap-2"
                            >
                              <Key className="w-4 h-4 text-neutral-500" /> Reset Password
                            </button>
                            <button
                              onClick={() => void handleToggleStatus(user)}
                              disabled={updatingUserId === user.user_id}
                              className="w-full text-left px-3 py-2 text-sm hover:bg-error-50 text-error-600 flex items-center gap-2 disabled:opacity-60"
                            >
                              <Ban className="w-4 h-4" />
                              {updatingUserId === user.user_id
                                ? 'Updating...'
                                : user.user_is_active
                                  ? 'Deactivate User'
                                  : 'Activate User'}
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !error && pagination && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-100">
            <p className="text-sm text-neutral-500">
              Page {currentPage} of {totalPages}
              {pagination.total > 0 && (
                <> · Showing {pagination.from}-{pagination.to} of {pagination.total.toLocaleString()} users</>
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
    </div>
  );
}
