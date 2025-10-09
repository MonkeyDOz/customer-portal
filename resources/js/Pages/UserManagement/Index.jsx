import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, MoreHorizontal, Building, Users, UserCheck, Mail, Phone, MapPin, Calendar, UserPlus, Edit, UserX, Eye, Download, Printer, Filter, RotateCcw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, X, RefreshCw } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function UserManagement({ auth, users = [], companies = [], userLevels = [], userGroups = [] }) {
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

    // Handle opening Add User modal
    const handleOpenAddModal = () => {
        reset(); // Reset form data to initial state
        setSelectedUser(null); // Clear selected user
        setUsernameError(''); // Clear validation errors
        setEmailError('');
        setIsAddModalOpen(true);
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

    // Refresh data from server
    const refreshData = () => {
        setIsRefreshing(true);
        router.reload({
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
                                onClick={handleOpenAddModal}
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
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="h-8 w-8 p-0"
                                                        title="View Details"
                                                        onClick={() => handleEditUser(user)}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="h-8 w-8 p-0"
                                                        title="Edit User"
                                                        onClick={() => handleEditUser(user)}
                                                    >
                                                        <Edit className="h-4 w-4" />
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
                                        <TableCell colSpan={8} className="text-center py-8">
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

            {/* Add User Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={(open) => {
                setIsAddModalOpen(open);
                if (!open) {
                    reset(); // Reset form when modal is closed
                    setSelectedUser(null);
                    setUsernameError('');
                    setEmailError('');
                }
            }}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Add New User</DialogTitle>
                        <DialogDescription>
                            Create a new user account with appropriate permissions.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddUser} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="user_firstname">First Name</Label>
                                <Input
                                    id="user_firstname"
                                    value={data.user_firstname}
                                    onChange={(e) => setData('user_firstname', e.target.value)}
                                    required
                                />
                                {errors.user_firstname && <p className="text-red-500 text-sm">{errors.user_firstname}</p>}
                            </div>
                            <div>
                                <Label htmlFor="user_lastname">Last Name</Label>
                                <Input
                                    id="user_lastname"
                                    value={data.user_lastname}
                                    onChange={(e) => setData('user_lastname', e.target.value)}
                                    required
                                />
                                {errors.user_lastname && <p className="text-red-500 text-sm">{errors.user_lastname}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="username">Username</Label>
                                <Input
                                    id="username"
                                    value={data.username}
                                    onChange={(e) => {
                                        setData('username', e.target.value);
                                        checkUsernameDuplicate(e.target.value);
                                    }}
                                    className={usernameError ? 'border-red-500' : ''}
                                    required
                                />
                                {(errors.username || usernameError) && (
                                    <p className="text-red-500 text-sm">{errors.username || usernameError}</p>
                                )}
                            </div>
                            <div>
                                <Label htmlFor="emailadd">Email</Label>
                                <Input
                                    id="emailadd"
                                    type="email"
                                    value={data.emailadd}
                                    onChange={(e) => {
                                        setData('emailadd', e.target.value);
                                        checkEmailDuplicate(e.target.value);
                                    }}
                                    className={emailError ? 'border-red-500' : ''}
                                    required
                                />
                                {(errors.emailadd || emailError) && (
                                    <p className="text-red-500 text-sm">{errors.emailadd || emailError}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                required
                            />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="user_levelid">User Level</Label>
                                <Select value={data.user_levelid} onValueChange={(value) => setData('user_levelid', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select level">
                                            {(() => {
                                                if (!data.user_levelid) return null;
                                                const level = userLevels.find(level => 
                                                    level.id == data.user_levelid || 
                                                    level.id.toString() === data.user_levelid.toString()
                                                );
                                                return level?.levelname || `Level ${data.user_levelid}`;
                                            })()}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userLevels && userLevels.length > 0 ? (
                                            userLevels.map((level) => (
                                                <SelectItem key={level.id} value={level.id.toString()}>
                                                    {level.levelname || `Level ${level.id}`}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-slate-500">
                                                No user levels available
                                            </div>
                                        )}
                                    </SelectContent>
                                </Select>
                                {errors.user_levelid && <p className="text-red-500 text-sm">{errors.user_levelid}</p>}
                            </div>
                            <div>
                                <Label htmlFor="user_groupid">User Group</Label>
                                <Select value={data.user_groupid} onValueChange={(value) => setData('user_groupid', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select group">
                                            {(() => {
                                                if (!data.user_groupid) return null;
                                                const group = userGroups.find(group => 
                                                    group.id == data.user_groupid || 
                                                    group.id.toString() === data.user_groupid.toString()
                                                );
                                                return group?.groupname || `Group ${data.user_groupid}`;
                                            })()}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userGroups && userGroups.length > 0 ? (
                                            userGroups.map((group) => (
                                                <SelectItem key={group.id} value={group.id.toString()}>
                                                    {group.groupname || `Group ${group.id}`}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-slate-500">
                                                No user groups available
                                            </div>
                                        )}
                                    </SelectContent>
                                </Select>
                                {errors.user_groupid && <p className="text-red-500 text-sm">{errors.user_groupid}</p>}
                            </div>
                            <div>
                                <Label htmlFor="companyid">Company</Label>
                                <Select value={data.companyid} onValueChange={(value) => setData('companyid', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select company">
                                            {(() => {
                                                if (!data.companyid) return null;
                                                const company = companies.find(company => 
                                                    company.id == data.companyid || 
                                                    company.id.toString() === data.companyid.toString()
                                                );
                                                console.log('Looking for company ID:', data.companyid, 'Found:', company);
                                                return company?.clientname || `Company ${data.companyid}`;
                                            })()}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {companies && companies.length > 0 ? (
                                            companies.map((company) => (
                                                <SelectItem key={company.id} value={company.id.toString()}>
                                                    {company.clientname || `Company ${company.id}`}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-slate-500">
                                                No companies available
                                            </div>
                                        )}
                                    </SelectContent>
                                </Select>
                                {errors.companyid && <p className="text-red-500 text-sm">{errors.companyid}</p>}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => {
                                setIsAddModalOpen(false);
                                reset();
                                setSelectedUser(null);
                                setUsernameError('');
                                setEmailError('');
                            }}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing || usernameError || emailError}>
                                {processing ? 'Creating...' : 'Create User'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit User Modal */}
            <Dialog open={isEditModalOpen} onOpenChange={(open) => {
                setIsEditModalOpen(open);
                if (!open) {
                    reset(); // Reset form when modal is closed
                    setSelectedUser(null);
                    setUsernameError('');
                    setEmailError('');
                }
            }}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update user information and permissions.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdateUser} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="edit_user_firstname">First Name</Label>
                                <Input
                                    id="edit_user_firstname"
                                    value={data.user_firstname}
                                    onChange={(e) => setData('user_firstname', e.target.value)}
                                    required
                                />
                                {errors.user_firstname && <p className="text-red-500 text-sm">{errors.user_firstname}</p>}
                            </div>
                            <div>
                                <Label htmlFor="edit_user_lastname">Last Name</Label>
                                <Input
                                    id="edit_user_lastname"
                                    value={data.user_lastname}
                                    onChange={(e) => setData('user_lastname', e.target.value)}
                                    required
                                />
                                {errors.user_lastname && <p className="text-red-500 text-sm">{errors.user_lastname}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="edit_username">Username</Label>
                                <Input
                                    id="edit_username"
                                    value={data.username}
                                    onChange={(e) => {
                                        setData('username', e.target.value);
                                        checkUsernameDuplicate(e.target.value);
                                    }}
                                    className={usernameError ? 'border-red-500' : ''}
                                    required
                                />
                                {(errors.username || usernameError) && (
                                    <p className="text-red-500 text-sm">{errors.username || usernameError}</p>
                                )}
                            </div>
                            <div>
                                <Label htmlFor="edit_emailadd">Email</Label>
                                <Input
                                    id="edit_emailadd"
                                    type="email"
                                    value={data.emailadd}
                                    onChange={(e) => {
                                        setData('emailadd', e.target.value);
                                        checkEmailDuplicate(e.target.value);
                                    }}
                                    className={emailError ? 'border-red-500' : ''}
                                    required
                                />
                                {(errors.emailadd || emailError) && (
                                    <p className="text-red-500 text-sm">{errors.emailadd || emailError}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="edit_password">New Password (leave blank to keep current)</Label>
                            <Input
                                id="edit_password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                            />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="edit_user_levelid">User Level</Label>
                                <Select value={data.user_levelid} onValueChange={(value) => setData('user_levelid', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select level">
                                            {(() => {
                                                if (!data.user_levelid) return null;
                                                const level = userLevels.find(level => 
                                                    level.id == data.user_levelid || 
                                                    level.id.toString() === data.user_levelid.toString()
                                                );
                                                return level?.levelname || `Level ${data.user_levelid}`;
                                            })()}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userLevels && userLevels.length > 0 ? (
                                            userLevels.map((level) => (
                                                <SelectItem key={level.id} value={level.id.toString()}>
                                                    {level.levelname || `Level ${level.id}`}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-slate-500">
                                                No user levels available
                                            </div>
                                        )}
                                    </SelectContent>
                                </Select>
                                {errors.user_levelid && <p className="text-red-500 text-sm">{errors.user_levelid}</p>}
                            </div>
                            <div>
                                <Label htmlFor="edit_user_groupid">User Group</Label>
                                <Select value={data.user_groupid} onValueChange={(value) => setData('user_groupid', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select group">
                                            {(() => {
                                                if (!data.user_groupid) return null;
                                                const group = userGroups.find(group => 
                                                    group.id == data.user_groupid || 
                                                    group.id.toString() === data.user_groupid.toString()
                                                );
                                                return group?.groupname || `Group ${data.user_groupid}`;
                                            })()}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userGroups && userGroups.length > 0 ? (
                                            userGroups.map((group) => (
                                                <SelectItem key={group.id} value={group.id.toString()}>
                                                    {group.groupname || `Group ${group.id}`}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-slate-500">
                                                No user groups available
                                            </div>
                                        )}
                                    </SelectContent>
                                </Select>
                                {errors.user_groupid && <p className="text-red-500 text-sm">{errors.user_groupid}</p>}
                            </div>
                            <div>
                                <Label htmlFor="edit_companyid">Company</Label>
                                <Select value={data.companyid} onValueChange={(value) => setData('companyid', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select company">
                                            {(() => {
                                                if (!data.companyid) return null;
                                                const company = companies.find(company => 
                                                    company.id == data.companyid || 
                                                    company.id.toString() === data.companyid.toString()
                                                );
                                                console.log('Looking for company ID:', data.companyid, 'Found:', company);
                                                return company?.clientname || `Company ${data.companyid}`;
                                            })()}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {companies && companies.length > 0 ? (
                                            companies.map((company) => (
                                                <SelectItem key={company.id} value={company.id.toString()}>
                                                    {company.clientname || `Company ${company.id}`}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-slate-500">
                                                No companies available
                                            </div>
                                        )}
                                    </SelectContent>
                                </Select>
                                {errors.companyid && <p className="text-red-500 text-sm">{errors.companyid}</p>}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => {
                                setIsEditModalOpen(false);
                                reset();
                                setSelectedUser(null);
                                setUsernameError('');
                                setEmailError('');
                            }}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing || usernameError || emailError}>
                                {processing ? 'Updating...' : 'Update User'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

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
        </Layout>
    );
}
