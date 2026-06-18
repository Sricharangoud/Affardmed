import React from 'react';
import { Filter, ChevronLeft, ChevronRight, Inbox, RefreshCw, AlertTriangle } from 'lucide-react';
import { Button, Spinner, Alert } from './UI';
import { NotificationCard } from './NotificationCard';
import { logger, LOG_EVENTS } from '../middleware/logger';

export function NotificationList({
  notifications = [],
  viewedIds = [],
  loading = false,
  error = null,
  
  // Pagination (only for All Notifications)
  page = 1,
  totalPages = 1,
  onPageChange,
  
  // Filtering (only for All Notifications)
  activeFilter = '',
  onFilterChange,
  
  // Card click callback
  onSelectNotification,
  
  // Mode info
  isPriorityInbox = false,
  onRetry
}) {

  // Log filter changes
  const handleFilterClick = (type) => {
    if (activeFilter !== type) {
      logger.log(LOG_EVENTS.FILTER_CHANGED, { from: activeFilter || 'All', to: type || 'All' });
      onFilterChange(type);
    }
  };

  // Log pagination changes
  const handlePageClick = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== page) {
      logger.log(LOG_EVENTS.PAGINATION_CHANGED, { fromPage: page, toPage: newPage });
      onPageChange(newPage);
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Control bar: Filters (shown only on All Notifications page) */}
      {!isPriorityInbox && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-stone-200/80 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 text-stone-700">
            <Filter className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Filter By Category
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'All Bulletins', value: '' },
              { label: 'Placements', value: 'Placement' },
              { label: 'Results', value: 'Result' },
              { label: 'Events', value: 'Event' }
            ].map((tab) => (
              <button
                key={tab.label}
                onClick={() => handleFilterClick(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  activeFilter === tab.value
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-600/10'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100 hover:border-stone-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main List Content */}
      {loading ? (
        /* Skeletons/Spinner for Loading State */
        <div className="space-y-4 py-8">
          <Spinner size="lg" className="my-6" />
          <p className="text-xs text-stone-400 font-semibold text-center animate-pulse">
            Fetching campus announcements...
          </p>
        </div>
      ) : error ? (
        /* Error State Display */
        <Alert
          title="Network Connection Issue"
          message={error}
          action={
            <Button size="sm" onClick={onRetry} className="rounded-xl flex items-center gap-1">
              <RefreshCw className="h-3 w-3" />
              <span>Retry Request</span>
            </Button>
          }
        />
      ) : notifications.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center border border-dashed border-stone-200 bg-white rounded-2xl p-10 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-50 text-stone-400 mb-3 border border-stone-100">
            <Inbox className="h-5 w-5 text-stone-400" />
          </div>
          <h3 className="text-sm font-bold text-stone-700">No Notifications Available</h3>
          <p className="text-xs text-stone-500 max-w-xs mt-1 leading-relaxed">
            {isPriorityInbox 
              ? "Hooray! You've viewed all priority notifications. Your inbox is currently clear." 
              : "We couldn't find any announcements matching the selected filter."}
          </p>
        </div>
      ) : (
        /* Notifications List Grid */
        <div className="grid grid-cols-1 gap-4">
          {notifications.map((notif) => (
            <NotificationCard
              key={notif.id}
              notification={notif}
              isViewed={viewedIds.includes(notif.id)}
              onClick={() => onSelectNotification(notif)}
            />
          ))}
        </div>
      )}

      {/* Pagination Footer Controls (only for All Notifications and when not loading/error/empty) */}
      {!isPriorityInbox && !loading && !error && notifications.length > 0 && (
        <div className="flex items-center justify-between border-t border-stone-200/60 pt-4 mt-2">
          <p className="text-xs font-semibold text-stone-500">
            Showing Page <span className="text-stone-700 font-bold">{page}</span> of{' '}
            <span className="text-stone-700 font-bold">{totalPages || 1}</span>
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handlePageClick(page - 1)}
              className="rounded-xl border-stone-200 bg-white"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              <span>Back</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => handlePageClick(page + 1)}
              className="rounded-xl border-stone-200 bg-white"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}

export default NotificationList;
