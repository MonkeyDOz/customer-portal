import { Link } from '@inertiajs/react'
import { Separator } from "@/Components/ui/separator"
import { Button } from "@/Components/ui/button"
import PermissionGuard from '@/Components/PermissionGuard'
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
  Receipt,
  Shield,
  Key,
  Circle,
  FileText,
  TrendingUp,
  DollarSign,
  Package,
  ShoppingCart,
  ShoppingBag,
  Truck,
  Box,
  Megaphone,
  HelpCircle,
  Headphones,
  ChevronDown,
  ChevronRight,
  Home,
  Bell,
  Mail,
  Calendar,
  Search,
  BarChart,
  PieChart,
  CreditCard,
  Wallet,
  Store,
  Archive,
  Folder,
  Database,
  Server,
  Globe,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Edit,
  Trash,
  Plus,
  Minus,
  Check,
  AlertCircle,
  AlertTriangle,
  Info,
  Star,
  Heart,
  Bookmark,
  Tag,
  Filter,
  Download,
  Upload,
  Share,
  Copy,
  Printer,
  Clock,
  History,
  Activity,
  Zap,
  Target,
  Award,
  Gift,
  MessageSquare,
  Phone,
  Video,
  Image,
  File,
  FolderOpen,
  Layers,
  Grid,
  List,
  Map,
  Navigation,
  Compass
} from "lucide-react"
import { useTheme } from '@/contexts/ThemeContext'
import { useSidebar } from '@/contexts/SidebarContext'
import { useState, useMemo, useCallback, memo } from 'react'
import { useUserMenu } from '@/hooks/useUserMenu'

const Sidebar = memo(function Sidebar({ user }) {
  const { theme, toggleTheme } = useTheme()
  const { sidebarOpen, setSidebarOpen, expandedCategories, toggleCategory } = useSidebar()
  const { menuData, loading } = useUserMenu()

  // Static icon mapping based on menu item names (from frontend)
  const getIconByName = useCallback((itemName) => {
    if (!itemName) return Circle
    
    const name = itemName.toLowerCase().trim()
    
    // Static icon mapping based on menu item names
    const nameToIconMap = {
      // Dashboard
      'dashboard': LayoutDashboard,
      
      // Customers & Users
      'customers': Users,
      'customer dashboard': LayoutDashboard,
      'customer approval': Check,
      'statement of account': FileText,
      'billing info': Info,
      'client registration': Building2,
      'user management': Users,
      'user roles': Users,
      'role management': Key,
      
      // Orders
      'orders': ShoppingCart,
      'order slip': Receipt,
      'order approval': Check,
      
      // Inventory
      'inventory': Package,
      
      // Disbursement & Finance
      'disbursement': Receipt,
      'disbursements': Receipt,
      'payment proof': CreditCard,
      'payment proof dashboard': CreditCard,
      'payment proof reports': FileText,
      'overdue invoices': Clock,
      'delinquent accounts': AlertTriangle,
      'payment frequency': TrendingUp,
      'payment status': BarChart,
      'finance': DollarSign,
    
      // Reports & Analytics
      'reports': FileText,
      'analytics': TrendingUp,
      'sales': TrendingUp,
      // Support & Helpdesk
      'support': HelpCircle,
      'helpdesk': Headphones,
      
      // Settings & Permissions
      'settings': Settings,
      'permission management': Lock,
      'permissions': Lock,
    }
    
    // Direct match
    if (nameToIconMap[name]) {
      return nameToIconMap[name]
    }
    
    // Partial match for compound names
    for (const [key, icon] of Object.entries(nameToIconMap)) {
      if (name.includes(key) || key.includes(name)) {
        return icon
      }
    }
    
    // Default fallback
    return Circle
  }, [])

  // Memoized icon mapping function to prevent re-creation on every render
  // This is kept for backward compatibility but getIconByName should be used instead
  const getIcon = useCallback((iconName) => {
    const iconMap = {
      // Core Navigation
      LayoutDashboard,
      Home,
      Circle,
      
      // User & People
      Users,
      User,
      
      // Settings & Security
      Settings,
      Shield,
      Key,
      Lock,
      Unlock,
      
      // Financial
      Receipt,
      DollarSign,
      CreditCard,
      Wallet,
      
      // Documents & Files
      FileText,
      File,
      Folder,
      FolderOpen,
      Archive,
      
      // Analytics & Reports
      TrendingUp,
      BarChart,
      PieChart,
      Activity,
      
      // Products & Inventory
      Package,
      ShoppingCart,
      Box,
      Store,
      
      // Communication
      Megaphone,
      HelpCircle,
      Headphones,
      MessageSquare,
      Mail,
      Bell,
      Phone,
      Video,
      
      // Actions & Tools
      Search,
      Filter,
      Edit,
      Trash,
      Plus,
      Minus,
      Check,
      Download,
      Upload,
      Share,
      Copy,
      Printer,
      
      // Time & History
      Calendar,
      Clock,
      History,
      
      // System & Tech
      Database,
      Server,
      Globe,
      Layers,
      Grid,
      List,
      
      // UI & Display
      Eye,
      EyeOff,
      Image,
      Navigation,
      Compass,
      Map,
      
      // Status & Feedback
      AlertCircle,
      Info,
      Star,
      Heart,
      Bookmark,
      Tag,
      Zap,
      Target,
      Award,
      Gift
    }
    return iconMap[iconName] || Circle
  }, [])

  // Memoized category icon mapping function
  const getCategoryIcon = useCallback((categoryName) => {
    if (!categoryName) return Circle
    
    const name = categoryName.toLowerCase().trim()
    
    const categoryIconMap = {
      // Active categories
      'dashboard': LayoutDashboard,
      'customer': Users,
      'order': ShoppingCart,
      'standard order': ShoppingCart,
      'sales agent': TrendingUp,
      'account receivable': DollarSign,
      'logistic': Truck,
      'purchase request': FileText,
      'purchase order': ShoppingBag,
      'user settings': Settings,
      // Inactive categories (for backward compatibility)
      'customers': Users,
      'customer portal': Users,
      'orders': ShoppingCart,
      'inventory': Package,
      'disbursement': Receipt,
      'finance': DollarSign,
      'reports': FileText,
      'analytics': TrendingUp,
      'products': Box,
      'sales': TrendingUp,
      'marketing': Megaphone,
      'support': HelpCircle,
      'helpdesk': Headphones,
      'settings': Settings,
      'user management': Users,
      'user access management': Shield,
      'permission management': Lock,
      'client': Building2,
      'client settings': Building2,
      'services': Settings,
      'service manager': Settings,
      'admin panel': Settings,
      'general': Circle
    }
    
    // Direct match
    if (categoryIconMap[name]) {
      return categoryIconMap[name]
    }
    
    // Partial match
    for (const [key, icon] of Object.entries(categoryIconMap)) {
      if (name.includes(key) || key.includes(name)) {
        return icon
      }
    }
    
    return Circle
  }, [])

  // Memoized user display name to prevent recalculation
  const userDisplayName = useMemo(() => {
    return user?.display_name || user?.name || user?.full_name || user?.username || user?.user_firstname || 'User'
  }, [user?.display_name, user?.name, user?.full_name, user?.username, user?.user_firstname])

  // Memoized user email to prevent recalculation
  const userEmail = useMemo(() => {
    return user?.email || user?.emailadd || user?.email_address || 'user@example.com'
  }, [user?.email, user?.emailadd, user?.email_address])

  // Memoized user status to prevent recalculation
  const userStatus = useMemo(() => {
    return user?.status || user?.user_status
  }, [user?.status, user?.user_status])

  // Memoized user roles to prevent recalculation
  const userRoles = useMemo(() => {
    return user?.roles || []
  }, [user?.roles])


  return (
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
        {/* Static Menu Items (Always Visible) - Show immediately */}
        {menuData.static_items.map((item, index) => {
          const IconComponent = getIconByName(item.name)
          return (
            <PermissionGuard 
              key={`static-${index}`}
              permissions={Array.isArray(item.permissions) ? item.permissions : (item.permission ? [item.permission] : [])}
            >
              <Link 
                href={item.href} 
                className={`w-full justify-start gap-3 h-11 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-slate-200 hover:text-white hover:bg-slate-700/50 border border-transparent hover:border-slate-600'
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <IconComponent className={`h-4 w-4 transition-colors duration-200 ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-500'
                }`} />
                {item.name}
              </Link>
            </PermissionGuard>
          )
        })}

        {/* Dynamic Menu Items by Category with Inline Expansion */}
        {loading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className={`h-11 rounded-lg animate-pulse ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'
              }`} />
            ))}
          </div>
        ) : (
          Object.entries(menuData.dynamic_items).map(([category, items]) => {
            const isExpanded = expandedCategories[category]
            return (
              <div key={category} className="space-y-1">
                {/* Category Header */}
                <Button
                  variant="ghost"
                  onClick={() => toggleCategory(category)}
                  className={`w-full justify-between gap-3 h-11 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium group ${
                    theme === 'dark'
                      ? 'text-slate-200 hover:text-white hover:bg-slate-700/50 border border-transparent hover:border-slate-600'
                      : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {(() => {
                      const CategoryIcon = getCategoryIcon(category)
                      return (
                        <CategoryIcon className={`h-4 w-4 transition-colors duration-200 ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-500'
                        }`} />
                      )
                    })()}
                    <span className="font-medium">{category}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 transition-transform duration-200" />
                  ) : (
                    <ChevronRight className="h-4 w-4 transition-transform duration-200" />
                  )}
                </Button>
                
                        {/* Category Items - Expandable */}
                        {isExpanded && (
                          <div className="ml-4 space-y-1">
                            {items.map((item, index) => {
                              const IconComponent = getIconByName(item.name)
                              return (
                                <div key={`${category}-${index}`}>
                                  <PermissionGuard
                                    permissions={item.permission ? [item.permission] : []}
                                  >
                                    <Link
                                      href={item.href}
                                      className={`w-full justify-start gap-3 h-10 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
                                        theme === 'dark'
                                          ? 'text-slate-200 hover:text-white hover:bg-slate-700/50 border border-transparent hover:border-slate-600'
                                          : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200'
                                      }`}
                                      onClick={() => setSidebarOpen(false)}
                                    >
                                      <IconComponent className={`h-4 w-4 transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-300' : 'text-slate-500'
                                      }`} />
                                      <span className={`transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-600'
                                      }`}>
                                        {item.name}
                                      </span>
                                    </Link>
                                  </PermissionGuard>

                                  {/* Sub-navigation items */}
                                  {item.sub_items && item.sub_items.length > 0 && (
                                    <div className="ml-4 mt-1 space-y-1">
                                      {item.sub_items.map((subItem, subIndex) => {
                                        const SubIconComponent = getIconByName(subItem.name) || getIcon(subItem.icon)
                                        return (
                                          <PermissionGuard
                                            key={`${category}-${index}-sub-${subIndex}`}
                                            permissions={subItem.permission ? [subItem.permission] : []}
                                          >
                                            <Link
                                              href={subItem.href}
                                              className={`w-full justify-start gap-3 h-9 text-left transition-all duration-200 rounded-lg flex items-center px-3 py-2 text-sm font-medium ${
                                                theme === 'dark'
                                                  ? 'text-slate-300 hover:text-white hover:bg-slate-700/30 border border-transparent hover:border-slate-600'
                                                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100/70 border border-transparent hover:border-slate-200'
                                              }`}
                                              onClick={() => setSidebarOpen(false)}
                                            >
                                              <SubIconComponent className={`h-3.5 w-3.5 transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-400' : 'text-slate-400'
                                              }`} />
                                              <span className={`transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-slate-500'
                                              }`}>
                                                {subItem.name}
                                              </span>
                                            </Link>
                                          </PermissionGuard>
                                        )
                                      })}
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        )}
              </div>
            )
          })
        )}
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
              {userDisplayName}
            </p>
            <p className={`text-xs truncate transition-colors duration-200 ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
            }`}>
              {userEmail}
            </p>
            <div className="flex flex-wrap gap-1 mt-1">
              {userStatus && (
                <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  userStatus === 'active' || userStatus === 'available'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                }`}>
                  {userStatus}
                </div>
              )}
              {userRoles.length > 0 && (
                <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  theme === 'dark' ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'
                }`}>
                  {userRoles[0].rolename || userRoles[0].name}
                </div>
              )}
              {user?.user_levelid && (
                <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  theme === 'dark' ? 'bg-purple-900 text-purple-200' : 'bg-purple-100 text-purple-800'
                }`}>
                  Level {user.user_levelid}
                </div>
              )}
            </div>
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
  )
}, (prevProps, nextProps) => {
  // Custom comparison function to prevent unnecessary re-renders
  return (
    prevProps.user?.id === nextProps.user?.id &&
    prevProps.user?.permissions === nextProps.user?.permissions
  );
})

export default Sidebar
