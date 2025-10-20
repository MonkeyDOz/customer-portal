import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/Components/ui/dropdown-menu';
import { Checkbox } from '@/Components/ui/checkbox';
import { MoreHorizontal, Plus, Edit, Trash2, Users } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import PermissionGuard from '@/Components/PermissionGuard';
import Pagination from '@/Components/Pagination';
import SearchAndFilters from '@/Components/SearchAndFilters';

export default function Index({ users, usersPagination, roles, companies, filters }) {
    const { theme } = useTheme();
    const [selectedUsers, setSelectedUsers] = useState([]);

    const handleRemoveRoles = (user) => {
        if (confirm(`Are you sure you want to remove all roles from "${user.user_firstname} ${user.user_lastname}"?`)) {
            router.delete(route('user-role.destroy', user.id));
        }
    };

    const handleUserSelection = (userId, checked) => {
        if (checked) {
            setSelectedUsers([...selectedUsers, userId]);
        } else {
            setSelectedUsers(selectedUsers.filter(id => id !== userId));
        }
    };

    const handleSelectAllUsers = (checked) => {
        if (checked) {
            setSelectedUsers(users.map(user => user.id));
        } else {
            setSelectedUsers([]);
        }
    };

    const handleBulkRoleAssignment = () => {
        if (selectedUsers.length === 0) return;
        
        // Store selected users in session storage to pass to the assign page
        sessionStorage.setItem('selectedUsers', JSON.stringify(selectedUsers));
        router.visit(route('user-role.create'));
    };

    const handleBulkRemoveRoles = () => {
        if (selectedUsers.length === 0) return;
        
        const userNames = users
            .filter(user => selectedUsers.includes(user.id))
            .map(user => `${user.user_firstname} ${user.user_lastname}`)
            .join(', ');
            
        if (confirm(`Are you sure you want to remove all roles from these users: ${userNames}?`)) {
            // Process each user individually
            selectedUsers.forEach(userId => {
                router.delete(route('user-role.destroy', userId), {
                    onFinish: () => {
                        // Clear selection after all operations complete
                        if (userId === selectedUsers[selectedUsers.length - 1]) {
                            setSelectedUsers([]);
                        }
                    }
                });
            });
        }
    };

    const additionalFilters = [
        {
            key: 'company',
            label: 'Companies',
            defaultValue: 'all',
            defaultLabel: 'All Companies',
            options: companies.map(company => ({
                value: company.id,
                label: company.clientname
            }))
        },
        {
            key: 'role',
            label: 'Roles',
            defaultValue: 'all',
            defaultLabel: 'All Roles',
            options: roles.map(role => ({
                value: role.id,
                label: role.rolename
            }))
        }
    ];

    return (
        <Layout>
            <Head title="User Role Management" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">User Role Management</h1>
                        <p className="text-muted-foreground">
                            Assign and manage roles for users
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {selectedUsers.length > 0 && (
                            <>
                                <PermissionGuard permissions={['user-role-create','user-roles-create','user_roles.create','User Roles - Create']}>
                                    <Button onClick={handleBulkRoleAssignment} variant="default">
                                        <Users className="mr-2 h-4 w-4" />
                                        Assign Roles to {selectedUsers.length} User{selectedUsers.length !== 1 ? 's' : ''}
                                    </Button>
                                </PermissionGuard>
                                <PermissionGuard permissions={['user-role-delete','user-roles-delete','user_roles.delete','User Roles - Delete']}>
                                    <Button onClick={handleBulkRemoveRoles} variant="destructive">
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Remove All Roles
                                    </Button>
                                </PermissionGuard>
                            </>
                        )}
                        <PermissionGuard permissions={['user-role-create','user-roles-create','user_roles.create','User Roles - Create']}>
                            <Link href={route('user-role.create')}>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Assign Roles
                                </Button>
                            </Link>
                        </PermissionGuard>
                    </div>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <SearchAndFilters
                            routeName="user-role.index"
                            filters={filters}
                            searchPlaceholder="Search users..."
                            additionalFilters={additionalFilters}
                        />
                    </CardContent>
                </Card>

                {/* Users Table */}
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle>
                                    Users ({usersPagination?.total || users.length})
                                </CardTitle>
                                <CardDescription>
                                    Showing {usersPagination?.from || 1} to {usersPagination?.to || users.length} of {usersPagination?.total || users.length} users
                                </CardDescription>
                            </div>
                            <div className="text-sm text-muted-foreground">
                                Page {usersPagination?.current_page || 1} of {usersPagination?.last_page || 1}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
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
                                    <TableHead>Roles</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <Checkbox
                                                checked={selectedUsers.includes(user.id)}
                                                onCheckedChange={(checked) => handleUserSelection(user.id, checked)}
                                            />
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {user.user_firstname} {user.user_lastname}
                                        </TableCell>
                                        <TableCell>{user.username}</TableCell>
                                        <TableCell>{user.emailadd}</TableCell>
                                        <TableCell>{user.company?.clientname || 'N/A'}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {user.roles?.slice(0, 2).map((role) => (
                                                    <Badge key={role.id} variant="secondary">
                                                        {role.rolename}
                                                    </Badge>
                                                ))}
                                                {user.roles?.length > 2 && (
                                                    <Badge variant="outline">
                                                        +{user.roles.length - 2} more
                                                    </Badge>
                                                )}
                                                {(!user.roles || user.roles.length === 0) && (
                                                    <span className={`text-sm transition-colors ${
                                                        theme === 'dark' ? 'text-slate-400' : 'text-gray-400'
                                                    }`}>No roles</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={user.status === 'available' ? "default" : "secondary"}>
                                                {user.status === 'available' ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <PermissionGuard permissions={['user-role-edit','user-roles-edit','user_roles.edit','User Roles - Edit']}>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={route('user-role.edit', user.id)}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit Roles
                                                            </Link>
                                                        </DropdownMenuItem>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['user-role-delete','user-roles-delete','user_roles.delete','User Roles - Delete']}>
                                                        <DropdownMenuItem 
                                                            onClick={() => handleRemoveRoles(user)}
                                                            className="text-red-600"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Remove All Roles
                                                        </DropdownMenuItem>
                                                    </PermissionGuard>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        
                        {/* Pagination Controls */}
                        <Pagination
                            pagination={usersPagination}
                            routeName="user-role.index"
                            filters={filters}
                            className="mt-6"
                        />
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
