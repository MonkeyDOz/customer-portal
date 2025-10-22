import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

// Global state to prevent multiple instances
let globalMenuData = null;
let globalLoading = false;
let globalInitialized = false;

export function useUserMenu() {
  // Initialize with cached data if available to prevent loading state
  const [menuData, setMenuData] = useState(() => {
    if (globalMenuData) return globalMenuData;
    
    const cachedMenu = localStorage.getItem('user_menu_data');
    if (cachedMenu) {
      try {
        const parsed = JSON.parse(cachedMenu);
        globalMenuData = parsed;
        return parsed;
      } catch (e) {
        console.warn('Invalid cached menu data, using default');
      }
    }
    const defaultData = {
      static_items: [],
      dynamic_items: {},
      user_permissions: []
    };
    globalMenuData = defaultData;
    return defaultData;
  });
  
  const [loading, setLoading] = useState(() => globalLoading);
  const [error, setError] = useState(null);
  const [initialized, setInitialized] = useState(() => globalInitialized);

  // Memoized fetch function to prevent recreation
  const fetchMenuData = useCallback(async (forceRefresh = false) => {
    // Don't fetch if we already have data and it's not a force refresh
    if (!forceRefresh && globalMenuData && globalMenuData.static_items.length > 0) {
      return;
    }

    // Don't fetch if already loading
    if (globalLoading) {
      return;
    }

    try {
      globalLoading = true;
      setLoading(true);
      
      // Check for cached data first (unless force refresh)
      if (!forceRefresh) {
        const cachedMenu = localStorage.getItem('user_menu_data');
        const timestamp = localStorage.getItem('user_menu_timestamp');
        const now = Date.now();
        const cacheAge = timestamp ? now - parseInt(timestamp) : Infinity;
        const cacheValid = cacheAge < 10 * 60 * 1000; // 10 minutes cache
        
        if (cachedMenu && cacheValid) {
          console.log('Using cached menu data');
          const parsedData = JSON.parse(cachedMenu);
          globalMenuData = parsedData;
          setMenuData(parsedData);
          setLoading(false);
          setInitialized(true);
          globalInitialized = true;
          globalLoading = false;
          return;
        }
      }
      
      console.log('Fetching fresh menu data from API...');
      
      // Debug CSRF token
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      console.log('CSRF Token:', csrfToken);
      console.log('Axios defaults:', axios.defaults.headers.common);
      
      // Fetch fresh data from API
      const response = await axios.get('/api/user-menu');
      const freshMenuData = response.data;
      
      console.log('Menu data received:', freshMenuData);
      
      // Cache the fresh data
      const now = Date.now();
      localStorage.setItem('user_menu_data', JSON.stringify(freshMenuData));
      localStorage.setItem('user_menu_timestamp', now.toString());
      
      globalMenuData = freshMenuData;
      setMenuData(freshMenuData);
      setError(null);
    } catch (err) {
      console.error('Error fetching menu data:', err);
      setError(err.message);
      
      // Try to use cached data even if expired
      const cachedMenu = localStorage.getItem('user_menu_data');
      if (cachedMenu) {
        console.log('Using cached menu data as fallback');
        const parsedData = JSON.parse(cachedMenu);
        globalMenuData = parsedData;
        setMenuData(parsedData);
      }
    } finally {
      globalLoading = false;
      setLoading(false);
      setInitialized(true);
      globalInitialized = true;
    }
  }, []);

  useEffect(() => {
    // Only fetch if we haven't initialized yet and not already loading
    if (!initialized && !globalLoading) {
      fetchMenuData();
    }
  }, []); // Empty dependency array to run only once

  // Listen for custom refresh events
  useEffect(() => {
    const handleMenuRefresh = () => {
      // Reset global state and fetch fresh data
      globalMenuData = null;
      globalInitialized = false;
      globalLoading = false;
      fetchMenuData(true); // Force refresh
    };

    window.addEventListener('menu:refresh', handleMenuRefresh);
    
    return () => {
      window.removeEventListener('menu:refresh', handleMenuRefresh);
    };
  }, []);

  return { menuData, loading, error, refreshMenu: () => fetchMenuData(true) };
}
