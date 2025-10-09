import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save, User } from 'lucide-react';

export default function Edit({ user, roles, companies }) {
    const { data, setData, put, processing, errors } = useForm({
        roles: user.roles?.map(role => role.id) || [],
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('user-role.update', user.id));
    };

    const handleRoleChange = (roleId, checked) => {
        if (checked) {
            setData('roles', [...data.roles, roleId]);
        } else {
            setData('roles', data.roles.filter(id => id !== roleId));
        }
    };

    return (
        <Layout>
            <Head title={`Edit Roles - ${user.user_firstname} ${user.user_lastname}`} />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href={route('user-role.index')}>
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to User Roles
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Edit Roles for {user.user_firstname} {user.user_lastname}
                        </h1>
                        <p className="text-muted-foreground">
                            Update role assignments for this user
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* User Information */}
                        <div className="lg:col-span-1">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        User Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Name</label>
                                        <p className="text-lg">{user.user_firstname} {user.user_lastname}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Username</label>
                                        <p className="text-sm">{user.username}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Email</label>
                                        <p className="text-sm">{user.emailadd}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Company</label>
                                        <p className="text-sm">{user.company?.clientname || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Status</label>
                                        <div className="mt-1">
                                            <Badge variant={user.status === 'available' ? "default" : "secondary"}>
                                                {user.status === 'available' ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Role Selection */}
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Role Assignment</CardTitle>
                                    <CardDescription>
                                        Select the roles to assign to this user
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <Label>Available Roles</Label>
                                            <div className="mt-2 space-y-3">
                                                {roles.map(role => (
                                                    <div key={role.id} className="flex items-center space-x-2">
                                                        <Checkbox
                                                            id={`role-${role.id}`}
                                                            checked={data.roles.includes(role.id)}
                                                            onCheckedChange={(checked) => handleRoleChange(role.id, checked)}
                                                        />
                                                        <Label htmlFor={`role-${role.id}`} className="text-sm">
                                                            <div>
                                                                <div className="font-medium">{role.rolename}</div>
                                                                {role.roledescription && (
                                                                    <div className="text-gray-500 text-xs">
                                                                        {role.roledescription}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </Label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {errors.roles && (
                                            <p className="text-sm text-red-500 mt-2">{errors.roles}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Current Roles Summary */}
                    {user.roles && user.roles.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Current Roles</CardTitle>
                                <CardDescription>
                                    Roles currently assigned to this user
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {user.roles.map(role => (
                                        <Badge key={role.id} variant="secondary">
                                            {role.rolename}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-4">
                        <Link href={route('user-role.index')}>
                            <Button variant="outline">Cancel</Button>
                        </Link>
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            {processing ? 'Updating...' : 'Update Roles'}
                        </Button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
