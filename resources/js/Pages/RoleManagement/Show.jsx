import React from 'react';
import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Edit, Users, Shield } from 'lucide-react';

export default function Show({ role }) {
    return (
        <Layout>
            <Head title={`Role Details - ${role.rolename}`} />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href={route('role-management.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Roles
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{role.rolename}</h1>
                            <p className="text-muted-foreground">
                                Role details and assigned permissions
                            </p>
                        </div>
                    </div>
                    <Link href={route('role-management.edit', role.id)}>
                        <Button>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Role
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Role Information */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle>Role Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Role Name</label>
                                    <p className="text-lg">{role.rolename}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Description</label>
                                    <p className="text-sm">{role.roledescription || 'No description provided'}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Status</label>
                                    <div className="mt-1">
                                        <Badge variant={role.statid === 1 ? "default" : "secondary"}>
                                            {role.statid === 1 ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Permissions */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="h-5 w-5" />
                                    Permissions ({role.permissions?.length || 0})
                                </CardTitle>
                                <CardDescription>
                                    Permissions assigned to this role
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {role.permissions && role.permissions.length > 0 ? (
                                    <div className="space-y-4">
                                        {Object.entries(role.permissions.reduce((acc, permission) => {
                                            // Skip permissions without valid module data
                                            if (!permission.module || !permission.module.modulecategoryid) {
                                                console.warn('Permission without valid module data:', permission);
                                                return acc;
                                            }
                                            
                                            const categoryId = permission.module.modulecategoryid;
                                            if (!acc[categoryId]) {
                                                acc[categoryId] = {
                                                    category: permission.module.module_category,
                                                    permissions: []
                                                };
                                            }
                                            acc[categoryId].permissions.push(permission);
                                            return acc;
                                        }, {})).map(([categoryId, { category, permissions }]) => (
                                            <div key={categoryId} className="border rounded-lg p-4">
                                                <h4 className="font-medium mb-3">{category.modulecategory}</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {permissions.map(permission => (
                                                        <Badge key={permission.id} variant="secondary">
                                                            {permission.permissionname}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-center py-8">No permissions assigned</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Users with this Role */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Users with this Role ({role.users?.length || 0})
                        </CardTitle>
                        <CardDescription>
                            Users currently assigned to this role
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {role.users && role.users.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Username</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Company</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {role.users.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell className="font-medium">
                                                {user.user_firstname} {user.user_lastname}
                                            </TableCell>
                                            <TableCell>{user.username}</TableCell>
                                            <TableCell>{user.emailadd}</TableCell>
                                            <TableCell>{user.company_name || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Badge variant={user.status === 'available' ? "default" : "secondary"}>
                                                    {user.status === 'available' ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-gray-500 text-center py-8">No users assigned to this role</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
