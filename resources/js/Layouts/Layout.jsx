import { Link, usePage, router } from '@inertiajs/react'
import { Button } from "@/Components/ui/button"
import { 
  Menu
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useSidebar } from '@/contexts/SidebarContext'
import { useEffect, useMemo, useState } from 'react'
import Sidebar from '@/Components/Sidebar'

export default function Layout({ children, auth }) {
  const { theme } = useTheme()
  const { sidebarOpen, setSidebarOpen } = useSidebar()
  const { props } = usePage()
  const user = props.auth?.user || auth?.user

  // Memoize user data to prevent unnecessary re-renders
  const memoizedUser = useMemo(() => user, [user?.id, user?.permissions])

  // Create a stable signature of permissions to detect changes reactively
  const permissionSignature = useMemo(() => {
    const list = Array.isArray(user?.permissions) ? user.permissions : []
    const names = list.map(p => p.permissionname).filter(Boolean)
    names.sort()
    return JSON.stringify(names)
  }, [user?.permissions])

  // Helper for other pages to trigger a permission refresh without full reload
  useEffect(() => {
    const handleExternalRefresh = () => {
      // Invalidate cached menu so hooks refetch with new permissions
      localStorage.removeItem('user_menu_data')
      localStorage.removeItem('user_menu_timestamp')
      // Trigger a custom event that the useUserMenu hook can listen to
      window.dispatchEvent(new CustomEvent('menu:refresh'))
    }

    // Listen for explicit events
    window.addEventListener('permissions:updated', handleExternalRefresh)
    // Also listen for storage events coming from other tabs/windows
    const onStorage = (e) => {
      if (e.key === 'permissions:updated') {
        handleExternalRefresh()
      }
    }
    window.addEventListener('storage', onStorage)

    return () => {
      window.removeEventListener('permissions:updated', handleExternalRefresh)
      window.removeEventListener('storage', onStorage)
    }
  }, [])
  
  // Check if permissions were updated from server
  useEffect(() => {
    if (props.permissions_updated) {
      // Clear menu cache and refresh
      localStorage.removeItem('user_menu_data')
      localStorage.removeItem('user_menu_timestamp')
      window.dispatchEvent(new CustomEvent('menu:refresh'))
      // Reload page data using Inertia to get fresh permissions
      router.reload({ only: ['auth'] })
    }
  }, [props.permissions_updated, props])

  // React when the server-provided permissions actually change in props
  useEffect(() => {
    // Only refresh if permissions actually changed and we have a valid signature
    if (permissionSignature && permissionSignature !== '[]' && permissionSignature !== 'null') {
      // Invalidate cache so sidebar refetches with new permissions
      localStorage.removeItem('user_menu_data')
      localStorage.removeItem('user_menu_timestamp')
    }
  }, [permissionSignature])

  // Check for cache clear flag from server after login
  useEffect(() => {
    const clearSidebarCache = () => {
      console.log('Clearing sidebar cache after login...')
      
      // Clear all sidebar-related localStorage caches
      localStorage.removeItem('user_menu_data')
      localStorage.removeItem('user_menu_timestamp')
      localStorage.removeItem('sidebar_open')
      localStorage.removeItem('sidebar_expanded_categories')
      
      console.log('Sidebar cache cleared successfully')
      
      // Trigger menu refresh event
      window.dispatchEvent(new CustomEvent('menu:refresh'))
    }

    // Check if we need to clear cache (set by server after login)
    if (props.clear_sidebar_cache) {
      clearSidebarCache()
    }
  }, [props.clear_sidebar_cache])

  return (
    <div className={`flex h-screen transition-colors duration-200 ${
      theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'
    }`}>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        user={memoizedUser} 
      />

      {/* Main Content */}
      <main className={`flex-1 overflow-y-auto transition-colors duration-200 ${
        theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'
      }`}>
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className={`transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-300 hover:text-slate-100' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <Menu className="h-6 w-6" />
          </Button>
          <div className={`text-lg font-semibold transition-colors duration-200 ${
            theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
          }`}>
            Customer Portal
          </div>
          <div className="w-6"></div> {/* Spacer for centering */}
        </div>
        
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
