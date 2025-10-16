## UserRoleManagement – File Inventory and Summary

This document lists all files involved in the User Role Management feature and summarizes what each does. Use it as a quick map from UI to backend (controllers, models, services, middleware, routes, and seeders).

### Front-end (Inertia Pages)
- `resources/js/Pages/UserRoleManagement/Index.jsx`
  - Summary: Paginated user list with search/filter by company/role; shows user details with assigned roles; links to assign/edit roles; performs bulk role assignments.
- `resources/js/Pages/UserRoleManagement/Assign.jsx`
  - Summary: Form to assign roles to multiple users; supports user selection by company; posts to `user-role.store`.
- `resources/js/Pages/UserRoleManagement/Edit.jsx`
  - Summary: Edit existing user's role assignments; loads current roles; allows role sync; updates via `user-role.update`.

### Controllers
- `app/Http/Controllers/UserRoleController.php`
  - Summary: Core CRUD for user-role assignments. Index lists users with filters (search, company, role); create/assign loads users/roles/companies; store assigns roles to multiple users; edit/update syncs roles for single user; destroy removes all roles; includes helper methods for company-based user lookup and role retrieval.

### Models
- `app/Models/SysUser.php` (enhanced)
  - Summary: Main user model with role relationships; methods `roles()`, `hasRole()`, `hasAnyRole()`, `hasPermission()`, `getPermissions()`, `clearPermissionCache()`; many-to-many with roles via `sys_userroletb`.
- `app/Models/Role.php`
  - Summary: Role model for `sys_rolestb`; relationships `permissions()` and `users()`; methods `hasPermission()`, `assignPermission()`, `removePermission()`.
- `app/Models/Company.php`
  - Summary: Company model used for filtering users by organization; referenced by `SysUser.companyid`.
- `app/Models/UserLevel.php`
  - Summary: User hierarchy levels; relationship with `SysUser` via `user_levelid`.
- `app/Models/UserGroup.php`
  - Summary: User groups/departments; relationship with `SysUser` via `user_groupid`.

### Services
- `app/Services/RolePermissionService.php`
  - Summary: Centralized service for role/permission operations; methods `getAllRoles()`, `getUsersByCompany()`, `getUserRolesAndPermissions()`, `clearCaches()`; provides caching and optimized queries for user-role relationships.

### Middleware
- `app/Http/Middleware/PermissionMiddleware.php`
  - Summary: Checks user permissions for route access (e.g., `user-role-view`, `user-role-create`, `user-role-edit`, `user-role-delete`).
- `app/Http/Middleware/RoleMiddleware.php`
  - Summary: Optional role-based route protection.

### Routes
- `routes/web.php`
  - Group prefix: `/user-role` name: `user-role.*` middleware: `auth`, `web`, plus permission checks.
  - Endpoints:
    - `GET /` → `UserRoleController@index` name `index` permission `user-role-view`
    - `GET /create` → `create` name `create` permission `user-role-create`
    - `POST /` → `store` name `store` permission `user-role-create`
    - `GET /{user}/edit` → `edit` name `edit` permission `user-role-edit`
    - `PUT /{user}` → `update` name `update` permission `user-role-edit`
    - `DELETE /{user}` → `destroy` name `destroy` permission `user-role-delete`
    - `GET /users/by-company/{companyId}` → `getUsersByCompany` name `users.by-company`
    - `GET /users/{user}/roles` → `getUserRoles` name `users.roles`

### Database Tables
- `sys_usertb`: Main user records with personal info, login details, company/level/group associations.
- `sys_rolestb`: Role definitions with name, description, status, creation metadata.
- `sys_userroletb`: Pivot table linking users ↔ roles with assignment metadata (`datecreated`, `createdby_userid`).
- `sys_companytb`: Company/organization records referenced by `sys_usertb.companyid`.
- `sys_userleveltb`: User hierarchy levels referenced by `sys_usertb.user_levelid`.
- `sys_usergrouptb`: User groups/departments referenced by `sys_usertb.user_groupid`.
- `sys_rolepermissiontb`: Pivot linking roles ↔ permissions (used by RoleManagement).
- `sys_permissiontb`: Permission definitions linked to modules (used by RoleManagement).

### Database and Seeders (related)
- `database/seeders/UserRoleSeeder.php`
  - Summary: Seeds initial user-role assignments and relationships.
- `database/seeders/RolePermissionSeeder.php`
  - Summary: Seeds base roles and role-permission associations.
- `database/seeders/ModuleSeeder.php`
  - Summary: Seeds modules and categories used for permission organization.
- `database/seeders/PagePermissionSeeder.php`
  - Summary: Seeds page-level permissions required by route middleware.
- `database/seeders/DatabaseSeeder.php`
  - Summary: Orchestrates all seeding including users, roles, permissions, and assignments.

### Migrations
- `database/migrations/2025_10_08_015321_create_user_roles_table.php`
  - Summary: Creates `sys_userroletb` pivot table with foreign keys and unique constraints.
- `database/migrations/2025_10_10_004551_add_indexes_for_role_permission_optimization.php`
  - Summary: Adds performance indexes for role/permission queries.

### Caching and Performance Notes
- User-role queries cached via `RolePermissionService` with configurable TTL.
- Company lists cached for 1 hour (rarely change).
- Permission caches cleared on role assignment changes via `clearPermissionCache()`.
- Optimized queries with eager loading to avoid N+1 problems.

### UI → Backend Mapping
- `Index.jsx` ↔ `UserRoleController@index` (lists users with roles; supports filtering)
- `Assign.jsx` ↔ `UserRoleController@create`/`store` (bulk role assignment)
- `Edit.jsx` ↔ `UserRoleController@edit`/`update` (single user role management)

### Cross-Feature Links
- Integrates with RoleManagement for role definitions and permissions.
- Uses same `RolePermissionService` for consistent caching and queries.
- Shares middleware and permission system with other management features.

### Key Features
- **Bulk Assignment**: Assign multiple roles to multiple users simultaneously.
- **Company Filtering**: Filter users by company for targeted role assignments.
- **Role Filtering**: Filter users by their current roles.
- **Search**: Search users by name, username, or email.
- **Cache Management**: Automatic cache invalidation on role changes.
- **Permission Integration**: Seamless integration with permission system.

> Note: This feature complements RoleManagement by focusing on user-role assignments rather than role definitions.
