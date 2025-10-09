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

  const buildVariants = (name) => {
    const n = String(name || '').toLowerCase()
    const dot = n.replace(/[^a-z0-9]+/gi, '.')
    const dash = n.replace(/[^a-z0-9]+/gi, '-')
    return [n, dot.replace(/\.+/g, '.').replace(/^\.|\.$/g, ''), dash.replace(/-+/g, '-').replace(/^-|-$|/g, '')]
  }

  const hasPermission = useMemo(() => {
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

    if (requireAll) return permissions.every(p => {
      const t = buildVariants(p)
      return t.some(v => userVariantSet.has(v))
    })

    return targets.some(v => userVariantSet.has(v))
  }, [permissions, userPermissionsRaw, requireAll])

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
