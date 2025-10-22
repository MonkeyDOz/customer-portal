# User Management System Documentation

## 1. UI for Adding User

### Pages & Components
- **resources/js/Pages/UserManagement/Create.jsx** - Main user creation page
- **resources/js/Pages/UserManagement/Index.jsx** - User listing with create button

### Route
- `/user-management/create`

### Features
- **Single-page form** with comprehensive user information
- **Account Information Section**: First name, last name, username, email, password
- **Organization Section**: User level, user group, company assignment
- **Form validation** with real-time error display
- **Dynamic dropdowns** populated from API (companies, user levels, user groups)
- **Password security** with minimum requirements
- **Status management** (available/unavailable)

### Connected To
- **API**: `POST /users` (UserManagementController@store)
- **Dropdown APIs**: `/api/companies`, user levels, user groups from controller
- **Validation**: Server-side validation with unique constraints

---

## 2. UI for Updating User

### Pages & Components
- **resources/js/Pages/UserManagement/Edit.jsx** - User edit form
- **resources/js/Pages/UserManagement/Index.jsx** - User listing with edit navigation

### Route
- `/user-management/{user}/edit`

### Features
- **Pre-populated form** with existing user data
- **Password field** (optional - leave blank to keep current password)
- **Inline editing** with real-time validation
- **Organization updates** (level, group, company changes)
- **Status management** (activate/deactivate)
- **Save/cancel functionality** with confirmation

### Connected To
- **API**: `PUT /users/{user}` (UserManagementController@update)
- **API**: `PUT /users/{user}/activate` (UserManagementController@activate)
- **API**: `PUT /users/{user}/deactivate` (UserManagementController@deactivate)

---

## 3. UI for List of Users

### Pages & Components
- **resources/js/Pages/UserManagement/Index.jsx** - Main user listing page

### Route
- `/user-management`

### Features
- **Comprehensive user directory** with pagination
- **Advanced filtering** by user level (Admin, Active, Total)
- **Real-time search** across name, username, email
- **Status-based filtering** with visual indicators
- **Bulk operations** (role assignment, activation/deactivation)
- **Responsive table** with user information display
- **Action buttons** (view, edit, assign roles, activate/deactivate)
- **Pagination controls** with customizable items per page

### Connected To
- **API**: `GET /user-management` (UserManagementController@index)
- **Model**: `SysUser::with(['company', 'userLevel', 'userGroup', 'roles'])`

---

## 4. UI for Viewing User Details

### Pages & Components
- **resources/js/Pages/UserManagement/Show.jsx** - User detail view

### Route
- `/user-management/{user}`

### Features
- **Read-only user information** display
- **Comprehensive user details** (personal info, organization, roles)
- **Status indicators** with visual badges
- **Role display** with assigned permissions
- **Company and level information**
- **Creation date** and metadata

### Connected To
- **API**: `GET /user-management/{user}` (UserManagementController@show)
- **Model**: `SysUser::with(['company', 'userLevel', 'userGroup', 'roles'])`

---

## 5. UI for Role Assignment

### Pages & Components
- **resources/js/Pages/UserManagement/Index.jsx** - Role assignment modal
- **resources/js/Pages/UserManagement/Index.jsx** - Bulk role assignment

### Route
- Integrated within user management interface

### Features
- **Single user role assignment** with role selection
- **Bulk role assignment** for multiple users
- **Role search and filtering** capabilities
- **User selection** with search functionality
- **Real-time role management** with immediate updates
- **Confirmation dialogs** for role changes

### Connected To
- **API**: `POST /user-role` (UserRoleController@store)
- **API**: `GET /user-role/users/{user}/roles` (UserRoleController@getUserRoles)
- **Model**: Role assignment through `sys_userroletb` pivot table

---

## 6. DB Table Design

### Core User Tables
- **sys_usertb** - Main user data (personal info, credentials, organization)
- **sys_userleveltb** - User level definitions (Admin, Manager, User, etc.)
- **sys_usergrouptb** - User group definitions (Department groups)
- **sys_userroletb** - User-role assignments (many-to-many relationship)

### Master Data Tables
- **sys_clienttb** - Company master data
- **sys_rolestb** - Role definitions
- **sys_permissiontb** - Permission definitions
- **sys_rolepermissiontb** - Role-permission assignments

### Key Relationships
- `sys_usertb.user_levelid` → `sys_userleveltb.id`
- `sys_usertb.user_groupid` → `sys_usergrouptb.id`
- `sys_usertb.companyid` → `sys_clienttb.id`
- `sys_userroletb.userid` → `sys_usertb.id`
- `sys_userroletb.roleid` → `sys_rolestb.id`

---

## 7. UI for User Status Management

### Pages & Components
- **resources/js/Pages/UserManagement/Index.jsx** - Status management in user listing

### Route
- `/user-management` (with status controls)

### Features
- **Status filtering** (Active, Inactive, All)
- **Bulk activation/deactivation** capabilities
- **Visual status indicators** with color coding
- **Status change confirmation** dialogs
- **Real-time status updates** with immediate feedback

### Connected To
- **API**: `PUT /users/{user}/activate` (UserManagementController@activate)
- **API**: `PUT /users/{user}/deactivate` (UserManagementController@deactivate)
- **Status Flow**: Available ↔ Unavailable

---

## 8. UI for User Search and Filtering

### Pages & Components
- **resources/js/Pages/UserManagement/Index.jsx** - Advanced search and filtering

### Route
- `/user-management` (with search functionality)

### Features
- **Real-time search** across multiple fields
- **Advanced filtering** by user level, status, company
- **Search term highlighting** and result optimization
- **Filter persistence** during navigation
- **Clear search** functionality
- **Search result counts** and pagination

### Connected To
- **Client-side filtering** with React state management
- **Server-side data** from UserManagementController@index

---

## Complete Workflow

### User Creation Flow
1. **Navigation**: `/user-management` → Click "Create" → `/user-management/create`
2. **Form Submission**: Create.jsx → `POST /users` → UserManagementController@store
3. **Redirect**: Success → `/user-management` with success message

### User Editing Flow
1. **Navigation**: `/user-management` → Click "Edit" → `/user-management/{user}/edit`
2. **Form Submission**: Edit.jsx → `PUT /users/{user}` → UserManagementController@update
3. **Redirect**: Success → `/user-management` with success message

### User Viewing Flow
1. **Navigation**: `/user-management` → Click "View" → `/user-management/{user}`
2. **Display**: Show.jsx → Read-only user information display

### Role Assignment Flow
1. **Navigation**: `/user-management` → Click "Assign Roles" → Role assignment modal
2. **Assignment**: Modal → `POST /user-role` → UserRoleController@store
3. **Update**: Success → Refresh user list with updated roles

---

## Key Controllers & Models

### Controllers
- **UserManagementController** - Main user CRUD operations
- **UserRoleController** - Role assignment management
- **SysUserController** - API endpoints for user operations

### Models
- **SysUser** - Main user model with authentication
- **UserLevel** - User level management
- **UserGroup** - User group management
- **Role** - Role and permission management
- **Company** - Company master data

### API Endpoints
- `GET /user-management` - List users
- `GET /user-management/create` - Show create form
- `POST /users` - Create user
- `GET /user-management/{user}` - Show user details
- `GET /user-management/{user}/edit` - Show edit form
- `PUT /users/{user}` - Update user
- `PUT /users/{user}/activate` - Activate user
- `PUT /users/{user}/deactivate` - Deactivate user
- `DELETE /users/{user}` - Delete user
- `POST /user-role` - Assign roles to users

---

## Security Features

### Authentication & Authorization
- **Permission-based access** control for all operations
- **Role-based permissions** for user management actions
- **Session management** with secure tokens
- **Password hashing** with Laravel's Hash facade

### Data Validation
- **Server-side validation** for all user inputs
- **Unique constraints** for username and email
- **Password requirements** with minimum length
- **Input sanitization** to prevent XSS attacks

### Audit Trail
- **User creation tracking** with createdbyid
- **Status change logging** with timestamps
- **Role assignment history** through pivot table
- **Access restriction logging** for security monitoring

---

## Performance Optimizations

### Database Indexes
- **Composite indexes** for user-role lookups
- **Company-based queries** optimization
- **User level filtering** performance
- **Status-based queries** optimization

### Caching Strategy
- **Role permission caching** for faster access checks
- **User level caching** for dropdown performance
- **Company data caching** for form population

### Query Optimization
- **Eager loading** of relationships (company, userLevel, userGroup, roles)
- **Pagination** for large user datasets
- **Selective field loading** for performance
- **Optimized role permission queries** with caching

