import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Edit, Trash2, Power, PowerOff, Shield, Users, Calendar, User } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import PermissionGuard from '@/Components/PermissionGuard';

export default function Show({ permission }) {
    const { theme } = useTheme();

    const handleDelete = () => {
        if (confirm(`Are you sure you want to delete the permission "${permission.permissionname}"?`)) {
            router.delete(route('permission-management.destroy', permission.id));
        }
    };

    const handleStatusToggle = () => {
        const action = permission.statid === 1 ? 'deactivate' : 'activate';
        const message = permission.statid === 1 ? 'deactivate' : 'activate';
        
        if (confirm(`Are you sure you want to ${message} the permission "${permission.permissionname}"?`)) {
            router.post(route(`permission-management.${action}`, permission.id));
        }
    };

    return (
        <Layout>
            <Head title={`Permission Details - ${permission.permissionname}`} />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href={route('permission-management.index')}>
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Permissions
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                                <Shield className="h-8 w-8 text-blue-600" />
                                {permission.permissionname}
                            </h1>
                            <p className="text-muted-foreground">
                                Permission details and assignments
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <PermissionGuard permissions={['permission-management-edit']}>
                            <Link href={route('permission-management.edit', permission.id)}>
                                <Button variant="outline">
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Permission
                                </Button>
                            </Link>
                        </PermissionGuard>
                        <PermissionGuard permissions={['permission-management-edit']}>
                            <Button 
                                variant="outline" 
                                onClick={handleStatusToggle}
                                className={permission.statid === 1 ? 'text-orange-600 hover:text-orange-700' : 'text-green-600 hover:text-green-700'}
                            >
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
                            </Button>
                        </PermissionGuard>
                        <PermissionGuard permissions={['permission-management-delete']}>
                            <Button 
                                variant="outline" 
                                onClick={handleDelete}
                                className="text-red-600 hover:text-red-700"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </Button>
                        </PermissionGuard>
                    </div>
                </div>

                {/* Permission Information */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Permission Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Permission Name</label>
                                <p className="text-sm font-medium mt-1">{permission.permissionname}</p>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Description</label>
                                <p className="text-sm mt-1">
                                    {permission.permissiondescription || 'No description provided'}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Status</label>
                                <div className="mt-1">
                                    <Badge variant={permission.statid === 1 ? "default" : "secondary"}>
                                        {permission.statid === 1 ? 'Active' : 'Inactive'}
                                    </Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Module Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Module Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Module</label>
                                <p className="text-sm font-medium mt-1">
                                    {permission.module?.modulename || 'No module assigned'}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Category</label>
                                <p className="text-sm mt-1">
                                    {permission.module?.moduleCategory?.categoryname || 'No category'}
                                </p>
                            </div>
                            {permission.module?.moduledescription && (
                                <div>
                                    <label className="text-sm font-semibold text-gray-500">Module Description</label>
                                    <p className="text-sm mt-1">{permission.module.moduledescription}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Metadata */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Metadata
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Created</label>
                                <p className="text-sm mt-1">
                                    {permission.datecreated ? new Date(permission.datecreated).toLocaleDateString() : 'Unknown'}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Created By</label>
                                <p className="text-sm mt-1">
                                    User ID: {permission.createdby_userid || 'Unknown'}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-500">Permission ID</label>
                                <p className="text-sm mt-1 font-mono">{permission.id}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Roles Using This Permission */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Roles Using This Permission
                        </CardTitle>
                        <CardDescription>
                            This permission is currently assigned to the following roles
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {permission.roles && permission.roles.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Role Name</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Users</TableHead>
                                        <TableHead>Assigned Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {permission.roles.map((role) => (
                                        <TableRow key={role.id}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <Shield className="h-4 w-4 text-gray-400" />
                                                    {role.rolename}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`transition-colors ${
                                                    theme === 'dark' ? 'text-slate-300' : 'text-gray-600'
                                                }`}>
                                                    {role.roledescription || 'No description'}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={role.statid === 1 ? "default" : "secondary"}>
                                                    {role.statid === 1 ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <User className="h-4 w-4 text-gray-400" />
                                                    {role.user_count || 0}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {role.pivot?.datecreated 
                                                    ? new Date(role.pivot.datecreated).toLocaleDateString()
                                                    : 'Unknown'
                                                }
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className={`text-center py-8 ${
                                theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                            }`}>
                                <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium">No roles assigned</p>
                                <p className="text-sm">This permission is not currently assigned to any roles.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Usage Statistics */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Usage Statistics
                        </CardTitle>
                        <CardDescription>
                            Overview of how this permission is being used
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">
                                    {permission.roles?.length || 0}
                                </div>
                                <div className="text-sm text-gray-500">Roles Assigned</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">
                                    {permission.roles?.reduce((total, role) => total + (role.user_count || 0), 0) || 0}
                                </div>
                                <div className="text-sm text-gray-500">Total Users</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">
                                    {permission.statid === 1 ? 'Active' : 'Inactive'}
                                </div>
                                <div className="text-sm text-gray-500">Status</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
