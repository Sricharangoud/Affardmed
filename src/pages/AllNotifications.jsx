import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import { NotificationList } from '../components/NotificationList';

export function AllNotifications({ 
  viewedIds, 
  onSelectNotification,
  refreshTrigger,
  onFetchStateChange
}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Pagination & Filter States
  const [page, setPage] = useState(1);
  const [limit] = useState(6); // Show 6 per page for a compact grid layout
  const [activeFilter, setActiveFilter] = useState(''); // Empty string means 'All'
  const [totalPages, setTotalPages] = useState(1);

  // Fetch notifications from API
  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (onFetchStateChange) onFetchStateChange(true, null);

    try {
      const result = await apiService.getNotifications({
        page,
        limit,
        notification_type: activeFilter
      });
      setNotifications(result.data || []);
      setTotalPages(result.totalPages || 1);
      if (onFetchStateChange) onFetchStateChange(false, null);
    } catch (err) {
      setError(err.message || 'Unable to retrieve notifications.');
      setNotifications([]);
      if (onFetchStateChange) onFetchStateChange(false, err.message);
    } finally {
      setLoading(false);
    }
  }, [page, activeFilter, limit, onFetchStateChange]);

  // Refetch when page, filter, or refreshTrigger changes
  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements, refreshTrigger]);

  // Reset page when filter changes
  const handleFilterChange = (newFilter) => {
    setActiveFilter(newFilter);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-stone-100 pb-2">
        <h3 className="text-base font-bold text-stone-900">
          Campus Bulletin Board
        </h3>
        <p className="text-xs text-stone-500 mt-0.5">
          Browse all historical and current campus updates, results, and career announcements.
        </p>
      </div>

      <NotificationList
        notifications={notifications}
        viewedIds={viewedIds}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
        onSelectNotification={onSelectNotification}
        isPriorityInbox={false}
        onRetry={fetchAnnouncements}
      />
    </div>
  );
}

export default AllNotifications;
