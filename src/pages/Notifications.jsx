import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  Copy,
  Users,
  FileText,
  Settings,
  Check,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { NotificationListSkeleton } from '../components/ui/NotificationSkeleton';
import { ApiError } from '../services/api';
import {
  deleteNotification,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../services/notificationService';
import { formatApiErrors } from '../utils/apiErrors';
import { formatNotificationTime, mapNotificationTypeToUiKey } from '../utils/notificationDisplay';

const typeIcons = {
  property: Building2,
  duplicate: Copy,
  user: Users,
  report: FileText,
  system: Settings,
};

const typeColors = {
  property: 'bg-primary-100 text-primary-600',
  duplicate: 'bg-warning-100 text-warning-600',
  user: 'bg-success-100 text-success-600',
  report: 'bg-neutral-100 text-neutral-600',
  system: 'bg-neutral-100 text-neutral-600',
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [pendingIds, setPendingIds] = useState(new Set());

  const unreadCount = items.filter((notification) => !notification.notification_is_read).length;

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getNotifications({ per_page: 100 });
      setItems(response.data.data);
    } catch {
      setItems([]);
      setError('Unable to load notifications');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const setPending = (notificationId, pending) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (pending) {
        next.add(notificationId);
      } else {
        next.delete(notificationId);
      }
      return next;
    });
  };

  const markAllRead = async () => {
    setActionError(null);

    try {
      await markAllNotificationsAsRead();
      setItems((prev) =>
        prev.map((notification) => ({
          ...notification,
          notification_is_read: true,
          notification_read_at: new Date().toISOString(),
        })),
      );
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Failed to mark all as read';
      setActionError(message);
    }
  };

  const markRead = async (notificationId) => {
    setActionError(null);
    setPending(notificationId, true);

    try {
      const response = await markNotificationAsRead(notificationId);
      const updated = response.data;

      setItems((prev) =>
        prev.map((notification) =>
          notification.notification_id === notificationId
            ? updated ?? {
                ...notification,
                notification_is_read: true,
                notification_read_at: new Date().toISOString(),
              }
            : notification,
        ),
      );
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Failed to mark notification as read';
      setActionError(message);
    } finally {
      setPending(notificationId, false);
    }
  };

  const deleteItem = async (notificationId) => {
    setActionError(null);
    setPending(notificationId, true);

    try {
      await deleteNotification(notificationId);
      setItems((prev) => prev.filter((notification) => notification.notification_id !== notificationId));
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Failed to delete notification';
      setActionError(message);
    } finally {
      setPending(notificationId, false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Notifications</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {isLoading ? 'Loading notifications...' : `${unreadCount} unread notifications`}
          </p>
        </div>
        <button
          onClick={() => void markAllRead()}
          disabled={isLoading || items.length === 0 || unreadCount === 0}
          className="btn-secondary text-sm flex items-center gap-2 disabled:opacity-60"
        >
          <Check className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      {actionError && (
        <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {actionError}
        </div>
      )}

      {isLoading ? (
        <NotificationListSkeleton />
      ) : error ? (
        <div className="card p-12 text-center">
          <Bell className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-neutral-600">{error}</h3>
          <button
            onClick={() => void loadNotifications()}
            className="btn-primary inline-flex items-center gap-2 text-sm mt-4"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      ) : (
        <div className="card divide-y divide-neutral-100">
          {items.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-neutral-600">No notifications available</h3>
            </div>
          ) : (
            items.map((notification) => {
              const uiType = mapNotificationTypeToUiKey(notification.notification_type);
              const Icon = typeIcons[uiType] || Bell;
              const isPending = pendingIds.has(notification.notification_id);

              return (
                <div
                  key={notification.notification_id}
                  className={`flex items-start gap-4 p-4 transition-colors ${
                    !notification.notification_is_read ? 'bg-primary-50/30' : 'hover:bg-neutral-50'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      typeColors[uiType] ?? typeColors.system
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-neutral-800">
                        {notification.notification_title}
                      </p>
                      {!notification.notification_is_read && (
                        <span className="w-2 h-2 bg-primary-500 rounded-full" />
                      )}
                      <span className="text-xs text-neutral-400">
                        {notification.notification_type_label}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600 mt-0.5">{notification.notification_message}</p>
                    <p className="text-xs text-neutral-400 mt-1">
                      {formatNotificationTime(notification.notification_created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!notification.notification_is_read && (
                      <button
                        onClick={() => void markRead(notification.notification_id)}
                        disabled={isPending}
                        className="p-1.5 rounded-md hover:bg-neutral-100 text-neutral-400 transition-colors disabled:opacity-50"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => void deleteItem(notification.notification_id)}
                      disabled={isPending}
                      className="p-1.5 rounded-md hover:bg-error-50 text-neutral-400 hover:text-error-600 transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
