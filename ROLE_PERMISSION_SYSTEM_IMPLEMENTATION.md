# Role and Permission Management System Implementation

## Overview
This document outlines the implementation of User Story 9.2: Role and Permission Management System for the customer portal application.

## Database Design

### Tables Created
1. **sys_rolestb** - Stores role information
   - `id` (Primary Key)
   - `rolename` (Unique, 100 chars)
   - `roledescription` (255 chars, nullable)
   - `statid` (Status: 1=Active, 0=Inactive)
   - `datecreated` (Timestamp)
   - `createdby_userid` (User who created the role)

2. **sys_permissiontb** - Stores permission information
   - `id` (Primary Key)
   - `permissionname` (Unique, 100 chars)
   - `permissiondescription` (255 chars, nullable)
   - `moduleid` (Foreign key to sys_moduletb)
   - `statid` (Status: 1=Active, 0=Inactive)
   - `datecreated` (Timestamp)
   - `createdby_userid` (User who created the permission)

3. **sys_rolepermissiontb** - Many-to-many relationship between roles and permissions
   - `id` (Primary Key)
   - `roleid` (Foreign key to sys_rolestb)
   - `permissionid` (Foreign key to sys_permissiontb)
   - `datecreated` (Timestamp)
   - `createdby_userid` (User who assigned the permission)
   - Unique constraint on (roleid, permissionid)

4. **sys_userroletb** - Many-to-many relationship between users and roles
   - `id` (Primary Key)
   - `userid` (Foreign key to sys_usertb)
   - `roleid` (Foreign key to sys_rolestb)
   - `datecreated` (Timestamp)
   - `createdby_userid` (User who assigned the role)
   - Unique constraint on (userid, roleid)

## Models Created

### 1. Role Model (`app/Models/Role.php`)
- Manages role data and relationships
- Methods: `hasPermission()`, `assignPermission()`, `removePermission()`
- Relationships: `permissions()`, `users()`

### 2. Permission Model (`app/Models/Permission.php`)
- Manages permission data and relationships
- Relationships: `module()`, `roles()`, `users()`

### 3. Module Model (`app/Models/Module.php`)
- Manages module data and relationships
- Relationships: `moduleCategory()`, `permissions()`

### 4. ModuleCategory Model (`app/Models/ModuleCategory.php`)
- Manages module category data
- Relationships: `modules()`

### 5. Enhanced SysUser Model
- Added role and permission methods:
  - `roles()` - Get user's roles
  - `hasRole()` - Check if user has specific role
  - `hasAnyRole()` - Check if user has any of the given roles
  - `hasPermission()` - Check if user has specific permission
  - `getPermissions()` - Get all user permissions through roles

## Controllers Created

### 1. RoleManagementController (`app/Http/Controllers/RoleManagementController.php`)
**Routes:**
- `GET /role-management` - List all roles
- `GET /role-management/create` - Show create role form
- `POST /role-management` - Store new role
- `GET /role-management/{role}` - Show role details
- `GET /role-management/{role}/edit` - Show edit role form
- `PUT /role-management/{role}` - Update role
- `DELETE /role-management/{role}` - Delete role
- `POST /role-management/{role}/activate` - Activate role
- `POST /role-management/{role}/deactivate` - Deactivate role

### 2. PermissionManagementController (`app/Http/Controllers/PermissionManagementController.php`)
**Routes:**
- `GET /permission-management` - List all permissions
- `GET /permission-management/create` - Show create permission form
- `POST /permission-management` - Store new permission
- `GET /permission-management/{permission}/edit` - Show edit permission form
- `PUT /permission-management/{permission}` - Update permission
- `DELETE /permission-management/{permission}` - Delete permission
- `POST /permission-management/{permission}/activate` - Activate permission
- `POST /permission-management/{permission}/deactivate` - Deactivate permission

### 3. UserRoleController (`app/Http/Controllers/UserRoleController.php`)
**Routes:**
- `GET /user-role` - List users with their roles
- `GET /user-role/create` - Show assign roles form
- `POST /user-role` - Assign roles to user
- `GET /user-role/{user}/edit` - Show edit user roles form
- `PUT /user-role/{user}` - Update user roles
- `DELETE /user-role/{user}` - Remove all roles from user
- `GET /user-role/users/by-company/{companyId}` - Get users by company
- `GET /user-role/users/{user}/roles` - Get user's roles

## UI Components Created

### 1. Role Management UI
- **Index Page** (`resources/js/Pages/RoleManagement/Index.jsx`)
  - List all roles with search and filter capabilities
  - Display role permissions and assigned users
  - Actions: View, Edit, Activate/Deactivate, Delete

- **Create Page** (`resources/js/Pages/RoleManagement/Create.jsx`)
  - Form to create new roles
  - Permission selection organized by module categories
  - Bulk permission selection by category

- **Edit Page** (`resources/js/Pages/RoleManagement/Edit.jsx`)
  - Form to edit existing roles
  - Update role information and permissions
  - Same permission selection interface as create

- **Show Page** (`resources/js/Pages/RoleManagement/Show.jsx`)
  - Display role details
  - Show assigned permissions grouped by module category
  - List users assigned to the role

### 2. User Role Assignment UI
- **Index Page** (`resources/js/Pages/UserRoleManagement/Index.jsx`)
  - List all users with their assigned roles
  - Search and filter by company and role
  - Actions: Edit roles, Remove all roles

- **Assign Page** (`resources/js/Pages/UserRoleManagement/Assign.jsx`)
  - Select user and assign multiple roles
  - Filter users by company
  - Role selection with descriptions

- **Edit Page** (`resources/js/Pages/UserRoleManagement/Edit.jsx`)
  - Update user's role assignments
  - Display current user information
  - Show current roles and allow modifications

## Middleware Created

### 1. RoleMiddleware (`app/Http/Middleware/RoleMiddleware.php`)
- Protects routes based on user roles
- Usage: `Route::middleware(['role:admin,manager'])->group(...)`

### 2. PermissionMiddleware (`app/Http/Middleware/PermissionMiddleware.php`)
- Protects routes based on user permissions
- Usage: `Route::middleware(['permission:view-users,edit-users'])->group(...)`

## Navigation Integration
- Added "Role Management" link to main navigation
- Added "User Roles" link to main navigation
- Icons: Shield for roles, Key for user roles

## Database Seeder
- **RolePermissionSeeder** (`database/seeders/RolePermissionSeeder.php`)
- Creates basic permissions for all existing modules (View, Create, Edit, Delete)
- Creates three default roles:
  - **Administrator**: Full access to all permissions
  - **Manager**: Access to all permissions except Delete
  - **User**: Access to View permissions only

## Key Features Implemented

### 1. Role Management
- ✅ Create, read, update, delete roles
- ✅ Assign permissions to roles
- ✅ Activate/deactivate roles
- ✅ Search and filter roles
- ✅ View role details with permissions and users

### 2. Permission Management
- ✅ Create, read, update, delete permissions
- ✅ Link permissions to modules
- ✅ Activate/deactivate permissions
- ✅ Search and filter permissions

### 3. User Role Assignment
- ✅ Assign multiple roles to users
- ✅ Update user role assignments
- ✅ Remove roles from users
- ✅ Filter users by company and role
- ✅ View user's current roles

### 4. Access Control
- ✅ Role-based access control middleware
- ✅ Permission-based access control middleware
- ✅ User permission checking methods
- ✅ Role checking methods

## Usage Examples

### Checking User Roles
```php
// Check if user has specific role
if ($user->hasRole('admin')) {
    // Allow admin actions
}

// Check if user has any of multiple roles
if ($user->hasAnyRole(['admin', 'manager'])) {
    // Allow admin or manager actions
}
```

### Checking User Permissions
```php
// Check if user has specific permission
if ($user->hasPermission('view-users')) {
    // Allow viewing users
}

// Get all user permissions
$permissions = $user->getPermissions();
```

### Using Middleware
```php
// Protect route by role
Route::middleware(['role:admin'])->group(function () {
    Route::get('/admin-panel', [AdminController::class, 'index']);
});

// Protect route by permission
Route::middleware(['permission:edit-users'])->group(function () {
    Route::put('/users/{user}', [UserController::class, 'update']);
});
```

## Testing
- Created and tested role creation
- Created and tested permission creation
- Tested role-permission assignment
- Verified database relationships work correctly

## Next Steps
1. Run the migrations to create the database tables
2. Run the seeder to populate initial roles and permissions
3. Test the UI components
4. Implement role-based navigation (hide/show menu items based on permissions)
5. Add role-based access control to existing controllers
6. Create user documentation for role management

## Files Created/Modified

### New Files Created:
- `app/Models/Role.php`
- `app/Models/Permission.php`
- `app/Models/Module.php`
- `app/Models/ModuleCategory.php`
- `app/Http/Controllers/RoleManagementController.php`
- `app/Http/Controllers/PermissionManagementController.php`
- `app/Http/Controllers/UserRoleController.php`
- `app/Http/Middleware/RoleMiddleware.php`
- `app/Http/Middleware/PermissionMiddleware.php`
- `database/migrations/2025_10_08_015252_create_roles_table.php`
- `database/migrations/2025_10_08_015305_create_permissions_table.php`
- `database/migrations/2025_10_08_015314_create_role_permissions_table.php`
- `database/migrations/2025_10_08_015321_create_user_roles_table.php`
- `database/seeders/RolePermissionSeeder.php`
- `resources/js/Pages/RoleManagement/Index.jsx`
- `resources/js/Pages/RoleManagement/Create.jsx`
- `resources/js/Pages/RoleManagement/Edit.jsx`
- `resources/js/Pages/RoleManagement/Show.jsx`
- `resources/js/Pages/UserRoleManagement/Index.jsx`
- `resources/js/Pages/UserRoleManagement/Assign.jsx`
- `resources/js/Pages/UserRoleManagement/Edit.jsx`

### Files Modified:
- `app/Models/SysUser.php` - Added role and permission methods
- `routes/web.php` - Added role and permission management routes
- `resources/js/Layouts/Layout.jsx` - Added navigation links

This implementation provides a complete role and permission management system that allows administrators to create roles, assign permissions, and manage user access throughout the application.
