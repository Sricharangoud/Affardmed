// Priority sorting utility for Campus Notifications System

export const PRIORITY_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1
};

/**
 * Sorts an array of notifications in place or returns a sorted copy.
 * Priority criteria:
 * 1. Placement notifications (Highest)
 * 2. Result notifications (Medium)
 * 3. Event notifications (Lower)
 * 
 * Secondary criteria:
 * Newer notifications (by createdAt) rank above older notifications.
 * 
 * @param {Array} notifications - The array of notifications to sort
 * @returns {Array} - The sorted array
 */
export const sortNotificationsByPriority = (notifications) => {
  if (!Array.isArray(notifications)) return [];
  
  return [...notifications].sort((a, b) => {
    // 1. Get priority weights (default to 0 if unknown type)
    const weightA = PRIORITY_WEIGHTS[a.notification_type] || 0;
    const weightB = PRIORITY_WEIGHTS[b.notification_type] || 0;
    
    if (weightA !== weightB) {
      return weightB - weightA; // Descending order of priority
    }
    
    // 2. Timestamps compare (newer first)
    const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
    const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
    
    return timeB - timeA; // Descending order of time
  });
};

export default sortNotificationsByPriority;
