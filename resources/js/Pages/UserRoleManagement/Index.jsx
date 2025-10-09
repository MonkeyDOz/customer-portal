import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Plus, Search, UserPlus, Edit, Trash2 } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import PermissionGuard from '@/Components/PermissionGuard';

export default function Index({ users, roles, companies }) {
    const { theme } = useTheme();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCompany, setFilterCompany] = useState('all');
    const [filterRole, setFilterRole] = useState('all');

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

    const handleRemoveRoles = (user) => {
        if (confirm(`Are you sure you want to remove all roles from "${user.user_firstname} ${user.user_lastname}"?`)) {
            router.delete(route('user-role.destroy', user.id));
        }
    };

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
                    <PermissionGuard permissions={['user-role-create','user-roles-create','user_roles.create','User Roles - Create']}>
                        <Link href={route('user-role.create')}>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Assign Roles
                            </Button>
                        </Link>
                    </PermissionGuard>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                    <Input
                                        placeholder="Search users..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <select
                                value={filterCompany}
                                onChange={(e) => setFilterCompany(e.target.value)}
                                className={`px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
                                    theme === 'dark'
                                        ? 'border-slate-600 bg-slate-800 text-slate-200 focus:ring-blue-400'
                                        : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                }`}
                            >
                                <option value="all">All Companies</option>
                                {companies.map(company => (
                                    <option key={company.id} value={company.id}>
                                        {company.clientname}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filterRole}
                                onChange={(e) => setFilterRole(e.target.value)}
                                className={`px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
                                    theme === 'dark'
                                        ? 'border-slate-600 bg-slate-800 text-slate-200 focus:ring-blue-400'
                                        : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                }`}
                            >
                                <option value="all">All Roles</option>
                                {roles.map(role => (
                                    <option key={role.id} value={role.id}>
                                        {role.rolename}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </CardContent>
                </Card>

                {/* Users Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Users ({filteredUsers.length})</CardTitle>
                        <CardDescription>
                            Manage role assignments for users
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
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
                                {filteredUsers.map((user) => (
                                    <TableRow key={user.id}>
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
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}