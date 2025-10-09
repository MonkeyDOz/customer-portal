import { Link, usePage } from '@inertiajs/react'
import { Button } from "@/components/ui/button"
import { 
  Menu
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useEffect, useMemo, useState } from 'react'
import Sidebar from '@/Components/Sidebar'

export default function Layout({ children, auth }) {
  const { theme } = useTheme()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [menuRefreshKey, setMenuRefreshKey] = useState(0)
  const { props } = usePage()
  const user = props.auth?.user || auth?.user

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
      // Remount Sidebar to trigger fresh fetch immediately
      setMenuRefreshKey(prev => prev + 1)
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

  // React when the server-provided permissions actually change in props
  useEffect(() => {
    // Invalidate cache and remount sidebar so UI reflects new permissions
    localStorage.removeItem('user_menu_data')
    localStorage.removeItem('user_menu_timestamp')
    setMenuRefreshKey(prev => prev + 1)
  }, [permissionSignature])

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
        key={menuRefreshKey}
        user={user} 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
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
