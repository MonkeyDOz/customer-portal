## RoleManagement – File Inventory and Summary

This document lists the files involved in the Role Management feature and summarizes what each does. Use it as a quick map from UI to backend (controllers, models, services, middleware, routes, and seeders).

### Front-end (Inertia Pages)
- `resources/js/Pages/RoleManagement/Index.jsx`
  - Summary: Paginated role list with search/filter by status; shows user counts per role; links to create, edit, show; performs actions via named routes.
- `resources/js/Pages/RoleManagement/Create.jsx`
  - Summary: Form to create a role; selects permissions grouped by module/category; posts to `role-management.store`.
- `resources/js/Pages/RoleManagement/Edit.jsx`
  - Summary: Edit existing role; loads current permissions; allows activate/deactivate; updates via `role-management.update`.
- `resources/js/Pages/RoleManagement/Show.jsx`
  - Summary: Read-only role detail; displays assigned permissions and associated users.

### Controllers
- `app/Http/Controllers/RoleManagementController.php`
  - Summary: Core CRUD and lifecycle for roles. Index lists roles with filters and user counts; create/edit prepare permission/module data; store/update sync permissions; activate/deactivate toggle `statid`; show loads role with users; clears caches via service.
- `app/Http/Controllers/PermissionManagementController.php` (related)
  - Summary: CRUD and lifecycle for permissions; organizes by module/category; used when managing permission catalog.
- `app/Http/Controllers/UserRoleController.php` (cross-feature)
  - Summary: Views/updates user-to-role assignments; complements RoleManagement by assigning roles to users.

### Models
- `app/Models/Role.php`
  - Summary: Eloquent model for `sys_rolestb`; relationships `permissions()` (many-to-many via `sys_rolepermissiontb`) and `users()` (many-to-many via `sys_userroletb`); helpers `hasPermission()`, `assignPermission()`.
- `app/Models/Permission.php`
  - Summary: Eloquent model for `sys_permissiontb`; relationships `module()`, `roles()`.
- `app/Models/Module.php`
  - Summary: Module directory model; links to `ModuleCategory` and `permissions()`; used for grouping permissions.
- `app/Models/ModuleCategory.php`
  - Summary: Category for modules; used to cluster modules in UI and permission grouping.
- `app/Models/SysUser.php` (enhanced)
  - Summary: Adds role/permission helpers: `roles()`, `hasRole()`, `hasAnyRole()`, `hasPermission()`, `getPermissions()`; used by policies/middleware.

### Services
- `app/Services/RolePermissionService.php`
  - Summary: Centralized queries and caching for roles, permissions, modules, module categories, and cross-entity counts; provides `getAllRoles(...)`, `getAllPermissions(...)`, `getAllModules(...)`, `getAllModuleCategories(...)`, `getRoleWithUsers(...)`, `getPermissionWithRoles(...)`, and `clearCaches(...)` used by controllers to optimize performance.

### Middleware
- `app/Http/Middleware/PermissionMiddleware.php`
  - Summary: Checks an authenticated user’s permissions (e.g., `permission:role-management-view`) to guard routes.
- `app/Http/Middleware/RoleMiddleware.php`
  - Summary: Optional role-based route protection where whole routes require specific roles.

### Routes
- `routes/web.php`
  - Group prefix: `/role-management` name: `role-management.*` middleware: `auth`, `web`, plus permission checks.
  - Endpoints:
    - `GET /` → `RoleManagementController@index` name `index` permission `role-management-view`
    - `GET /create` → `create` name `create` permission `role-management-create`
    - `POST /` → `store` name `store` permission `role-management-create`
    - `GET /{role}` → `show` name `show`
    - `GET /{role}/edit` → `edit` name `edit` permission `role-management-edit`
    - `PUT /{role}` → `update` name `update` permission `role-management-edit`
    - `DELETE /{role}` → `destroy` name `destroy` permission `role-management-delete`
    - `POST /{role}/activate` → `activate` name `activate` permission `role-management-edit`
    - `POST /{role}/deactivate` → `deactivate` name `deactivate` permission `role-management-edit`

### Database Tables
- `sys_rolestb`: Stores role records (`id`, `rolename`, `roledescription`, `statid`, `datecreated`, `createdby_userid`).
- `sys_permissiontb`: Stores permission records with module association (`moduleid`).
- `sys_rolepermissiontb`: Pivot linking roles ↔ permissions with metadata (`datecreated`, `createdby_userid`).
- `sys_userroletb`: Pivot linking users ↔ roles with metadata (`datecreated`, `createdby_userid`).
- `sys_moduletb`: Modules used to group permissions; referenced by `sys_permissiontb.moduleid`.
- `sys_modulecategorytb`: Categories that group modules; referenced by `sys_moduletb`.

### Database and Seeders (related)
- `database/seeders/ModuleSeeder.php`
  - Summary: Seeds modules/module categories used to group permissions in UI.
- `database/seeders/RolePermissionSeeder.php`
  - Summary: Seeds base roles and role-permission associations.
- `database/seeders/PagePermissionSeeder.php`
  - Summary: Seeds page-level permissions required by route middleware (e.g., `role-management-view`).
- `database/seeders/DatabaseSeeder.php`
  - Summary: Orchestrates seeding including modules, permissions, roles, and mappings.

### Caching and Performance Notes
- Role/permission/module queries cached via `RolePermissionService` (1h default, 5m short TTL). Caches cleared on role/permission changes via `clearCaches()`.
- User counts for roles aggregated with single SQL using `sys_userroletb` to avoid N+1.

### UI → Backend Mapping
- `Index.jsx` ↔ `RoleManagementController@index` (lists roles and counts; fetches permissions/modules for filters)
- `Create.jsx` ↔ `RoleManagementController@create`/`store` (loads permission tree; submits create)
- `Edit.jsx` ↔ `RoleManagementController@edit`/`update` (loads role + permissions; updates and toggles status)
- `Show.jsx` ↔ `RoleManagementController@show` (loads role with users and permissions)

### Cross-Feature Links
- User Role assignment flows live in `UserRoleController` and `resources/js/Pages/UserRoleManagement/Index.jsx` and complement RoleManagement.

> Note: If additional files exist in your environment (policies, requests, migrations), add them to the appropriate section above.


