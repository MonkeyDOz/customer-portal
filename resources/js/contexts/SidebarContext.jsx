import { createContext, useContext, useState, useCallback, useMemo } from 'react'

const SidebarContext = createContext()

export function SidebarProvider({ children }) {
  // Initialize with localStorage values to persist across sessions
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('sidebar_open')
    return saved ? JSON.parse(saved) : false
  })
  
  const [expandedCategories, setExpandedCategories] = useState(() => {
    const saved = localStorage.getItem('sidebar_expanded_categories')
    return saved ? JSON.parse(saved) : {}
  })

  // Memoized sidebar state to prevent unnecessary re-renders
  const sidebarState = useMemo(() => ({
    sidebarOpen,
    setSidebarOpen,
    expandedCategories,
    setExpandedCategories
  }), [sidebarOpen, expandedCategories])

  // Toggle sidebar function with persistence
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => {
      const newValue = !prev
      localStorage.setItem('sidebar_open', JSON.stringify(newValue))
      return newValue
    })
  }, [])

  // Close sidebar function with persistence
  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
    localStorage.setItem('sidebar_open', JSON.stringify(false))
  }, [])

  // Toggle category expansion with persistence
  const toggleCategory = useCallback((category) => {
    setExpandedCategories(prev => {
      let newValue
      // If clicking the same category, toggle it
      if (prev[category]) {
        newValue = { [category]: false }
      } else {
        // Otherwise, close all others and open this one
        newValue = { [category]: true }
      }
      localStorage.setItem('sidebar_expanded_categories', JSON.stringify(newValue))
      return newValue
    })
  }, [])

  const value = useMemo(() => ({
    ...sidebarState,
    toggleSidebar,
    closeSidebar,
    toggleCategory,
    setExpandedCategories
  }), [sidebarState, toggleSidebar, closeSidebar, toggleCategory, setExpandedCategories])

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider')
  }
  return context
}
