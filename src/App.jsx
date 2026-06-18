import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Sparkles, Library, Radio, Settings, AlertTriangle, RefreshCw } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getConfig } from './services/api';
import { logger, LOG_EVENTS } from './middleware/logger';

// Components
import { Navbar } from './components/Navbar';
import { SettingsModal } from './components/SettingsModal';
import { NotificationDetails } from './components/NotificationDetails';
import { Button } from './components/UI';

// Pages
import { AllNotifications } from './pages/AllNotifications';
import { PriorityInbox } from './pages/PriorityInbox';

function App() {
  // Config & viewed state stored in LocalStorage
  const [viewedIds, setViewedIds] = useLocalStorage('campus_notifications_viewed_ids', []);
  const [config, setConfig] = useState(() => getConfig());
  
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'priority'
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  // Status states
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Responsive Layout Detector
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sync config state with localStorage
  const handleConfigChange = () => {
    const newConfig = getConfig();
    setConfig(newConfig);
    // Clear selections in case modes changed
    setSelectedNotification(null);
    setRefreshTrigger(prev => prev + 1);
  };

  // Callback to track loading & error states from child pages
  const handleFetchStateChange = useCallback((loading, error) => {
    setIsRefreshing(loading);
    setApiError(error);
  }, []);

  // Pulling/Refresh handler
  const handleManualRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Automatic Background Polling: Checks every 30 seconds for updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Notification Selection & Viewed Management
  const handleSelectNotification = (notification) => {
    setSelectedNotification(notification);
    logger.log(LOG_EVENTS.NOTIFICATION_OPENED, { id: notification.id, title: notification.title });

    // If it hasn't been read/viewed yet, add to viewedIds
    if (!viewedIds.includes(notification.id)) {
      const newViewed = [...viewedIds, notification.id];
      setViewedIds(newViewed);
      logger.log(LOG_EVENTS.NOTIFICATION_MARKED_VIEWED, { id: notification.id, title: notification.title });
    }
  };

  // Manual Toggle Read/Unread
  const handleToggleRead = (id) => {
    let newViewed;
    const isCurrentlyViewed = viewedIds.includes(id);
    
    if (isCurrentlyViewed) {
      newViewed = viewedIds.filter(item => item !== id);
      logger.log(LOG_EVENTS.NOTIFICATION_MARKED_VIEWED, { id, status: 'Marked Unread (Removed from storage)' });
    } else {
      newViewed = [...viewedIds, id];
      logger.log(LOG_EVENTS.NOTIFICATION_MARKED_VIEWED, { id, status: 'Marked Viewed (Persisted to storage)' });
    }
    setViewedIds(newViewed);
  };

  return (
    <div className="min-h-screen bg-stone-50/50 text-stone-800 flex flex-col font-sans antialiased selection:bg-emerald-100 selection:text-emerald-950">
      
      {/* Navigation Header */}
      <Navbar
        isMock={config.isMock}
        hasToken={!!config.token}
        apiError={!!apiError}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isRefreshing={isRefreshing}
        onRefresh={handleManualRefresh}
        autoRefreshEnabled={true}
      />

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Layout Split: Side-by-side on large screens, single column stacked on smaller screens */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left Side: Navigation Tabs and Bulletins list */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* View Tab Switcher */}
            <div className="bg-white border border-stone-200/80 rounded-2xl p-1.5 shadow-sm flex gap-1">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  activeTab === 'all'
                    ? 'bg-stone-900 text-white shadow-md shadow-stone-900/10'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Library className="h-4 w-4" />
                All Announcements
              </button>
              
              <button
                onClick={() => setActiveTab('priority')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 relative ${
                  activeTab === 'priority'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/15'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                Priority Inbox
                {/* Count indicator on the tab */}
                <span className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                  activeTab === 'priority' ? 'bg-white text-emerald-700' : 'bg-emerald-50 text-emerald-700'
                }`}>
                  Top 10
                </span>
              </button>
            </div>

            {/* Page Router */}
            <div className="bg-white border border-stone-200/80 rounded-2xl p-4 sm:p-6 shadow-sm">
              {activeTab === 'all' ? (
                <AllNotifications
                  viewedIds={viewedIds}
                  onSelectNotification={handleSelectNotification}
                  refreshTrigger={refreshTrigger}
                  onFetchStateChange={handleFetchStateChange}
                />
              ) : (
                <PriorityInbox
                  viewedIds={viewedIds}
                  onSelectNotification={handleSelectNotification}
                  refreshTrigger={refreshTrigger}
                  onFetchStateChange={handleFetchStateChange}
                />
              )}
            </div>

          </div>

          {/* Right Side: Detailed View Panel (Desktop Only) */}
          <div className="hidden lg:block lg:col-span-5 h-full">
            <NotificationDetails
              notification={selectedNotification}
              isViewed={selectedNotification ? viewedIds.includes(selectedNotification.id) : false}
              onToggleRead={handleToggleRead}
              onClose={() => setSelectedNotification(null)}
              layoutMode="panel"
            />
          </div>

        </div>
      </main>

      {/* Modal Detailed View (Mobile Overlay Only) */}
      {isMobile && selectedNotification && (
        <NotificationDetails
          notification={selectedNotification}
          isViewed={viewedIds.includes(selectedNotification.id)}
          onToggleRead={handleToggleRead}
          onClose={() => setSelectedNotification(null)}
          layoutMode="modal"
        />
      )}

      {/* API Configuration Dialog Settings Overlay */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onConfigChange={handleConfigChange}
      />

    </div>
  );
}

export default App;
