import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ListFilter, Eye, CircleCheck, Circle, Pause, Copy, ChevronLeft, ChevronRight, Search, CheckCircle, XCircle } from 'lucide-react';
import { propertyQueue } from '../data/mockData';

const statusColors = {
  Pending: 'badge-warning',
  Approved: 'badge-success',
  Duplicate: 'badge-error',
  Rejected: 'badge-error',
  'On Hold': 'badge-neutral',
};

export default function VerificationQueue() {
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = propertyQueue.filter((p) => {
    if (statusFilter !== 'All' && p.status !== statusFilter) return false;
    if (typeFilter !== 'All' && p.type !== typeFilter) return false;
    if (searchTerm && !p.title.toLowerCase().includes(searchTerm.toLowerCase()) && !p.id.toLowerCase().includes(searchTerm.toLowerCase()) && !p.owner.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Property Verification Queue</h1>
          <p className="text-sm text-neutral-500 mt-0.5">{filtered.length} properties in queue</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {showFilters && (
        <div className="card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 animate-in">
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ID, Title, Owner..."
                className="input-field pl-9"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Property Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field"
            >
              <option>All</option>
              <option>Apartment</option>
              <option>Plot</option>
              <option>Villa</option>
              <option>Commercial</option>
              <option>Land</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option>All</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
              <option>On Hold</option>
              <option>Duplicate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Date From</label>
            <input type="date" className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Date To</label>
            <input type="date" className="input-field" />
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="table-header">Property ID</th>
                <th className="table-header">Title</th>
                <th className="table-header">Owner</th>
                <th className="table-header">Area</th>
                <th className="table-header">Price</th>
                <th className="table-header">Dup Score</th>
                <th className="table-header">Status</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((property) => (
                <tr key={property.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="table-cell font-medium text-primary-600">{property.id}</td>
                  <td className="table-cell font-medium">{property.title}</td>
                  <td className="table-cell">
                    <div>
                      <p className="text-sm">{property.owner}</p>
                      <p className="text-xs text-neutral-400">{property.mobile}</p>
                    </div>
                  </td>
                  <td className="table-cell">{property.area}</td>
                  <td className="table-cell font-medium">Rs. {property.price}</td>
                  <td className="table-cell">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${
                      property.duplicateScore >= 70 ? 'bg-error-100 text-error-700' :
                      property.duplicateScore >= 30 ? 'bg-warning-100 text-warning-700' :
                      'bg-success-100 text-success-700'
                    }`}>
                      {property.duplicateScore}%
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className={statusColors[property.status] || 'badge-neutral'}>{property.status}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <Link to={`/verification-details/${property.id}`} className="p-1.5 rounded-md hover:bg-primary-50 text-primary-600 transition-colors" title="View">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button className="p-1.5 rounded-md hover:bg-success-50 text-success-600 transition-colors" title="Approve">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-error-50 text-error-600 transition-colors" title="Reject">
                        <XCircle className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-neutral-100 text-neutral-500 transition-colors" title="Hold">
                        <Pause className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-warning-50 text-warning-600 transition-colors" title="Mark Duplicate">
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-100">
          <p className="text-sm text-neutral-500">Showing 1-{filtered.length} of {filtered.length} entries</p>
          <div className="flex items-center gap-1">
            <button className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-lg bg-primary-600 text-white text-sm font-medium">1</button>
            <button className="w-8 h-8 rounded-lg hover:bg-neutral-100 text-neutral-600 text-sm">2</button>
            <button className="w-8 h-8 rounded-lg hover:bg-neutral-100 text-neutral-600 text-sm">3</button>
            <button className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
