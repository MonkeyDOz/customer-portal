# Database Map for Role Management and Role Assignment System

## Overview
This document provides a comprehensive database map for the role management and role assignment system in the customer portal application.

## Core Tables

### 1. User Management Tables

#### `sys_usertb` (Users Table)
- **Primary Key**: `id`
- **Purpose**: Stores user information and authentication data
- **Key Fields**:
  - `user_firstname`, `user_lastname` - User's name
  - `username` - Login username
  - `password` - Encrypted password
  - `emailadd` - Email address
  - `user_statusid` - User status (active/inactive)
  - `user_levelid` - Foreign key to user levels
  - `user_groupid` - Foreign key to user groups
  - `companyid` - Foreign key to companies
  - `sessiontokencode` - Remember me token
  - `datecreated` - Creation timestamp
  - `createdbyid` - User who created this user

#### `sys_clienttb` (Companies/Clients Table)
- **Primary Key**: `id`
- **Purpose**: Stores company/client information
- **Relationship**: Referenced by `sys_usertb.companyid`

#### `sys_userleveltb` (User Levels Table)
- **Primary Key**: `id`
- **Purpose**: Defines user hierarchy levels
- **Relationship**: Referenced by `sys_usertb.user_levelid`

#### `sys_usergrouptb` (User Groups Table)
- **Primary Key**: `id`
- **Purpose**: Groups users for organizational purposes
- **Relationship**: Referenced by `sys_usertb.user_groupid`

### 2. Role Management Tables

#### `sys_rolestb` (Roles Table)
- **Primary Key**: `id`
- **Purpose**: Stores role definitions
- **Key Fields**:
  - `rolename` - Unique role name (100 chars)
  - `roledescription` - Role description (255 chars, nullable)
  - `statid` - Status (1=Active, 0=Inactive)
  - `datecreated` - Creation timestamp
  - `createdby_userid` - User who created the role

#### `sys_permissiontb` (Permissions Table)
- **Primary Key**: `id`
- **Purpose**: Stores permission definitions
- **Key Fields**:
  - `permissionname` - Unique permission name (100 chars)
  - `permissiondescription` - Permission description (255 chars, nullable)
  - `moduleid` - Foreign key to modules table
  - `statid` - Status (1=Active, 0=Inactive)
  - `datecreated` - Creation timestamp
  - `createdby_userid` - User who created the permission

### 3. Module Organization Tables

#### `sys_modulecategorytb` (Module Categories Table)
- **Primary Key**: `id`
- **Purpose**: Groups modules into categories
- **Key Fields**:
  - `modulecategory` - Category name
  - `statid` - Status
  - `modulecategoryorderno` - Display order
  - `modulecategorylogo` - Category icon/logo
  - `datecreated` - Creation timestamp
  - `createdby_userid` - User who created the category

#### `sys_moduletb` (Modules Table)
- **Primary Key**: `id`
- **Purpose**: Organizes permissions into modules
- **Key Fields**:
  - `modulecategoryid` - Foreign key to module categories
  - `modulename` - Module name
  - `modulepath` - Module route path
  - `moduleorderno` - Display order
  - `statid` - Status
  - `datecreated` - Creation timestamp
  - `createdby_userid` - User who created the module

### 4. Junction Tables (Many-to-Many Relationships)

#### `sys_userroletb` (User-Role Assignment Table)
- **Primary Key**: `id`
- **Purpose**: Links users to roles (many-to-many)
- **Key Fields**:
  - `userid` - Foreign key to sys_usertb
  - `roleid` - Foreign key to sys_rolestb
  - `datecreated` - Assignment timestamp
  - `createdby_userid` - User who assigned the role
- **Constraints**: Unique constraint on (userid, roleid)

#### `sys_rolepermissiontb` (Role-Permission Assignment Table)
- **Primary Key**: `id`
- **Purpose**: Links roles to permissions (many-to-many)
- **Key Fields**:
  - `roleid` - Foreign key to sys_rolestb
  - `permissionid` - Foreign key to sys_permissiontb
  - `datecreated` - Assignment timestamp
  - `createdby_userid` - User who assigned the permission
- **Constraints**: Unique constraint on (roleid, permissionid)

## Database Relationships Map

```
sys_modulecategorytb (1) ──→ (N) sys_moduletb
    │
    └─── (N) sys_permissiontb
            │
            └─── (N) sys_rolepermissiontb (N) ──→ (1) sys_rolestb
                                                      │
                                                      └─── (N) sys_userroletb (N) ──→ (1) sys_usertb
                                                                                           │
                                                                                           ├─── (N) sys_clienttb
                                                                                           ├─── (N) sys_userleveltb
                                                                                           └─── (N) sys_usergrouptb
```

## Entity Relationship Flow

### Permission Assignment Flow:
1. **Module Categories** → **Modules** → **Permissions** → **Roles** → **Users**

### Data Flow:
1. **sys_modulecategorytb** contains categories (e.g., "User Management", "Financial")
2. **sys_moduletb** contains modules within categories (e.g., "User Management" → "Create User", "Edit User")
3. **sys_permissiontb** contains specific permissions within modules (e.g., "user-create", "user-edit")
4. **sys_rolestb** contains roles (e.g., "Administrator", "Manager", "User")
5. **sys_rolepermissiontb** links roles to permissions
6. **sys_userroletb** links users to roles
7. **sys_usertb** contains user information

## Key Features

### Hierarchical Organization:
- **Categories** → **Modules** → **Permissions** → **Roles** → **Users**

### Many-to-Many Relationships:
- Users can have multiple roles
- Roles can have multiple permissions
- Permissions belong to modules
- Modules belong to categories

### Audit Trail:
- All assignments include `datecreated` and `createdby_userid`
- Status tracking with `statid` fields
- Soft delete capability through status management

### Performance Optimizations:
- Unique constraints prevent duplicate assignments
- Indexes on foreign keys for faster lookups
- Caching implemented in models for permission checks

## Model Relationships (Laravel Eloquent)

### SysUser Model:
- `roles()` - Many-to-many with Role
- `userLevel()` - Belongs to UserLevel
- `userGroup()` - Belongs to UserGroup
- `company()` - Belongs to Company

### Role Model:
- `permissions()` - Many-to-many with Permission
- `users()` - Many-to-many with SysUser

### Permission Model:
- `module()` - Belongs to Module
- `roles()` - Many-to-many with Role

### Module Model:
- `moduleCategory()` - Belongs to ModuleCategory
- `permissions()` - Has many Permission

### ModuleCategory Model:
- `modules()` - Has many Module

## Security Features

### Permission Checking:
- Hierarchical permission system
- Cached permission lookups for performance
- Flexible permission naming (supports dots, dashes, lowercase)
- Role-based access control (RBAC)

### Data Integrity:
- Foreign key constraints
- Unique constraints on junction tables
- Status-based soft deletes
- Audit trail for all changes

This database structure provides a comprehensive, scalable, and secure role management system that supports complex organizational hierarchies and permission structures.
