import React from 'react';
import { Bell, Settings, Radio, HelpCircle } from 'lucide-react';
import { Button } from './UI';

export function Navbar({ 
  isMock, 
  hasToken, 
  apiError,
  onOpenSettings, 
  isRefreshing,
  onRefresh,
  autoRefreshEnabled
}) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/10">
            <Bell className="h-5 w-5 animate-pulse" />
            {isRefreshing && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-stone-900 leading-none">
              Campus Notifications
            </h1>
            <p className="text-xs text-stone-500 font-medium mt-0.5">
              Priority Inbox & Bulletins
            </p>
          </div>
        </div>

        {/* Dynamic Connection Status, Refresh & Settings Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Connection Status Badge */}
          <div className="hidden md:flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50/50 px-3 py-1.5 text-xs font-semibold text-stone-700">
            <Radio className={`h-3.5 w-3.5 ${isMock ? 'text-amber-500' : apiError ? 'text-rose-500 animate-pulse' : 'text-emerald-500 animate-pulse'}`} />
            <span>Mode:</span>
            {isMock ? (
              <span className="text-amber-600 font-bold">Mock Data</span>
            ) : apiError ? (
              <span className="text-rose-600 font-bold">Live API (Error)</span>
            ) : (
              <span className="text-emerald-600 font-bold">Live API</span>
            )}
          </div>

          {/* Refresh Action */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`relative rounded-xl border border-stone-200 bg-white hover:bg-stone-50 ${isRefreshing ? 'animate-spin' : ''}`}
            title="Refresh bulletins"
          >
            <Radio className={`h-4 w-4 ${isRefreshing ? 'text-emerald-600' : 'text-stone-500'}`} />
            {autoRefreshEnabled && !isRefreshing && (
              <span className="absolute bottom-1.5 right-1.5 flex h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            )}
          </Button>

          {/* Settings Trigger */}
          <Button
            variant="outline"
            size="default"
            onClick={onOpenSettings}
            className="rounded-xl flex items-center gap-2 border-stone-200 bg-white text-stone-700 hover:bg-stone-50 hover:text-stone-900"
          >
            <Settings className="h-4 w-4 text-stone-500" />
            <span className="hidden sm:inline">API Setup</span>
          </Button>

        </div>
      </div>
    </header>
  );
}

export default Navbar;
