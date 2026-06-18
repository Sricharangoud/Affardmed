import React from 'react';
import { Badge, Card } from './UI';
import { formatNotificationTime } from '../utils/timeFormatter';
import { Star, Mail, MailOpen } from 'lucide-react';

export function NotificationCard({ notification, isViewed, onClick }) {
  const { title, message, notification_type, createdAt } = notification;

  return (
    <Card 
      onClick={onClick}
      className={`relative p-5 overflow-hidden transition-all duration-300 border-l-4 ${
        isViewed 
          ? 'border-l-stone-300/80 bg-white opacity-85 hover:opacity-100' 
          : 'border-l-emerald-600 bg-emerald-50/20 shadow-sm shadow-emerald-600/5 hover:bg-emerald-50/30'
      }`}
    >
      {/* Unread Pulsing Badge/Dot */}
      {!isViewed && (
        <span className="absolute top-4 right-4 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
        </span>
      )}

      <div className="flex flex-col gap-2">
        {/* Row 1: Badges & Timestamp */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant={notification_type}>
              {notification_type}
            </Badge>
            {!isViewed && (
              <Badge variant="unread">
                New
              </Badge>
            )}
          </div>
          
          <span className="text-[11px] font-semibold text-stone-500">
            {formatNotificationTime(createdAt)}
          </span>
        </div>

        {/* Row 2: Title */}
        <h4 className={`text-sm tracking-tight text-stone-900 leading-snug mt-1 ${
          isViewed ? 'font-semibold' : 'font-bold text-stone-950'
        }`}>
          {title}
        </h4>

        {/* Row 3: Truncated Message */}
        <p className="text-xs text-stone-600 leading-relaxed line-clamp-2 mt-0.5">
          {message}
        </p>

        {/* Row 4: Hover status hint */}
        <div className="flex items-center justify-end gap-1.5 mt-2 pt-2 border-t border-stone-100/60 text-[10px] font-semibold text-stone-400">
          {isViewed ? (
            <>
              <MailOpen className="h-3.5 w-3.5" />
              <span>Read (View details)</span>
            </>
          ) : (
            <>
              <Mail className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Unread (Click to read)</span>
            </>
          )}
        </div>

      </div>
    </Card>
  );
}

export default NotificationCard;
