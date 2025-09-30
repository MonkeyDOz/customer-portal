import { Link } from '@inertiajs/react'
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  LogOut,
  Building2,
  Sun,
  Moon,
  Menu,
  X,
  User,
  Receipt
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useState } from 'react'

export default function Layout({ children, auth }) {
  const { theme, toggleTheme } = useTheme()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const user = auth?.user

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
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 border-r flex flex-col shadow-lg transition-all duration-300 ${
        theme === 'dark' 
          ? 'bg-slate-800 border-slate-700' 
          : 'bg-white border-slate-200'
      } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Header */}
        <div className={`p-4 lg:p-6 border-b transition-colors duration-200 ${
          theme === 'dark' ? 'border-slate-700' : 'border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl shadow-md transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-slate-600'
              }`}>
                <Building2 className={`h-6 w-6 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-200' : 'text-white'
                }`} />
              </div>
              <div>
                <h1 className={`text-lg font-semibold transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
                }`}>Customer Portal</h1>
                <p className={`text-sm transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                }`}>Business Management</p>
              </div>
            </div>
            {/* Mobile Close Button */}
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <Link 
            href="/dashboard" 
            className={`w-full justify-start gap-3 h-11 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
              theme === 'dark'
                ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
            }`}
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <Link 
            href="/customers" 
            className={`w-full justify-start gap-3 h-11 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
              theme === 'dark'
                ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
            }`}
            onClick={() => setSidebarOpen(false)}
          >
            <Users className="h-4 w-4" />
            Customers
          </Link>
          <Link 
            href="/disbursements" 
            className={`w-full justify-start gap-3 h-11 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
              theme === 'dark'
                ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
            }`}
            onClick={() => setSidebarOpen(false)}
          >
            <Receipt className="h-4 w-4" />
            Disbursements
          </Link>
          <Link 
            href="/settings" 
            className={`w-full justify-start gap-3 h-11 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
              theme === 'dark'
                ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
            }`}
            onClick={() => setSidebarOpen(false)}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </nav>

        <div className={`mx-4 h-px transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'
        }`}></div>

        {/* User Profile Section */}
        <div className={`p-4 border-b transition-colors duration-200 ${
          theme === 'dark' ? 'border-slate-700' : 'border-slate-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors duration-200 ${
              theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
            }`}>
              <User className={`h-5 w-5 transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
              }`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
              }`}>
                {user?.name || 'User'}
              </p>
              <p className={`text-xs truncate transition-colors duration-200 ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
              }`}>
                {user?.email || 'user@example.com'}
              </p>
              {user?.status && (
                <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                  user.status === 'available' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                }`}>
                  {user.status}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Theme Toggle */}
        <div className="p-4">
          <Button 
            onClick={toggleTheme}
            variant="ghost"
            className={`w-full justify-start gap-3 h-11 transition-all duration-200 rounded-lg ${
              theme === 'dark'
                ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </Button>
        </div>

        {/* Logout */}
        <div className="p-4">
          <Link 
            href="/logout" 
            method="post"
            className={`w-full justify-start gap-3 h-11 border-0 shadow-md transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
              theme === 'dark'
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Link>
        </div>
      </aside>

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
