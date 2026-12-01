// frontend/src/hooks/useAssociates.js
import { useState, useCallback } from 'react';
import { associateAPI } from '../api/associates';

export const useAssociates = () => {
  const [associates, setAssociates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sanitizeId = (id) => {
    if (id === null || id === undefined || id === '') return null;
    if (typeof id === 'object') {
      const objId = id._id || id.id || null;
      return objId ? sanitizeId(objId) : null;
    }
    const clean = String(id).replace(/["']/g, '').trim();
    if (!clean || clean === 'null' || clean === 'undefined') return null;
    return clean;
  };

  const fetchAssociates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await associateAPI.getAll();
      if (response.success && response.data) {
        const formatted = response.data.map((item) => ({
          ...item,
          id: item.id || item._id,
        }));
        setAssociates(formatted);
        return { success: true, data: formatted };
      }
      setError(response.error || 'Failed to fetch associates');
      return { success: false, error: response.error, data: [] };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message, data: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  const addAssociate = useCallback(async (associateData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await associateAPI.create(associateData);
      if (response.success && response.data) {
        const created = {
          ...response.data,
          id: response.data.id || response.data._id,
        };
        setAssociates((prev) => [created, ...prev]);
        return { success: true, data: created };
      }
      return { success: false, error: response.error || 'Failed to add associate' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAssociate = useCallback(async (id, updatedData) => {
    const sanitizedId = sanitizeId(id || updatedData);
    if (!sanitizedId) {
      return { success: false, error: 'Invalid associate ID' };
    }

    setLoading(true);
    setError(null);
    try {
      const payload = {
        name: updatedData.name || '',
        email: updatedData.email || '',
        phone: updatedData.phone || '',
        status: updatedData.status || 'active',
        city: updatedData.city || '',
        state: updatedData.state || '',
        zipCode: updatedData.zipCode || '',
        country: updatedData.country || '',
        address: updatedData.address || '',
      };

      if (updatedData.password && updatedData.password.trim()) {
        payload.password = updatedData.password;
      }

      const response = await associateAPI.update(sanitizedId, payload);
      if (!response.success) {
        return { success: false, error: response.error || 'Failed to update associate' };
      }

      const updatedAssociate = {
        ...response.data,
        id: response.data?.id || response.data?._id || sanitizedId,
        _id: response.data?._id || response.data?.id || sanitizedId,
      };

      setAssociates((prev) =>
        prev.map((item) =>
          (item.id || item._id) === sanitizedId ? { ...item, ...updatedAssociate } : item
        )
      );

      return { success: true, data: updatedAssociate };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteAssociate = useCallback(async (id) => {
    const sanitizedId = sanitizeId(id);
    if (!sanitizedId) {
      return { success: false, error: 'Invalid associate ID' };
    }

    setLoading(true);
    setError(null);
    try {
      const response = await associateAPI.delete(sanitizedId);
      if (!response.success) {
        return { success: false, error: response.error || 'Failed to delete associate' };
      }
      setAssociates((prev) =>
        prev.filter((item) => (item.id || item._id) !== sanitizedId)
      );
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    associates,
    loading,
    error,
    fetchAssociates,
    addAssociate,
    updateAssociate,
    deleteAssociate,
  };
};
