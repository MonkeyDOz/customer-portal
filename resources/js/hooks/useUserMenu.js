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
      
      // Clear any existing cache to ensure fresh data after migrations/seeders
      localStorage.removeItem('user_menu_data');
      localStorage.removeItem('user_menu_timestamp');
      
      console.log('Fetching fresh menu data from API...');
      
      // Fetch fresh data from API
      const response = await axios.get('/api/user-menu');
      const freshMenuData = response.data;
      
      console.log('Menu data received:', freshMenuData);
      
      // Cache the fresh data
      const now = Date.now();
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
        console.log('Using cached menu data as fallback');
        setMenuData(JSON.parse(cachedMenu));
      } else {
        // Fallback to static menu if no cache and API fails
        console.log('No cached data available, using empty menu');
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
