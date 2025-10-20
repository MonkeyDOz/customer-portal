import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/Components/ui/dropdown-menu';
import { MoreHorizontal, Plus, Shield, Edit, Trash2, Power, PowerOff, Eye } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import PermissionGuard from '@/Components/PermissionGuard';
import Pagination from '@/Components/Pagination';
import SearchAndFilters from '@/Components/SearchAndFilters';

export default function Index({ permissions, permissionsPagination, modules, moduleCategories, filters }) {
    const { theme } = useTheme();

    const handleDelete = (permission) => {
        if (confirm(`Are you sure you want to delete the permission "${permission.permissionname}"?`)) {
            router.delete(route('permission-management.destroy', permission.id));
        }
    };

    const handleStatusToggle = (permission) => {
        const action = permission.statid === 1 ? 'deactivate' : 'activate';
        const message = permission.statid === 1 ? 'deactivate' : 'activate';
        
        if (confirm(`Are you sure you want to ${message} the permission "${permission.permissionname}"?`)) {
            router.post(route(`permission-management.${action}`, permission.id));
        }
    };

    const additionalFilters = [
        {
            key: 'status',
            label: 'Status',
            defaultValue: 'all',
            defaultLabel: 'All Status',
            options: [
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' }
            ]
        },
        {
            key: 'module',
            label: 'Modules',
            defaultValue: 'all',
            defaultLabel: 'All Modules',
            options: modules.map(module => ({
                value: module.id,
                label: module.modulename
            }))
        }
    ];

    return (
        <Layout>
            <Head title="Permission Management" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Permission Management</h1>
                        <p className="text-muted-foreground">
                            Manage system permissions and their assignments
                        </p>
                    </div>
                    <PermissionGuard permissions={['permission-management-create']}>
                        <Link href={route('permission-management.create')}>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Permission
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
                        <SearchAndFilters
                            routeName="permission-management.index"
                            filters={filters}
                            searchPlaceholder="Search permissions..."
                            additionalFilters={additionalFilters}
                        />
                    </CardContent>
                </Card>

                {/* Permissions Table */}
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle>
                                    Permissions ({permissionsPagination?.total || permissions.length})
                                </CardTitle>
                                <CardDescription>
                                    Showing {permissionsPagination?.from || 1} to {permissionsPagination?.to || permissions.length} of {permissionsPagination?.total || permissions.length} permissions
                                </CardDescription>
                            </div>
                            <div className="text-sm text-muted-foreground">
                                Page {permissionsPagination?.current_page || 1} of {permissionsPagination?.last_page || 1}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Permission Name</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Module</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {permissions.map((permission) => (
                                    <TableRow key={permission.id}>
                                        <TableCell className="font-medium">
                                            {permission.permissionname}
                                        </TableCell>
                                        <TableCell>
                                            <span className={`transition-colors ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-gray-600'
                                            }`}>
                                                {permission.permissiondescription || 'No description'}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">
                                                {permission.module?.modulename || 'N/A'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">
                                                {permission.module?.moduleCategory?.modulecategory || 'N/A'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={permission.statid === 1 ? "default" : "secondary"}>
                                                {permission.statid === 1 ? 'Active' : 'Inactive'}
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
                                                        <Link href={route('permission-management.show', permission.id)}>
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            View Details
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <PermissionGuard permissions={['permission-management-edit']}>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={route('permission-management.edit', permission.id)}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit Permission
                                                            </Link>
                                                        </DropdownMenuItem>
                                                    </PermissionGuard>
                                                    <PermissionGuard permissions={['permission-management-edit']}>
                                                        <DropdownMenuItem onClick={() => handleStatusToggle(permission)}>
                                                            {permission.statid === 1 ? (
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
                                                    <PermissionGuard permissions={['permission-management-delete']}>
                                                        <DropdownMenuItem 
                                                            onClick={() => handleDelete(permission)}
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
                        
                        {/* Pagination Controls */}
                        <Pagination
                            pagination={permissionsPagination}
                            routeName="permission-management.index"
                            filters={filters}
                            className="mt-6"
                        />
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
