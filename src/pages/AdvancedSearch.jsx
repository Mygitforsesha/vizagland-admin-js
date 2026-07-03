import { useState } from 'react';
import { Search, Download, FileText, Printer, Save, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { propertyQueue } from '../data/mockData';

const statusColors = {
  Pending: 'badge-warning',
  Approved: 'badge-success',
  Duplicate: 'badge-error',
  Rejected: 'badge-error',
  'On Hold': 'badge-neutral',
};

export default function AdvancedSearch() {
  const results = propertyQueue;
  const [searched, setSearched] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearched(true);
  };

  const handleReset = () => {
    setSearched(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Advanced Search</h1>
        <p className="text-sm text-neutral-500 mt-0.5">Enterprise-level property search with multiple filter criteria</p>
      </div>

      <form onSubmit={handleSearch} className="card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">City</label>
            <select className="input-field">
              <option value="">All Cities</option>
              <option>Visakhapatnam</option>
              <option>Vijayawada</option>
              <option>Hyderabad</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Area / Locality</label>
            <select className="input-field">
              <option value="">All Areas</option>
              <option>Madhurawada</option>
              <option>Rushikonda</option>
              <option>MVP Colony</option>
              <option>Gajuwaka</option>
              <option>Seethammadhara</option>
              <option>Pendurthi</option>
              <option>Anandapuram</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Landmark</label>
            <input type="text" placeholder="Near landmark..." className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Budget Range</label>
            <div className="flex gap-2">
              <input type="number" placeholder="Min" className="input-field" />
              <input type="number" placeholder="Max" className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Facing</label>
            <select className="input-field">
              <option value="">Any Facing</option>
              <option>East</option>
              <option>West</option>
              <option>North</option>
              <option>South</option>
              <option>North-East</option>
              <option>North-West</option>
              <option>South-East</option>
              <option>South-West</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">BHK</label>
            <select className="input-field">
              <option value="">Any BHK</option>
              <option>1 BHK</option>
              <option>2 BHK</option>
              <option>3 BHK</option>
              <option>4 BHK</option>
              <option>5+ BHK</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Furnishing</label>
            <select className="input-field">
              <option value="">Any</option>
              <option>Furnished</option>
              <option>Semi-Furnished</option>
              <option>Unfurnished</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Availability</label>
            <select className="input-field">
              <option value="">Any</option>
              <option>Ready to Move</option>
              <option>Under Construction</option>
              <option>Upcoming</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Property Type</label>
            <select className="input-field">
              <option value="">All Types</option>
              <option>Apartment</option>
              <option>Plot</option>
              <option>Villa</option>
              <option>Commercial</option>
              <option>Land</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Featured</label>
            <select className="input-field">
              <option value="">All</option>
              <option>Featured Only</option>
              <option>Non-Featured</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Verification Status</label>
            <select className="input-field">
              <option value="">All</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
              <option>On Hold</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Priority</label>
            <select className="input-field">
              <option value="">All</option>
              <option>High</option>
              <option>Normal</option>
              <option>Low</option>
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
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Owner Mobile</label>
            <input type="tel" placeholder="Mobile number" className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Property ID</label>
            <input type="text" placeholder="P-XXXXX" className="input-field" />
          </div>
        </div>
        <div className="flex items-center gap-3 mt-5 pt-4 border-t border-neutral-100">
          <button type="submit" className="btn-primary flex items-center gap-2 text-sm">
            <Search className="w-4 h-4" /> Search Properties
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary flex items-center gap-2 text-sm">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" className="btn-secondary flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" /> Excel
            </button>
            <button type="button" className="btn-secondary flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4" /> PDF
            </button>
            <button type="button" className="btn-secondary flex items-center gap-2 text-sm">
              <Printer className="w-4 h-4" /> Print
            </button>
            <button type="button" className="btn-secondary flex items-center gap-2 text-sm">
              <Save className="w-4 h-4" /> Save Search
            </button>
          </div>
        </div>
      </form>

      {searched && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
            <p className="text-sm font-medium text-neutral-700">{results.length} results found</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="table-header">ID</th>
                  <th className="table-header">Title</th>
                  <th className="table-header">Owner</th>
                  <th className="table-header">Type</th>
                  <th className="table-header">Area</th>
                  <th className="table-header">Price</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {results.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="table-cell font-medium text-primary-600">{p.id}</td>
                    <td className="table-cell font-medium">{p.title}</td>
                    <td className="table-cell">{p.owner}</td>
                    <td className="table-cell">{p.type}</td>
                    <td className="table-cell">{p.area}</td>
                    <td className="table-cell">Rs. {p.price}</td>
                    <td className="table-cell"><span className={statusColors[p.status] || 'badge-neutral'}>{p.status}</span></td>
                    <td className="table-cell text-neutral-500">{p.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-100">
            <p className="text-sm text-neutral-500">Showing 1-{results.length} of {results.length}</p>
            <div className="flex items-center gap-1">
              <button className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400"><ChevronLeft className="w-4 h-4" /></button>
              <button className="w-8 h-8 rounded-lg bg-primary-600 text-white text-sm font-medium">1</button>
              <button className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      )}

      {!searched && (
        <div className="card p-12 text-center">
          <Search className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-neutral-600">Search Properties</h3>
          <p className="text-sm text-neutral-400 mt-1">Use the filters above to search for properties</p>
        </div>
      )}
    </div>
  );
}
