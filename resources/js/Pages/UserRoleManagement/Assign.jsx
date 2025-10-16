import React, { useState, useRef, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Users, X, ChevronDown, Search } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function Assign({ users, roles, companies }) {
    const { theme } = useTheme();
    const { data, setData, post, processing, errors } = useForm({
        userids: [],
        roles: [],
    });

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCompany, setSelectedCompany] = useState('all');
    const dropdownRef = useRef(null);

    // Check for pre-selected users from session storage
    useEffect(() => {
        const preSelectedUsers = sessionStorage.getItem('selectedUsers');
        if (preSelectedUsers) {
            const userIds = JSON.parse(preSelectedUsers);
            setData('userids', userIds);
            sessionStorage.removeItem('selectedUsers'); // Clear after use
        }
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('user-role.store'));
    };

    const handleRoleChange = (roleId, checked) => {
        if (checked) {
            setData('roles', [...data.roles, roleId]);
        } else {
            setData('roles', data.roles.filter(id => id !== roleId));
        }
    };

    const handleUserChange = (userId, checked) => {
        if (checked) {
            setData('userids', [...data.userids, userId]);
        } else {
            setData('userids', data.userids.filter(id => id !== userId));
        }
    };

    const handleSelectAllUsers = (checked) => {
        if (checked) {
            setData('userids', filteredUsers.map(user => user.id));
        } else {
            setData('userids', []);
        }
    };

    const removeUser = (userId) => {
        setData('userids', data.userids.filter(id => id !== userId));
    };

    const clearAllUsers = () => {
        setData('userids', []);
    };

    // Filter users based on search and company
    const filteredUsers = users.filter(user => {
        // Filter by company
        const companyMatch = selectedCompany === 'all' || 
                           user.companyid === parseInt(selectedCompany) || 
                           (selectedCompany === 'no-company' && (!user.companyid || user.companyid === 0));
        
        // Filter by search term
        const searchMatch = !searchTerm || 
                           user.user_firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.user_lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.emailadd.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (user.company?.clientname && user.company.clientname.toLowerCase().includes(searchTerm.toLowerCase()));
        
        return companyMatch && searchMatch;
    });

    // Debug logging
    console.log('Dropdown open:', isDropdownOpen);
    console.log('Filtered users:', filteredUsers.length);
    console.log('All users:', users.length);

    // Get selected user objects
    const selectedUsers = users.filter(user => data.userids.includes(user.id));

    return (
        <Layout>
            <Head title="Assign Roles to User" />
            
            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-white'
            }`}>
                {/* Header */}
                <div className="sticky top-0 z-10 bg-inherit border-b border-gray-200 dark:border-slate-700 px-6 py-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <Link href={route('user-role.index')}>
                            <Button 
                                variant="outline" 
                                size="sm"
                                className={`transition-colors duration-200 ${
                                    theme === 'dark' 
                                        ? 'border-slate-600 text-slate-200 hover:bg-slate-800 hover:text-white' 
                                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to User Roles
                            </Button>
                        </Link>
                        <div className="flex-1">
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Assign Roles to Users</h1>
                            <p className="text-muted-foreground text-sm sm:text-base">
                                Select multiple users and assign roles to them
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 px-6 py-6">
                    <form onSubmit={handleSubmit} className="h-full">
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 h-full">
                            {/* User Selection */}
                            <Card className="flex flex-col h-full">
                                <CardHeader className="flex-shrink-0">
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="h-5 w-5" />
                                        Select Users
                                    </CardTitle>
                                    <CardDescription>
                                        Choose the users to assign roles to
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col flex-1 space-y-4">
                                    {/* Multi-Select Dropdown */}
                                    <div className="flex-shrink-0">
                                        <Label className="text-sm font-medium">Select Users</Label>
                                        <div className="relative" ref={dropdownRef}>
                                            {/* Dropdown Trigger */}
                                            <button
                                                type="button"
                                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                                className={`mt-1 w-full px-3 py-2 text-left border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                                                    theme === 'dark'
                                                        ? 'border-slate-600 bg-slate-800 text-slate-200 focus:ring-blue-400'
                                                        : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="truncate">
                                                        {selectedUsers.length === 0 
                                                            ? 'Select users...' 
                                                            : `${selectedUsers.length} user${selectedUsers.length !== 1 ? 's' : ''} selected`
                                                        }
                                                    </span>
                                                    <ChevronDown className={`h-4 w-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                                </div>
                                            </button>

                                            {/* Dropdown Content */}
                                            {isDropdownOpen && (
                                                <div 
                                                    className={`absolute z-[9999] w-full mt-1 border rounded-md shadow-xl max-h-96 overflow-hidden ${
                                                        theme === 'dark' 
                                                            ? 'border-slate-600 bg-slate-800' 
                                                            : 'border-gray-300 bg-white'
                                                    }`}
                                                    style={{
                                                        position: 'absolute',
                                                        top: '100%',
                                                        left: 0,
                                                        right: 0,
                                                        zIndex: 9999,
                                                        backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                                                        border: theme === 'dark' ? '1px solid #475569' : '1px solid #d1d5db',
                                                        borderRadius: '6px',
                                                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                                                        maxHeight: '384px',
                                                        overflow: 'hidden'
                                                    }}
                                                >
                                                    {/* Search Input */}
                                                    <div className="p-3 border-b border-gray-200 dark:border-slate-700">
                                                        <div className="relative">
                                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                            <input
                                                                type="text"
                                                                placeholder="Search users..."
                                                                value={searchTerm}
                                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                                className={`w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                                    theme === 'dark'
                                                                        ? 'border-slate-600 bg-slate-700 text-slate-200 focus:ring-blue-400'
                                                                        : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                                                }`}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Company Filter */}
                                                    <div className="p-3 border-b border-gray-200 dark:border-slate-700">
                                                        <select
                                                            value={selectedCompany}
                                                            onChange={(e) => setSelectedCompany(e.target.value)}
                                                            className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                                theme === 'dark'
                                                                    ? 'border-slate-600 bg-slate-700 text-slate-200 focus:ring-blue-400'
                                                                    : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                                            }`}
                                                        >
                                                            <option value="all">All Companies</option>
                                                            <option value="no-company">No Company Assigned</option>
                                                            {companies.map(company => (
                                                                <option key={company.id} value={company.id}>
                                                                    {company.clientname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    {/* Select All */}
                                                    <div className="p-3 border-b border-gray-200 dark:border-slate-700">
                                                        <div className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id="select-all-users"
                                                                checked={filteredUsers.length > 0 && data.userids.length === filteredUsers.length}
                                                                onCheckedChange={handleSelectAllUsers}
                                                            />
                                                            <Label htmlFor="select-all-users" className={`text-sm font-medium ${
                                                                theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
                                                            }`}>
                                                                Select All ({filteredUsers.length} users)
                                                            </Label>
                                                        </div>
                                                    </div>

                                                    {/* User List */}
                                                    <div className="max-h-64 overflow-y-auto bg-inherit">
                                                        {filteredUsers.length === 0 ? (
                                                            <div className="p-3 text-center text-gray-500 dark:text-slate-400">
                                                                No users found
                                                            </div>
                                                        ) : (
                                                            filteredUsers.map(user => (
                                                                <div key={user.id} className="flex items-center space-x-2 p-3 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                                                                    <Checkbox
                                                                        id={`user-${user.id}`}
                                                                        checked={data.userids.includes(user.id)}
                                                                        onCheckedChange={(checked) => handleUserChange(user.id, checked)}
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
                                    </div>

                                    {/* Selected Users Display */}
                                    {selectedUsers.length > 0 && (
                                        <div className="flex-shrink-0">
                                            <div className="flex items-center justify-between mb-2">
                                                <Label className="text-sm font-medium">Selected Users ({selectedUsers.length})</Label>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={clearAllUsers}
                                                    className="text-xs text-red-600 hover:text-red-700"
                                                >
                                                    Clear All
                                                </Button>
                                            </div>
                                            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                                                {selectedUsers.map(user => (
                                                    <Badge key={user.id} variant="secondary" className="flex items-center gap-1">
                                                        {user.user_firstname} {user.user_lastname}
                                                        <button
                                                            type="button"
                                                            onClick={() => removeUser(user.id)}
                                                            className="ml-1 hover:text-red-600"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {errors.userids && (
                                        <p className="text-sm text-red-500 mt-1 flex-shrink-0">{errors.userids}</p>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Role Selection */}
                            <Card className="flex flex-col h-full">
                                <CardHeader className="flex-shrink-0">
                                    <CardTitle>Select Roles</CardTitle>
                                    <CardDescription>
                                        Choose the roles to assign to the users
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col flex-1 overflow-hidden">
                                    <div className="flex-1 overflow-y-auto space-y-3 min-h-0">
                                        {roles.map(role => (
                                            <div key={role.id} className="flex items-start space-x-2 p-2 rounded-md hover:bg-opacity-50 hover:bg-gray-100 dark:hover:bg-slate-700">
                                                <Checkbox
                                                    id={`role-${role.id}`}
                                                    checked={data.roles.includes(role.id)}
                                                    onCheckedChange={(checked) => handleRoleChange(role.id, checked)}
                                                    className="mt-1"
                                                />
                                                <Label htmlFor={`role-${role.id}`} className={`text-sm transition-colors cursor-pointer flex-1 ${
                                                    theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
                                                }`}>
                                                    <div className="break-words">
                                                        <div className={`font-medium transition-colors ${
                                                            theme === 'dark' ? 'text-slate-100' : 'text-gray-900'
                                                        }`}>{role.rolename}</div>
                                                        {role.roledescription && (
                                                            <div className={`text-xs transition-colors break-words ${
                                                                theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                                                            }`}>
                                                                {role.roledescription}
                                                            </div>
                                                        )}
                                                    </div>
                                                </Label>
                                            </div>
                                        ))}
                                    </div>

                                    {errors.roles && (
                                        <p className="text-sm text-red-500 mt-2 flex-shrink-0">{errors.roles}</p>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t border-gray-200 dark:border-slate-700">
                            <Link href={route('user-role.index')}>
                                <Button variant="outline" className="w-full sm:w-auto">Cancel</Button>
                            </Link>
                            <Button type="submit" disabled={processing || data.userids.length === 0 || data.roles.length === 0} className="w-full sm:w-auto">
                                <Save className="mr-2 h-4 w-4" />
                                {processing ? 'Assigning...' : `Assign Roles to ${data.userids.length} User${data.userids.length !== 1 ? 's' : ''}`}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
