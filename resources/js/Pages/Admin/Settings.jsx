import { Head, router, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/Components/ui/alert-dialog';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Badge } from '@/Components/ui/badge';
import { Checkbox } from '@/Components/ui/checkbox';
import { 
    Users, Shield, Key, UserCheck, Plus, Edit, Trash2, Power, PowerOff, 
    Search, X, RefreshCw, MoreHorizontal, Settings, Lock, BarChart3, Activity, Eye, Copy, Check
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import PermissionGuard from '@/Components/PermissionGuard';
import Pagination from '@/Components/Pagination';
import SearchAndFilters from '@/Components/SearchAndFilters';

// Excluded categories that should never be shown
const EXCLUDED_CATEGORIES = [
    'Helpdesk',
    'Client Settings',
    'Service Manager',
    'Admin Panel',
    'Inventory',
    'Disbursement',
];

export default function AdminSettings({ 
    auth,
    activeTab = 'overview',
    // Common data
    companies = [],
    userLevels = [],
    userGroups = [],
    roles: allRoles = [],
    permissions: allPermissions = [],
    modules = [],
    moduleCategories = [],
    // Users tab
    users = [],
    usersPagination = null,
    // Roles tab
    roles: rolesData = [],
    rolesPagination = null,
    // Permissions tab
    permissions: permissionsData = [],
    permissionsPagination = null,
    // Assignments tab
    assignments = [],
    assignmentsPagination = null,
    // Overview tab
    overview = null,
    recentUsers = [],
    recentRoles = [],
    recentPermissions = [],
    // Filters
    filters = {}
}) {
    const { theme } = useTheme();
    const [currentTab, setCurrentTab] = useState(activeTab);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
    const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState(null);
    const [selectedPermission, setSelectedPermission] = useState(null);
    const [selectedUserForAssignment, setSelectedUserForAssignment] = useState(null);
    
    // Multi-select states
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [selectedAssignments, setSelectedAssignments] = useState([]);
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    
    // Alert dialog states
    const [deleteUserDialog, setDeleteUserDialog] = useState({ open: false, user: null });
    const [bulkUserStatusDialog, setBulkUserStatusDialog] = useState({ open: false, action: null, count: 0 });
    const [resetPasswordDialog, setResetPasswordDialog] = useState({ open: false, user: null });
    const [resetPasswordSuccess, setResetPasswordSuccess] = useState({ open: false, username: '', password: '' });
    const [passwordHistoryDialog, setPasswordHistoryDialog] = useState({ open: false, user: null, history: [] });
    const [passwordHistoryLoading, setPasswordHistoryLoading] = useState(false);
    const [passwordPromptDialog, setPasswordPromptDialog] = useState({ open: false, user: null });
    const [passwordPromptValue, setPasswordPromptValue] = useState('');
    const [passwordPromptError, setPasswordPromptError] = useState('');
    const [copiedPassword, setCopiedPassword] = useState(null);
    const [deleteRoleDialog, setDeleteRoleDialog] = useState({ open: false, role: null });
    const [deletePermissionDialog, setDeletePermissionDialog] = useState({ open: false, permission: null });
    const [bulkPermissionStatusDialog, setBulkPermissionStatusDialog] = useState({ open: false, action: null, count: 0 });
    const [bulkDeletePermissionsDialog, setBulkDeletePermissionsDialog] = useState({ open: false, count: 0 });
    const [deleteAssignmentDialog, setDeleteAssignmentDialog] = useState({ open: false, user: null });

    // User form
    const { data: userData, setData: setUserData, post: postUser, put: putUser, processing: userProcessing, errors: userErrors, reset: resetUser } = useForm({
        user_firstname: '',
        user_lastname: '',
        username: '',
        emailadd: '',
        password: '',
        user_levelid: '',
        user_groupid: '',
        companyid: '',
        status: 'available',
    });

    // Role form
    const { data: roleData, setData: setRoleData, post: postRole, put: putRole, processing: roleProcessing, errors: roleErrors, reset: resetRole } = useForm({
        rolename: '',
        roledescription: '',
        permissions: [],
    });

    // Permission form
    const { data: permissionData, setData: setPermissionData, post: postPermission, put: putPermission, processing: permissionProcessing, errors: permissionErrors, reset: resetPermission } = useForm({
        permissionname: '',
        permissiondescription: '',
        moduleid: '',
        modulecategoryid: '',
    });

    // Assignment form
    const { data: assignmentData, setData: setAssignmentData, post: postAssignment, put: putAssignment, processing: assignmentProcessing, errors: assignmentErrors, reset: resetAssignment } = useForm({
        userids: [],
        roles: [],
    });

    // Handle tab change
    const handleTabChange = (tab) => {
        setCurrentTab(tab);
        // Clear selections when switching tabs
        setSelectedUsers([]);
        setSelectedAssignments([]);
        setSelectedPermissions([]);
        router.get(route('admin-settings.index'), { tab }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Refresh current tab data
    const refreshData = () => {
        router.reload({
            only: currentTab === 'overview' || currentTab === 'access' ? ['overview', 'recentUsers', 'recentRoles', 'recentPermissions'] :
                  currentTab === 'users' ? ['users', 'usersPagination'] :
                  currentTab === 'roles' ? ['roles', 'rolesPagination'] :
                  currentTab === 'permissions' ? ['permissions', 'permissionsPagination'] :
                  ['assignments', 'assignmentsPagination'],
        });
    };

    // ==================== USER HANDLERS ====================
    const handleAddUser = () => {
        resetUser();
        setSelectedUser(null);
        setIsUserModalOpen(true);
    };

    const handleEditUser = (user) => {
        setSelectedUser(user);
        setUserData({
            user_firstname: user.user_firstname || '',
            user_lastname: user.user_lastname || '',
            username: user.username || '',
            emailadd: user.emailadd || '',
            password: '',
            user_levelid: user.user_levelid || '',
            user_groupid: user.user_groupid || '',
            companyid: user.companyid || '',
            status: user.status || 'available',
        });
        setIsUserModalOpen(true);
    };

    const handleResetPassword = (user) => {
        setResetPasswordDialog({ open: true, user });
    };

    const confirmResetPassword = () => {
        if (!resetPasswordDialog.user) return;
        
        router.post(route('admin-settings.reset-user-password', resetPasswordDialog.user.id), {}, {
            onSuccess: (page) => {
                // Get password from flash message
                const newPassword = page.props.flash?.newPassword || '';
                
                setResetPasswordDialog({ open: false, user: null });
                if (newPassword) {
                    setResetPasswordSuccess({ 
                        open: true, 
                        username: resetPasswordDialog.user.username, 
                        password: newPassword 
                    });
                }
                refreshData();
            },
            onError: () => {
                setResetPasswordDialog({ open: false, user: null });
            },
        });
    };

    const handleViewPasswordHistory = (user) => {
        setPasswordPromptDialog({ open: true, user });
        setPasswordPromptValue('');
        setPasswordPromptError('');
    };

    const confirmPasswordPrompt = async () => {
        if (!passwordPromptDialog.user) return;
        
        if (!passwordPromptValue) {
            setPasswordPromptError('Password is required');
            return;
        }

        setPasswordHistoryLoading(true);
        setPasswordPromptError('');
        
        try {
            const response = await fetch(route('admin-settings.user-password-history', passwordPromptDialog.user.id), {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({ password: passwordPromptValue }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                setPasswordPromptError(errorData.message || 'Invalid password');
                setPasswordHistoryLoading(false);
                return;
            }

            const data = await response.json();
            setPasswordPromptDialog({ open: false, user: null });
            setPasswordPromptValue('');
            setPasswordHistoryDialog({ open: true, user: passwordPromptDialog.user, history: data.password_history || [] });
        } catch (error) {
            console.error('Error fetching password history:', error);
            setPasswordPromptError('An error occurred. Please try again.');
        } finally {
            setPasswordHistoryLoading(false);
        }
    };

    const handleCopyPassword = (password) => {
        navigator.clipboard.writeText(password);
        setCopiedPassword(password);
        setTimeout(() => setCopiedPassword(null), 2000);
    };

    const handleSubmitUser = (e) => {
        e.preventDefault();
        const routeName = selectedUser 
            ? 'admin-settings.update-user' 
            : 'admin-settings.store-user';
        const method = selectedUser ? putUser : postUser;
        const routeParam = selectedUser ? selectedUser.id : null;

        method(route(routeName, routeParam), {
            onSuccess: () => {
                setIsUserModalOpen(false);
                resetUser();
                setSelectedUser(null);
                refreshData();
            },
        });
    };

    const handleDeleteUser = (user) => {
        setDeleteUserDialog({ open: true, user });
    };

    const confirmDeleteUser = () => {
        if (deleteUserDialog.user) {
            router.delete(route('admin-settings.delete-user', deleteUserDialog.user.id), {
                onSuccess: () => {
                    setDeleteUserDialog({ open: false, user: null });
                    refreshData();
                },
            });
        }
    };

    const handleToggleUserStatus = (user) => {
        const action = user.status === 'available' ? 'deactivate' : 'activate';
        router.put(route(`admin-settings.${action}-user`, user.id), {
            onSuccess: () => refreshData(),
        });
    };

    // Bulk user status handlers - determine action based on selected users
    const handleBulkUserStatus = () => {
        if (selectedUsers.length === 0) return;
        
        // Get selected users' statuses
        const selectedUsersData = users.filter(u => selectedUsers.includes(u.id));
        const allActive = selectedUsersData.every(u => u.status === 'available');
        const action = allActive ? 'deactivate' : 'activate';
        
        setBulkUserStatusDialog({ open: true, action, count: selectedUsers.length });
    };

    const confirmBulkUserStatus = () => {
        if (bulkUserStatusDialog.action && selectedUsers.length > 0) {
            router.post(route('admin-settings.bulk-user-status'), {
                user_ids: selectedUsers,
                action: bulkUserStatusDialog.action,
            }, {
                onSuccess: () => {
                    setSelectedUsers([]);
                    setBulkUserStatusDialog({ open: false, action: null, count: 0 });
                    refreshData();
                },
            });
        }
    };

    // Determine which button to show based on selected users
    const getBulkUserAction = () => {
        if (selectedUsers.length === 0) return null;
        const selectedUsersData = users.filter(u => selectedUsers.includes(u.id));
        const allActive = selectedUsersData.every(u => u.status === 'available');
        return allActive ? 'deactivate' : 'activate';
    };

    const handleSelectAllUsers = (checked) => {
        if (checked) {
            setSelectedUsers(users.map(u => u.id));
        } else {
            setSelectedUsers([]);
        }
    };

    const handleToggleUserSelection = (userId) => {
        setSelectedUsers(prev => 
            prev.includes(userId) 
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    // ==================== ROLE HANDLERS ====================
    const handleAddRole = () => {
        resetRole();
        setSelectedRole(null);
        setIsRoleModalOpen(true);
    };

    const handleEditRole = (role) => {
        setSelectedRole(role);
        setRoleData({
            rolename: role.rolename || '',
            roledescription: role.roledescription || '',
            permissions: role.permissions?.map(p => p.id) || [],
        });
        setIsRoleModalOpen(true);
    };

    const handleSubmitRole = (e) => {
        e.preventDefault();
        const routeName = selectedRole 
            ? 'admin-settings.update-role' 
            : 'admin-settings.store-role';
        const method = selectedRole ? putRole : postRole;
        const routeParam = selectedRole ? selectedRole.id : null;

        method(route(routeName, routeParam), {
            onSuccess: () => {
                setIsRoleModalOpen(false);
                resetRole();
                setSelectedRole(null);
                refreshData();
            },
        });
    };

    const handleDeleteRole = (role) => {
        setDeleteRoleDialog({ open: true, role });
    };

    const confirmDeleteRole = () => {
        if (deleteRoleDialog.role) {
            router.delete(route('admin-settings.delete-role', deleteRoleDialog.role.id), {
                onSuccess: () => {
                    setDeleteRoleDialog({ open: false, role: null });
                    refreshData();
                },
            });
        }
    };

    const handleToggleRoleStatus = (role) => {
        const action = role.statid === 1 ? 'deactivate' : 'activate';
        router.put(route(`admin-settings.${action}-role`, role.id), {
            onSuccess: () => refreshData(),
        });
    };

    // ==================== PERMISSION HANDLERS ====================
    const handleAddPermission = () => {
        resetPermission();
        setSelectedPermission(null);
        setIsPermissionModalOpen(true);
    };

    const handleEditPermission = (permission) => {
        setSelectedPermission(permission);
        setPermissionData({
            permissionname: permission.permissionname || '',
            permissiondescription: permission.permissiondescription || '',
            moduleid: permission.moduleid || '',
            modulecategoryid: permission.modulecategoryid || '',
        });
        setIsPermissionModalOpen(true);
    };

    const handleSubmitPermission = (e) => {
        e.preventDefault();
        const routeName = selectedPermission 
            ? 'admin-settings.update-permission' 
            : 'admin-settings.store-permission';
        const method = selectedPermission ? putPermission : postPermission;
        const routeParam = selectedPermission ? selectedPermission.id : null;

        method(route(routeName, routeParam), {
            onSuccess: () => {
                setIsPermissionModalOpen(false);
                resetPermission();
                setSelectedPermission(null);
                refreshData();
            },
        });
    };

    const handleDeletePermission = (permission) => {
        setDeletePermissionDialog({ open: true, permission });
    };

    const confirmDeletePermission = () => {
        if (deletePermissionDialog.permission) {
            router.delete(route('admin-settings.delete-permission', deletePermissionDialog.permission.id), {
                onSuccess: () => {
                    setDeletePermissionDialog({ open: false, permission: null });
                    refreshData();
                },
            });
        }
    };

    const handleTogglePermissionStatus = (permission) => {
        const action = permission.statid === 1 ? 'deactivate' : 'activate';
        router.put(route(`admin-settings.${action}-permission`, permission.id), {
            onSuccess: () => refreshData(),
        });
    };

    // Bulk permission handlers
    const handleBulkPermissionStatus = () => {
        if (selectedPermissions.length === 0) return;
        
        // Get selected permissions' statuses
        const selectedPermissionsData = permissionsData.filter(p => selectedPermissions.includes(p.id));
        const allActive = selectedPermissionsData.every(p => p.statid === 1);
        const action = allActive ? 'deactivate' : 'activate';
        
        setBulkPermissionStatusDialog({ open: true, action, count: selectedPermissions.length });
    };

    const confirmBulkPermissionStatus = () => {
        if (bulkPermissionStatusDialog.action && selectedPermissions.length > 0) {
            router.post(route('admin-settings.bulk-permission-status'), {
                permission_ids: selectedPermissions,
                action: bulkPermissionStatusDialog.action,
            }, {
                onSuccess: () => {
                    setSelectedPermissions([]);
                    setBulkPermissionStatusDialog({ open: false, action: null, count: 0 });
                    refreshData();
                },
            });
        }
    };

    const handleBulkDeletePermissions = () => {
        if (selectedPermissions.length === 0) return;
        
        setBulkDeletePermissionsDialog({ open: true, count: selectedPermissions.length });
    };

    const confirmBulkDeletePermissions = () => {
        if (selectedPermissions.length > 0) {
            router.post(route('admin-settings.bulk-delete-permissions'), {
                permission_ids: selectedPermissions,
            }, {
                onSuccess: () => {
                    setSelectedPermissions([]);
                    setBulkDeletePermissionsDialog({ open: false, count: 0 });
                    refreshData();
                },
            });
        }
    };

    const getBulkPermissionAction = () => {
        if (selectedPermissions.length === 0) return null;
        const selectedPermissionsData = permissionsData.filter(p => selectedPermissions.includes(p.id));
        const allActive = selectedPermissionsData.every(p => p.statid === 1);
        return allActive ? 'deactivate' : 'activate';
    };

    const handleSelectAllPermissions = (checked) => {
        if (checked) {
            setSelectedPermissions(permissionsData.map(p => p.id));
        } else {
            setSelectedPermissions([]);
        }
    };

    const handleTogglePermissionSelection = (permissionId) => {
        setSelectedPermissions(prev => 
            prev.includes(permissionId) 
                ? prev.filter(id => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    // ==================== ASSIGNMENT HANDLERS ====================
    const handleEditAssignment = (user) => {
        setSelectedUserForAssignment(user);
        setAssignmentData({
            userids: [user.id],
            roles: user.roles?.map(r => r.id) || [],
        });
        setIsAssignmentModalOpen(true);
    };

    const handleSubmitAssignment = (e) => {
        e.preventDefault();
        
        // If single user assignment, use update route
        if (selectedUserForAssignment) {
            putAssignment(route('admin-settings.update-assignment', selectedUserForAssignment.id), {
                onSuccess: () => {
                    setIsAssignmentModalOpen(false);
                    resetAssignment();
                    setSelectedUserForAssignment(null);
                    setSelectedAssignments([]);
                    refreshData();
                },
            });
        } else {
            // Bulk assignment - use store route with multiple userids
            postAssignment(route('admin-settings.store-assignment'), {
                onSuccess: () => {
                    setIsAssignmentModalOpen(false);
                    resetAssignment();
                    setSelectedAssignments([]);
                    refreshData();
                },
            });
        }
    };

    const handleDeleteAssignment = (user) => {
        setDeleteAssignmentDialog({ open: true, user });
    };

    const confirmDeleteAssignment = () => {
        if (deleteAssignmentDialog.user) {
            router.delete(route('admin-settings.delete-assignment', deleteAssignmentDialog.user.id), {
                onSuccess: () => {
                    setDeleteAssignmentDialog({ open: false, user: null });
                    refreshData();
                },
            });
        }
    };

    // Clear selections when assignment modal closes
    useEffect(() => {
        if (!isAssignmentModalOpen && !selectedUserForAssignment) {
            setSelectedAssignments([]);
        }
    }, [isAssignmentModalOpen, selectedUserForAssignment]);

    // Bulk assignment handlers
    const handleBulkAssignRoles = () => {
        if (selectedAssignments.length === 0) {
            alert('Please select at least one user');
            return;
        }
        resetAssignment();
        setAssignmentData({
            userids: selectedAssignments,
            roles: [],
        });
        setSelectedUserForAssignment(null);
        setIsAssignmentModalOpen(true);
    };

    const handleSelectAllAssignments = (checked) => {
        if (checked) {
            setSelectedAssignments(assignments.map(u => u.id));
        } else {
            setSelectedAssignments([]);
        }
    };

    const handleToggleAssignmentSelection = (userId) => {
        setSelectedAssignments(prev => 
            prev.includes(userId) 
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    return (
        <Layout auth={auth}>
            <Head title="Admin Settings" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                }`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2">
                                Admin Settings
                            </h1>
                            <p className="text-slate-300 text-sm sm:text-base lg:text-lg">
                                Manage users, roles, permissions, and assignments in one place
                            </p>
                        </div>
                        <Button
                            onClick={refreshData}
                            variant="outline"
                            className={`gap-2 transition-colors duration-200 ${
                                theme === 'dark' 
                                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                            }`}
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </Button>
                    </div>
                </div>

                {/* Tabs */}
                <Card className={`border-0 shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                }`}>
                    <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
                        <TabsList className={`grid w-full grid-cols-5 transition-colors duration-200 ${
                            theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
                        }`}>
                            <TabsTrigger value="overview" className="gap-2">
                                <BarChart3 className="h-4 w-4" />
                                Overview
                            </TabsTrigger>
                            <TabsTrigger value="users" className="gap-2">
                                <Users className="h-4 w-4" />
                                Users
                            </TabsTrigger>
                            <TabsTrigger value="roles" className="gap-2">
                                <Shield className="h-4 w-4" />
                                Roles
                            </TabsTrigger>
                            <TabsTrigger value="permissions" className="gap-2">
                                <Lock className="h-4 w-4" />
                                Permissions
                            </TabsTrigger>
                            <TabsTrigger value="assignments" className="gap-2">
                                <UserCheck className="h-4 w-4" />
                                Assignments
                            </TabsTrigger>
                        </TabsList>

                        {/* Overview Tab - User Access Management */}
                        <TabsContent value="overview" className="space-y-6">
                            <div>
                                <h2 className="text-xl font-semibold mb-4">User Access Management Overview</h2>
                                
                                {/* Statistics Cards */}
                                {overview && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                        {/* Users Stats */}
                                        <Card className={`transition-colors duration-200 ${
                                            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                        }`}>
                                            <CardHeader>
                                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                                    <Users className="h-4 w-4" />
                                                    Users
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{overview.users.total}</div>
                                                <div className="text-sm text-muted-foreground mt-1">
                                                    <div>Active: {overview.users.active}</div>
                                                    <div>Inactive: {overview.users.inactive}</div>
                                                    <div className="mt-2">
                                                        <Badge variant="outline">{overview.users.with_roles} with roles</Badge>
                                                        <Badge variant="outline" className="ml-2">{overview.users.without_roles} without roles</Badge>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/* Roles Stats */}
                                        <Card className={`transition-colors duration-200 ${
                                            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                        }`}>
                                            <CardHeader>
                                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                                    <Shield className="h-4 w-4" />
                                                    Roles
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{overview.roles.total}</div>
                                                <div className="text-sm text-muted-foreground mt-1">
                                                    <div>Active: {overview.roles.active}</div>
                                                    <div>Inactive: {overview.roles.inactive}</div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/* Permissions Stats */}
                                        <Card className={`transition-colors duration-200 ${
                                            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                        }`}>
                                            <CardHeader>
                                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                                    <Lock className="h-4 w-4" />
                                                    Permissions
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{overview.permissions.total}</div>
                                                <div className="text-sm text-muted-foreground mt-1">
                                                    <div>Active: {overview.permissions.active}</div>
                                                    <div>Inactive: {overview.permissions.inactive}</div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/* Assignments Stats */}
                                        <Card className={`transition-colors duration-200 ${
                                            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                        }`}>
                                            <CardHeader>
                                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                                    <UserCheck className="h-4 w-4" />
                                                    Assignments
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{overview.users.with_roles}</div>
                                                <div className="text-sm text-muted-foreground mt-1">
                                                    Users with assigned roles
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                )}

                                {/* Recent Activity */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                    {/* Recent Users */}
                                    <Card className={`transition-colors duration-200 ${
                                        theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                    }`}>
                                        <CardHeader>
                                            <CardTitle className="text-sm font-medium">Recent Users</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                {recentUsers && recentUsers.length > 0 ? (
                                                    recentUsers.map((user) => (
                                                        <div key={user.id} className="flex items-center justify-between p-2 rounded border">
                                                            <div>
                                                                <div className="font-medium">{user.user_firstname} {user.user_lastname}</div>
                                                                <div className="text-sm text-muted-foreground">{user.username}</div>
                                                            </div>
                                                            <Badge variant="outline">{user.roles?.length || 0} roles</Badge>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <p className="text-sm text-muted-foreground">No recent users</p>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Recent Roles */}
                                    <Card className={`transition-colors duration-200 ${
                                        theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                    }`}>
                                        <CardHeader>
                                            <CardTitle className="text-sm font-medium">Recent Roles</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                {recentRoles && recentRoles.length > 0 ? (
                                                    recentRoles.map((role) => (
                                                        <div key={role.id} className="flex items-center justify-between p-2 rounded border">
                                                            <div>
                                                                <div className="font-medium">{role.rolename}</div>
                                                                <div className="text-sm text-muted-foreground">{role.roledescription || 'No description'}</div>
                                                            </div>
                                                            <Badge variant="outline">{role.users_count || 0} users</Badge>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <p className="text-sm text-muted-foreground">No recent roles</p>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Recent Permissions */}
                                    <Card className={`transition-colors duration-200 ${
                                        theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                    }`}>
                                        <CardHeader>
                                            <CardTitle className="text-sm font-medium">Recent Permissions</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                {recentPermissions && recentPermissions.length > 0 ? (
                                                    recentPermissions.map((permission) => (
                                                        <div key={permission.id} className="flex items-center justify-between p-2 rounded border">
                                                            <div>
                                                                <div className="font-medium">{permission.permissionname}</div>
                                                                <div className="text-sm text-muted-foreground">
                                                                    {permission.module?.modulename || (
                                                                        permission.moduleCategory?.modulecategory ? (
                                                                            `${permission.moduleCategory.modulecategory} (Category)`
                                                                        ) : 'No module/category'
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <Badge variant={permission.statid === 1 ? 'default' : 'secondary'}>
                                                                {permission.statid === 1 ? 'Active' : 'Inactive'}
                                                            </Badge>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <p className="text-sm text-muted-foreground">No recent permissions</p>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </TabsContent>

                        {/* Users Tab */}
                        <TabsContent value="users" className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-semibold">User Management</h2>
                                <div className="flex gap-2">
                                    {selectedUsers.length > 0 && (() => {
                                        const action = getBulkUserAction();
                                        return (
                                            <PermissionGuard permissions={['user-management-edit']}>
                                                <Button 
                                                    variant="outline"
                                                    onClick={handleBulkUserStatus}
                                                >
                                                    {action === 'activate' ? (
                                                        <>
                                                            <Power className="mr-2 h-4 w-4" />
                                                            Activate ({selectedUsers.length})
                                                        </>
                                                    ) : (
                                                        <>
                                                            <PowerOff className="mr-2 h-4 w-4" />
                                                            Deactivate ({selectedUsers.length})
                                                        </>
                                                    )}
                                                </Button>
                                            </PermissionGuard>
                                        );
                                    })()}
                                    <PermissionGuard permissions={['user-management-create']}>
                                        <Button onClick={handleAddUser}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Add User
                                        </Button>
                                    </PermissionGuard>
                                </div>
                            </div>

                            {/* Search and Filters */}
                            <SearchAndFilters
                                routeName="admin-settings.index"
                                filters={{
                                    tab: 'users',
                                    search: filters?.search || '',
                                    company: filters?.company || 'all',
                                    status: filters?.status || 'all',
                                    per_page: filters?.per_page || 15,
                                }}
                                searchPlaceholder="Search users by name, username, or email..."
                                additionalFilters={[
                                    {
                                        key: 'company',
                                        label: 'Company',
                                        defaultValue: 'all',
                                        defaultLabel: 'All Companies',
                                        options: companies.map(c => ({ value: c.id.toString(), label: c.clientname })),
                                    },
                                    {
                                        key: 'status',
                                        label: 'Status',
                                        defaultValue: 'all',
                                        defaultLabel: 'All Status',
                                        options: [
                                            { value: 'all', label: 'All Status' },
                                            { value: 'available', label: 'Available' },
                                            { value: 'unavailable', label: 'Unavailable' },
                                        ],
                                    },
                                ]}
                            />

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={users.length > 0 && selectedUsers.length === users.length}
                                                onCheckedChange={handleSelectAllUsers}
                                            />
                                        </TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Username</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Company</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Password</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedUsers.includes(user.id)}
                                                    onCheckedChange={() => handleToggleUserSelection(user.id)}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {user.user_firstname} {user.user_lastname}
                                            </TableCell>
                                            <TableCell>{user.username}</TableCell>
                                            <TableCell>{user.emailadd}</TableCell>
                                            <TableCell>{user.company?.clientname || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Badge variant={user.status === 'available' ? 'default' : 'secondary'}>
                                                    {user.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {user.is_default_password ? (
                                                    <Badge variant="destructive" className="gap-1">
                                                        <Lock className="h-3 w-3" />
                                                        Default
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="gap-1">
                                                        <Check className="h-3 w-3" />
                                                        Changed
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <PermissionGuard permissions={['user-management-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleEditUser(user)}
                                                            title="Edit User"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['user-management-view']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleViewPasswordHistory(user)}
                                                            title="View Password History"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['user-management-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleResetPassword(user)}
                                                            title="Reset Password"
                                                        >
                                                            <Lock className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['user-management-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleToggleUserStatus(user)}
                                                            title={user.status === 'available' ? 'Deactivate User' : 'Activate User'}
                                                        >
                                                            {user.status === 'available' ? (
                                                                <PowerOff className="h-4 w-4" />
                                                            ) : (
                                                                <Power className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['user-management-delete']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDeleteUser(user)}
                                                            title="Delete User"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {usersPagination && (
                                <Pagination 
                                    pagination={usersPagination}
                                    routeName="admin-settings.index"
                                    filters={{
                                        tab: 'users',
                                        search: filters?.search || '',
                                        company: filters?.company || 'all',
                                        status: filters?.status || 'all',
                                        per_page: filters?.per_page || 15,
                                    }}
                                />
                            )}
                        </TabsContent>

                        {/* Roles Tab */}
                        <TabsContent value="roles" className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-semibold">Role Management</h2>
                                <PermissionGuard permissions={['role-management-create']}>
                                    <Button onClick={handleAddRole}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Role
                                    </Button>
                                </PermissionGuard>
                            </div>

                            {/* Search and Filters */}
                            <SearchAndFilters
                                routeName="admin-settings.index"
                                filters={{
                                    tab: 'roles',
                                    search: filters?.search || '',
                                    status: filters?.status || 'all',
                                    per_page: filters?.per_page || 15,
                                }}
                                searchPlaceholder="Search roles by name or description..."
                                additionalFilters={[
                                    {
                                        key: 'status',
                                        label: 'Status',
                                        defaultValue: 'all',
                                        defaultLabel: 'All Status',
                                        options: [
                                            { value: 'all', label: 'All Status' },
                                            { value: 'active', label: 'Active' },
                                            { value: 'inactive', label: 'Inactive' },
                                        ],
                                    },
                                ]}
                            />

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Role Name</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Users</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {rolesData.map((role) => (
                                        <TableRow key={role.id}>
                                            <TableCell>{role.rolename}</TableCell>
                                            <TableCell>{role.roledescription || 'N/A'}</TableCell>
                                            <TableCell>{role.user_count || 0}</TableCell>
                                            <TableCell>
                                                <Badge variant={role.statid === 1 ? 'default' : 'secondary'}>
                                                    {role.statid === 1 ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <PermissionGuard permissions={['role-management-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleEditRole(role)}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['role-management-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleToggleRoleStatus(role)}
                                                        >
                                                            {role.statid === 1 ? (
                                                                <PowerOff className="h-4 w-4" />
                                                            ) : (
                                                                <Power className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['role-management-delete']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDeleteRole(role)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {rolesPagination && (
                                <Pagination 
                                    pagination={rolesPagination}
                                    routeName="admin-settings.index"
                                    filters={{
                                        tab: 'roles',
                                        search: filters?.search || '',
                                        status: filters?.status || 'all',
                                        per_page: filters?.per_page || 15,
                                    }}
                                />
                            )}
                        </TabsContent>

                        {/* Permissions Tab */}
                        <TabsContent value="permissions" className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-semibold">Permission Management</h2>
                                <div className="flex gap-2">
                                    {selectedPermissions.length > 0 && (() => {
                                        const action = getBulkPermissionAction();
                                        return (
                                            <>
                                                <PermissionGuard permissions={['permission-management-edit']}>
                                                    <Button 
                                                        variant="outline"
                                                        onClick={handleBulkPermissionStatus}
                                                    >
                                                        {action === 'activate' ? (
                                                            <>
                                                                <Power className="mr-2 h-4 w-4" />
                                                                Activate ({selectedPermissions.length})
                                                            </>
                                                        ) : (
                                                            <>
                                                                <PowerOff className="mr-2 h-4 w-4" />
                                                                Deactivate ({selectedPermissions.length})
                                                            </>
                                                        )}
                                                    </Button>
                                                </PermissionGuard>
                                                <PermissionGuard permissions={['permission-management-delete']}>
                                                    <Button 
                                                        variant="outline"
                                                        onClick={handleBulkDeletePermissions}
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete ({selectedPermissions.length})
                                                    </Button>
                                                </PermissionGuard>
                                            </>
                                        );
                                    })()}
                                    <PermissionGuard permissions={['permission-management-create']}>
                                        <Button onClick={handleAddPermission}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Add Permission
                                        </Button>
                                    </PermissionGuard>
                                </div>
                            </div>

                            {/* Search and Filters */}
                            <SearchAndFilters
                                routeName="admin-settings.index"
                                filters={{
                                    tab: 'permissions',
                                    search: filters?.search || '',
                                    status: filters?.status || 'all',
                                    module: filters?.module || 'all',
                                    per_page: filters?.per_page || 15,
                                }}
                                searchPlaceholder="Search permissions by name, description, or module..."
                                additionalFilters={[
                                    {
                                        key: 'status',
                                        label: 'Status',
                                        defaultValue: 'all',
                                        defaultLabel: 'All Status',
                                        options: [
                                            { value: 'all', label: 'All Status' },
                                            { value: 'active', label: 'Active' },
                                            { value: 'inactive', label: 'Inactive' },
                                        ],
                                    },
                                    {
                                        key: 'module',
                                        label: 'Module',
                                        defaultValue: 'all',
                                        defaultLabel: 'All Modules',
                                        options: modules.map(m => ({ value: m.id.toString(), label: m.modulename })),
                                    },
                                ]}
                            />

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={permissionsData.length > 0 && selectedPermissions.length === permissionsData.length}
                                                onCheckedChange={handleSelectAllPermissions}
                                            />
                                        </TableHead>
                                        <TableHead>Permission Name</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Module</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {permissionsData.map((permission) => (
                                        <TableRow key={permission.id}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedPermissions.includes(permission.id)}
                                                    onCheckedChange={() => handleTogglePermissionSelection(permission.id)}
                                                />
                                            </TableCell>
                                            <TableCell>{permission.permissionname}</TableCell>
                                            <TableCell>{permission.permissiondescription || 'N/A'}</TableCell>
                                            <TableCell>
                                                {permission.module?.modulename || (
                                                    permission.moduleCategory?.modulecategory ? (
                                                        <span className="text-muted-foreground italic">
                                                            {permission.moduleCategory.modulecategory} (Category)
                                                        </span>
                                                    ) : 'N/A'
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={permission.statid === 1 ? 'default' : 'secondary'}>
                                                    {permission.statid === 1 ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <PermissionGuard permissions={['permission-management-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleEditPermission(permission)}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['permission-management-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleTogglePermissionStatus(permission)}
                                                        >
                                                            {permission.statid === 1 ? (
                                                                <PowerOff className="h-4 w-4" />
                                                            ) : (
                                                                <Power className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['permission-management-delete']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDeletePermission(permission)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {permissionsPagination && (
                                <Pagination 
                                    pagination={permissionsPagination}
                                    routeName="admin-settings.index"
                                    filters={{
                                        tab: 'permissions',
                                        search: filters?.search || '',
                                        status: filters?.status || 'all',
                                        module: filters?.module || 'all',
                                        per_page: filters?.per_page || 15,
                                    }}
                                />
                            )}
                        </TabsContent>

                        {/* Assignments Tab */}
                        <TabsContent value="assignments" className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-semibold">User-Role Assignments</h2>
                                {selectedAssignments.length > 0 && (
                                    <PermissionGuard permissions={['user-role-create']}>
                                        <Button onClick={handleBulkAssignRoles}>
                                            <UserCheck className="mr-2 h-4 w-4" />
                                            Assign Roles ({selectedAssignments.length})
                                        </Button>
                                    </PermissionGuard>
                                )}
                            </div>

                            {/* Search and Filters */}
                            <SearchAndFilters
                                routeName="admin-settings.index"
                                filters={{
                                    tab: 'assignments',
                                    search: filters?.search || '',
                                    company: filters?.company || 'all',
                                    role: filters?.role || 'all',
                                    per_page: filters?.per_page || 15,
                                }}
                                searchPlaceholder="Search users by name, username, or email..."
                                additionalFilters={[
                                    {
                                        key: 'company',
                                        label: 'Company',
                                        defaultValue: 'all',
                                        defaultLabel: 'All Companies',
                                        options: companies.map(c => ({ value: c.id.toString(), label: c.clientname })),
                                    },
                                    {
                                        key: 'role',
                                        label: 'Role',
                                        defaultValue: 'all',
                                        defaultLabel: 'All Roles',
                                        options: allRoles.map(r => ({ value: r.id.toString(), label: r.rolename })),
                                    },
                                ]}
                            />

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={assignments.length > 0 && selectedAssignments.length === assignments.length}
                                                onCheckedChange={handleSelectAllAssignments}
                                            />
                                        </TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Roles</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {assignments.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedAssignments.includes(user.id)}
                                                    onCheckedChange={() => handleToggleAssignmentSelection(user.id)}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {user.user_firstname} {user.user_lastname}
                                            </TableCell>
                                            <TableCell>{user.emailadd}</TableCell>
                                            <TableCell>
                                                <div className="flex gap-1 flex-wrap">
                                                    {user.roles?.map((role) => (
                                                        <Badge key={role.id} variant="outline">
                                                            {role.rolename}
                                                        </Badge>
                                                    )) || <span className="text-muted-foreground">No roles</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <PermissionGuard permissions={['user-role-edit']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleEditAssignment(user)}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['user-role-delete']}>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDeleteAssignment(user)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </PermissionGuard>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {assignmentsPagination && (
                                <Pagination 
                                    pagination={assignmentsPagination}
                                    routeName="admin-settings.index"
                                    filters={{
                                        tab: 'assignments',
                                        search: filters?.search || '',
                                        company: filters?.company || 'all',
                                        role: filters?.role || 'all',
                                        per_page: filters?.per_page || 15,
                                    }}
                                />
                            )}
                        </TabsContent>
                    </Tabs>
                </Card>
            </div>

            {/* User Modal */}
            <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{selectedUser ? 'Edit User' : 'Add User'}</DialogTitle>
                        <DialogDescription>
                            {selectedUser ? 'Update user information' : 'Create a new user account'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmitUser} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>First Name</Label>
                                <Input
                                    value={userData.user_firstname}
                                    onChange={(e) => setUserData('user_firstname', e.target.value)}
                                    required
                                />
                                {userErrors.user_firstname && (
                                    <p className="text-sm text-red-500">{userErrors.user_firstname}</p>
                                )}
                            </div>
                            <div>
                                <Label>Last Name</Label>
                                <Input
                                    value={userData.user_lastname}
                                    onChange={(e) => setUserData('user_lastname', e.target.value)}
                                    required
                                />
                                {userErrors.user_lastname && (
                                    <p className="text-sm text-red-500">{userErrors.user_lastname}</p>
                                )}
                            </div>
                        </div>
                        <div>
                            <Label>Username</Label>
                            <Input
                                value={userData.username}
                                onChange={(e) => setUserData('username', e.target.value)}
                                required
                            />
                            {userErrors.username && (
                                <p className="text-sm text-red-500">{userErrors.username}</p>
                            )}
                        </div>
                        <div>
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={userData.emailadd}
                                onChange={(e) => setUserData('emailadd', e.target.value)}
                                required
                            />
                            {userErrors.emailadd && (
                                <p className="text-sm text-red-500">{userErrors.emailadd}</p>
                            )}
                        </div>
                        {!selectedUser && (
                            <div>
                                <Label>Password</Label>
                                <Input
                                    type="password"
                                    value={userData.password}
                                    onChange={(e) => setUserData('password', e.target.value)}
                                    required={!selectedUser}
                                />
                                {userErrors.password && (
                                    <p className="text-sm text-red-500">{userErrors.password}</p>
                                )}
                            </div>
                        )}
                        {selectedUser && (
                            <div>
                                <Label>New Password (leave blank to keep current)</Label>
                                <Input
                                    type="password"
                                    value={userData.password}
                                    onChange={(e) => setUserData('password', e.target.value)}
                                />
                            </div>
                        )}
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label>Company</Label>
                                <Select
                                    value={userData.companyid?.toString()}
                                    onValueChange={(value) => setUserData('companyid', parseInt(value))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select company" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {companies.map((company) => (
                                            <SelectItem key={company.id} value={company.id.toString()}>
                                                {company.clientname}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>User Level</Label>
                                <Select
                                    value={userData.user_levelid?.toString()}
                                    onValueChange={(value) => setUserData('user_levelid', parseInt(value))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userLevels.map((level) => (
                                            <SelectItem key={level.id} value={level.id.toString()}>
                                                {level.levelname || `Level ${level.id}`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>User Group</Label>
                                <Select
                                    value={userData.user_groupid?.toString()}
                                    onValueChange={(value) => setUserData('user_groupid', parseInt(value))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userGroups.map((group) => (
                                            <SelectItem key={group.id} value={group.id.toString()}>
                                                {group.groupname || `Group ${group.id}`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div>
                            <Label>Status</Label>
                            <Select
                                value={userData.status}
                                onValueChange={(value) => setUserData('status', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="available">Available</SelectItem>
                                    <SelectItem value="unavailable">Unavailable</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setIsUserModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={userProcessing}>
                                {selectedUser ? 'Update' : 'Create'} User
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Role Modal - Similar structure, truncated for brevity */}
            <Dialog open={isRoleModalOpen} onOpenChange={setIsRoleModalOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{selectedRole ? 'Edit Role' : 'Add Role'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmitRole} className="space-y-4">
                        <div>
                            <Label>Role Name</Label>
                            <Input
                                value={roleData.rolename}
                                onChange={(e) => setRoleData('rolename', e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Description</Label>
                            <Input
                                value={roleData.roledescription}
                                onChange={(e) => setRoleData('roledescription', e.target.value)}
                            />
                        </div>
                        <div>
                            <Label>Permissions</Label>
                            <div className="max-h-60 overflow-y-auto border rounded p-2 space-y-4">
                                {(() => {
                                    // Group permissions by category from sys_modulecategorytb
                                    const permissionsByCategory = {};
                                    allPermissions.forEach(permission => {
                                        // Get category name - priority: direct category > module's category > Other
                                        let categoryName = 'Other';
                                        
                                        // First check if permission has a direct category assignment
                                        if (permission.moduleCategory?.modulecategory) {
                                            categoryName = permission.moduleCategory.modulecategory;
                                        } else if (permission.modulecategoryid) {
                                            // Fallback: find category by ID from moduleCategories prop
                                            const category = moduleCategories.find(c => c.id === permission.modulecategoryid);
                                            if (category) {
                                                categoryName = category.modulecategory;
                                            }
                                        } else if (permission.module?.moduleCategory?.modulecategory) {
                                            // Check if permission has a module with a category
                                            categoryName = permission.module.moduleCategory.modulecategory;
                                        } else if (permission.module?.modulecategoryid) {
                                            // Fallback: find category by ID from moduleCategories prop
                                            const category = moduleCategories.find(c => c.id === permission.module.modulecategoryid);
                                            if (category) {
                                                categoryName = category.modulecategory;
                                            }
                                        }
                                        
                                        if (!permissionsByCategory[categoryName]) {
                                            permissionsByCategory[categoryName] = [];
                                        }
                                        permissionsByCategory[categoryName].push(permission);
                                    });
                                    
                                    // Filter out excluded categories
                                    const filteredCategories = Object.entries(permissionsByCategory).filter(([categoryName]) => {
                                        return !EXCLUDED_CATEGORIES.includes(categoryName);
                                    });
                                    
                                    // Sort categories by their order (if available) or alphabetically
                                    const sortedCategories = filteredCategories.sort((a, b) => {
                                        const catA = moduleCategories.find(c => c.modulecategory === a[0]);
                                        const catB = moduleCategories.find(c => c.modulecategory === b[0]);
                                        const orderA = catA?.modulecategoryorderno ?? 999;
                                        const orderB = catB?.modulecategoryorderno ?? 999;
                                        if (orderA !== orderB) {
                                            return orderA - orderB;
                                        }
                                        // If same order, sort alphabetically
                                        return a[0].localeCompare(b[0]);
                                    });

                                    return sortedCategories.map(([categoryName, categoryPermissions]) => {
                                        const allSelected = categoryPermissions.every(p => roleData.permissions?.includes(p.id));
                                        const someSelected = categoryPermissions.some(p => roleData.permissions?.includes(p.id));

                                        const handleSelectAllCategory = (checked) => {
                                            const current = roleData.permissions || [];
                                            const categoryIds = categoryPermissions.map(p => p.id);
                                            
                                            if (checked) {
                                                // Add all category permissions
                                                const newPermissions = [...new Set([...current, ...categoryIds])];
                                                setRoleData('permissions', newPermissions);
                                            } else {
                                                // Remove all category permissions
                                                setRoleData('permissions', current.filter(id => !categoryIds.includes(id)));
                                            }
                                        };

                                        return (
                                            <div key={categoryName} className="space-y-2">
                                                <div className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-700 rounded">
                                                    <div className="flex items-center space-x-2">
                                                        <div className="relative">
                                                            <Checkbox
                                                                checked={allSelected}
                                                                onCheckedChange={handleSelectAllCategory}
                                                                className={someSelected && !allSelected ? 'data-[state=checked]:bg-primary/50' : ''}
                                                            />
                                                            {someSelected && !allSelected && (
                                                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                                                    <div className="h-2 w-2 bg-primary rounded-sm" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <Label className="font-semibold text-sm">{categoryName}</Label>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground">
                                                        {categoryPermissions.filter(p => roleData.permissions?.includes(p.id)).length} / {categoryPermissions.length}
                                                    </span>
                                                </div>
                                                <div className="ml-6 space-y-1">
                                                    {categoryPermissions.map((permission) => (
                                                        <div key={permission.id} className="flex items-center space-x-2">
                                                            <Checkbox
                                                                checked={roleData.permissions?.includes(permission.id)}
                                                                onCheckedChange={(checked) => {
                                                                    const current = roleData.permissions || [];
                                                                    if (checked) {
                                                                        setRoleData('permissions', [...current, permission.id]);
                                                                    } else {
                                                                        setRoleData('permissions', current.filter(id => id !== permission.id));
                                                                    }
                                                                }}
                                                            />
                                                            <Label className="text-sm">{permission.permissionname}</Label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    });
                                })()}
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setIsRoleModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={roleProcessing}>
                                {selectedRole ? 'Update' : 'Create'} Role
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Permission Modal */}
            <Dialog open={isPermissionModalOpen} onOpenChange={setIsPermissionModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{selectedPermission ? 'Edit Permission' : 'Add Permission'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmitPermission} className="space-y-4">
                        <div>
                            <Label>Permission Name</Label>
                            <Input
                                value={permissionData.permissionname}
                                onChange={(e) => setPermissionData('permissionname', e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Description</Label>
                            <Input
                                value={permissionData.permissiondescription}
                                onChange={(e) => setPermissionData('permissiondescription', e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <Label>Module (Optional)</Label>
                                    {permissionData.moduleid && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setPermissionData('moduleid', '');
                                            }}
                                            className="h-6 px-2 text-xs"
                                        >
                                            Clear
                                        </Button>
                                    )}
                                </div>
                                <Select
                                    value={permissionData.moduleid?.toString() || undefined}
                                    onValueChange={(value) => {
                                        setPermissionData('moduleid', parseInt(value));
                                        // Clear category if module is selected (module takes precedence)
                                        setPermissionData('modulecategoryid', '');
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select module (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {modules.map((module) => (
                                            <SelectItem key={module.id} value={module.id.toString()}>
                                                {module.modulename}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <Label>Category (Optional)</Label>
                                    {permissionData.modulecategoryid && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setPermissionData('modulecategoryid', '');
                                            }}
                                            className="h-6 px-2 text-xs"
                                            disabled={!!permissionData.moduleid}
                                        >
                                            Clear
                                        </Button>
                                    )}
                                </div>
                                <Select
                                    value={permissionData.modulecategoryid?.toString() || undefined}
                                    onValueChange={(value) => {
                                        setPermissionData('modulecategoryid', parseInt(value));
                                        // Clear module if category is selected (category can be standalone)
                                        setPermissionData('moduleid', '');
                                    }}
                                    disabled={!!permissionData.moduleid}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {moduleCategories.filter(cat => !EXCLUDED_CATEGORIES.includes(cat.modulecategory)).map((category) => (
                                            <SelectItem key={category.id} value={category.id.toString()}>
                                                {category.modulecategory}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {permissionData.moduleid && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Category is auto-set from module
                                    </p>
                                )}
                            </div>
                        </div>
                        {!permissionData.moduleid && !permissionData.modulecategoryid && (
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                                Please select either a Module or Category
                            </p>
                        )}
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setIsPermissionModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={permissionProcessing}>
                                {selectedPermission ? 'Update' : 'Create'} Permission
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Assignment Modal */}
            <Dialog open={isAssignmentModalOpen} onOpenChange={setIsAssignmentModalOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {selectedUserForAssignment 
                                ? 'Assign Roles to User' 
                                : `Assign Roles to ${selectedAssignments.length || assignmentData.userids?.length || 0} User(s)`}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmitAssignment} className="space-y-4">
                        {selectedUserForAssignment ? (
                            <div>
                                <Label>User</Label>
                                <Input
                                    value={`${selectedUserForAssignment.user_firstname} ${selectedUserForAssignment.user_lastname}`}
                                    disabled
                                />
                            </div>
                        ) : (
                            <div>
                                <Label>Selected Users</Label>
                                <div className="p-3 border rounded bg-slate-50 dark:bg-slate-800">
                                    <p className="text-sm text-muted-foreground">
                                        {assignmentData.userids?.length || selectedAssignments.length} user(s) selected
                                    </p>
                                </div>
                            </div>
                        )}
                        <div>
                            <Label>Roles</Label>
                            <div className="max-h-60 overflow-y-auto border rounded p-2 space-y-2">
                                {allRoles.map((role) => (
                                    <div key={role.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            checked={assignmentData.roles?.includes(role.id)}
                                            onCheckedChange={(checked) => {
                                                const current = assignmentData.roles || [];
                                                if (checked) {
                                                    setAssignmentData('roles', [...current, role.id]);
                                                } else {
                                                    setAssignmentData('roles', current.filter(id => id !== role.id));
                                                }
                                            }}
                                        />
                                        <Label className="text-sm">{role.rolename}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setIsAssignmentModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={assignmentProcessing}>
                                {selectedUserForAssignment ? 'Update Assignments' : 'Assign Roles'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete User Alert Dialog */}
            <AlertDialog open={deleteUserDialog.open} onOpenChange={(open) => setDeleteUserDialog({ open, user: deleteUserDialog.user })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete User</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete user "{deleteUserDialog.user?.username}"? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteUser} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Bulk User Status Alert Dialog */}
            <AlertDialog open={bulkUserStatusDialog.open} onOpenChange={(open) => setBulkUserStatusDialog({ open, action: bulkUserStatusDialog.action, count: bulkUserStatusDialog.count })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {bulkUserStatusDialog.action === 'activate' ? 'Activate Users' : 'Deactivate Users'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to {bulkUserStatusDialog.action} {bulkUserStatusDialog.count} user(s)?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmBulkUserStatus}>
                            {bulkUserStatusDialog.action === 'activate' ? 'Activate' : 'Deactivate'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Reset Password Alert Dialog */}
            <AlertDialog open={resetPasswordDialog.open} onOpenChange={(open) => setResetPasswordDialog({ open, user: resetPasswordDialog.user })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Reset Password</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to reset the password for user "{resetPasswordDialog.user?.username}"? A new auto-generated password will be created.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmResetPassword}>
                            Reset Password
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Reset Password Success Dialog */}
            <AlertDialog open={resetPasswordSuccess.open} onOpenChange={(open) => setResetPasswordSuccess({ open, username: '', password: '' })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Password Reset Successfully</AlertDialogTitle>
                    </AlertDialogHeader>
                    <div className="space-y-2 mt-2">
                        <p className="text-sm text-muted-foreground">
                            The password for user <strong>{resetPasswordSuccess.username}</strong> has been reset.
                        </p>
                        <div className="bg-muted p-3 rounded-md">
                            <p className="text-sm font-medium mb-1">New Password:</p>
                            <div className="flex items-center gap-2">
                                <code className="text-sm font-mono bg-background px-2 py-1 rounded flex-1">{resetPasswordSuccess.password}</code>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        navigator.clipboard.writeText(resetPasswordSuccess.password);
                                    }}
                                >
                                    Copy
                                </Button>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            Please save this password securely. It will not be shown again.
                        </p>
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogAction onClick={() => setResetPasswordSuccess({ open: false, username: '', password: '' })}>
                            Close
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Password Prompt Dialog */}
            <Dialog open={passwordPromptDialog.open} onOpenChange={(open) => {
                if (!open) {
                    setPasswordPromptDialog({ open: false, user: null });
                    setPasswordPromptValue('');
                    setPasswordPromptError('');
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Enter Password</DialogTitle>
                        <DialogDescription>
                            Please enter the password to view password history for user: <strong>{passwordPromptDialog.user?.username}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                        <div>
                            <Label htmlFor="password-prompt">Password</Label>
                            <Input
                                id="password-prompt"
                                type="password"
                                value={passwordPromptValue}
                                onChange={(e) => {
                                    setPasswordPromptValue(e.target.value);
                                    setPasswordPromptError('');
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        confirmPasswordPrompt();
                                    }
                                }}
                                placeholder="Enter password"
                                className={passwordPromptError ? 'border-red-500' : ''}
                            />
                            {passwordPromptError && (
                                <p className="text-sm text-red-500 mt-1">{passwordPromptError}</p>
                            )}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                        <Button
                            variant="outline"
                            onClick={() => {
                                setPasswordPromptDialog({ open: false, user: null });
                                setPasswordPromptValue('');
                                setPasswordPromptError('');
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={confirmPasswordPrompt}
                            disabled={passwordHistoryLoading}
                        >
                            {passwordHistoryLoading ? 'Verifying...' : 'View History'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Password History Dialog */}
            <Dialog open={passwordHistoryDialog.open} onOpenChange={(open) => setPasswordHistoryDialog({ open, user: passwordHistoryDialog.user, history: [] })}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Password History</DialogTitle>
                        <DialogDescription>
                            Password history for user: <strong>{passwordHistoryDialog.user?.username}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                        {passwordHistoryLoading ? (
                            <div className="flex items-center justify-center py-8">
                                <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : passwordHistoryDialog.history.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-8">
                                No password history found for this user.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {passwordHistoryDialog.history.map((historyItem) => (
                                    <div
                                        key={historyItem.id}
                                        className={`p-4 rounded-lg border ${
                                            historyItem.is_used
                                                ? 'bg-muted/50 border-muted'
                                                : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Badge variant={historyItem.is_used ? 'default' : 'destructive'}>
                                                        {historyItem.is_used ? 'Used' : 'Default (Not Used)'}
                                                    </Badge>
                                                    <span className="text-xs text-muted-foreground">
                                                        Created: {new Date(historyItem.created_at).toLocaleString()}
                                                    </span>
                                                    {historyItem.is_used && historyItem.updated_at && (
                                                        <span className="text-xs text-muted-foreground">
                                                            Used: {new Date(historyItem.updated_at).toLocaleString()}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <code className="text-sm font-mono bg-background px-2 py-1 rounded flex-1">
                                                        {historyItem.password}
                                                    </code>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleCopyPassword(historyItem.password)}
                                                        title="Copy Password"
                                                    >
                                                        {copiedPassword === historyItem.password ? (
                                                            <Check className="h-4 w-4" />
                                                        ) : (
                                                            <Copy className="h-4 w-4" />
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Role Alert Dialog */}
            <AlertDialog open={deleteRoleDialog.open} onOpenChange={(open) => setDeleteRoleDialog({ open, role: deleteRoleDialog.role })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Role</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete role "{deleteRoleDialog.role?.rolename}"? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteRole} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Permission Alert Dialog */}
            <AlertDialog open={deletePermissionDialog.open} onOpenChange={(open) => setDeletePermissionDialog({ open, permission: deletePermissionDialog.permission })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Permission</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete permission "{deletePermissionDialog.permission?.permissionname}"? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeletePermission} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Bulk Permission Status Alert Dialog */}
            <AlertDialog open={bulkPermissionStatusDialog.open} onOpenChange={(open) => setBulkPermissionStatusDialog({ open, action: bulkPermissionStatusDialog.action, count: bulkPermissionStatusDialog.count })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {bulkPermissionStatusDialog.action === 'activate' ? 'Activate Permissions' : 'Deactivate Permissions'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to {bulkPermissionStatusDialog.action} {bulkPermissionStatusDialog.count} permission(s)?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmBulkPermissionStatus}>
                            {bulkPermissionStatusDialog.action === 'activate' ? 'Activate' : 'Deactivate'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Bulk Delete Permissions Alert Dialog */}
            <AlertDialog open={bulkDeletePermissionsDialog.open} onOpenChange={(open) => setBulkDeletePermissionsDialog({ open, count: bulkDeletePermissionsDialog.count })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Permissions</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete {bulkDeletePermissionsDialog.count} permission(s)? This action cannot be undone and will remove these permissions from all roles.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmBulkDeletePermissions} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Assignment Alert Dialog */}
            <AlertDialog open={deleteAssignmentDialog.open} onOpenChange={(open) => setDeleteAssignmentDialog({ open, user: deleteAssignmentDialog.user })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Remove Roles</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to remove all roles from "{deleteAssignmentDialog.user?.username}"? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteAssignment} className="bg-red-600 hover:bg-red-700">
                            Remove
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Layout>
    );
}

