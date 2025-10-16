import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function Create({ permissions, modules, moduleCategories }) {
    const { theme } = useTheme();
    const { data, setData, post, processing, errors } = useForm({
        rolename: '',
        roledescription: '',
        permissions: [],
    });

    // Debug logging
    console.log('Create - Permissions count:', permissions?.length || 0);
    console.log('Create - Modules count:', modules?.length || 0);
    console.log('Create - Categories count:', moduleCategories?.length || 0);
    console.log('Create - Sample permission:', permissions?.[0]);

    const [selectedModuleCategory, setSelectedModuleCategory] = useState('all');
    const [expandedCategories, setExpandedCategories] = useState({});

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('role-management.store'));
    };

    const handlePermissionChange = (permissionId, checked) => {
        if (checked) {
            setData('permissions', [...data.permissions, permissionId]);
        } else {
            setData('permissions', data.permissions.filter(id => id !== permissionId));
        }
    };

    const handleSelectAll = (moduleCategoryId, checked) => {
        const categoryPermissions = permissions.filter(permission => 
            permission.module && permission.module.modulecategoryid === moduleCategoryId
        );
        
        if (checked) {
            const newPermissions = categoryPermissions
                .map(p => p.id)
                .filter(id => !data.permissions.includes(id));
            setData('permissions', [...data.permissions, ...newPermissions]);
        } else {
            const permissionsToRemove = categoryPermissions.map(p => p.id);
            setData('permissions', data.permissions.filter(id => !permissionsToRemove.includes(id)));
        }
    };

    const toggleCategory = (categoryId) => {
        setExpandedCategories(prev => ({
            ...prev,
            [categoryId]: !prev[categoryId]
        }));
    };

    const filteredPermissions = selectedModuleCategory === 'all' 
        ? permissions.filter(permission => permission.module && permission.module.modulecategoryid)
        : permissions.filter(permission => 
            permission.module && 
            permission.module.modulecategoryid === parseInt(selectedModuleCategory)
        );

    const groupedPermissions = filteredPermissions.reduce((acc, permission) => {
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
    }, {});

    return (
        <Layout>
            <Head title="Create Role" />
            
            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50/50'
            }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    {/* Header */}
                    <div className="mb-6">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                            <Link href={route('role-management.index')}>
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
                                    Back to Roles
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Create New Role</h1>
                                <p className="text-muted-foreground">
                                    Define a new role and assign permissions
                                </p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                            {/* Role Information */}
                            <div className="xl:col-span-1">
                                <Card className="h-fit">
                                    <CardHeader>
                                        <CardTitle>Role Information</CardTitle>
                                        <CardDescription>
                                            Basic information about the role
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <Label htmlFor="rolename">Role Name *</Label>
                                            <Input
                                                id="rolename"
                                                value={data.rolename}
                                                onChange={(e) => setData('rolename', e.target.value)}
                                                className={errors.rolename ? 'border-red-500' : ''}
                                                placeholder="Enter role name"
                                            />
                                            {errors.rolename && (
                                                <p className="text-sm text-red-500 mt-1">{errors.rolename}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="roledescription">Description</Label>
                                            <Textarea
                                                id="roledescription"
                                                value={data.roledescription}
                                                onChange={(e) => setData('roledescription', e.target.value)}
                                                rows={4}
                                                className={errors.roledescription ? 'border-red-500' : ''}
                                                placeholder="Enter role description"
                                            />
                                            {errors.roledescription && (
                                                <p className="text-sm text-red-500 mt-1">{errors.roledescription}</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Permissions */}
                            <div className="xl:col-span-2">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Permissions</CardTitle>
                                        <CardDescription>
                                            Select the permissions for this role
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        {/* Module Category Filter */}
                                        <div className="mb-6">
                                            <Label htmlFor="moduleCategory">Filter by Module Category</Label>
                                            <Select value={selectedModuleCategory} onValueChange={setSelectedModuleCategory}>
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue placeholder="Select a category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Categories</SelectItem>
                                                    {moduleCategories.map(category => (
                                                        <SelectItem key={category.id} value={category.id.toString()}>
                                                            {category.modulecategory}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Permissions List - Fixed Height with Single Scroll */}
                                        <div className="max-h-[600px] overflow-y-auto space-y-4 pr-2">
                                            {Object.entries(groupedPermissions).map(([categoryId, { category, permissions }]) => (
                                                <div key={categoryId} className={`border rounded-lg p-4 transition-colors duration-200 ${
                                                    theme === 'dark' 
                                                        ? 'border-slate-700 bg-slate-800' 
                                                        : 'border-gray-200 bg-white'
                                                }`}>
                                                    <div className="flex items-center justify-between mb-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleCategory(categoryId)}
                                                            className={`flex items-center gap-2 font-medium text-left transition-colors ${
                                                                theme === 'dark'
                                                                    ? 'text-slate-200 hover:text-blue-400'
                                                                    : 'text-gray-900 hover:text-blue-600'
                                                            }`}
                                                        >
                                                            {expandedCategories[categoryId] ? (
                                                                <ChevronUp className="h-4 w-4" />
                                                            ) : (
                                                                <ChevronDown className="h-4 w-4" />
                                                            )}
                                                            {category.modulecategory}
                                                            <span className={`text-sm transition-colors ${
                                                                theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                                                            }`}>
                                                                ({permissions.length} permissions)
                                                            </span>
                                                        </button>
                                                        <div className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id={`select-all-${categoryId}`}
                                                                checked={permissions.every(p => data.permissions.includes(p.id))}
                                                                onCheckedChange={(checked) => handleSelectAll(parseInt(categoryId), checked)}
                                                            />
                                                            <Label htmlFor={`select-all-${categoryId}`} className={`text-sm transition-colors ${
                                                                theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
                                                            }`}>
                                                                Select All
                                                            </Label>
                                                        </div>
                                                    </div>
                                                    
                                                    {expandedCategories[categoryId] && (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                                                            {permissions.map(permission => (
                                                                <div key={permission.id} className={`flex items-center space-x-2 p-2 rounded transition-colors ${
                                                                    theme === 'dark' 
                                                                        ? 'hover:bg-slate-700' 
                                                                        : 'hover:bg-gray-50'
                                                                }`}>
                                                                    <Checkbox
                                                                        id={`permission-${permission.id}`}
                                                                        checked={data.permissions.includes(permission.id)}
                                                                        onCheckedChange={(checked) => handlePermissionChange(permission.id, checked)}
                                                                    />
                                                                    <Label htmlFor={`permission-${permission.id}`} className={`text-sm flex-1 transition-colors ${
                                                                        theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
                                                                    }`}>
                                                                        {permission.permissionname}
                                                                    </Label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        {errors.permissions && (
                                            <p className="text-sm text-red-500 mt-2">{errors.permissions}</p>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t">
                            <Link href={route('role-management.index')}>
                                <Button variant="outline" className="w-full sm:w-auto">Cancel</Button>
                            </Link>
                            <Button type="submit" disabled={processing} className="w-full sm:w-auto">
                                <Save className="mr-2 h-4 w-4" />
                                {processing ? 'Creating...' : 'Create Role'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
