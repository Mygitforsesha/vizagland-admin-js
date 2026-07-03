import { useCallback, useEffect, useState } from 'react';
import { Bell, Menu, Search, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getNotifications } from '../../services/notificationService';

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await getNotifications({ per_page: 100 });
      const unread = response.data.data.filter(
        (notification) => !notification.notification_is_read,
      ).length;
      setUnreadCount(unread);
    } catch {
      setUnreadCount(0);
    }
  }, []);

  useEffect(() => {
    void loadUnreadCount();
  }, [loadUnreadCount]);

  useEffect(() => {
    const handleFocus = () => {
      void loadUnreadCount();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadUnreadCount]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-neutral-100 transition-colors"
        >
          <Menu className="w-5 h-5 text-neutral-600" />
        </button>
        <div className="hidden md:flex items-center gap-2 bg-neutral-100 rounded-lg px-3 py-2 w-72">
          <Search className="w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search properties, users..."
            className="bg-transparent border-none outline-none text-sm text-neutral-700 w-full placeholder:text-neutral-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/notifications"
          className="relative p-2 rounded-lg hover:bg-neutral-100 transition-colors"
        >
          <Bell className="w-5 h-5 text-neutral-600" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-error-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>
        <Link
          to="/profile"
          className="flex items-center gap-2 p-2 rounded-lg hover:bg-neutral-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
            <User className="w-4 h-4 text-primary-600" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-medium text-neutral-800">{user?.user_full_name ?? 'Admin User'}</p>
            <p className="text-xs text-neutral-500">{user?.user_role_label ?? user?.user_role ?? 'Admin'}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
