import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Plus, Search, Users, Shield, Edit, Trash2, Power, PowerOff } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import PermissionGuard from '@/Components/PermissionGuard';

export default function Index({ roles, permissions, modules, moduleCategories }) {
    const { theme } = useTheme();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const filteredRoles = roles.filter(role => {
        const matchesSearch = role.rolename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            role.roledescription?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || 
                             (filterStatus === 'active' && role.statid === 1) ||
                             (filterStatus === 'inactive' && role.statid === 0);
        return matchesSearch && matchesStatus;
    });

    const handleDelete = (role) => {
        if (confirm(`Are you sure you want to delete the role "${role.rolename}"?`)) {
            router.delete(route('role-management.destroy', role.id));
        }
    };

    const handleStatusToggle = (role) => {
        const action = role.statid === 1 ? 'deactivate' : 'activate';
        const message = role.statid === 1 ? 'deactivate' : 'activate';
        
        if (confirm(`Are you sure you want to ${message} the role "${role.rolename}"?`)) {
            router.post(route(`role-management.${action}`, role.id));
        }
    };

    return (
        <Layout>
            <Head title="Role Management" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Role Management</h1>
                        <p className="text-muted-foreground">
                            Manage user roles and their permissions
                        </p>
                    </div>
                    <PermissionGuard permissions={['role-management-create']}>
                        <Link href={route('role-management.create')}>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Role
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
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                    <Input
                                        placeholder="Search roles..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className={`px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
                                    theme === 'dark'
                                        ? 'border-slate-600 bg-slate-800 text-slate-200 focus:ring-blue-400'
                                        : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                }`}
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </CardContent>
                </Card>

                {/* Roles Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Roles ({filteredRoles.length})</CardTitle>
                        <CardDescription>
                            Manage user roles and assign permissions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Role Name</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Permissions</TableHead>
                                    <TableHead>Users</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRoles.map((role) => (
                                    <TableRow key={role.id}>
                                        <TableCell className="font-medium">
                                            {role.rolename}
                                        </TableCell>
                                        <TableCell>
                                            <span className={`transition-colors ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-gray-600'
                                            }`}>
                                                {role.roledescription || 'No description'}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {role.permissions?.slice(0, 3).map((permission) => (
                                                    <Badge key={permission.id} variant="secondary">
                                                        {permission.permissionname}
                                                    </Badge>
                                                ))}
                                                {role.permissions?.length > 3 && (
                                                    <Badge variant="outline">
                                                        +{role.permissions.length - 3} more
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Users className="h-4 w-4 text-gray-400" />
                                                {role.user_count || 0}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={role.statid === 1 ? "default" : "secondary"}>
                                                {role.statid === 1 ? 'Active' : 'Inactive'}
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
                                                    <DropdownMenuItem asChild>
                                                        <Link href={route('role-management.show', role.id)}>
                                                            <Shield className="mr-2 h-4 w-4" />
                                                            View Details
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <PermissionGuard permissions={['role-management-edit']}>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={route('role-management.edit', role.id)}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit Role
                                                            </Link>
                                                        </DropdownMenuItem>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['role-management-edit']}>
                                                        <DropdownMenuItem onClick={() => handleStatusToggle(role)}>
                                                            {role.statid === 1 ? (
                                                                <>
                                                                    <PowerOff className="mr-2 h-4 w-4" />
                                                                    Deactivate
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Power className="mr-2 h-4 w-4" />
                                                                    Activate
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['role-management-delete']}>
                                                        <DropdownMenuItem 
                                                            onClick={() => handleDelete(role)}
                                                            className="text-red-600"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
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
