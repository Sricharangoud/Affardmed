// Centralized Logging Middleware / Service for Campus Notifications System

export const LOG_EVENTS = {
  // API Events
  API_REQUEST_STARTED: 'API Request Started',
  API_REQUEST_SUCCESS: 'API Request Success',
  API_REQUEST_FAILED: 'API Request Failed',

  // User Events
  NOTIFICATION_OPENED: 'Notification Opened',
  NOTIFICATION_MARKED_VIEWED: 'Notification Marked Viewed',
  FILTER_CHANGED: 'Filter Changed',
  PAGINATION_CHANGED: 'Pagination Changed'
};

const styles = {
  timestamp: 'color: #78716c; font-weight: normal;',
  event: 'color: #059669; font-weight: bold;',
  apiStart: 'color: #0284c7; font-weight: bold;',
  apiSuccess: 'color: #10b981; font-weight: bold;',
  apiFail: 'color: #ef4444; font-weight: bold;',
  userEvent: 'color: #d97706; font-weight: bold;',
  info: 'color: #4b5563; font-weight: normal;'
};

export const logger = {
  /**
   * Logs a standardized application event to the console.
   * @param {string} eventName - One of the LOG_EVENTS values
   * @param {Object} details - Additional metadata/details for the event
   */
  log(eventName, details = {}) {
    const timestamp = new Date().toLocaleTimeString();
    
    // Choose appropriate styling based on event type
    let eventStyle = styles.event;
    if (eventName.startsWith('API Request')) {
      if (eventName === LOG_EVENTS.API_REQUEST_STARTED) eventStyle = styles.apiStart;
      else if (eventName === LOG_EVENTS.API_REQUEST_SUCCESS) eventStyle = styles.apiSuccess;
      else if (eventName === LOG_EVENTS.API_REQUEST_FAILED) eventStyle = styles.apiFail;
    } else {
      eventStyle = styles.userEvent;
    }

    console.groupCollapsed(
      `%c[${timestamp}] %c${eventName}`, 
      styles.timestamp, 
      eventStyle
    );
    
    console.log('%cDetails:', 'font-weight: bold; color: #1f2937;', details);
    console.groupEnd();
  }
};

export default logger;
