import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save, UserPlus } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function Assign({ users, roles, companies }) {
    const { theme } = useTheme();
    const { data, setData, post, processing, errors } = useForm({
        userid: '',
        roles: [],
    });

    const [selectedCompany, setSelectedCompany] = useState('all');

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

    const filteredUsers = selectedCompany === 'all' 
        ? users 
        : users.filter(user => user.companyid === parseInt(selectedCompany));

    return (
        <Layout>
            <Head title="Assign Roles to User" />
            
            <div className={`space-y-6 transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-white'
            }`}>
                {/* Header */}
                <div className="flex items-center gap-4">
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
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Assign Roles to User</h1>
                        <p className="text-muted-foreground">
                            Select a user and assign roles to them
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* User Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Select User</CardTitle>
                                <CardDescription>
                                    Choose the user to assign roles to
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Company Filter */}
                                <div>
                                    <Label htmlFor="company">Filter by Company</Label>
                                    <select
                                        id="company"
                                        value={selectedCompany}
                                        onChange={(e) => setSelectedCompany(e.target.value)}
                                        className={`mt-1 block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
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
                                </div>

                                {/* User Selection */}
                                <div>
                                    <Label htmlFor="userid">User *</Label>
                                    <select
                                        id="userid"
                                        value={data.userid}
                                        onChange={(e) => setData('userid', e.target.value)}
                                        className={`mt-1 block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                                            theme === 'dark'
                                                ? 'border-slate-600 bg-slate-800 text-slate-200 focus:ring-blue-400'
                                                : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
                                        }`}
                                    >
                                        <option value="">Select a user...</option>
                                        {filteredUsers.map(user => (
                                            <option key={user.id} value={user.id}>
                                                {user.user_firstname} {user.user_lastname} ({user.username}) - {user.company?.clientname}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.userid && (
                                        <p className="text-sm text-red-500 mt-1">{errors.userid}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Role Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Select Roles</CardTitle>
                                <CardDescription>
                                    Choose the roles to assign to the user
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {roles.map(role => (
                                        <div key={role.id} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`role-${role.id}`}
                                                checked={data.roles.includes(role.id)}
                                                onCheckedChange={(checked) => handleRoleChange(role.id, checked)}
                                            />
                                            <Label htmlFor={`role-${role.id}`} className={`text-sm transition-colors ${
                                                theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
                                            }`}>
                                                <div>
                                                    <div className={`font-medium transition-colors ${
                                                        theme === 'dark' ? 'text-slate-100' : 'text-gray-900'
                                                    }`}>{role.rolename}</div>
                                                    {role.roledescription && (
                                                        <div className={`text-xs transition-colors ${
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
                                    <p className="text-sm text-red-500 mt-2">{errors.roles}</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-4">
                        <Link href={route('user-role.index')}>
                            <Button variant="outline">Cancel</Button>
                        </Link>
                        <Button type="submit" disabled={processing || !data.userid || data.roles.length === 0}>
                            <Save className="mr-2 h-4 w-4" />
                            {processing ? 'Assigning...' : 'Assign Roles'}
                        </Button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
