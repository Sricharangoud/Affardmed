// Time formatting helper for Campus Notifications System

/**
 * Formats an ISO string into a human-friendly format.
 * Examples: 
 * - Today, 12:30 PM
 * - Yesterday, 4:15 PM
 * - June 17, 10:30 AM
 * 
 * @param {string} isoString - ISO date string
 * @returns {string} - Formatted date/time
 */
export const formatNotificationTime = (isoString) => {
  if (!isoString) return '';
  
  try {
    const date = new Date(isoString);
    const now = new Date();
    
    // Check if valid date
    if (isNaN(date.getTime())) return '';
    
    // Format time
    const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
    const timeStr = date.toLocaleTimeString([], timeOptions);
    
    // Reset hours to compare dates only
    const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const d2 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return `Today, ${timeStr}`;
    } else if (diffDays === 1) {
      return `Yesterday, ${timeStr}`;
    } else {
      const dateOptions = { month: 'short', day: 'numeric' };
      const dateStr = date.toLocaleDateString([], dateOptions);
      
      // If different year, show year too
      if (date.getFullYear() !== now.getFullYear()) {
        return `${dateStr} ${date.getFullYear()}, ${timeStr}`;
      }
      
      return `${dateStr}, ${timeStr}`;
    }
  } catch (error) {
    console.error('Error formatting time:', error);
    return isoString;
  }
};

export default formatNotificationTime;
