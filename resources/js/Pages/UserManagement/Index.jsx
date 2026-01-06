import { Head, Link, useForm, router } from '@inertiajs/react';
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
import { Textarea } from '@/Components/ui/textarea';
import { Checkbox } from '@/Components/ui/checkbox';
import { Plus, MoreHorizontal, Building, Users, UserCheck, Mail, Phone, MapPin, Calendar, UserPlus, Edit, UserX, Eye, Download, Printer, Filter, RotateCcw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, X, RefreshCw, Shield, UserCog, ChevronDown, Check } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function UserManagement({ auth, users = [], companies = [], userLevels = [], userGroups = [], roles = [] }) {
    const { theme } = useTheme();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('');
    const [filteredUsers, setFilteredUsers] = useState(users);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(25);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [usernameError, setUsernameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [isDeactivateAlertOpen, setIsDeactivateAlertOpen] = useState(false);
    const [userToDeactivate, setUserToDeactivate] = useState(null);
    const [isRoleAssignmentModalOpen, setIsRoleAssignmentModalOpen] = useState(false);
    const [selectedUsersForRoles, setSelectedUsersForRoles] = useState([]);
    const [bulkRoleAssignment, setBulkRoleAssignment] = useState(false);
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
    const [userSearchTerm, setUserSearchTerm] = useState('');

    const { data, setData, post, put, delete: destroy, processing, errors, reset } = useForm({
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

    const { data: roleData, setData: setRoleData, post: postRole, processing: roleProcessing, errors: roleErrors, reset: resetRole } = useForm({
        userids: [],
        roles: [],
        redirect_to: 'user-management.index',
    });

    const handleAddUser = (e) => {
        e.preventDefault();
        
        // Check for duplicates before submission
        checkUsernameDuplicate(data.username);
        checkEmailDuplicate(data.emailadd);
        
        // Prevent submission if there are duplicate errors
        if (usernameError || emailError) {
            return;
        }
        
        post(route('users.store'), {
            onSuccess: () => {
                setIsAddModalOpen(false);
                reset();
                setUsernameError('');
                setEmailError('');
                refreshData(); // Refresh data after successful creation
            },
            onError: (errors) => {
                // Handle server-side validation errors
                if (errors.username) {
                    setUsernameError(errors.username);
                }
                if (errors.emailadd) {
                    setEmailError(errors.emailadd);
                }
            }
        });
    };

    const handleEditUser = (user) => {
        console.log('Editing user:', user);
        console.log('User company data:', user.company);
        console.log('User level data:', user.userLevel);
        console.log('User group data:', user.userGroup);
        console.log('Available user levels:', userLevels);
        console.log('Available user groups:', userGroups);
        setSelectedUser(user);
        setUsernameError(''); // Clear validation errors
        setEmailError('');
        setData({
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
        setIsEditModalOpen(true);
    };

    const handleUpdateUser = (e) => {
        e.preventDefault();
        
        // Check for duplicates before submission
        checkUsernameDuplicate(data.username);
        checkEmailDuplicate(data.emailadd);
        
        // Prevent submission if there are duplicate errors
        if (usernameError || emailError) {
            return;
        }
        
        put(route('users.update', selectedUser.id), {
            onSuccess: () => {
                setIsEditModalOpen(false);
                setSelectedUser(null);
                reset();
                setUsernameError('');
                setEmailError('');
                refreshData(); // Refresh data after successful update
            },
            onError: (errors) => {
                // Handle server-side validation errors
                if (errors.username) {
                    setUsernameError(errors.username);
                }
                if (errors.emailadd) {
                    setEmailError(errors.emailadd);
                }
            }
        });
    };

    const handleDeactivateUser = (userId) => {
        const user = users.find(u => u.id === userId);
        setUserToDeactivate(user);
        setIsDeactivateAlertOpen(true);
    };

    const confirmDeactivateUser = () => {
        if (userToDeactivate) {
            put(route('users.deactivate', userToDeactivate.id), {
                onSuccess: () => {
                    refreshData(); // Refresh data after successful deactivation
                    setIsDeactivateAlertOpen(false);
                    setUserToDeactivate(null);
                }
            });
        }
    };

    const handleActivateUser = (userId) => {
        put(route('users.activate', userId), {
            onSuccess: () => {
                refreshData(); // Refresh data after successful activation
            }
        });
    };

    const handleAssignRoles = (user = null) => {
        if (user) {
            // Single user role assignment
            setSelectedUsersForRoles([user]);
            setBulkRoleAssignment(false);
            setRoleData('userids', [user.id]);
        } else {
            // Bulk role assignment - start with empty selection
            setSelectedUsersForRoles([]);
            setBulkRoleAssignment(true);
            setRoleData('userids', []);
        }
        
        setRoleData('roles', []);
        setIsRoleAssignmentModalOpen(true);
    };

    const handleRoleAssignment = (e) => {
        e.preventDefault();
        
        // Add redirect parameter to stay on current page
        setRoleData('redirect_to', 'user-management.index');
        
        postRole(route('user-role.store'), {
            onSuccess: () => {
                setIsRoleAssignmentModalOpen(false);
                setSelectedUsersForRoles([]);
                resetRole();
                refreshData();
            },
            onError: (errors) => {
                console.error('Role assignment failed:', errors);
            }
        });
    };

    const handleRoleChange = (roleId, checked) => {
        if (checked) {
            setRoleData('roles', [...roleData.roles, roleId]);
        } else {
            setRoleData('roles', roleData.roles.filter(id => id !== roleId));
        }
    };

    const handleUserSelectionForRoles = (userId, checked) => {
        if (checked) {
            setSelectedUsersForRoles([...selectedUsersForRoles, userId]);
        } else {
            setSelectedUsersForRoles(selectedUsersForRoles.filter(id => id !== userId));
        }
    };

    // Filter users based on search term
    const filteredUsersForSelection = users.filter(user => {
        const searchLower = userSearchTerm.toLowerCase();
        return (
            user.user_firstname?.toLowerCase().includes(searchLower) ||
            user.user_lastname?.toLowerCase().includes(searchLower) ||
            user.username?.toLowerCase().includes(searchLower) ||
            user.emailadd?.toLowerCase().includes(searchLower) ||
            user.company?.clientname?.toLowerCase().includes(searchLower)
        );
    });

    // Get selected user objects
    const selectedUserObjects = users.filter(user => roleData.userids.includes(user.id));

    // Handle user selection in multiselect
    const handleUserToggle = (userId) => {
        if (roleData.userids.includes(userId)) {
            setRoleData('userids', roleData.userids.filter(id => id !== userId));
        } else {
            setRoleData('userids', [...roleData.userids, userId]);
        }
    };

    // Handle select all users
    const handleSelectAllUsers = () => {
        if (roleData.userids.length === filteredUsersForSelection.length) {
            // Deselect all filtered users
            const filteredUserIds = filteredUsersForSelection.map(user => user.id);
            setRoleData('userids', roleData.userids.filter(id => !filteredUserIds.includes(id)));
        } else {
            // Select all filtered users
            const filteredUserIds = filteredUsersForSelection.map(user => user.id);
            const newUserIds = [...new Set([...roleData.userids, ...filteredUserIds])];
            setRoleData('userids', newUserIds);
        }
    };

    // Remove a selected user
    const removeSelectedUser = (userId) => {
        setRoleData('userids', roleData.userids.filter(id => id !== userId));
    };

    // Clear all selected users
    const clearAllSelectedUsers = () => {
        setRoleData('userids', []);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isUserDropdownOpen && !event.target.closest('.user-dropdown-container')) {
                setIsUserDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isUserDropdownOpen]);

    // Handle opening Add User modal
    const goToCreatePage = () => {
        router.visit(route('user-management.create'));
    };

    // Check for duplicate username
    const checkUsernameDuplicate = (username) => {
        if (!username) {
            setUsernameError('');
            return;
        }
        
        const isDuplicate = users.some(user => 
            user.username.toLowerCase() === username.toLowerCase() && 
            (!selectedUser || user.id !== selectedUser.id)
        );
        
        if (isDuplicate) {
            setUsernameError('Username already exists');
        } else {
            setUsernameError('');
        }
    };

    // Check for duplicate email
    const checkEmailDuplicate = (email) => {
        if (!email) {
            setEmailError('');
            return;
        }
        
        const isDuplicate = users.some(user => 
            user.emailadd.toLowerCase() === email.toLowerCase() && 
            (!selectedUser || user.id !== selectedUser.id)
        );
        
        if (isDuplicate) {
            setEmailError('Email already exists');
        } else {
            setEmailError('');
        }
    };

    // Refresh data from server - using partial reload for better performance
    const refreshData = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['users', 'companies', 'userLevels', 'userGroups', 'roles'], // Only reload specific props
            onFinish: () => {
                setIsRefreshing(false);
            }
        });
    };

    // Update filtered users when users prop changes
    useEffect(() => {
        setFilteredUsers(users);
    }, [users]);

    // Debug companies data
    useEffect(() => {
        console.log('Companies data (sys_clienttb):', companies);
        console.log('User levels data:', userLevels);
        console.log('User groups data:', userGroups);
        if (companies && companies.length > 0) {
            console.log('First company structure:', companies[0]);
            console.log('Company IDs:', companies.map(c => c.id));
        }
        if (users && users.length > 0) {
            console.log('First user company ID:', users[0].companyid);
            console.log('First user company data:', users[0].company);
        }
    }, [companies, userLevels, userGroups, users]);

    // Apply filter by user level
    const applyFilter = (filterType) => {
        setActiveFilter(filterType);
        if (!filterType) {
            setFilteredUsers(users);
        } else {
            setFilteredUsers(users.filter(user => user.user_levelid == filterType));
        }
    };

    const filteredUsersList = filteredUsers.filter(user => 
        user.user_firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.user_lastname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.emailadd?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const activeUsers = users.filter(user => user.status === 'available' || user.status === 0).length;
    const totalUsers = users.length;
    const adminUsers = users.filter(u => u.user_levelid == 1 || u.user_levelid == 2).length;

    // Pagination logic
    const totalPages = Math.ceil(filteredUsersList.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedUsers = filteredUsersList.slice(startIndex, endIndex);

    // Reset to first page when filter changes
    const handleFilterChange = (filterType) => {
        setCurrentPage(1);
        applyFilter(filterType);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleItemsPerPageChange = (newItemsPerPage) => {
        setItemsPerPage(newItemsPerPage);
        setCurrentPage(1); // Reset to first page
    };

    const handleSearchChange = (value) => {
        setSearchTerm(value);
        setCurrentPage(1); // Reset to first page when searching
    };

    const clearSearch = () => {
        setSearchTerm('');
        setCurrentPage(1);
    };

    return (
        <Layout user={auth.user}>
            <Head title="User Management" />

            <div className="space-y-8">
                {/* Header Section */}
                <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                }`}>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
                        <div className="space-y-2">
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">User Management</h1>
                            <p className="text-slate-300 text-sm sm:text-base lg:text-lg">
                                View and manage users
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Button 
                                onClick={refreshData}
                                disabled={isRefreshing}
                                variant="outline"
                                className={`gap-2 transition-colors duration-200 ${
                                    theme === 'dark' 
                                        ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                                }`}
                            >
                                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                                <span className="hidden sm:inline">{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
                                <span className="sm:hidden">{isRefreshing ? '...' : 'Refresh'}</span>
                            </Button>
                            <Button 
                                onClick={() => handleAssignRoles()}
                                className={`gap-2 transition-colors duration-200 ${
                                    theme === 'dark' 
                                        ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                                        : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                                }`}
                            >
                                <UserCog className="h-4 w-4" />
                                <span className="hidden sm:inline">Assign Roles</span>
                                <span className="sm:hidden">Roles</span>
                            </Button>
                            <Button 
                                onClick={goToCreatePage}
                                className={`gap-2 transition-colors duration-200 ${
                                    theme === 'dark' 
                                        ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border-slate-600'
                                        : 'bg-slate-500 hover:bg-slate-400 text-white border-slate-400'
                                }`}
                            >
                                <UserPlus className="h-4 w-4" />
                                <span className="hidden sm:inline">Create</span>
                                <span className="sm:hidden">Create</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* User Level Filter Tiles */}
                <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3">
                    <div 
                        className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 cursor-pointer ${
                            activeFilter === '1' 
                                ? 'bg-blue-600' 
                                : theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
                        }`}
                        onClick={() => handleFilterChange(activeFilter === '1' ? '' : '1')}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm font-medium">ADMIN</p>
                                <p className="text-3xl font-bold">{adminUsers}</p>
                                <p className="text-xs text-slate-400">Click to show only admin users</p>
                            </div>
                            <Users className="h-8 w-8 text-slate-400" />
                        </div>
                    </div>
                    <div 
                        className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 cursor-pointer ${
                            activeFilter === 'active' 
                                ? 'bg-green-600' 
                                : theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
                        }`}
                        onClick={() => handleFilterChange(activeFilter === 'active' ? '' : 'active')}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm font-medium">ACTIVE</p>
                                <p className="text-3xl font-bold">{activeUsers}</p>
                                <p className="text-xs text-slate-400">Click to show only active users</p>
                            </div>
                            <UserCheck className="h-8 w-8 text-slate-400" />
                        </div>
                    </div>
                    <div 
                        className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 cursor-pointer ${
                            activeFilter === 'all' 
                                ? 'bg-purple-600' 
                                : theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
                        }`}
                        onClick={() => handleFilterChange(activeFilter === 'all' ? '' : 'all')}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm font-medium">TOTAL</p>
                                <p className="text-3xl font-bold">{totalUsers}</p>
                                <p className="text-xs text-slate-400">Click to show all users</p>
                            </div>
                            <Building className="h-8 w-8 text-slate-400" />
                        </div>
                    </div>
                </div>

                {/* Filter Controls */}
                {activeFilter && (
                    <div className={`rounded-lg p-4 border transition-colors duration-200 ${
                        theme === 'dark' 
                            ? 'bg-blue-900/20 border-blue-700 text-blue-200' 
                            : 'bg-blue-50 border-blue-200 text-blue-800'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Filter className="h-4 w-4" />
                                <span className="font-medium">Filter Active:</span>
                                <span>Showing filtered users</span>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleFilterChange('')}
                                className="text-blue-600 hover:text-blue-800"
                            >
                                <RotateCcw className="h-4 w-4 mr-1" />
                                Show All
                            </Button>
                        </div>
                    </div>
                )}

                {/* User Directory */}
                <div className={`rounded-2xl border shadow-lg overflow-hidden transition-colors duration-200 ${
                    theme === 'dark' 
                        ? 'border-slate-700 bg-slate-800' 
                        : 'border-slate-200 bg-white'
                }`}>
                    <div className={`px-4 sm:px-6 py-4 border-b transition-colors duration-200 ${
                        theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600' 
                            : 'bg-slate-50 border-slate-200'
                    }`}>
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div>
                                <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                                    theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
                                }`}>User Directory</h3>
                                <p className={`text-sm transition-colors duration-200 ${
                                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                }`}>View and manage users</p>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                {/* Search Input */}
                                <div className="relative">
                                    <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${
                                        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                    }`} />
                                    <Input
                                        type="text"
                                        placeholder="Search users..."
                                        value={searchTerm}
                                        onChange={(e) => handleSearchChange(e.target.value)}
                                        className={`pl-10 pr-10 w-full sm:w-64 ${
                                            theme === 'dark' 
                                                ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 focus:border-blue-500 focus:ring-blue-500' 
                                                : 'bg-white border-slate-300 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500'
                                        }`}
                                    />
                                    {searchTerm && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={clearSearch}
                                            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 hover:bg-slate-200 dark:hover:bg-slate-600"
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    )}
                                </div>
                                
                                {/* Items per page selector */}
                                <div className="flex items-center gap-2">
                                    <span className={`text-sm transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                                    }`}>
                                        Show
                                    </span>
                                    <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                                        <SelectTrigger className="w-20">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="10">10</SelectItem>
                                            <SelectItem value="25">25</SelectItem>
                                            <SelectItem value="30">30</SelectItem>
                                            <SelectItem value="50">50</SelectItem>
                                            <SelectItem value="75">75</SelectItem>
                                            <SelectItem value="100">100</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <span className={`text-sm transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                                    }`}>
                                        per page
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className={`transition-colors duration-200 ${
                                    theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50/50'
                                }`}>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>#</TableHead>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>User ID</TableHead>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>Name</TableHead>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>Email</TableHead>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>Level</TableHead>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>Roles</TableHead>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>Status</TableHead>
                                    <TableHead className={`font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>Created</TableHead>
                                    <TableHead className={`w-[50px] font-semibold transition-colors duration-200 ${
                                        theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                    }`}>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedUsers.length > 0 ? (
                                    paginatedUsers.map((user, index) => (
                                        <TableRow key={user.id} className={`transition-colors ${
                                            theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'
                                        }`}>
                                            <TableCell className="font-medium">{startIndex + index + 1}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                                    theme === 'dark' 
                                                        ? 'bg-blue-900 text-blue-200' 
                                                        : 'bg-blue-100 text-blue-800'
                                                }`}>
                                                    USER{user.id.toString().padStart(3, '0')}
                                                </span>
                                            </TableCell>
                                            <TableCell>{user.user_firstname} {user.user_lastname}</TableCell>
                                            <TableCell>{user.emailadd}</TableCell>
                                            <TableCell>
                                                {userLevels.find(level => level.id === user.user_levelid)?.levelname || 'Unknown'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {user.roles?.slice(0, 2).map((role) => (
                                                        <span key={role.id} className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                                            theme === 'dark' 
                                                                ? 'bg-blue-900 text-blue-200' 
                                                                : 'bg-blue-100 text-blue-800'
                                                        }`}>
                                                            {role.rolename}
                                                        </span>
                                                    ))}
                                                    {user.roles?.length > 2 && (
                                                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                                            theme === 'dark' 
                                                                ? 'bg-slate-700 text-slate-300' 
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                            +{user.roles.length - 2} more
                                                        </span>
                                                    )}
                                                    {(!user.roles || user.roles.length === 0) && (
                                                        <span className={`text-xs transition-colors duration-200 ${
                                                            theme === 'dark' ? 'text-slate-400' : 'text-gray-400'
                                                        }`}>No roles</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                                                    user.status === 'available' || user.status === 0
                                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                                        : 'bg-red-100 text-red-800 border border-red-200'
                                                }`}>
                                                    <div className={`h-1.5 w-1.5 rounded-full mr-2 ${
                                                        user.status === 'available' || user.status === 0 ? 'bg-emerald-500' : 'bg-red-500'
                                                    }`}></div>
                                                    {user.status === 'available' || user.status === 0 ? 'Active' : 'Inactive'}
                                                </span>
                                            </TableCell>
                                            <TableCell className={`text-sm transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                                            }`}>
                                                {new Date(user.datecreated).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <Link href={route('user-management.show', user.id)}>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm" 
                                                            className="h-8 w-8 p-0"
                                                            title="View User"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={route('user-management.edit', user.id)}>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm" 
                                                            className="h-8 w-8 p-0"
                                                            title="Edit User"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="h-8 w-8 p-0"
                                                        title="Assign Roles"
                                                        onClick={() => handleAssignRoles(user)}
                                                    >
                                                        <Shield className="h-4 w-4" />
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="h-8 w-8 p-0"
                                                        title={user.status === 'available' || user.status === 0 ? 'Deactivate' : 'Activate'}
                                                        onClick={() => {
                                                            if (user.status === 'available' || user.status === 0) {
                                                                handleDeactivateUser(user.id);
                                                            } else {
                                                                handleActivateUser(user.id);
                                                            }
                                                        }}
                                                    >
                                                        <UserX className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-8">
                                            <div className="flex flex-col items-center gap-2">
                                                <Users className="h-12 w-12 text-slate-400" />
                                                <p className={`text-lg font-medium transition-colors duration-200 ${
                                                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                                }`}>No records to display</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination Controls */}
                    <div className={`px-4 sm:px-6 py-4 border-t transition-colors duration-200 ${
                        theme === 'dark' 
                            ? 'bg-slate-700 border-slate-600' 
                            : 'bg-slate-50 border-slate-200'
                    }`}>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            {/* Pagination info */}
                            <div className={`text-sm transition-colors duration-200 ${
                                theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                            }`}>
                                Showing {startIndex + 1} to {Math.min(endIndex, filteredUsersList.length)} of {filteredUsersList.length} results
                            </div>

                            {/* Pagination buttons */}
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handlePageChange(1)}
                                    disabled={currentPage === 1}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronsLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                
                                {/* Page numbers */}
                                <div className="flex items-center gap-1">
                                    {(() => {
                                        const pages = [];
                                        const maxVisiblePages = 5;
                                        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                                        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                                        
                                        if (endPage - startPage + 1 < maxVisiblePages) {
                                            startPage = Math.max(1, endPage - maxVisiblePages + 1);
                                        }

                                        for (let i = startPage; i <= endPage; i++) {
                                            pages.push(
                                                <Button
                                                    key={i}
                                                    variant={currentPage === i ? "default" : "ghost"}
                                                    size="sm"
                                                    onClick={() => handlePageChange(i)}
                                                    className={`h-8 w-8 p-0 ${
                                                        currentPage === i
                                                            ? theme === 'dark'
                                                                ? 'bg-blue-600 text-white'
                                                                : 'bg-blue-600 text-white'
                                                            : ''
                                                    }`}
                                                >
                                                    {i}
                                                </Button>
                                            );
                                        }
                                        return pages;
                                    })()}
                                </div>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handlePageChange(totalPages)}
                                    disabled={currentPage === totalPages}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronsRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add User now uses dedicated page; modal removed */}

            {/* Edit User now uses dedicated page; modal removed */}

            {/* Deactivate User Alert Dialog */}
            <AlertDialog open={isDeactivateAlertOpen} onOpenChange={setIsDeactivateAlertOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Deactivate User</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to deactivate{' '}
                            <span className="font-semibold">
                                {userToDeactivate?.user_firstname} {userToDeactivate?.user_lastname}
                            </span>?
                            <br />
                            <br />
                            This action will prevent the user from accessing the system. You can reactivate them later if needed.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {
                            setIsDeactivateAlertOpen(false);
                            setUserToDeactivate(null);
                        }}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={confirmDeactivateUser}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            Deactivate User
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Role Assignment Modal */}
            <Dialog open={isRoleAssignmentModalOpen} onOpenChange={(open) => {
                setIsRoleAssignmentModalOpen(open);
                if (!open) {
                    resetRole();
                    setSelectedUsersForRoles([]);
                    setUserSearchTerm('');
                    setIsUserDropdownOpen(false);
                }
            }}>
                <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Assign Roles to User{bulkRoleAssignment ? 's' : ''}</DialogTitle>
                        <DialogDescription>
                            {bulkRoleAssignment 
                                ? `Select roles to assign to ${selectedUsersForRoles.length} user${selectedUsersForRoles.length !== 1 ? 's' : ''}.`
                                : `Assign roles to ${selectedUsersForRoles[0]?.user_firstname} ${selectedUsersForRoles[0]?.user_lastname}.`
                            }
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRoleAssignment} className="space-y-6">
                        {bulkRoleAssignment ? (
                            <div className="space-y-4">
                                <Label className="text-sm font-medium">Select Users</Label>
                                
                                {/* Multiselect Dropdown */}
                                <div className="relative user-dropdown-container">
                                    <button
                                        type="button"
                                        onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                                        className={`w-full px-3 py-2 text-left border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                                            theme === 'dark'
                                                ? 'border-slate-600 bg-slate-800 text-slate-200 focus:ring-blue-400'
                                                : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="truncate">
                                                {selectedUserObjects.length === 0 
                                                    ? 'Select users...' 
                                                    : `${selectedUserObjects.length} user${selectedUserObjects.length !== 1 ? 's' : ''} selected`
                                                }
                                            </span>
                                            <ChevronDown className={`h-4 w-4 transition-transform ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
                                        </div>
                                    </button>

                                    {/* Dropdown Content */}
                                    {isUserDropdownOpen && (
                                        <div className={`absolute z-50 w-full mt-1 border rounded-md shadow-lg ${
                                            theme === 'dark' 
                                                ? 'border-slate-600 bg-slate-800' 
                                                : 'border-gray-300 bg-white'
                                        }`}>
                                            {/* Search Input */}
                                            <div className="p-3 border-b border-gray-200 dark:border-slate-700">
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search users..."
                                                        value={userSearchTerm}
                                                        onChange={(e) => setUserSearchTerm(e.target.value)}
                                                        className={`w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                            theme === 'dark'
                                                                ? 'border-slate-600 bg-slate-700 text-slate-200 focus:ring-blue-400'
                                                                : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                                        }`}
                                                    />
                                                </div>
                                            </div>

                                            {/* Select All */}
                                            <div className="p-3 border-b border-gray-200 dark:border-slate-700">
                                                <div className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id="select-all-users"
                                                        checked={filteredUsersForSelection.length > 0 && 
                                                                filteredUsersForSelection.every(user => roleData.userids.includes(user.id))}
                                                        onCheckedChange={handleSelectAllUsers}
                                                    />
                                                    <Label htmlFor="select-all-users" className={`text-sm font-medium ${
                                                        theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
                                                    }`}>
                                                        Select All ({filteredUsersForSelection.length} users)
                                                    </Label>
                                                </div>
                                            </div>

                                            {/* User List */}
                                            <div className="max-h-64 overflow-y-auto">
                                                {filteredUsersForSelection.length === 0 ? (
                                                    <div className="p-3 text-center text-gray-500 dark:text-slate-400">
                                                        {userSearchTerm ? 'No users found matching your search' : 'No users available'}
                                                    </div>
                                                ) : (
                                                    filteredUsersForSelection.map(user => (
                                                        <div key={user.id} className="flex items-center space-x-2 p-3 hover:bg-gray-100 dark:hover:bg-slate-700">
                                                            <Checkbox
                                                                id={`user-${user.id}`}
                                                                checked={roleData.userids.includes(user.id)}
                                                                onCheckedChange={() => handleUserToggle(user.id)}
                                                            />
                                                            <Label htmlFor={`user-${user.id}`} className={`text-sm cursor-pointer flex-1 ${
                                                                theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
                                                            }`}>
                                                                <div>
                                                                    <div className={`font-medium ${
                                                                        theme === 'dark' ? 'text-slate-100' : 'text-gray-900'
                                                                    }`}>
                                                                        {user.user_firstname} {user.user_lastname}
                                                                    </div>
                                                                    <div className={`text-xs ${
                                                                        theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                                                                    }`}>
                                                                        {user.username} - {user.company?.clientname || 'No Company'}
                                                                    </div>
                                                                </div>
                                                            </Label>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Selected Users Display */}
                                {selectedUserObjects.length > 0 && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-sm font-medium">Selected Users ({selectedUserObjects.length})</Label>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={clearAllSelectedUsers}
                                                className="text-xs text-red-600 hover:text-red-700"
                                            >
                                                Clear All
                                            </Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto border rounded-lg p-3">
                                            {selectedUserObjects.map(user => (
                                                <div key={user.id} className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                                                    theme === 'dark' 
                                                        ? 'bg-blue-900 text-blue-200' 
                                                        : 'bg-blue-100 text-blue-800'
                                                }`}>
                                                    {user.user_firstname} {user.user_lastname}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSelectedUser(user.id)}
                                                        className="ml-1 hover:text-red-600"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {roleErrors.userids && <p className="text-red-500 text-sm">{roleErrors.userids}</p>}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <Label className="text-sm font-medium">Selected User</Label>
                                <div className="p-3 border rounded-lg bg-gray-50 dark:bg-slate-700">
                                    <div className="font-medium">
                                        {selectedUsersForRoles[0]?.user_firstname} {selectedUsersForRoles[0]?.user_lastname}
                                    </div>
                                    <div className="text-sm text-gray-500 dark:text-slate-400">
                                        {selectedUsersForRoles[0]?.emailadd}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="space-y-4">
                            <Label className="text-sm font-medium">Available Roles</Label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto border rounded-lg p-4">
                                {roles && roles.length > 0 ? (
                                    roles.map(role => (
                                        <div key={role.id} className="flex items-start space-x-2 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700">
                                            <Checkbox
                                                id={`role-${role.id}`}
                                                checked={roleData.roles.includes(role.id)}
                                                onCheckedChange={(checked) => handleRoleChange(role.id, checked)}
                                                className="mt-1"
                                            />
                                            <Label htmlFor={`role-${role.id}`} className="text-sm cursor-pointer flex-1">
                                                <div className="font-medium">{role.rolename}</div>
                                                {role.roledescription && (
                                                    <div className="text-xs text-gray-500 dark:text-slate-400">
                                                        {role.roledescription}
                                                    </div>
                                                )}
                                            </Label>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-2 text-center py-4 text-gray-500">
                                        No roles available
                                    </div>
                                )}
                            </div>
                            {roleErrors.roles && <p className="text-red-500 text-sm">{roleErrors.roles}</p>}
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button type="button" variant="outline" onClick={() => {
                                setIsRoleAssignmentModalOpen(false);
                                resetRole();
                                setSelectedUsersForRoles([]);
                            }}>
                                Cancel
                            </Button>
                            <Button 
                                type="submit" 
                                disabled={roleProcessing || roleData.userids.length === 0 || roleData.roles.length === 0}
                            >
                                {roleProcessing ? 'Assigning...' : 
                                    bulkRoleAssignment 
                                        ? `Assign ${roleData.roles.length} Role${roleData.roles.length !== 1 ? 's' : ''} to ${roleData.userids.length} User${roleData.userids.length !== 1 ? 's' : ''}`
                                        : `Assign ${roleData.roles.length} Role${roleData.roles.length !== 1 ? 's' : ''} to ${selectedUsersForRoles[0]?.user_firstname || 'User'}`
                                }
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </Layout>
    );
}
