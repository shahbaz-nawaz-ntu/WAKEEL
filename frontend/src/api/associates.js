// frontend/src/api/associates.js
import { api } from './client';

const getErrorMessage = (error, fallback) => {
  return error?.response?.data?.error || error?.response?.data?.message || error?.message || fallback;
};

export const associateAPI = {
  getAll: async () => {
    try {
      const response = await api.get('/associates');
      if (response && response.success) {
        return {
          success: true,
          data: response.data || [],
        };
      }
      if (Array.isArray(response)) {
        return { success: true, data: response };
      }
      return {
        success: false,
        error: response?.error || 'Failed to fetch associates',
      };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error, 'Failed to fetch associates'),
      };
    }
  },

  create: async (associateData) => {
    try {
      const response = await api.post('/associates', associateData);
      if (response && response.success) {
        return {
          success: true,
          data: response.data,
        };
      }
      return {
        success: false,
        error: response?.error || 'Failed to create associate',
      };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error, 'Failed to create associate'),
      };
    }
  },

  update: async (id, associateData) => {
    try {
      const cleanId = String(id || '').replace(/["']/g, '').trim();
      if (!cleanId) {
        return { success: false, error: 'No associate ID provided' };
      }
      const { _id, id: associateIdField, associateId, ...cleanData } = associateData || {};
      const response = await api.patch(`/associates/${cleanId}`, cleanData);
      if (response && response.success) {
        return {
          success: true,
          data: response.data,
        };
      }
      return {
        success: false,
        error: response?.error || 'Failed to update associate',
      };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error, 'Failed to update associate'),
      };
    }
  },

  delete: async (id) => {
    try {
      const cleanId = String(id || '').replace(/["']/g, '').trim();
      if (!cleanId) {
        return { success: false, error: 'No associate ID provided' };
      }
      const response = await api.delete(`/associates/${cleanId}`);
      if (response && response.success) {
        return {
          success: true,
          data: response.data || response,
        };
      }
      return {
        success: false,
        error: response?.error || 'Failed to delete associate',
      };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error, 'Failed to delete associate'),
      };
    }
  },
};

export default associateAPI;
