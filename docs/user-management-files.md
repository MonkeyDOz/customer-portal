## UserManagement – File Inventory and Summary

This document lists the files involved in the User Management feature and summarizes what each does. It maps the UI pages to backend controllers, models, services, routes, middleware, and database tables.

### Front-end (Inertia Pages)
- `resources/js/Pages/UserManagement/Index.jsx`
  - Summary: Master user list with extensive filters (company, level, group, role, status, search), bulk actions, pagination, and navigation to create/edit/show pages.
- `resources/js/Pages/UserManagement/Create.jsx`
  - Summary: Form to create a new user; selects company, user level, user group; sets password and status; submits to `users.store`.
- `resources/js/Pages/UserManagement/Edit.jsx`
  - Summary: Form to edit an existing user; updates profile fields, company, level, group, status; submits to `users.update`; may offer activate/deactivate.
- `resources/js/Pages/UserManagement/Show.jsx`
  - Summary: Read-only user profile view showing company, level, group, and roles.

### Controllers
- `app/Http/Controllers/UserManagementController.php`
  - Summary: Page controllers for list/create/edit/show and action handlers for create/update/activate/deactivate/delete; loads companies, user levels, user groups, and roles via service.
- `app/Http/Controllers/SysUserController.php` (API)
  - Summary: JSON API for system users (index/show/store/update/destroy plus search/company/status filters) used by UI for dynamic data.

### Models
- `app/Models/SysUser.php`
  - Summary: Auth-capable user model for `sys_usertb`; relationships: `company()`, `userLevel()`, `userGroup()`, `roles()` (via `sys_userroletb`); helpers for role/permission checks and cache invalidation.
- `app/Models/UserLevel.php`
  - Summary: Model for `sys_userleveltb`; relationship `users()`.
- `app/Models/UserGroup.php`
  - Summary: Model for `sys_usergrouptb`; relationship `users()`.
- `app/Models/Company.php`
  - Summary: Company/Client model for `sys_clienttb`; referenced by `SysUser.companyid`.
- `app/Models/Role.php` (related)
  - Summary: Role entity from RoleManagement; `users()` many-to-many via `sys_userroletb`.

### Services
- `app/Services/RolePermissionService.php`
  - Summary: Provides cached queries for roles, modules, permissions, users-by-company, and user roles/permissions; used to populate UserManagement pages efficiently and clear caches after mutations.

### Middleware
- `app/Http/Middleware/PermissionMiddleware.php`
  - Summary: Guards routes using permission strings (supports multiple naming variants like `user-management-view`).
- `app/Http/Middleware/RoleMiddleware.php`
  - Summary: Optional role-based route protection (if applied to any user routes).

### Routes
- `routes/web.php`
  - Endpoints (name prefix varies):
    - `GET /user-management` → `UserManagementController@index` name `user-management.index` permission `user-management-view`
    - `GET /user-management/{user}` → `show` name `user-management.show` permission `user-management-view`
    - `GET /user-management/create` → `create` name `user-management.create` permission `user-management-create`
    - `GET /user-management/{user}/edit` → `edit` name `user-management.edit` permission `user-management-edit`
    - `POST /users` → `store` name `users.store` permission `user-management-create`
    - `PUT /users/{user}` → `update` name `users.update` permission `user-management-edit`
    - `PUT /users/{user}/activate` → `activate` name `users.activate` permission `user-management-edit`
    - `PUT /users/{user}/deactivate` → `deactivate` name `users.deactivate` permission `user-management-edit`
    - `DELETE /users/{user}` → `destroy` name `users.destroy` permission `user-management-delete`
- `routes/web.php` (API group)
  - JSON endpoints under `/api/sys-users` for list/search/filter/show/update/destroy.

### Database Tables
- `sys_usertb`: Users; includes personal and login fields, company/level/group foreign keys, status, dates, and tokens.
- `sys_clienttb`: Companies/clients; referenced by `sys_usertb.companyid`.
- `sys_userleveltb`: User levels; referenced by `sys_usertb.user_levelid`.
- `sys_usergrouptb`: User groups; referenced by `sys_usertb.user_groupid`.
- `sys_userroletb`: Pivot linking users ↔ roles (many-to-many shown in UI).
- `sys_rolestb`: Roles (used when showing/assigning roles to users).
- `sys_permissiontb` and `sys_rolepermissiontb`: Permission catalog and role-permission pivot (indirectly referenced via roles/permissions display).

### Seeders (related)
- `database/seeders/ModuleSeeder.php`: Seeds modules and categories that organize permissions.
- `database/seeders/RolePermissionSeeder.php`: Seeds base roles and role-permission mappings.
- `database/seeders/PagePermissionSeeder.php`: Seeds page-level permissions used by middleware (e.g., `user-management-*`).

### UI → Backend Mapping
- `Index.jsx` ↔ `UserManagementController@index` (lists users and reference data)
- `Create.jsx` ↔ `UserManagementController@create`/`store`
- `Edit.jsx` ↔ `UserManagementController@edit`/`update` (+ activate/deactivate routes)
- `Show.jsx` ↔ `UserManagementController@show`

### Performance & Caching Notes
- Use eager loading (`company`, `userLevel`, `userGroup`, `roles`) to avoid N+1.
- Role/permission/module data cached via `RolePermissionService`; clear caches on create/update/delete as needed.

> Note: If additional requests, policies, or jobs exist in your environment, add them to the appropriate sections above.


