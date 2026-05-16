import React, { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import { dashboardService } from '../services/apiService';
import toast from 'react-hot-toast';

const UserNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await dashboardService.getUserDashboard();
        setNotifications(response.data.data?.notifications || []);
      } catch (error) {
        toast.error('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <PageShell title="Notifications" notifications={notifications.length}>
      <div className="bg-white rounded-lg shadow-md divide-y divide-gray-200">
        {!loading && notifications.length > 0 ? (
          notifications.map((notification) => (
            <div key={notification.id} className="p-6">
              <p className="font-medium text-gray-900">{notification.title}</p>
              <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
              <p className="text-xs text-gray-500 mt-3">
                {new Date(notification.created_at).toLocaleString()}
              </p>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-gray-600">
            {loading ? 'Loading notifications...' : 'No unread notifications'}
          </div>
        )}
      </div>
    </PageShell>
  );
};

export default UserNotifications;
