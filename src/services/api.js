import axios from 'axios';
import { logger, LOG_EVENTS } from '../middleware/logger';
import { MOCK_NOTIFICATIONS } from './mockData';

const BASE_URL = 'http://4.224.186.213/evaluation-service';

// Helper to check config states
export const getConfig = () => {
  const isMock = localStorage.getItem('campus_notifications_mock_mode') !== 'false'; // Defaults to true
  const token = localStorage.getItem('campus_notifications_token') || '';
  return { isMock, token };
};

export const setConfig = (isMock, token) => {
  localStorage.setItem('campus_notifications_mock_mode', isMock ? 'true' : 'false');
  localStorage.setItem('campus_notifications_token', token);
};

// Create axios instance
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Request interceptor to dynamically inject the token
apiClient.interceptors.request.use(
  (config) => {
    const { token } = getConfig();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    logger.log(LOG_EVENTS.API_REQUEST_STARTED, {
      url: `${config.baseURL}${config.url}`,
      method: config.method.toUpperCase(),
      params: config.params,
      headers: { ...config.headers, Authorization: token ? 'Bearer [REDACTED]' : 'None' }
    });
    return config;
  },
  (error) => {
    logger.log(LOG_EVENTS.API_REQUEST_FAILED, { error: error.message });
    return Promise.reject(error);
  }
);

// Response interceptor to log successful and failed calls
apiClient.interceptors.response.use(
  (response) => {
    logger.log(LOG_EVENTS.API_REQUEST_SUCCESS, {
      url: response.config.url,
      status: response.status,
      dataSize: Array.isArray(response.data) ? response.data.length : 'Object'
    });
    return response;
  },
  (error) => {
    const responseData = error.response ? error.response.data : null;
    logger.log(LOG_EVENTS.API_REQUEST_FAILED, {
      url: error.config ? error.config.url : 'Unknown',
      status: error.response ? error.response.status : 'Network Error',
      message: error.message,
      response: responseData
    });
    return Promise.reject(error);
  }
);

/**
 * Service methods supporting both Live API and Mock fallbacks
 */
export const apiService = {
  /**
   * Fetches notifications. Paginated and filterable.
   * Supports local query simulation in mock mode.
   */
  async getNotifications({ page = 1, limit = 10, notification_type = '' }) {
    const { isMock } = getConfig();

    if (isMock) {
      // Simulate network latency (250ms - 500ms)
      await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 200));

      logger.log(LOG_EVENTS.API_REQUEST_STARTED, {
        url: `${BASE_URL}/notifications (MOCK)`,
        method: 'GET',
        params: { page, limit, notification_type }
      });

      // Filter local mock notifications
      let filtered = [...MOCK_NOTIFICATIONS];
      if (notification_type) {
        filtered = filtered.filter(
          item => item.notification_type.toLowerCase() === notification_type.toLowerCase()
        );
      }

      // Sort by timestamp descending
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Paginate
      const start = (page - 1) * limit;
      const end = start + limit;
      const paginated = filtered.slice(start, end);

      logger.log(LOG_EVENTS.API_REQUEST_SUCCESS, {
        url: '/notifications (MOCK)',
        status: 200,
        dataSize: paginated.length
      });

      return {
        data: paginated,
        total: filtered.length,
        page,
        limit,
        totalPages: Math.ceil(filtered.length / limit)
      };
    }

    // Live Mode
    try {
      const params = { page, limit };
      if (notification_type) {
        params.notification_type = notification_type;
      }
      
      const response = await apiClient.get('/notifications', { params });
      
      // Standarize the response format
      // In case the API returns an array directly:
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length,
          page,
          limit,
          totalPages: 1
        };
      }
      
      // In case the API returns paginated wrapper:
      return {
        data: response.data.notifications || response.data.data || [],
        total: response.data.total || response.data.totalCount || 0,
        page: response.data.page || page,
        limit: response.data.limit || limit,
        totalPages: response.data.totalPages || 1
      };
    } catch (error) {
      // Graceful error handling (letting the UI know it failed without crashing)
      throw new Error(
        error.response?.data?.message || 
        error.response?.data?.errors?.[0]?.unknown || 
        'Failed to connect to the notifications service.'
      );
    }
  },

  /**
   * Registers student details and requests a token.
   */
  async register({ name, email, mobileNo, githubUsername, rollNo, accessCode }) {
    // Register is always live (doesn't make sense to mock)
    try {
      const response = await axios.post(`${BASE_URL}/register`, {
        name,
        email,
        mobileNo,
        githubUsername,
        rollNo,
        accessCode
      });
      return response.data;
    } catch (error) {
      let errorMsg = 'Registration failed.';
      if (error.response?.data?.errors) {
        // Collect validation errors
        const validationErrors = error.response.data.errors.map(err => {
          const key = Object.keys(err)[0];
          return `${key} ${err[key]}`;
        });
        errorMsg = validationErrors.join(', ');
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }
      throw new Error(errorMsg);
    }
  }
};

export default apiService;
