import { usePage } from '@inertiajs/react'
import { useMemo } from 'react'

/**
 * Permission Guard Component
 * Hides children if user doesn't have required permissions
 */
export default function PermissionGuard({ 
  children, 
  permissions, 
  requireAll = false,
  fallback = null 
}) {
  const { props } = usePage()
  const userPermissionsRaw = props.auth?.user?.permissions || []
  const userRoles = props.auth?.user?.roles || []
  
  // Check if user has Administrator role
  const isAdministrator = useMemo(() => {
    if (!userRoles || userRoles.length === 0) return false
    const roleNames = userRoles.map(r => typeof r === 'string' ? r : r?.rolename || r?.name)
    return roleNames.some(name => name?.toLowerCase() === 'administrator')
  }, [userRoles])

  const buildVariants = (name) => {
    const n = String(name || '').toLowerCase()
    const dot = n.replace(/[^a-z0-9]+/gi, '.')
    const dash = n.replace(/[^a-z0-9]+/gi, '-')
    return [n, dot.replace(/\.+/g, '.').replace(/^\.|\.$/g, ''), dash.replace(/-+/g, '-').replace(/^-|-$|/g, '')]
  }

  const hasPermission = useMemo(() => {
    // Always allow Administrators
    if (isAdministrator) {
      return true
    }
    
    if (!permissions || permissions.length === 0) {
      return true
    }
    // Normalize user permissions to an array of objects with permissionname
    const list = Array.isArray(userPermissionsRaw)
      ? userPermissionsRaw
      : (userPermissionsRaw && typeof userPermissionsRaw === 'object')
        ? Object.values(userPermissionsRaw)
        : []

    const userVariantSet = new Set(
      list
        .map(p => typeof p === 'string' ? p : p?.permissionname)
        .filter(Boolean)
        .map(name => buildVariants(name))
        .flat()
    )
    const targets = permissions.flatMap(p => buildVariants(p))

    // Check exact matches first
    const hasExactMatch = targets.some(v => userVariantSet.has(v))
    if (hasExactMatch) {
      if (requireAll) return permissions.every(p => {
        const t = buildVariants(p)
        return t.some(v => userVariantSet.has(v))
      })
      return true
    }

    // Check if user has .all permission that grants base permission access
    // e.g., "customer.view.all" should grant access to "Customer - View" or "customer.view"
    const userPermissionsArray = list.map(p => typeof p === 'string' ? p : p?.permissionname).filter(Boolean)
    
    // Normalize function to convert permission to dot format for comparison
    const normalizeForComparison = (perm) => {
      return perm.toLowerCase().replace(/[^a-z0-9]+/gi, '.').replace(/\.+/g, '.').replace(/^\.|\.$/g, '')
    }
    
    for (const userPerm of userPermissionsArray) {
      const userPermLower = userPerm.toLowerCase()
      // Check if user has .all permission
      if (userPermLower.endsWith('.all')) {
        // Extract base permission (remove .all)
        const basePermNormalized = normalizeForComparison(userPermLower.replace(/\.all$/, ''))
        
        // Check if any target matches the base permission
        for (const target of targets) {
          const targetNormalized = normalizeForComparison(target)
          // If base permission matches target, grant access
          if (basePermNormalized === targetNormalized) {
            if (requireAll) {
              // For requireAll, need to check all permissions match
              return permissions.every(p => {
                const t = buildVariants(p)
                return t.some(v => {
                  const vNorm = normalizeForComparison(v)
                  return userVariantSet.has(v) || basePermNormalized === vNorm
                })
              })
            }
            return true
          }
        }
      }
    }

    if (requireAll) return permissions.every(p => {
      const t = buildVariants(p)
      return t.some(v => userVariantSet.has(v))
    })

    return false
  }, [permissions, userPermissionsRaw, requireAll, isAdministrator])

  if (!hasPermission) {
    return fallback
  }

  return children
}

/**
 * Hook to check permissions
 */
export function usePermissions() {
  const { props } = usePage()
  const userPermissions = props.auth?.user?.permissions || []

  const hasPermission = (permission) => {
    return userPermissions.some(userPerm => userPerm.permissionname === permission)
  }

  const hasAnyPermission = (permissions) => {
    return permissions.some(permission => hasPermission(permission))
  }

  const hasAllPermissions = (permissions) => {
    return permissions.every(permission => hasPermission(permission))
  }

  const getUserPermissions = () => {
    return userPermissions.map(perm => perm.permissionname)
  }

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getUserPermissions,
    permissions: userPermissions
  }
}
