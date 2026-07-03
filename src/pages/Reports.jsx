import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  FileText,
  TrendingUp,
  Users,
  Building2,
  Copy,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { ChartSkeleton, StatCardsSkeleton } from '../components/ui/DashboardSkeleton';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';
import { createExport } from '../services/exportService';
import { getReportsDashboard } from '../services/reportService';
import { formatApiErrors } from '../utils/apiErrors';

function filterActivityByDateRange(activity, dateFrom, dateTo,
){
  if (!dateFrom && !dateTo) {
    return activity;
  }

  return activity.filter((point) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(point.period_label)) {
      if (dateFrom && point.period_label < dateFrom) {
        return false;
      }
      if (dateTo && point.period_label > dateTo) {
        return false;
      }
      return true;
    }

    return true;
  });
}

function formatChartLabel(label){
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short' }).format(new Date(label));
  }

  return label.length > 12 ? `${label.slice(0, 12)}…` : label;
}

export default function Reports() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('daily');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showDateRange, setShowDateRange] = useState(false);

  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const chartPeriod = activeTab === 'weekly' ? 'weekly' : 'daily';

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getReportsDashboard({ period: chartPeriod });
      setDashboard(response.data);
    } catch {
      setDashboard(null);
      setError('Unable to load reports dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [chartPeriod]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const activityData = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    return filterActivityByDateRange(dashboard.daily_activity, dateFrom, dateTo).map((point) => ({
      ...point,
      chartLabel: formatChartLabel(point.period_label),
    }));
  }, [dashboard, dateFrom, dateTo]);

  const handleExportAll = async () => {
    setIsExporting(true);

    try {
      const response = await createExport({
        export_type: 'dashboard_summary',
        export_format: 'xlsx',
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      });
      showToast(response.message || 'Export generated successfully.', 'success');
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Failed to create export';
      showToast(message, 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const tabs = [
    { id: 'daily', label: 'Daily Activity' },
    { id: 'weekly', label: 'Weekly Trends' },
    { id: 'duplicate', label: 'Duplicate Analysis' },
    { id: 'user', label: 'User Reports' },
    { id: 'property', label: 'Property Reports' },
  ];

  const summary = dashboard?.summary;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Reports Dashboard</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Generate and view comprehensive reports</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowDateRange((prev) => !prev)}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Calendar className="w-4 h-4" /> Date Range
          </button>
          <button
            type="button"
            onClick={() => void handleExportAll()}
            disabled={isExporting || isLoading}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Exporting...' : 'Export All'}
          </button>
        </div>
      </div>

      {showDateRange && (
        <div className="card p-4 flex items-center gap-3 flex-wrap">
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className="input-field w-auto"
            aria-label="Date from"
          />
          <span className="text-sm text-neutral-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className="input-field w-auto"
            aria-label="Date to"
            min={dateFrom || undefined}
          />
        </div>
      )}

      {isLoading ? (
        <StatCardsSkeleton />
      ) : error ? (
        <div className="card p-12 text-center">
          <p className="text-neutral-600 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="btn-primary inline-flex items-center gap-2 text-sm"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="text-xs text-neutral-500">Today&apos;s Listings</p>
                <p className="text-xl font-bold text-neutral-900">
                  {summary?.today_property_submissions ?? 0}
                </p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success-600" />
              </div>
              <div>
                <p className="text-xs text-neutral-500">Verified Today</p>
                <p className="text-xl font-bold text-neutral-900">
                  {summary?.today_verified_properties ?? 0}
                </p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-warning-50 flex items-center justify-center">
                <Copy className="w-5 h-5 text-warning-600" />
              </div>
              <div>
                <p className="text-xs text-neutral-500">Duplicates Found</p>
                <p className="text-xl font-bold text-neutral-900">
                  {summary?.duplicate_properties_found ?? 0}
                </p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-accent-600" />
              </div>
              <div>
                <p className="text-xs text-neutral-500">New Users</p>
                <p className="text-xl font-bold text-neutral-900">{summary?.new_users_today ?? 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="border-b border-neutral-100 px-4">
          <div className="flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {isLoading ? (
            <ChartSkeleton height={300} />
          ) : error ? null : activeTab === 'daily' ? (
            <div>
              <h3 className="font-semibold text-neutral-800 mb-4">Daily Property Activity</h3>
              {activityData.length === 0 ? (
                <p className="text-sm text-neutral-500 py-12 text-center">No activity found</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="chartLabel" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                    <Bar
                      dataKey="listed_properties"
                      fill="#3b9cf6"
                      radius={[4, 4, 0, 0]}
                      name="Listed"
                    />
                    <Bar
                      dataKey="verified_properties"
                      fill="#22c55e"
                      radius={[4, 4, 0, 0]}
                      name="Verified"
                    />
                    <Legend />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          ) : activeTab === 'weekly' ? (
            <div>
              <h3 className="font-semibold text-neutral-800 mb-4">Weekly Summary</h3>
              {activityData.length === 0 ? (
                <p className="text-sm text-neutral-500 py-12 text-center">No activity found</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="chartLabel" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                    <Line
                      type="monotone"
                      dataKey="listed_properties"
                      stroke="#3b9cf6"
                      name="Listed"
                    />
                    <Line
                      type="monotone"
                      dataKey="verified_properties"
                      stroke="#22c55e"
                      name="Verified"
                    />
                    <Legend />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          ) : activeTab === 'duplicate' ? (
            <div className="space-y-4">
              <h3 className="font-semibold text-neutral-800">Duplicate Reports Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Duplicate Properties</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {dashboard?.duplicate_reports.duplicate_properties_count ?? 0}
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Average Match %</p>
                  <p className="text-2xl font-bold text-warning-600">
                    {dashboard?.duplicate_reports.duplicate_match_percentage ?? 0}%
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Found Today</p>
                  <p className="text-2xl font-bold text-error-600">
                    {summary?.duplicate_properties_found ?? 0}
                  </p>
                </div>
              </div>
            </div>
          ) : activeTab === 'user' ? (
            <div className="space-y-4">
              <h3 className="font-semibold text-neutral-800">User Reports</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Total Users</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {dashboard?.user_reports.total_users ?? 0}
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Admin Users</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {dashboard?.user_reports.total_admin_users ?? 0}
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Agents</p>
                  <p className="text-2xl font-bold text-success-600">
                    {dashboard?.user_reports.total_agent_users ?? 0}
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Members</p>
                  <p className="text-2xl font-bold text-neutral-700">
                    {dashboard?.user_reports.total_member_users ?? 0}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold text-neutral-800">Property Reports</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Total Properties</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {dashboard?.property_reports.total_properties ?? 0}
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">VL Copies</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {dashboard?.property_reports.total_vizagland_copy_properties ?? 0}
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Pending Review</p>
                  <p className="text-2xl font-bold text-warning-600">
                    {dashboard?.property_reports.total_pending_review ?? 0}
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <p className="text-xs text-neutral-500 mb-1">Approved</p>
                  <p className="text-2xl font-bold text-success-600">
                    {dashboard?.property_reports.total_approved ?? 0}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-neutral-800 mb-4">Scheduled Reports</h3>
        <div className="space-y-3">
          {[
            { name: 'Daily Property Summary', schedule: 'Every day at 8:00 AM', status: 'Active' },
            { name: 'Weekly Verification Report', schedule: 'Every Monday at 9:00 AM', status: 'Active' },
            { name: 'Monthly Analytics', schedule: '1st of each month', status: 'Paused' },
            { name: 'Duplicate Alert Digest', schedule: 'Every day at 6:00 PM', status: 'Active' },
          ].map((report) => (
            <div key={report.name} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-neutral-500" />
                <div>
                  <p className="text-sm font-medium text-neutral-800">{report.name}</p>
                  <p className="text-xs text-neutral-500">{report.schedule}</p>
                </div>
              </div>
              <span className={report.status === 'Active' ? 'badge-success' : 'badge-neutral'}>
                {report.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
