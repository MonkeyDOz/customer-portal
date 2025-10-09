import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

export function useUserMenu() {
  const [menuData, setMenuData] = useState({
    static_items: [],
    dynamic_items: {},
    user_permissions: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Memoized fetch function to prevent recreation
  const fetchMenuData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Check localStorage first for cached menu data
      const cachedMenu = localStorage.getItem('user_menu_data');
      const cacheTimestamp = localStorage.getItem('user_menu_timestamp');
      const now = Date.now();
      const cacheExpiry = 5 * 60 * 1000; // 5 minutes in milliseconds
      
      if (cachedMenu && cacheTimestamp && (now - parseInt(cacheTimestamp)) < cacheExpiry) {
        // Use cached data
        setMenuData(JSON.parse(cachedMenu));
        setLoading(false);
        return;
      }
      
      // Fetch fresh data from API
      const response = await axios.get('/api/user-menu');
      const freshMenuData = response.data;
      
      // Cache the fresh data
      localStorage.setItem('user_menu_data', JSON.stringify(freshMenuData));
      localStorage.setItem('user_menu_timestamp', now.toString());
      
      setMenuData(freshMenuData);
      setError(null);
    } catch (err) {
      console.error('Error fetching menu data:', err);
      setError(err.message);
      
      // Try to use cached data even if expired
      const cachedMenu = localStorage.getItem('user_menu_data');
      if (cachedMenu) {
        setMenuData(JSON.parse(cachedMenu));
      } else {
        // Fallback to static menu if no cache and API fails
        setMenuData({
          static_items: [],
          dynamic_items: {},
          user_permissions: []
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenuData();
  }, [fetchMenuData]);

  return { menuData, loading, error };
}
