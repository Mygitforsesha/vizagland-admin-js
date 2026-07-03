import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  CircleCheck,
  Copy,
  Users,
  ArrowRight,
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
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { Link } from 'react-router-dom';
import { ChartSkeleton, StatCardsSkeleton, TableSkeleton } from '../components/ui/DashboardSkeleton';
import { getDashboard } from '../services/dashboardService';
import { formatDateTime, recordTypeLabels, statusColors, statusLabels } from '../utils/propertyDisplay';
const PIE_COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

function formatPercentage(value){
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

function formatRecordType(value){
  if (!value) {
    return '—';
  }

  return recordTypeLabels[value] ?? value;
}

function formatStatus(value) {
  if (!value) {
    return '—';
  }

  return statusLabels[value] ?? value;
}

function formatActivityDate(value) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(value));
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getDashboard();
      setDashboard(response.data);
    } catch {
      setDashboard(null);
      setError('Unable to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const statCards = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    const summary = dashboard.dashboard_summary;
    const duplicateCount = dashboard.duplicate_statistics.duplicate_properties;

    return [
      {
        label: 'Total Properties',
        value: summary.total_properties?.toLocaleString('en-IN') ?? '0',
        icon: Building2,
        color: 'bg-primary-100 text-primary-600',
      },
      {
        label: 'Pending Review',
        value: summary.pending_review?.toLocaleString('en-IN') ?? '0',
        icon: ClipboardCheck,
        color: 'bg-warning-100 text-warning-600',
      },
      {
        label: 'Active Users',
        value: summary.active_users?.toLocaleString('en-IN') ?? '0',
        icon: Users,
        color: 'bg-success-100 text-success-600',
      },
      {
        label: 'Duplicate Entries',
        value: duplicateCount?.toLocaleString('en-IN') ?? '0',
        icon: Copy,
        color: 'bg-error-100 text-error-600',
      },
      {
        label: 'Approved %',
        value: formatPercentage(summary.approved_percentage ?? 0),
        icon: CircleCheck,
        color: 'bg-success-100 text-success-600',
      },
      {
        label: 'Pending %',
        value: formatPercentage(summary.pending_percentage ?? 0),
        icon: ClipboardCheck,
        color: 'bg-warning-100 text-warning-600',
      },
    ];
  }, [dashboard]);

  const verificationChartData = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    const stats = dashboard.verification_statistics;

    return [
      { name: 'Approved', value: stats.approved ?? 0 },
      { name: 'Pending', value: stats.pending ?? 0 },
      { name: 'Rejected', value: stats.rejected ?? 0 },
    ];
  }, [dashboard]);

  const postingTrendData = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    return dashboard.property_posting_trend.map((item) => ({
      month: item.month,
      properties: item.properties,
      verified: item.verified,
    }));
  }, [dashboard]);

  const userActivityData = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    return dashboard.user_activity.map((item) => ({
      day: formatActivityDate(item.date),
      admins: item.admins,
      employees: item.employees,
      agents: item.agents,
      members: item.members,
    }));
  }, [dashboard]);

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Welcome back Here&apos;s your property management overview.</p>
        </div>
        <div className="card py-16 text-center">
          <p className="text-sm text-error-600 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="btn-primary text-sm inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Welcome back Here&apos;s your property management overview.</p>
        </div>
        <Link to="/reports" className="btn-primary text-sm hidden sm:flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4" />
          Generate Report
        </Link>
      </div>

      {isLoading ? (
        <StatCardsSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-neutral-900">{stat.value}</p>
                <p className="text-xs text-neutral-500 mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <>
            <div className="lg:col-span-2">
              <ChartSkeleton height={280} />
            </div>
            <ChartSkeleton height={280} />
          </>
        ) : (
          <>
            <div className="lg:col-span-2 card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-neutral-800">Monthly Property Postings</h3>
                <span className="text-xs text-neutral-500">Last 12 months</span>
              </div>
              {postingTrendData.length === 0 ? (
                <div className="h-[280px] flex items-center justify-center text-sm text-neutral-500">
                  No property posting data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={postingTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                    <Area
                      type="monotone"
                      dataKey="properties"
                      stroke="#3b9cf6"
                      fill="#3b9cf6"
                      fillOpacity={0.15}
                      name="Properties"
                    />
                    <Area
                      type="monotone"
                      dataKey="verified"
                      stroke="#22c55e"
                      fill="#22c55e"
                      fillOpacity={0.15}
                      name="Verified"
                    />
                    <Legend />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card p-5">
              <h3 className="font-semibold text-neutral-800 mb-4">Verification Statistics</h3>
              {verificationChartData.every((item) => item.value === 0) ? (
                <div className="h-[200px] flex items-center justify-center text-sm text-neutral-500">
                  No verification data available
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={verificationChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        dataKey="value"
                        paddingAngle={4}
                      >
                        {verificationChartData.map((_, index) => (
                          <Cell key={index} fill={PIE_COLORS[index]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) =>
                          formatPercentage(typeof value === 'number' ? value : Number(value ?? 0))
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    {verificationChartData.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[index] }}
                        />
                        <span className="text-xs text-neutral-600">
                          {item.name} ({formatPercentage(item.value)})
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {isLoading ? (
        <ChartSkeleton height={220} />
      ) : (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-neutral-800">User Activity (This Week)</h3>
          </div>
          {userActivityData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-neutral-500">
              No user activity available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={userActivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="admins" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Admins" />
                <Bar dataKey="employees" fill="#3b9cf6" radius={[4, 4, 0, 0]} name="Employees" />
                <Bar dataKey="agents" fill="#22c55e" radius={[4, 4, 0, 0]} name="Agents" />
                <Bar dataKey="members" fill="#f97316" radius={[4, 4, 0, 0]} name="Members" />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {isLoading ? (
        <TableSkeleton />
      ) : (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-neutral-100">
            <h3 className="font-semibold text-neutral-800">Recent Activity</h3>
            <Link
              to="/activity-logs"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {dashboard?.recent_activity.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-500">No recent activity</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-50">
                  <tr>
                    <th className="table-header">Reference ID</th>
                    <th className="table-header">Record Type</th>
                    <th className="table-header">Owner</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Action</th>
                    <th className="table-header">Action By</th>
                    <th className="table-header">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {dashboard?.recent_activity.map((item, index) => (
                    <tr
                      key={`${item.property_reference_id ?? 'row'}-${item.action_at}-${index}`}
                      className="hover:bg-neutral-50 transition-colors"
                    >
                      <td className="table-cell font-medium text-primary-600">
                        {item.property_reference_id ?? '—'}
                      </td>
                      <td className="table-cell">{formatRecordType(item.property_record_type)}</td>
                      <td className="table-cell">{item.property_owner_name ?? '—'}</td>
                      <td className="table-cell">
                        {item.property_status ? (
                          <span className={statusColors[item.property_status] || 'badge-neutral'}>
                            {formatStatus(item.property_status)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="table-cell">{item.action_type}</td>
                      <td className="table-cell">{item.action_by_user?.user_full_name ?? '—'}</td>
                      <td className="table-cell text-neutral-500">
                        {formatDateTime(item.action_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
