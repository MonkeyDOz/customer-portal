import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft, Save, Shield } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function Create({ modules, moduleCategories }) {
    const { theme } = useTheme();
    const { data, setData, post, processing, errors } = useForm({
        permissionname: '',
        permissiondescription: '',
        moduleid: '',
    });

    const [selectedModule, setSelectedModule] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('permission-management.store'));
    };

    const handleModuleChange = (moduleId) => {
        setSelectedModule(moduleId);
        setData('moduleid', moduleId);
    };

    // Group modules by category for better organization
    const modulesByCategory = modules.reduce((acc, module) => {
        const categoryId = module.moduleCategory?.id || 'no-category';
        const categoryName = module.moduleCategory?.categoryname || 'No Category';
        
        if (!acc[categoryId]) {
            acc[categoryId] = {
                name: categoryName,
                modules: []
            };
        }
        acc[categoryId].modules.push(module);
        return acc;
    }, {});

    return (
        <Layout>
            <Head title="Create Permission" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href={route('permission-management.index')}>
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Permissions
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Create Permission</h1>
                        <p className="text-muted-foreground">
                            Create a new system permission
                        </p>
                    </div>
                </div>

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            Permission Details
                        </CardTitle>
                        <CardDescription>
                            Fill in the details for the new permission
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Permission Name */}
                                <div className="space-y-2">
                                    <Label htmlFor="permissionname" className="text-sm font-semibold">
                                        Permission Name *
                                    </Label>
                                    <Input
                                        id="permissionname"
                                        type="text"
                                        value={data.permissionname}
                                        onChange={(e) => setData('permissionname', e.target.value)}
                                        placeholder="e.g., user-management-create"
                                        className={`transition-colors ${
                                            errors.permissionname ? 'border-red-500' : ''
                                        }`}
                                    />
                                    {errors.permissionname && (
                                        <p className="text-sm text-red-600">{errors.permissionname}</p>
                                    )}
                                    <p className="text-xs text-gray-500">
                                        Use lowercase with hyphens (e.g., user-management-create)
                                    </p>
                                </div>

                                {/* Module Selection */}
                                <div className="space-y-2">
                                    <Label htmlFor="moduleid" className="text-sm font-semibold">
                                        Module *
                                    </Label>
                                    <Select value={selectedModule} onValueChange={handleModuleChange}>
                                        <SelectTrigger className={`transition-colors ${
                                            errors.moduleid ? 'border-red-500' : ''
                                        }`}>
                                            <SelectValue placeholder="Select a module" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(modulesByCategory).map(([categoryId, category]) => (
                                                <div key={categoryId}>
                                                    <div className={`px-2 py-1.5 text-xs font-semibold ${
                                                        theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                                                    }`}>
                                                        {category.name}
                                                    </div>
                                                    {category.modules.map((module) => (
                                                        <SelectItem key={module.id} value={module.id.toString()}>
                                                            {module.modulename}
                                                        </SelectItem>
                                                    ))}
                                                </div>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.moduleid && (
                                        <p className="text-sm text-red-600">{errors.moduleid}</p>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="permissiondescription" className="text-sm font-semibold">
                                    Description
                                </Label>
                                <Textarea
                                    id="permissiondescription"
                                    value={data.permissiondescription}
                                    onChange={(e) => setData('permissiondescription', e.target.value)}
                                    placeholder="Describe what this permission allows users to do..."
                                    rows={3}
                                    className={`transition-colors ${
                                        errors.permissiondescription ? 'border-red-500' : ''
                                    }`}
                                />
                                {errors.permissiondescription && (
                                    <p className="text-sm text-red-600">{errors.permissiondescription}</p>
                                )}
                            </div>

                            {/* Selected Module Info */}
                            {selectedModule && (
                                <div className={`p-4 rounded-lg border ${
                                    theme === 'dark' 
                                        ? 'bg-slate-800 border-slate-700' 
                                        : 'bg-gray-50 border-gray-200'
                                }`}>
                                    <h4 className="font-semibold text-sm mb-2">Selected Module Information</h4>
                                    {(() => {
                                        const module = modules.find(m => m.id === parseInt(selectedModule));
                                        return module ? (
                                            <div className="space-y-1 text-sm">
                                                <p><span className="font-medium">Module:</span> {module.modulename}</p>
                                                <p><span className="font-medium">Category:</span> {module.moduleCategory?.categoryname || 'No Category'}</p>
                                                {module.moduledescription && (
                                                    <p><span className="font-medium">Description:</span> {module.moduledescription}</p>
                                                )}
                                            </div>
                                        ) : null;
                                    })()}
                                </div>
                            )}

                            {/* Form Actions */}
                            <div className="flex items-center justify-end gap-4 pt-6 border-t">
                                <Link href={route('permission-management.index')}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? (
                                        <div className="flex items-center">
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            Creating...
                                        </div>
                                    ) : (
                                        <div className="flex items-center">
                                            <Save className="mr-2 h-4 w-4" />
                                            Create Permission
                                        </div>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
