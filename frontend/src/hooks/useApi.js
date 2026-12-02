import { useCallback } from 'react';
import { useApi as useApiContext } from '../contexts/ApiContext';

export const useApi = () => {
  const apiContext = useApiContext();
  
  // Extended search functions with retry logic
  const searchVendorWithRetry = useCallback(async (params, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        return await apiContext.searchVendor(params);
      } catch (error) {
        if (i === retries - 1) throw error;
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
      }
    }
  }, [apiContext]);

  const searchPaketWithRetry = useCallback(async (params, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        return await apiContext.searchPaket(params);
      } catch (error) {
        if (i === retries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
      }
    }
  }, [apiContext]);

  return {
    ...apiContext,
    searchVendorWithRetry,
    searchPaketWithRetry
  };
};