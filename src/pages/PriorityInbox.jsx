import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Sparkles, Trophy, Briefcase, Calendar } from 'lucide-react';
import { apiService } from '../services/api';
import { sortNotificationsByPriority } from '../utils/prioritySorter';
import { NotificationList } from '../components/NotificationList';

export function PriorityInbox({ 
  viewedIds, 
  onSelectNotification,
  refreshTrigger,
  onFetchStateChange
}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch announcements for processing
  // Fetching a larger list (100 items) ensures that if there are many recent events, 
  // we do not miss older, unread placements or results which deserve priority!
  const fetchPriorityPool = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (onFetchStateChange) onFetchStateChange(true, null);

    try {
      const result = await apiService.getNotifications({
        page: 1,
        limit: 100, // Query large pool to prioritize locally
        notification_type: ''
      });
      setNotifications(result.data || []);
      if (onFetchStateChange) onFetchStateChange(false, null);
    } catch (err) {
      setError(err.message || 'Unable to scan priority inbox.');
      setNotifications([]);
      if (onFetchStateChange) onFetchStateChange(false, err.message);
    } finally {
      setLoading(false);
    }
  }, [onFetchStateChange]);

  // Fetch when trigger changes
  useEffect(() => {
    fetchPriorityPool();
  }, [fetchPriorityPool, refreshTrigger]);

  // Compute the top 10 prioritized unread items
  const priorityItems = useMemo(() => {
    // 1. Filter out already viewed (read) items
    const unread = notifications.filter(item => !viewedIds.includes(item.id));
    
    // 2. Sort by Placement > Result > Event, then by newer timestamp first
    const sorted = sortNotificationsByPriority(unread);
    
    // 3. Keep only top 10
    return sorted.slice(0, 10);
  }, [notifications, viewedIds]);

  return (
    <div className="space-y-4">
      {/* Priority Legend Header */}
      <div className="bg-gradient-to-r from-emerald-50 to-stone-50 border border-stone-200/80 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-2 text-stone-900 mb-1.5">
          <Sparkles className="h-5 w-5 text-amber-500 fill-amber-500/10 animate-pulse" />
          <h3 className="text-sm font-bold">Priority Inbox Rules</h3>
        </div>
        <p className="text-xs text-stone-500 leading-relaxed mb-4">
          Displays up to 10 most critical unread updates, automatically sorted by category rank and time.
        </p>

        {/* Legend Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="flex flex-col items-center justify-center bg-white border border-stone-200/60 rounded-xl p-2.5 text-center">
            <Briefcase className="h-4 w-4 text-rose-500 mb-1" />
            <span className="text-[10px] font-bold text-stone-700">1. Placements</span>
            <span className="text-[9px] text-stone-400 mt-0.5">Critical Priority</span>
          </div>
          
          <div className="flex flex-col items-center justify-center bg-white border border-stone-200/60 rounded-xl p-2.5 text-center">
            <Trophy className="h-4 w-4 text-amber-500 mb-1" />
            <span className="text-[10px] font-bold text-stone-700">2. Results</span>
            <span className="text-[9px] text-stone-400 mt-0.5">Medium Priority</span>
          </div>

          <div className="flex flex-col items-center justify-center bg-white border border-stone-200/60 rounded-xl p-2.5 text-center">
            <Calendar className="h-4 w-4 text-purple-500 mb-1" />
            <span className="text-[10px] font-bold text-stone-700">3. Events</span>
            <span className="text-[9px] text-stone-400 mt-0.5">Lower Priority</span>
          </div>
        </div>
      </div>

      {/* Render the prioritized list */}
      <NotificationList
        notifications={priorityItems}
        viewedIds={viewedIds}
        loading={loading}
        error={error}
        onSelectNotification={onSelectNotification}
        isPriorityInbox={true}
        onRetry={fetchPriorityPool}
      />
    </div>
  );
}

export default PriorityInbox;
