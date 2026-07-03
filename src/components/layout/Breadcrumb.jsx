import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const pathNames = {
  dashboard: 'Dashboard',
  'verification-queue': 'Verification Queue',
  'verification-details': 'Verification Details',
  'advanced-search': 'Advanced Search',
  properties: 'Properties',
  'property-details': 'Property Details',
  'property-imports': 'Property Imports',
  'duplicate-checker': 'Duplicate Checker',
  users: 'Users',
  advertisements: 'Advertisements',
  new: 'New',
  reports: 'Reports',
  downloads: 'Downloads',
  settings: 'Settings',
  notifications: 'Notifications',
  profile: 'Profile',
  'activity-logs': 'Activity Logs',
  help: 'Help',
  logout: 'Logout',
};

function getSegmentLabel(segments, index) {
  const segment = segments[index];

  if (segments[index - 1] === 'properties' && /^\d+$/.test(segment)) {
    return 'Property Details';
  }

  if (segments[index - 1] === 'users' && /^\d+$/.test(segment)) {
    return 'User Details';
  }

  if (segments[index - 1] === 'property-imports' && /^\d+$/.test(segment)) {
    return 'Import Details';
  }

  return pathNames[segment] || segment;
}

export default function Breadcrumb() {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <nav className="flex items-center gap-1.5 text-sm py-4 px-4 lg:px-6">
      <Link to="/dashboard" className="text-neutral-400 hover:text-primary-600 transition-colors">
        <Home className="w-4 h-4" />
      </Link>
      {pathSegments.map((segment, index) => (
        <div key={`${segment}-${index}`} className="flex items-center gap-1.5">
          <ChevronRight className="w-3.5 h-3.5 text-neutral-300" />
          {index === pathSegments.length - 1 ? (
            <span className="text-neutral-700 font-medium">
              {getSegmentLabel(pathSegments, index)}
            </span>
          ) : (
            <Link
              to={`/${pathSegments.slice(0, index + 1).join('/')}`}
              className="text-neutral-400 hover:text-primary-600 transition-colors"
            >
              {getSegmentLabel(pathSegments, index)}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
