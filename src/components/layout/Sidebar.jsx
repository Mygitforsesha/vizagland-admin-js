import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  Building2,
  Users,
  ChartBar,
  Download,
  Settings,
  Bell,
  User,
  Activity,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Home,
  Megaphone,
  FileUp,
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  // { path: '/verification-queue', label: 'Verification Queue', icon: ClipboardCheck },
  { path: '/advanced-search', label: 'Advanced Search', icon: Search },
  { path: '/properties', label: 'Properties', icon: Building2 },
  { path: '/property-imports', label: 'Property Imports', icon: FileUp },
  // { path: '/duplicate-checker', label: 'Duplicate Checker', icon: Copy },
  { path: '/users', label: 'Users', icon: Users },
  { path: '/advertisements', label: 'Advertisements', icon: Megaphone },
  { path: '/reports', label: 'Reports', icon: ChartBar },
  { path: '/downloads', label: 'Downloads', icon: Download },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/activity-logs', label: 'Activity Logs', icon: Activity },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const location = useLocation();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={clsx(
          'fixed top-0 left-0 h-full bg-neutral-900 text-white z-50 transition-all duration-300 flex flex-col',
          collapsed ? 'w-[72px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div
          className={clsx(
            'flex items-center h-16 px-4 border-b border-neutral-700',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          {!collapsed && (
            <div className="flex items-center gap-2">
              <Home className="w-6 h-6 text-primary-400" />
              <span className="font-bold text-lg">Vizag Land</span>
            </div>
          )}
          {collapsed && <Home className="w-6 h-6 text-primary-400" />}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-md hover:bg-neutral-700 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-md hover:bg-neutral-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 transition-all duration-200 group',
                  isActive
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                    : 'text-neutral-300 hover:bg-neutral-800 hover:text-white',
                )}
              >
                <Icon className={clsx('w-5 h-5 flex-shrink-0', isActive && 'text-white')} />
                {!collapsed && <span className="text-sm font-medium truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-2 border-t border-neutral-700">
          <NavLink
            to="/logout"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </NavLink>
        </div>
      </aside>
    </>
  );
}
