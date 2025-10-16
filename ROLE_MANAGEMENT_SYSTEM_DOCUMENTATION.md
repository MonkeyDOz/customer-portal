# Role Management System Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Database Structure](#database-structure)
3. [Models](#models)
4. [Controllers](#controllers)
5. [Middleware](#middleware)
6. [Frontend Components](#frontend-components)
7. [Routes](#routes)
8. [Database Seeders](#database-seeders)
9. [Step-by-Step Implementation Guide](#step-by-step-implementation-guide)

## System Overview

The Role Management System is a comprehensive permission-based access control system that allows administrators to:
- Create and manage roles
- Assign permissions to roles
- Assign roles to users
- Control access to different parts of the application

The system follows a many-to-many relationship pattern where:
- Users can have multiple roles
- Roles can have multiple permissions
- Permissions are organized by modules and module categories

## Database Structure

### 1. Roles Table (`sys_rolestb`)

**File:** `database/migrations/2025_10_08_015252_create_roles_table.php`

```php
Schema::create('sys_rolestb', function (Blueprint $table) {
    $table->id();
    $table->string('rolename', 100)->unique();
    $table->string('roledescription', 255)->nullable();
    $table->integer('statid')->default(1);
    $table->datetime('datecreated')->useCurrent();
    $table->integer('createdby_userid');
    $table->timestamps();
});
```

**Purpose:** Stores role information
- `id`: Primary key
- `rolename`: Unique role name (max 100 characters)
- `roledescription`: Optional description (max 255 characters)
- `statid`: Status (1=Active, 0=Inactive)
- `datecreated`: Creation timestamp
- `createdby_userid`: ID of user who created the role

### 2. Permissions Table (`sys_permissiontb`)

**File:** `database/migrations/2025_10_08_015305_create_permissions_table.php`

```php
Schema::create('sys_permissiontb', function (Blueprint $table) {
    $table->id();
    $table->string('permissionname', 100)->unique();
    $table->string('permissiondescription', 255)->nullable();
    $table->integer('moduleid');
    $table->integer('statid')->default(1);
    $table->datetime('datecreated')->useCurrent();
    $table->integer('createdby_userid');
    $table->timestamps();
});
```

**Purpose:** Stores permission information
- `id`: Primary key
- `permissionname`: Unique permission name (max 100 characters)
- `permissiondescription`: Optional description (max 255 characters)
- `moduleid`: Foreign key to modules table
- `statid`: Status (1=Active, 0=Inactive)
- `datecreated`: Creation timestamp
- `createdby_userid`: ID of user who created the permission

### 3. Role-Permission Junction Table (`sys_rolepermissiontb`)

**File:** `database/migrations/2025_10_08_015314_create_role_permissions_table.php`

**Purpose:** Many-to-many relationship between roles and permissions
- `id`: Primary key
- `roleid`: Foreign key to roles table
- `permissionid`: Foreign key to permissions table
- `datecreated`: Assignment timestamp
- `createdby_userid`: ID of user who assigned the permission
- Unique constraint on (roleid, permissionid)

### 4. User-Role Junction Table (`sys_userroletb`)

**File:** `database/migrations/2025_10_08_015321_create_user_roles_table.php`

**Purpose:** Many-to-many relationship between users and roles
- `id`: Primary key
- `userid`: Foreign key to users table
- `roleid`: Foreign key to roles table
- `datecreated`: Assignment timestamp
- `createdby_userid`: ID of user who assigned the role
- Unique constraint on (userid, roleid)

## Models

### 1. Role Model

**File:** `app/Models/Role.php`

**Purpose:** Manages role data and relationships

**Key Features:**
- Table: `sys_rolestb`
- Primary Key: `id`
- No timestamps (uses custom `datecreated` field)

**Relationships:**
```php
// Get permissions for the role
public function permissions()
{
    return $this->belongsToMany(Permission::class, 'sys_rolepermissiontb', 'roleid', 'permissionid');
}

// Get users that have this role
public function users()
{
    return $this->belongsToMany(SysUser::class, 'sys_userroletb', 'roleid', 'userid');
}
```

**Key Methods:**
- `hasPermission($permission)`: Check if role has specific permission
- `assignPermission($permission)`: Assign permission to role
- `removePermission($permission)`: Remove permission from role

### 2. Permission Model

**File:** `app/Models/Permission.php`

**Purpose:** Manages permission data and relationships

**Key Features:**
- Table: `sys_permissiontb`
- Primary Key: `id`
- No timestamps (uses custom `datecreated` field)

**Relationships:**
```php
// Get the module that owns the permission
public function module()
{
    return $this->belongsTo(Module::class, 'moduleid');
}

// Get roles that have this permission
public function roles()
{
    return $this->belongsToMany(Role::class, 'sys_rolepermissiontb', 'permissionid', 'roleid');
}
```

### 3. Enhanced SysUser Model

**File:** `app/Models/SysUser.php` (enhanced with role methods)

**Key Role Methods:**
```php
// Get user's roles
public function roles()
{
    return $this->belongsToMany(Role::class, 'sys_userroletb', 'userid', 'roleid');
}

// Check if user has specific role
public function hasRole($role)
{
    if (is_string($role)) {
        return $this->roles()->where('rolename', $role)->exists();
    }
    return $this->roles()->where('id', $role->id)->exists();
}

// Check if user has any of the given roles
public function hasAnyRole($roles)
{
    if (is_string($roles)) {
        $roles = [$roles];
    }
    return $this->roles()->whereIn('rolename', $roles)->exists();
}

// Check if user has specific permission through roles
public function hasPermission($permission)
{
    // Complex logic to check permissions through roles
    // Supports multiple permission name formats
}

// Get all permissions for the user through roles
public function getPermissions()
{
    return $this->roles()->with('permissions')->get()
        ->pluck('permissions')
        ->flatten()
        ->unique('id');
}
```

## Controllers

### 1. Role Management Controller

**File:** `app/Http/Controllers/RoleManagementController.php`

**Purpose:** Handles all role management operations

**Key Methods:**

#### `index()`
- **Purpose:** Display all roles with their permissions
- **Data Loaded:**
  - Roles with permissions and module categories
  - Available permissions (excluding system modules 1-11 and categories 1-5)
  - Modules and module categories
  - User count for each role
- **Returns:** Inertia view `RoleManagement/Index`

#### `create()`
- **Purpose:** Show form for creating new role
- **Data Loaded:**
  - Available permissions organized by module
  - Module categories for organization
- **Returns:** Inertia view `RoleManagement/Create`

#### `store(Request $request)`
- **Purpose:** Store newly created role
- **Validation:**
  - `rolename`: Required, unique, max 100 characters
  - `roledescription`: Optional, max 255 characters
  - `permissions`: Array of valid permission IDs
- **Process:**
  1. Create role with current user as creator
  2. Attach selected permissions with timestamps
  3. Redirect with success message

#### `show(Role $role)`
- **Purpose:** Display role details
- **Data Loaded:**
  - Role with permissions and module categories
  - Users assigned to the role
- **Returns:** Inertia view `RoleManagement/Show`

#### `edit(Role $role)`
- **Purpose:** Show form for editing role
- **Data Loaded:**
  - Current role with permissions
  - Available permissions and modules
- **Returns:** Inertia view `RoleManagement/Edit`

#### `update(Request $request, Role $role)`
- **Purpose:** Update existing role
- **Process:**
  1. Validate input (same as store)
  2. Update role information
  3. Sync permissions (replace all existing permissions)
  4. Redirect with success message

#### `destroy(Role $role)`
- **Purpose:** Delete role
- **Safety Check:** Prevents deletion if role is assigned to users
- **Process:**
  1. Check if role has assigned users
  2. If safe, detach all permissions and delete role
  3. Redirect with appropriate message

#### `activate(Role $role)` / `deactivate(Role $role)`
- **Purpose:** Toggle role status
- **Process:** Update `statid` field and redirect

### 2. User Role Controller

**File:** `app/Http/Controllers/UserRoleController.php`

**Purpose:** Handles user-role assignment operations

**Key Methods:**

#### `index()`
- **Purpose:** Display all users with their roles
- **Data Loaded:**
  - Users with company, user level, user group, and roles
  - Available roles
  - Companies for filtering
- **Returns:** Inertia view `UserRoleManagement/Index`

#### `create()`
- **Purpose:** Show form for assigning roles to users
- **Data Loaded:** Same as index
- **Returns:** Inertia view `UserRoleManagement/Assign`

#### `store(Request $request)`
- **Purpose:** Assign roles to user
- **Validation:**
  - `userid`: Required, must exist in users table
  - `roles`: Required array of valid role IDs
- **Process:**
  1. Find user by ID
  2. Sync roles with timestamps
  3. Redirect with success message

#### `edit(SysUser $user)`
- **Purpose:** Show form for editing user's roles
- **Data Loaded:**
  - User with current roles and company info
  - All available roles
- **Returns:** Inertia view `UserRoleManagement/Edit`

#### `update(Request $request, SysUser $user)`
- **Purpose:** Update user's role assignments
- **Process:** Similar to store but updates existing user

#### `destroy(SysUser $user)`
- **Purpose:** Remove all roles from user
- **Process:** Detach all roles and redirect

#### `getUsersByCompany($companyId)`
- **Purpose:** API endpoint to get users by company
- **Returns:** JSON response with users

#### `getUserRoles(SysUser $user)`
- **Purpose:** API endpoint to get user's roles
- **Returns:** JSON with user info and current/available roles

### 3. Permission Management Controller

**File:** `app/Http/Controllers/PermissionManagementController.php`

**Purpose:** Handles permission management operations

**Key Methods:**

#### `index()`
- **Purpose:** Display all permissions
- **Data Loaded:**
  - Permissions with modules and categories
  - All modules and categories
- **Returns:** Inertia view `PermissionManagement/Index`

#### `create()` / `store()`
- **Purpose:** Create new permissions
- **Validation:**
  - `permissionname`: Required, unique, max 100 characters
  - `permissiondescription`: Optional, max 255 characters
  - `moduleid`: Required, must exist in modules table

#### `edit()` / `update()`
- **Purpose:** Edit existing permissions
- **Process:** Similar to create but updates existing permission

#### `destroy(Permission $permission)`
- **Purpose:** Delete permission
- **Safety Check:** Prevents deletion if permission is assigned to roles

#### `activate()` / `deactivate()`
- **Purpose:** Toggle permission status

## Middleware

### 1. Role Middleware

**File:** `app/Http/Middleware/RoleMiddleware.php`

**Purpose:** Restrict access based on user roles

**Usage:** `Route::middleware(['role:Administrator,Manager'])->group(...)`

**Process:**
1. Check if user is authenticated
2. Check if user has any of the required roles
3. Allow access or return 403 error

**Code:**
```php
public function handle(Request $request, Closure $next, ...$roles): Response
{
    if (!auth()->check()) {
        return redirect()->route('login');
    }

    $user = auth()->user();

    if (!$user->hasAnyRole($roles)) {
        abort(403, 'You do not have permission to access this resource.');
    }

    return $next($request);
}
```

### 2. Permission Middleware

**File:** `app/Http/Middleware/PermissionMiddleware.php`

**Purpose:** Restrict access based on user permissions

**Usage:** `Route::middleware(['permission:user-management-view,user-management-edit'])->group(...)`

**Process:**
1. Check if user is authenticated
2. Always allow Administrators
3. Check if user has any of the required permissions
4. Handle Inertia requests with flash messages
5. Return 403 for non-Inertia requests

**Code:**
```php
public function handle(Request $request, Closure $next, ...$permissions): Response
{
    if (!auth()->check()) {
        return redirect()->route('login');
    }

    $user = auth()->user();

    // Always allow Administrators
    if ($user->hasRole('Administrator')) {
        return $next($request);
    }

    // Check if user has any of the required permissions
    foreach ($permissions as $permission) {
        if ($user->hasPermission($permission)) {
            return $next($request);
        }
    }

    // Handle access denial
    if ($request->header('X-Inertia')) {
        return redirect()->route('dashboard')->with('flash', [
            'type' => 'warning',
            'message' => 'Access denied. Your current role does not have permission to view that page.'
        ]);
    }

    return Inertia::render('Errors/403', [
        'status' => 403,
        'message' => 'You do not have permission to access this resource.'
    ])->toResponse($request)->setStatusCode(403);
}
```

## Frontend Components

### 1. Role Management Index

**File:** `resources/js/Pages/RoleManagement/Index.jsx`

**Purpose:** Display and manage all roles

**Key Features:**
- **Search and Filter:**
  - Search by role name or description
  - Filter by status (Active/Inactive)
- **Role Display:**
  - Table showing role name, description, permissions, user count, status
  - Permission badges (showing first 3, with "+X more" indicator)
  - User count with icon
- **Actions:**
  - View Details (always available)
  - Edit Role (permission protected)
  - Activate/Deactivate (permission protected)
  - Delete (permission protected)
- **Permission Guards:**
  - Create button protected by `role-management-create`
  - Edit actions protected by `role-management-edit`
  - Delete actions protected by `role-management-delete`

**State Management:**
```javascript
const [searchTerm, setSearchTerm] = useState('');
const [filterStatus, setFilterStatus] = useState('all');
```

**Filtering Logic:**
```javascript
const filteredRoles = roles.filter(role => {
    const matchesSearch = role.rolename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        role.roledescription?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && role.statid === 1) ||
                         (filterStatus === 'inactive' && role.statid === 0);
    return matchesSearch && matchesStatus;
});
```

### 2. User Role Management Index

**File:** `resources/js/Pages/UserRoleManagement/Index.jsx`

**Purpose:** Display and manage user role assignments

**Key Features:**
- **Search and Filter:**
  - Search by name, username, or email
  - Filter by company
  - Filter by role
- **User Display:**
  - Table showing name, username, email, company, roles, status
  - Role badges (showing first 2, with "+X more" indicator)
  - "No roles" indicator for users without roles
- **Actions:**
  - Edit Roles (permission protected)
  - Remove All Roles (permission protected)
- **Permission Guards:**
  - Assign button protected by multiple permission variants
  - Edit actions protected by multiple permission variants
  - Delete actions protected by multiple permission variants

**State Management:**
```javascript
const [searchTerm, setSearchTerm] = useState('');
const [filterCompany, setFilterCompany] = useState('all');
const [filterRole, setFilterRole] = useState('all');
```

**Filtering Logic:**
```javascript
const filteredUsers = users.filter(user => {
    const matchesSearch = user.user_firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        user.user_lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        user.emailadd.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCompany = filterCompany === 'all' || user.companyid === parseInt(filterCompany);
    
    const matchesRole = filterRole === 'all' || 
                       user.roles?.some(role => role.id === parseInt(filterRole));
    
    return matchesSearch && matchesCompany && matchesRole;
});
```

### 3. Permission Guard Component

**File:** `resources/js/Components/PermissionGuard.jsx`

**Purpose:** Conditionally render components based on user permissions

**Usage:**
```jsx
<PermissionGuard permissions={['role-management-create']}>
    <Button>Create Role</Button>
</PermissionGuard>
```

**Features:**
- Wraps components that should only be visible to users with specific permissions
- Uses the user's permission context to determine visibility
- Supports multiple permission formats for flexibility

## Routes

**File:** `routes/web.php`

### Role Management Routes
```php
// Role Management Routes
Route::middleware(['auth', 'permission:role-management-view'])->group(function () {
    Route::get('/role-management', [RoleManagementController::class, 'index'])->name('role-management.index');
    Route::get('/role-management/create', [RoleManagementController::class, 'create'])->name('role-management.create');
    Route::post('/role-management', [RoleManagementController::class, 'store'])->name('role-management.store');
    Route::get('/role-management/{role}', [RoleManagementController::class, 'show'])->name('role-management.show');
    Route::get('/role-management/{role}/edit', [RoleManagementController::class, 'edit'])->name('role-management.edit');
    Route::put('/role-management/{role}', [RoleManagementController::class, 'update'])->name('role-management.update');
    Route::delete('/role-management/{role}', [RoleManagementController::class, 'destroy'])->name('role-management.destroy');
    Route::post('/role-management/{role}/activate', [RoleManagementController::class, 'activate'])->name('role-management.activate');
    Route::post('/role-management/{role}/deactivate', [RoleManagementController::class, 'deactivate'])->name('role-management.deactivate');
});
```

### User Role Management Routes
```php
// User Role Management Routes
Route::middleware(['auth', 'permission:user-role-view'])->group(function () {
    Route::get('/user-role', [UserRoleController::class, 'index'])->name('user-role.index');
    Route::get('/user-role/create', [UserRoleController::class, 'create'])->name('user-role.create');
    Route::post('/user-role', [UserRoleController::class, 'store'])->name('user-role.store');
    Route::get('/user-role/{user}/edit', [UserRoleController::class, 'edit'])->name('user-role.edit');
    Route::put('/user-role/{user}', [UserRoleController::class, 'update'])->name('user-role.update');
    Route::delete('/user-role/{user}', [UserRoleController::class, 'destroy'])->name('user-role.destroy');
    Route::get('/user-role/users/by-company/{companyId}', [UserRoleController::class, 'getUsersByCompany'])->name('user-role.users.by-company');
    Route::get('/user-role/users/{user}/roles', [UserRoleController::class, 'getUserRoles'])->name('user-role.users.roles');
});
```

### Permission Management Routes
```php
// Permission Management Routes
Route::middleware(['auth', 'permission:permission-management-view'])->group(function () {
    Route::get('/permission-management', [PermissionManagementController::class, 'index'])->name('permission-management.index');
    Route::get('/permission-management/create', [PermissionManagementController::class, 'create'])->name('permission-management.create');
    Route::post('/permission-management', [PermissionManagementController::class, 'store'])->name('permission-management.store');
    Route::get('/permission-management/{permission}/edit', [PermissionManagementController::class, 'edit'])->name('permission-management.edit');
    Route::put('/permission-management/{permission}', [PermissionManagementController::class, 'update'])->name('permission-management.update');
    Route::delete('/permission-management/{permission}', [PermissionManagementController::class, 'destroy'])->name('permission-management.destroy');
    Route::post('/permission-management/{permission}/activate', [PermissionManagementController::class, 'activate'])->name('permission-management.activate');
    Route::post('/permission-management/{permission}/deactivate', [PermissionManagementController::class, 'deactivate'])->name('permission-management.deactivate');
});
```

## Database Seeders

### Role Permission Seeder

**File:** `database/seeders/RolePermissionSeeder.php`

**Purpose:** Populate the database with initial roles and permissions

**Key Features:**

#### Permission Creation
1. **Module-based Permissions:**
   - Creates CRUD permissions for each module (excluding system modules 1-11 and categories 1-5)
   - Format: `{ModuleName} - View/Create/Edit/Delete`

2. **Management Permissions:**
   - Role Management: `role-management-view/create/edit/delete`
   - User Role Management: `user-role-view/create/edit/delete`
   - User Management: `user-management-view/create/edit/delete`
   - Permission Management: `permission-management-view/create/edit/delete`

3. **Shorthand Permissions:**
   - `customers.view/create`
   - `disbursement.view/create/edit`

#### Role Creation
1. **Administrator Role:**
   - Full system access
   - All permissions assigned

2. **Manager Role:**
   - Limited administrative access
   - All permissions except delete operations

3. **User Role:**
   - Basic access
   - Only view permissions

#### Helper Functions
```php
$createPermission = function(array $attributes) {
    $key = ['permissionname' => $attributes['permissionname']];
    return Permission::firstOrCreate($key, $attributes);
};

$createRole = function(array $attributes) {
    $key = ['rolename' => $attributes['rolename']];
    return Role::firstOrCreate($key, $attributes);
};
```

## Step-by-Step Implementation Guide

### Phase 1: Database Setup

1. **Run Migrations:**
   ```bash
   php artisan migrate
   ```

2. **Run Seeders:**
   ```bash
   php artisan db:seed --class=RolePermissionSeeder
   ```

### Phase 2: Model Setup

1. **Create Role Model:**
   - Define table and fillable fields
   - Set up relationships with permissions and users
   - Add helper methods for permission management

2. **Create Permission Model:**
   - Define table and fillable fields
   - Set up relationships with modules and roles

3. **Enhance SysUser Model:**
   - Add role relationships
   - Implement permission checking methods
   - Add role checking methods

### Phase 3: Controller Implementation

1. **Role Management Controller:**
   - Implement CRUD operations
   - Add permission filtering logic
   - Handle role-permission relationships

2. **User Role Controller:**
   - Implement user-role assignment
   - Add filtering and search capabilities
   - Handle bulk operations

3. **Permission Management Controller:**
   - Implement permission CRUD
   - Add module-based organization
   - Handle permission-role relationships

### Phase 4: Middleware Implementation

1. **Role Middleware:**
   - Check user authentication
   - Validate role requirements
   - Handle access denial

2. **Permission Middleware:**
   - Check user permissions
   - Handle administrator bypass
   - Provide appropriate error responses

### Phase 5: Frontend Implementation

1. **Role Management UI:**
   - Create index page with search/filter
   - Implement create/edit forms
   - Add permission selection interface

2. **User Role Management UI:**
   - Create user listing with role display
   - Implement role assignment forms
   - Add company-based filtering

3. **Permission Guard Component:**
   - Create reusable permission wrapper
   - Implement permission checking logic
   - Handle multiple permission formats

### Phase 6: Route Configuration

1. **Define Route Groups:**
   - Group by functionality
   - Apply appropriate middleware
   - Use resource routes where possible

2. **Apply Middleware:**
   - Add authentication middleware
   - Apply permission-based access control
   - Handle route naming conventions

### Phase 7: Testing and Validation

1. **Test Role Creation:**
   - Create roles with different permissions
   - Verify permission assignments
   - Test role activation/deactivation

2. **Test User Role Assignment:**
   - Assign multiple roles to users
   - Test role removal
   - Verify permission inheritance

3. **Test Access Control:**
   - Test middleware restrictions
   - Verify permission-based UI hiding
   - Test error handling

### Phase 8: Documentation and Maintenance

1. **Update Documentation:**
   - Document all new features
   - Create user guides
   - Update API documentation

2. **Monitor and Maintain:**
   - Monitor permission usage
   - Update roles as needed
   - Maintain security best practices

## Security Considerations

1. **Permission Validation:**
   - Always validate permissions on the backend
   - Don't rely solely on frontend permission guards
   - Use middleware for route protection

2. **Role Hierarchy:**
   - Implement proper role hierarchy
   - Prevent privilege escalation
   - Regular permission audits

3. **Data Integrity:**
   - Use foreign key constraints
   - Implement cascade rules appropriately
   - Regular database maintenance

4. **Access Logging:**
   - Log permission changes
   - Monitor role assignments
   - Track access attempts

This comprehensive role management system provides a robust foundation for access control in the customer portal application, with clear separation of concerns and maintainable code structure.
