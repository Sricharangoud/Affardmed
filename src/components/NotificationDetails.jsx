import React from 'react';
import { X, Calendar, BookOpen, CheckCircle, CircleDot, RefreshCw } from 'lucide-react';
import { Badge, Button } from './UI';
import { formatNotificationTime } from '../utils/timeFormatter';

export function NotificationDetails({ 
  notification, 
  onClose, 
  isViewed, 
  onToggleRead,
  layoutMode = 'modal' // 'modal' or 'panel'
}) {
  if (!notification) {
    if (layoutMode === 'panel') {
      return (
        <div className="h-full flex flex-col items-center justify-center border border-dashed border-stone-200 rounded-2xl bg-stone-50/30 p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400 mb-3">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-stone-700">No Notification Selected</h3>
          <p className="text-xs text-stone-500 max-w-xs mt-1 leading-relaxed">
            Click on any notification in the feed to view its full details and attachments here.
          </p>
        </div>
      );
    }
    return null;
  }

  const { title, message, notification_type, createdAt } = notification;

  const content = (
    <div className="flex flex-col h-full">
      {/* Scrollable Body */}
      <div className="flex-1 space-y-6">
        
        {/* Row 1: Badges & Read Status */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <Badge variant={notification_type} className="text-xs px-3 py-1">
              {notification_type}
            </Badge>
            {isViewed ? (
              <Badge variant="viewed" className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                Viewed
              </Badge>
            ) : (
              <Badge variant="unread" className="flex items-center gap-1 font-bold">
                <CircleDot className="h-3 w-3 animate-pulse" />
                Unread
              </Badge>
            )}
          </div>

          {layoutMode === 'modal' && (
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-lg h-8 w-8">
              <X className="h-4 w-4 text-stone-500" />
            </Button>
          )}
        </div>

        {/* Row 2: Title */}
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 leading-snug">
          {title}
        </h2>

        {/* Row 3: Timestamp Metadata */}
        <div className="flex items-center gap-2 text-stone-500 text-xs font-semibold bg-stone-50 rounded-xl border border-stone-200/50 px-4 py-3">
          <Calendar className="h-4 w-4 text-emerald-600 flex-shrink-0" />
          <span>Received:</span>
          <span className="text-stone-700 font-bold">
            {createdAt ? new Date(createdAt).toLocaleString([], {
              dateStyle: 'long',
              timeStyle: 'short'
            }) : 'Unknown Time'}
          </span>
        </div>

        {/* Row 4: Full Message Body */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">
            Notification Message
          </h4>
          <p className="text-sm text-stone-700 leading-relaxed bg-white border border-stone-200/60 rounded-xl p-4 sm:p-5 whitespace-pre-line min-h-[120px] shadow-sm shadow-stone-100">
            {message}
          </p>
        </div>

      </div>

      {/* Footer Actions (Read/Unread Toggle) */}
      <div className="border-t border-stone-100 pt-5 mt-6 flex flex-col sm:flex-row justify-between gap-3">
        <Button
          variant="outline"
          size="default"
          onClick={() => onToggleRead(notification.id)}
          className="rounded-xl flex items-center justify-center gap-2 border-stone-200 text-stone-700 bg-white hover:bg-stone-50"
        >
          <RefreshCw className="h-4 w-4 text-stone-500" />
          <span>Mark as {isViewed ? 'Unread' : 'Viewed'}</span>
        </Button>

        {layoutMode === 'modal' && (
          <Button onClick={onClose} className="rounded-xl">
            Close Panel
          </Button>
        )}
      </div>
    </div>
  );

  if (layoutMode === 'modal') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
        <div className="bg-white relative w-full max-w-lg rounded-2xl border border-stone-200 shadow-2xl p-6 sm:p-8 animate-slide-up max-h-[90vh] overflow-y-auto">
          {content}
        </div>
      </div>
    );
  }

  // Panel layout for desktop (two-column split screen)
  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 h-full shadow-sm sticky top-24">
      {content}
    </div>
  );
}

export default NotificationDetails;
