import { useState } from 'react';
import { Copy, Phone, Image, MapPin, GitMerge, Brain, TriangleAlert, Circle, Eye, XCircle } from 'lucide-react';
import { duplicateEntries } from '../data/mockData';

const confidenceColor = (score) => {
  if (score >= 90) return 'text-error-700 bg-error-100';
  if (score >= 70) return 'text-warning-700 bg-warning-100';
  return 'text-success-700 bg-success-100';
};

const statusColors = {
  Unresolved: 'badge-warning',
  Merged: 'badge-success',
  Dismissed: 'badge-neutral',
};

export default function DuplicateChecker() {
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'All Matches', count: duplicateEntries.length },
    { id: 'mobile', label: 'Mobile', icon: Phone },
    { id: 'image', label: 'Image', icon: Image },
    { id: 'gps', label: 'GPS', icon: MapPin },
    { id: 'ai', label: 'AI', icon: Brain },
  ];

  const filtered = activeTab === 'all' ? duplicateEntries : duplicateEntries.filter((d) => {
    if (activeTab === 'mobile') return d.matchType.includes('Mobile');
    if (activeTab === 'image') return d.matchType.includes('Image');
    if (activeTab === 'gps') return d.matchType.includes('GPS');
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Duplicate Checker</h1>
        <p className="text-sm text-neutral-500 mt-0.5">Detect and manage duplicate property listings</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-error-50 flex items-center justify-center">
            <Copy className="w-5 h-5 text-error-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-neutral-900">89</p>
            <p className="text-xs text-neutral-500">Total Duplicates</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-warning-50 flex items-center justify-center">
            <Phone className="w-5 h-5 text-warning-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-neutral-900">34</p>
            <p className="text-xs text-neutral-500">Mobile Matches</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
            <Image className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-neutral-900">22</p>
            <p className="text-xs text-neutral-500">Image Similarity</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-accent-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-neutral-900">18</p>
            <p className="text-xs text-neutral-500">GPS Proximity</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary-50 flex items-center justify-center">
            <Brain className="w-5 h-5 text-secondary-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-neutral-900">15</p>
            <p className="text-xs text-neutral-500">AI Predicted</p>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-neutral-100 px-4">
          <div className="flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
              >
                {tab.icon && <tab.icon className="w-4 h-4" />}
                {tab.label}
                {tab.count && (
                  <span className="px-1.5 py-0.5 text-xs bg-neutral-100 rounded-full">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-neutral-100">
          {filtered.map((dup) => (
            <div key={dup.id} className="p-4 hover:bg-neutral-50 transition-colors">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`w-5 h-5 ${dup.confidence >= 90 ? 'text-error-500' : dup.confidence >= 70 ? 'text-warning-500' : 'text-neutral-400'}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-primary-600">{dup.property1}</span>
                        <span className="text-xs text-neutral-400">vs</span>
                        <span className="text-sm font-semibold text-primary-600">{dup.property2}</span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">Match Type: {dup.matchType} - Detected: {dup.detectedDate}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${confidenceColor(dup.confidence)}`}>
                    {dup.confidence}% Match
                  </span>
                  <span className={statusColors[dup.status] || 'badge-neutral'}>{dup.status}</span>
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 rounded-md hover:bg-primary-50 text-primary-600 transition-colors" title="View Details">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 rounded-md hover:bg-success-50 text-success-600 transition-colors" title="Merge">
                      <GitMerge className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 rounded-md hover:bg-error-50 text-error-600 transition-colors" title="Dismiss">
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold text-neutral-800">AI Duplicate Prediction</h3>
        </div>
        <div className="bg-neutral-50 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-neutral-600">Model Accuracy</span>
            <span className="text-sm font-bold text-success-600">94.5%</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div className="bg-success-500 h-2 rounded-full" style={{ width: '94.5%' }} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-neutral-50 rounded-lg">
            <p className="text-xs text-neutral-500">True Positives</p>
            <p className="text-lg font-bold text-success-600">78</p>
          </div>
          <div className="p-3 bg-neutral-50 rounded-lg">
            <p className="text-xs text-neutral-500">False Positives</p>
            <p className="text-lg font-bold text-warning-600">4</p>
          </div>
          <div className="p-3 bg-neutral-50 rounded-lg">
            <p className="text-xs text-neutral-500">Unreviewed Predictions</p>
            <p className="text-lg font-bold text-primary-600">7</p>
          </div>
        </div>
      </div>
    </div>
  );
}
